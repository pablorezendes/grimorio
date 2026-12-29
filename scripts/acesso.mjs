import { createHash, randomBytes } from 'node:crypto'
import { mkdirSync, writeFileSync, readFileSync, existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const root = new URL('../privado/', import.meta.url)
const filename = new URL('acesso-painel.txt', root)
const site = 'https://grimorio.tarotdajhu.com.br'
mkdirSync(root, { recursive: true, mode: 0o700 })
if (!existsSync(filename)) {
  const key = randomBytes(32).toString('base64url')
  writeFileSync(filename, key + '\n', { mode: 0o600, flag: 'wx' })
}
const key = readFileSync(filename,'utf8').trim()
if (!/^[a-zA-Z0-9_-]{43}$/.test(key)) throw Error('Confira o arquivo de acesso antes de prosseguir.')
const response = await fetch(site+'/api/admin/ativacao', {
  method:'POST', redirect:'error', signal:AbortSignal.timeout(12000),
  headers:{'X-Grimorio':'painel','Content-Type':'application/json'},
  body:JSON.stringify({ verifier:createHash('sha256').update(key).digest('hex') })
})
if(response.status !== 201) throw Error('Ativação indisponível. Confira se o painel já foi configurado.')
const {ref} = await response.json()
if(!/^[a-f0-9]{12}$/.test(ref)) throw Error('Referência inválida.')
console.log('Arquivo local', fileURLToPath(filename))
console.log('Em até 15 minutos, confirme na pasta do projeto na VPS com o comando abaixo.')
console.log('sh ativar.sh '+ref)
