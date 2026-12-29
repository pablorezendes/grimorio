// npm test usa a edição portátil. TEST_URL e CHROME_PATH são opcionais.
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { readFile, readdir } from 'node:fs/promises'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { chromium } from 'playwright'

const portable = new URL('../Tarot da Jhu.html', import.meta.url)
if (!process.env.TEST_URL && !existsSync(portable)) {
  throw new Error('Execute npm run build antes de npm test ou defina TEST_URL.')
}
const url = process.env.TEST_URL || portable.href

async function launch() {
  const start = options => chromium.launch({ headless: true, ...options })
  if (process.env.CHROME_PATH) return start({ executablePath: process.env.CHROME_PATH })
  const candidates = [{ channel: 'chrome' }, {}]
  if (process.platform === 'win32') {
    const cache = join(homedir(), '.cache', 'puppeteer', 'chrome')
    for (const version of (await readdir(cache).catch(() => [])).sort().reverse()) {
      const executablePath = join(cache, version, 'chrome-win64', 'chrome.exe')
      if (existsSync(executablePath)) candidates.push({ executablePath })
    }
  }
  const errors = []
  for (const candidate of candidates) {
    try { return await start(candidate) } catch (error) { errors.push(error) }
  }
  throw new AggregateError(errors, 'Defina CHROME_PATH ou instale o Chromium com npx playwright install chromium.')
}

const button = (root, name) => root.getByRole('button', { name, exact: true })
const link = (root, name) => root.getByRole('link', { name, exact: true })
const heading = (root, name) => root.getByRole('heading', { name, exact: true })
const dialog = (page, name) => page.getByRole('dialog', { name, exact: true })
const visible = locator => locator.waitFor({ state: 'visible' })
const errors = []

async function open(browser, width) {
  // Um contexto novo por dispositivo mantém o armazenamento de uso real intacto.
  const page = await browser.newPage({ viewport: { width, height: 900 }, locale: 'pt-BR' })
  page.setDefaultTimeout(8000)
  page.on('pageerror', error => errors.push(error.message))
  if (url.startsWith('file:')) {
    page.on('request', request => {
      if (/^https?:/.test(request.url())) errors.push('Recurso externo na edição portátil: ' + request.url())
    })
  }
  page.on('response', response => {
    if (response.status() >= 400) errors.push(response.status() + ' ' + response.url())
  })
  await page.goto(url)
  await visible(heading(page, 'Tarot da Jhu'))
  await visible(link(page, 'Iniciar jornada'))
  return page
}

async function study(page) {
  await link(page, 'Iniciar jornada').click()
  await visible(heading(page, 'O que é Tarot?'))
  const quiz = page.getByRole('region', { name: 'Exercício' })
  await button(quiz, 'O cão percebe um perigo.').click()
  await visible(quiz.getByText(/Ainda não/))
  assert.equal(await button(quiz, 'Concluir lição').count(), 0)
  await button(quiz, 'Há um cão junto aos pés do viajante.').click()
  await button(quiz, 'Concluir lição').click()
  await page.reload()
  await link(quiz, 'Avançar').click()
  await visible(heading(page, 'A origem dos baralhos'))
  await link(page, 'Fundamentos do Tarot').click()
  await visible(page.getByText('1 de 10 concluídas'))
  await link(page, 'Jornada de estudos').click()
  await visible(page.getByText(/^1 de \d+ lições concluídas$/))
  assert.equal(await link(page, /^Livro [IVX]+ /).count(), 12)
  await link(page, 'Continuar jornada').click()
  await visible(heading(page, 'A origem dos baralhos'))
}

async function library(page) {
  await link(page, 'Início').click()
  await link(page, /Biblioteca de arcanos/).click()
  await visible(page.getByText('78 cartas', { exact: true }))
  await button(page, 'Corte').click()
  await visible(page.getByText('16 cartas', { exact: true }))
  await button(page, 'Maiores').click()
  await page.getByLabel('Buscar carta ou palavra-chave').fill('a forca')
  await button(page, 'A Força').click()
  const detail = dialog(page, 'A Força')
  await visible(heading(detail, 'Anatomia do arcano'))
  await detail.getByRole('img', { name: 'A Força' }).evaluate(img => img.decode())
  await button(detail, 'Favoritar carta').click()
  await button(detail, 'Próxima carta').click()
  await visible(dialog(page, 'O Eremita'))
  await page.keyboard.press('Escape')
  await page.reload()
  await button(page, 'Favoritas').click()
  await visible(page.getByText('1 carta', { exact: true }))
  assert.equal(await button(page, 'Favoritar A Força').getAttribute('aria-pressed'), 'true')
  await button(page, 'Buscar no grimório').click()
  const finder = dialog(page, 'Busca no grimório')
  await finder.getByRole('textbox').fill('origem dos baralhos')
  await link(finder, 'A origem dos baralhos').click()
  await visible(heading(page, 'A origem dos baralhos'))
}

async function daily(page) {
  await link(page, 'Início').click()
  await button(page, 'Carta do dia').click()
  const day = dialog(page, 'Carta do dia')
  await button(day, 'Revelar carta').click()
  await visible(button(day, 'Registrar'))
  const name = await day.getByRole('heading').textContent()
  await page.reload()
  await button(page, 'Carta do dia').click()
  await visible(heading(day, name))
  await button(day, 'Registrar').click()
  const note = dialog(page, 'Anotação')
  assert.equal(await note.getByLabel('Título').inputValue(), 'Carta do dia · ' + name)
  await button(note, 'Salvar registro').click()
}

async function spread(page) {
  const question = 'Como posso organizar meu estudo?'
  await link(page, /Mesa de tiragens/).click()
  await button(page, 'Três cartas').click()
  await page.getByLabel(/Sua pergunta/).fill(question)
  await button(page, 'Embaralhar e distribuir').click()
  await button(page, 'Revelar Desafio').click()
  await button(page, 'Revelar todas').click()
  await button(page, 'Salvar no diário').click()
  const note = dialog(page, 'Anotação')
  assert.equal(await note.getByLabel('Pergunta').inputValue(), question)
  await note.getByLabel('Observações e interpretação').fill('Praticar observação antes de interpretar.')
  await button(note, 'Salvar registro').click()
  await link(page, 'Diário').click()
  await button(page, 'Tiragem').click()
  const entry = button(page, /Como posso organizar meu estudo/)
  await visible(entry)
  const cards = await entry.getByRole('img').evaluateAll(images => images.map(img => img.alt))
  assert.equal(new Set(cards).size, 3)
  await entry.click()
  await note.getByLabel('Revisão posterior').fill('O exercício ajudou.')
  await button(note, 'Salvar registro').click()
  await page.reload()
  await page.getByLabel('Buscar no diário').fill('exercicio ajudou')
  await visible(entry)
}

async function profile(page) {
  await button(page, 'Perfil e preferências').click()
  const modal = dialog(page, 'Perfil e preferências')
  await visible(modal)
  return modal
}

async function exportData(page, modal) {
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    button(modal, 'Exportar').click(),
  ])
  return readFile(await download.path())
}

async function backup(page, browser) {
  const preferences = await profile(page)
  await preferences.getByLabel('Seu nome').fill('Lívia')
  await preferences.getByLabel('Efeitos e animações').uncheck()
  await button(preferences, 'Salvar preferências').click()
  await page.reload()
  await visible(heading(page, 'Diário de Lívia'))
  const bytes = await exportData(page, await profile(page))
  const data = JSON.parse(bytes)
  assert.equal(data.motion, false)
  assert.deepEqual(data.completed, ['0-0'])
  assert.deepEqual(data.favorites, [8])
  assert.equal(data.entries.length, 2)
  assert.equal(data.entries.find(e => e.kind === 'Carta do dia').cards[0], data.daily.index)
  assert.deepEqual(data.entries.find(e => e.kind === 'Tiragem').positions, ['Situação', 'Desafio', 'Conselho'])

  const phone = await open(browser, 390)
  const modal = await profile(phone)
  const upload = buffer => modal.getByLabel('Importar').setInputFiles({
    name: 'copia.json', mimeType: 'application/json', buffer,
  })
  await upload(Buffer.from('{}'))
  await visible(modal.getByRole('alert').filter({ hasText: 'Cópia inválida' }))
  await upload(bytes)
  await button(modal, 'Restaurar').click()
  await visible(link(phone, 'Continuar jornada'))
  await phone.reload()
  assert.deepEqual(JSON.parse(await exportData(phone, await profile(phone))), data)
  await button(modal, 'Fechar').click()
  await link(phone, 'Continuar jornada').click()
  await visible(heading(phone, 'A origem dos baralhos'))
}

const browser = await launch()
try {
  const page = await open(browser, 1440)
  for (const test of [study, library, daily, spread, backup]) {
    await test(page, browser)
    console.log('OK', test.name)
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
