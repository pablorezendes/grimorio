import { createServer } from 'node:http'
import { readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { createMetrics } from './metrics.mjs'
import { openAccess, digest, token } from './access.mjs'

const sessionName = '__Host-jhu_admin'
const visitorName = '__Host-jhu_visita'
const maxAge = 180 * 86400
const sessionCookie = id => sessionName+'='+id+'; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age='+(id?43200:0)
const visitorCookie = id => visitorName+'='+id+'; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age='+(id?maxAge:0)
function cookie(req, name) {
  const field = req.headers.cookie?.split(';').map(s=>s.trim()).find(s=>s.startsWith(name+'='))
  return field?.slice(name.length+1)
}

async function payload(req) {
  if (req.headers['content-type']?.split(';')[0] !== 'application/json') return null
  let text = ''
  for await (const part of req) {
    text += part
    if (text.length > 1024) return null
  }
  try {return JSON.parse(text)} catch {return null}
}

export function createApi({ dir, legacyPath, sample, origin }) {
  const metrics = createMetrics({dir, legacyPath})
  const access = openAccess(dir)
  const pdf = readFileSync(sample)
  if (pdf.subarray(0,5).toString() !== '%PDF-') throw Error('Amostra em PDF inválida.')
  let failures = []
  async function respond(req, res) {
    res.setHeader('Cache-Control','private, no-store')
    res.setHeader('X-Content-Type-Options','nosniff')
    res.setHeader('X-Robots-Tag','noindex')
    const send = (code,data) => {
      if (data) res.setHeader('Content-Type','application/json; charset=utf-8')
      res.writeHead(code)
      res.end(data ? JSON.stringify(data) : undefined)
    }
    const url = new URL(req.url, 'http://interno')
    const path = url.pathname
    if (path === '/healthz') return send(204)
    if (req.headers.origin && req.headers.origin !== origin) return send(403)
    if (req.headers['sec-fetch-site'] === 'cross-site' && req.method !== 'GET') return send(403)

    const privateMode = cookie(req,'jhu_privado') === '1'
    function visitor() {
      let id = cookie(req,visitorName)
      if (!id || !/^[a-zA-Z0-9_-]{43}$/.test(id)) {
        id = token()
        res.setHeader('Set-Cookie', visitorCookie(id))
      }
      return digest(id)
    }
    if (path === '/api/amostra' || path === '/amostra.pdf') {
      if (!['GET','HEAD'].includes(req.method)) return send(405)
      const count = req.method === 'GET' && !privateMode &&
        !/prefetch/i.test(req.headers['sec-purpose'] || req.headers.purpose || '')
      if (count) {
        const id = visitor()
        // Mede o envio do PDF, sem registrar cliques nem requisições HEAD.
        res.once('finish', () => {
          try {metrics.record(id,'download')} catch {console.error('Falha na contagem de download.')}
        })
      }
      res.writeHead(200,{
        'Content-Type':'application/pdf',
        'Content-Length':pdf.length,
        'Content-Disposition':(path==='/api/amostra'?'attachment':'inline')+'; filename="Tarot-da-Jhu-Amostra.pdf"',
        'Accept-Ranges':'none'
      })
      res.end(req.method==='HEAD'?undefined:pdf)
      return
    }

    const event = /^\/api\/eventos\/(visit|sample|practice)$/.exec(path)?.[1]
    const choice = /^\/interesse\/21-dias\/1990\/(sim|menos|gratis)$/.exec(path)?.[1]
    const privacy = /^\/api\/privacidade\/(ativar|desativar)$/.exec(path)?.[1]
    if (event || choice || privacy) {
      if (req.method !== 'POST') return send(405)
      if (req.headers['x-grimorio'] !== 'caderno') return send(403)
      if (privacy) {
        const disable = privacy==='desativar'
        const pref = 'jhu_privado='+(disable?'1':'')+'; Path=/; Secure; SameSite=Lax; Max-Age='+(disable?maxAge:0)
        res.setHeader('Set-Cookie', disable?[pref,visitorCookie('')]:pref)
      } else if (choice || !privateMode) {
        metrics.record(privateMode ? null : visitor(), choice || event)
      }
      return send(204)
    }

    if (!path.startsWith('/api/admin/')) return send(404)
    if (req.headers['x-grimorio'] !== 'painel') return send(403)
    const session = cookie(req,sessionName)
    if (path === '/api/admin/resumo') {
      if (req.method !== 'GET') return send(405)
      if (!access.validSession(session)) return send(401)
      const days = url.searchParams.get('dias')
      if (!['0','1','7','30','90'].includes(days)) return send(400)
      return send(200,metrics.report(Number(days)))
    }
    if (req.method !== 'POST') return send(405)
    if (path === '/api/admin/sair') {
      access.logout(session)
      res.setHeader('Set-Cookie',sessionCookie(''))
      return send(204)
    }
    if (path === '/api/admin/ativacao') {
      const verifier = (await payload(req))?.verifier
      if (typeof verifier !== 'string') return send(400)
      const ref = access.request(verifier)
      return ref ? send(201,{ref}) : send(404)
    }
    if (path === '/api/admin/entrar') {
      const key = (await payload(req))?.key
      failures = failures.filter(t=>t>Date.now()-60000)
      if (failures.length >= 30) return send(429)
      const id = typeof key==='string' && access.login(key)
      if (!id) {failures.push(Date.now());return send(401)}
      access.logout(session)
      res.setHeader('Set-Cookie',sessionCookie(id))
      return send(204)
    }
    return send(404)
  }

  const server = createServer({requestTimeout:15000, headersTimeout:10000}, (req,res) => {
    respond(req,res).catch(() => {
      console.error('Falha ao processar a requisição.')
      if (!res.headersSent) res.writeHead(500)
      res.end()
    })
  })
  server.on('close',()=>{metrics.close();access.close()})
  return server
}

if (process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) {
  process.umask(0o077)
  const api = createApi({
    dir:'/dados', legacyPath:'/legado/votos.log', sample:'public/amostra.pdf',
    origin:'https://grimorio.tarotdajhu.com.br'
  })
  api.listen(8080,'0.0.0.0')
  process.on('SIGTERM',()=>api.close())
}
