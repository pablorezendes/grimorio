// Exercita a interface e a API juntas, sempre com dados locais temporários.
import { chromium } from 'playwright'
import { preview } from 'vite'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { mkdtempSync, rmSync, writeFileSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { randomInt } from 'node:crypto'
import { openAccess } from '../server/access.mjs'
import { createApi } from '../server/api.mjs'
import { createMetrics } from '../server/metrics.mjs'

const dir = mkdtempSync(join(tmpdir(),'grimorio-painel-'))
const legacyPath = join(dir,'votos.log')
writeFileSync(legacyPath,'/interesse/21-dias/1990/sim\n')
const access = openAccess(dir)
const key = access.rotate()
access.close()
const port = randomInt(20000,49000)
const origin = 'http://127.0.0.1:'+port
const sample = 'public/amostra.pdf'
const now = new Date()
const time = () => new Date(now)
now.setUTCDate(now.getUTCDate()-13)
const seed = createMetrics({dir,legacyPath,now:time})
for (let d=0;d<13;d++) {
  for(let i=0;i<45+((13*d)%36);i++){
    const id = 'teste-'+d+'-'+i
    seed.record(id,'visit')
    if(i%2===0)seed.record(id,'sample')
    if(i%3===0)seed.record(id,'practice')
    if(i%4===0)seed.record(id,'download')
    if(i%5===0)seed.record(id,'sim')
    else if(i%9===0)seed.record(id,'menos')
    else if(i%12===0)seed.record(id,'gratis')
  }
  now.setUTCDate(now.getUTCDate()+1)
}
seed.close()
const api = createApi({dir,legacyPath,sample,origin})
api.listen(0,'127.0.0.1')
await once(api,'listening')
const target = 'http://127.0.0.1:'+api.address().port
const web = await preview({configFile:false,preview:{host:'127.0.0.1',port,strictPort:true,proxy:{'/api/':target,'/interesse/':target}}})
let browser
try {
  browser = await chromium.launch(process.env.CHROME_PATH ? {executablePath:process.env.CHROME_PATH} : {channel:'chrome'})
  const page = await browser.newPage({viewport:{width:1440,height:960},locale:'pt-BR',reducedMotion:'reduce'})
  page.setDefaultTimeout(6000)
  const btn = name=>page.getByRole('button',{name,exact:true})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  const shot=async tag=>{
    if(process.env.PREVIEW_DIR) {
      await page.evaluate(()=>document.fonts.ready)
      await page.screenshot({path:join(process.env.PREVIEW_DIR,'admin-'+tag+'.png'),fullPage:true})
    }
  }
  await page.goto(origin+'/admin/')
  await btn('Entrar no painel').waitFor()
  await shot('login')
  await page.locator('#key').fill(key)
  await btn('Entrar no painel').click()
  await btn('Exportar CSV').waitFor()
  await page.locator('img').first().evaluate(img=>img.decode())
  await shot('desktop')
  for(const width of [320,360,390,450,570,640,820,841,890,1024,1200,1440]){
    await page.setViewportSize({width,height:900})
    const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth)
    assert.equal(overflow,false,'Largura '+width)
    if(width===390)await shot('mobile')
  }
  await btn('7 dias').click()
  await page.locator('.filters button[aria-pressed=true]').filter({hasText:'7 dias'}).waitFor()
  await btn('Dia anterior').click()
  await btn('Próximo dia').click()
  await page.getByText('Dados por dia').click()
  assert.equal(await page.locator('tbody tr').count(),7)
  const download = page.waitForEvent('download')
  await btn('Exportar CSV').click()
  const csv = readFileSync(await (await download).path(),'utf8')
  assert.match(csv,/Total do período/)
  assert.equal(csv.split('\n').length,9)
  await btn('Hoje').click()
  await page.locator('.charts-empty').waitFor()
  await shot('zero')
  await page.goto(origin+'/#/caderno')
  await btn('Praticar o dia 1').click()
  for(let i=0;i<2;i++){
    const event=page.waitForEvent('download')
    await page.getByRole('link',{name:'Baixar amostra'}).click()
    assert.ok(readFileSync(await (await event).path()).equals(readFileSync(sample)))
  }
  await btn('Sim, eu pagaria').click()
  await page.getByText(/Obrigada pela resposta/).waitFor()
  await page.goto(origin+'/admin/')
  await btn('Hoje').click()
  await page.locator('.filters button[aria-pressed=true]').filter({hasText:'Hoje'}).waitFor()
  assert.deepEqual(await page.locator('.kpis strong').allTextContents(),['1','1','1','1'])
  assert.match(await page.locator('.lilac p').textContent(),/2 downloads/)
  await shot('dia')
  await btn('Sair').click()
  await btn('Entrar no painel').waitFor()
  await page.reload()
  await btn('Entrar no painel').waitFor()
  assert.deepEqual(errors,[])
  console.log('OK painel, filtros, CSV, privacidade do acesso, visitantes, downloads e votação')
} finally {
  await browser?.close()
  await web.close()
  await new Promise(resolve=>api.close(resolve))
  rmSync(dir,{recursive:true,force:true})
}
