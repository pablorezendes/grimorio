import assert from 'node:assert/strict'
import { once } from 'node:events'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import { digest, openAccess, token } from '../server/access.mjs'
import { createApi } from '../server/api.mjs'

const origin = 'https://painel.invalid'
const admin = '/api/admin/'
const survey = '/interesse/21-dias/1990/'
const pdf = Buffer.from('%PDF-1.4\n% amostra local\n%%EOF\n')
const sessionName = '__Host-jhu_admin'
const visitorName = '__Host-jhu_visita'
const blank = { visitors: 0, sample: 0, practice: 0, downloads: 0, transfers: 0, sim: 0, menos: 0, gratis: 0 }

// O cliente de teste fala só com a instância isolada. Cookies Secure são
// reenviados explicitamente, em memória, por ser um servidor HTTP no loopback.
async function setup(t) {
  const dir = mkdtempSync(join(tmpdir(), 'grimorio-api-'))
  const sample = join(dir, 'amostra.pdf')
  const legacyPath = join(dir, 'votos.log')
  writeFileSync(sample, pdf)
  const operator = openAccess(dir)
  const server = createApi({ dir, sample, legacyPath, origin })
  t.after(async () => {
    await new Promise(resolve => server.close(resolve))
    operator.close()
    rmSync(dir, { recursive: true, force: true })
  })
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  const base = 'http://127.0.0.1:' + server.address().port

  async function request(path, { method = 'GET', cookie, json, body, headers } = {}) {
    const response = await fetch(base + path, {
      redirect: 'error',
      method,
      headers: {
        origin,
        'x-grimorio': path.startsWith(admin) ? 'painel' : 'caderno',
        ...(cookie && { cookie }),
        ...(json !== undefined && { 'content-type': 'application/json' }),
        ...headers,
      },
      body: json === undefined ? body : JSON.stringify(json),
    })
    assert.match(response.headers.get('cache-control'), /no-store/)
    const bytes = Buffer.from(await response.arrayBuffer())
    return { status: response.status, headers: response.headers, bytes, json: () => JSON.parse(bytes.toString()) }
  }
  const post = (path, cookie, json) => request(path, { method: 'POST', cookie, json })
  const login = key => post(admin + 'entrar', undefined, { key })
  const report = (cookie, days = 0) => request(admin + 'resumo?dias=' + days, { cookie })
  async function authorize() {
    const key = token()
    const activation = await post(admin + 'ativacao', undefined, { verifier: digest(key) })
    assert.equal(activation.status, 201)
    assert.ok(operator.approve(activation.json().ref))
    return session(await login(key))
  }
  return { operator, request, post, login, report, authorize }
}

function cookiePart(response, name) {
  const line = response.headers.getSetCookie().find(value => value.startsWith(name + '='))
  assert.ok(line, 'O cookie esperado não foi enviado')
  assert.ok(line.includes('; Path=/') && line.includes('; Secure'))
  if (name.startsWith('__Host-')) {
    assert.ok(line.includes('; HttpOnly') && !line.includes('Domain='))
    assert.ok(line.includes(name === sessionName ? 'SameSite=Strict' : 'SameSite=Lax'))
  }
  return line.split(';')[0]
}

function session(response) {
  assert.equal(response.status, 204)
  const cookie = cookiePart(response, sessionName)
  assert.ok(cookie.length > sessionName.length + 1)
  return cookie
}

test('ativação exige aprovação local e não pode substituir uma chave já aprovada', async t => {
  const { request, post, login, report, operator } = await setup(t)
  assert.equal((await request('/healthz')).status, 204)
  assert.equal((await report()).status, 401)
  const key = token()
  const verifier = digest(key)
  const pending = await post(admin + 'ativacao', undefined, { verifier })
  assert.equal(pending.status, 201)
  assert.deepEqual(Object.keys(pending.json()), ['ref'])
  const second = await post(admin + 'ativacao', undefined, { verifier: digest(token()) })
  assert.equal((await login(key)).status, 401)
  assert.equal(operator.approve('inexistente'), false)
  assert.ok(operator.approve(pending.json().ref))
  assert.equal(operator.approve(second.json().ref), false)
  assert.equal((await post(admin + 'ativacao', undefined, { verifier: digest(token()) })).status, 404)
  assert.equal((await login(verifier)).status, 401)
  assert.equal((await login(token())).status, 401)
  const id = session(await login(key))
  assert.equal((await report(id)).status, 200)
})

test('sair invalida a sessão no servidor e a rotação invalida sessões e chave antigas', async t => {
  const { operator, post, login, report } = await setup(t)
  const key = operator.rotate()
  const id = session(await login(key))
  const next = session(await post(admin + 'entrar', id, { key }))
  assert.equal((await report(id)).status, 401)
  assert.equal((await report(next)).status, 200)
  const logout = await post(admin + 'sair', next)
  assert.equal(logout.status, 204)
  assert.ok(cookiePart(logout, sessionName) === sessionName + '=')
  assert.ok(logout.headers.get('set-cookie').includes('Max-Age=0'))
  assert.equal((await report(next)).status, 401)
  const active = session(await login(key))
  const replacement = operator.rotate()
  assert.equal((await report(active)).status, 401)
  assert.equal((await login(key)).status, 401)
  assert.equal((await report(session(await login(replacement)))).status, 200)
})

test('aprovações pendentes expiram em 15 minutos e sessões em 12 horas', async t => {
  const { operator, post, authorize, report } = await setup(t)
  t.mock.timers.enable({ apis: ['Date'], now: Date.now() })
  const pending = await post(admin + 'ativacao', undefined, { verifier: digest(token()) })
  t.mock.timers.tick(15 * 60 * 1000)
  assert.equal(operator.approve(pending.json().ref), false)
  const cookie = await authorize()
  t.mock.timers.tick(12 * 60 * 60 * 1000 - 1)
  assert.equal((await report(cookie)).status, 200)
  t.mock.timers.tick(1)
  assert.equal((await report(cookie)).status, 401)
})

test('origem, cabeçalho, método e parâmetros são verificados sem alterar as métricas', async t => {
  const { authorize, request, post, report } = await setup(t)
  const summary = admin + 'resumo?dias=7'
  assert.equal((await post(admin + 'ativacao', undefined, { verifier: 42 })).status, 400)
  assert.equal((await post(admin + 'ativacao', undefined, { verifier: 'inválido' })).status, 404)
  assert.equal((await request(admin + 'ativacao', { method: 'POST', body: '{', headers: { 'content-type': 'application/json' } })).status, 400)
  assert.equal((await post(admin + 'ativacao', undefined, { verifier: 'x'.repeat(1025) })).status, 400)
  assert.equal((await post(admin + 'entrar', undefined, { key: {} })).status, 401)
  const cookie = await authorize()
  for (const [path, method] of [[summary, 'GET'], [survey + 'sim', 'POST'], ['/api/eventos/visit', 'POST']]) {
    for (const headers of [{ origin: 'https://outra.invalid' }, { 'x-grimorio': '' }]) {
      assert.equal((await request(path, { method, cookie, headers })).status, 403)
    }
  }
  assert.equal((await request(survey + 'sim', { method: 'POST', headers: { 'sec-fetch-site': 'cross-site' } })).status, 403)
  assert.equal((await request(survey + 'sim')).status, 405)
  assert.equal((await post(survey + 'outra')).status, 404)
  assert.equal((await post('/api/eventos/download')).status, 404)
  assert.equal((await post(summary, cookie)).status, 405)
  assert.equal((await request(admin + 'resumo', { cookie })).status, 400)
  for (const days of ['-1', '10', '7.5', '7dias']) assert.equal((await report(cookie, days)).status, 400)
  for (const days of [0, 1, 7, 30, 90]) {
    const result = await report(cookie, days)
    assert.equal(result.status, 200)
    assert.equal(result.json().days, days)
    assert.deepEqual(result.json().totals, blank)
  }
})

test('visita, caderno e voto são deduplicados e o resumo só contém agregados', async t => {
  const { authorize, post, report } = await setup(t)
  const adminCookie = await authorize()
  const start = await post('/api/eventos/visit')
  assert.equal(start.status, 204)
  const visitor = cookiePart(start, visitorName)
  assert.equal((await report(visitor)).status, 401)
  for (const event of ['visit', 'sample', 'practice', 'sample', 'practice']) {
    const response = await post('/api/eventos/' + event, visitor)
    assert.equal(response.status, 204)
    assert.equal(response.headers.has('set-cookie'), false)
  }
  for (const choice of ['sim', 'sim', 'menos']) assert.equal((await post(survey + choice, visitor)).status, 204)
  const other = cookiePart(await post('/api/eventos/visit'), visitorName)
  assert.ok(other !== visitor)
  await post(survey + 'gratis', other)
  const response = await report(adminCookie)
  assert.deepEqual(response.json().totals, { ...blank, visitors: 2, sample: 1, practice: 1, sim: 1, gratis: 1 })
  for (const cookie of [adminCookie, visitor, other]) {
    const id = cookie.split('=')[1]
    assert.ok(!response.bytes.includes(id) && !response.bytes.includes(digest(id)))
  }
})

test('só a entrega GET do PDF conta e novos envios ao mesmo navegador repetem apenas o total de envios', async t => {
  const { authorize, request, post, report } = await setup(t)
  const adminCookie = await authorize()
  const path = '/api/amostra'
  assert.equal((await post(path)).status, 405)
  const head = await request(path, { method: 'HEAD' })
  assert.equal(head.status, 200)
  assert.equal(head.bytes.length, 0)
  assert.equal(Number(head.headers.get('content-length')), pdf.length)
  assert.equal(head.headers.has('set-cookie'), false)
  const prefetch = await request(path, { headers: { 'sec-purpose': 'prefetch' } })
  assert.equal(prefetch.status, 200)
  assert.equal(prefetch.headers.has('set-cookie'), false)
  assert.deepEqual((await report(adminCookie)).json().totals, blank)
  const first = await request(path)
  assert.equal(first.status, 200)
  assert.equal(first.headers.get('content-type'), 'application/pdf')
  assert.match(first.headers.get('content-disposition'), /^attachment;/)
  assert.deepEqual(first.bytes, pdf)
  const visitor = cookiePart(first, visitorName)
  const second = await request('/amostra.pdf?v=1', { cookie: visitor })
  assert.match(second.headers.get('content-disposition'), /^inline;/)
  assert.deepEqual(second.bytes, pdf)
  assert.deepEqual((await report(adminCookie)).json().totals, { ...blank, visitors: 1, downloads: 1, transfers: 2 })
  await request(path)
  assert.deepEqual((await report(adminCookie)).json().totals, { ...blank, visitors: 2, downloads: 2, transfers: 3 })
})

test('desativar a medição elimina o identificador e preserva o voto voluntário sem atribuí-lo a uma visita', async t => {
  const { authorize, request, post, report } = await setup(t)
  const adminCookie = await authorize()
  const optOut = await post('/api/privacidade/desativar')
  const cookie = cookiePart(optOut, 'jhu_privado')
  assert.ok(cookie === 'jhu_privado=1')
  assert.ok(cookiePart(optOut, visitorName) === visitorName + '=')
  assert.ok(optOut.headers.getSetCookie().some(s => s.startsWith(visitorName + '=') && s.includes('Max-Age=0')))
  for (const path of ['/api/eventos/visit', '/api/eventos/sample', '/api/eventos/practice', survey + 'menos']) {
    const response = await post(path, cookie)
    assert.equal(response.status, 204)
    assert.equal(response.headers.has('set-cookie'), false)
  }
  const download = await request('/api/amostra', { cookie })
  assert.deepEqual(download.bytes, pdf)
  assert.equal(download.headers.has('set-cookie'), false)
  assert.deepEqual((await report(adminCookie)).json().totals, { ...blank, menos: 1 })
  const optIn = await post('/api/privacidade/ativar', cookie)
  assert.ok(cookiePart(optIn, 'jhu_privado') === 'jhu_privado=')
  assert.ok(optIn.headers.get('set-cookie').includes('Max-Age=0'))
  cookiePart(await post('/api/eventos/visit'), visitorName)
  assert.deepEqual((await report(adminCookie)).json().totals, { ...blank, visitors: 1, menos: 1 })
})
