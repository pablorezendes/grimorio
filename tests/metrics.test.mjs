import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, writeFileSync, appendFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createMetrics } from '../server/metrics.mjs'

const blank = { visitors: 0, sample: 0, practice: 0, downloads: 0, transfers: 0, sim: 0, menos: 0, gratis: 0 }

function setup(t) {
  const dir = mkdtempSync(join(tmpdir(), 'grimorio-metrics-'))
  const legacyPath = join(dir, 'votos.log')
  let instant = '2025-01-01T02:59:59Z'
  const now = () => new Date(instant)
  let metrics = createMetrics({ dir, legacyPath, now })
  t.after(() => {
    metrics.close()
    rmSync(dir, { recursive: true, force: true })
  })
  return {
    legacyPath,
    record: (...args) => metrics.record(...args),
    report: days => metrics.report(days),
    at: date => { instant = date },
    reopen() {
      metrics.close()
      metrics = createMetrics({ dir, legacyPath, now })
    },
  }
}

test('os períodos seguem o calendário de São Paulo e preenchem dias sem medições', t => {
  const { report, record, at } = setup(t)
  assert.deepEqual(report(0), {
    started: '2024-12-31', from: '2024-12-31', to: '2024-12-31', days: 0,
    totals: blank, series: [{ date: '2024-12-31', ...blank }], legacy: { sim: 0, menos: 0, gratis: 0 },
  })
  record('a', 'sample')
  at('2025-01-01T03:00:00Z')
  assert.deepEqual(report(1).totals, blank)
  for (const days of [1, 7, 30, 90]) {
    const data = report(days)
    assert.equal(data.days, days)
    assert.equal(data.series.length, days)
    assert.equal(data.series[0].date, data.from)
    assert.equal(data.series.at(-1).date, '2025-01-01')
    assert.deepEqual(data.series[0], { date: data.from, ...blank })
  }
  assert.deepEqual(report(0).series, [
    { date: '2024-12-31', ...blank, visitors: 1, sample: 1 },
    { date: '2025-01-01', ...blank },
  ])
  at('2025-01-06T12:00:00Z')
  assert.equal(report(7).totals.visitors, 1)
  at('2025-01-07T12:00:00Z')
  assert.equal(report(7).totals.visitors, 0)
  assert.equal(report(30).totals.visitors, 1)
  assert.equal(report(0).series.length, 8)
})

test('o mesmo navegador conta uma vez no intervalo e cada entrega de PDF é contabilizada', t => {
  const { record, report, at } = setup(t)
  for (const action of ['visit', 'visit', 'sample', 'sample', 'practice', 'practice', 'download', 'download']) {
    assert.equal(record('a', action), true)
  }
  record('b', 'download')
  record('c', 'sim')
  const first = { ...blank, visitors: 3, sample: 1, practice: 1, downloads: 2, transfers: 3, sim: 1 }
  assert.deepEqual(report(1).totals, first)
  at('2025-01-02T14:00:00Z')
  record('a', 'sample')
  record('a', 'download')
  record('b', 'practice')
  record('d', 'visit')
  const last = { ...blank, visitors: 3, sample: 1, practice: 1, downloads: 1, transfers: 1 }
  assert.deepEqual(report(1).totals, last)
  assert.deepEqual(report(7).totals, { ...first, visitors: 4, practice: 2, transfers: 4 })
  assert.deepEqual(report(0).series, [
    { date: '2024-12-31', ...first },
    { date: '2025-01-01', ...blank },
    { date: '2025-01-02', ...last },
  ])
})

test('o primeiro voto permanece após reiniciar e em períodos seguintes', t => {
  const { record, report, at, reopen } = setup(t)
  assert.equal(record('a', 'sim'), true)
  assert.equal(record('a', 'sim'), false)
  assert.equal(record('a', 'gratis'), false)
  assert.equal(record('b', 'menos'), true)
  assert.equal(record('c', 'gratis'), true)
  record('a', 'download')
  at('2025-04-01T12:00:00Z')
  reopen()
  assert.equal(record('a', 'menos'), false)
  assert.equal(record('a', 'sim'), false)
  assert.equal(record('d', 'sim'), true)
  assert.deepEqual(report(90).totals, { ...blank, visitors: 2, sim: 1 })
  assert.equal(report(0).started, '2024-12-31')
  assert.deepEqual(report(0).totals, { ...blank, visitors: 4, downloads: 1, transfers: 1, sim: 2, menos: 1, gratis: 1 })
})

test('o histórico sem data é conservado à parte e não se duplica em releituras', t => {
  const { record, report, legacyPath, reopen } = setup(t)
  const route = '/interesse/21-dias/1990/'
  writeFileSync(legacyPath, [route + 'sim', route + 'gratis', route + 'sim', route + 'outra',
    '/interesse/21-dias/1590/menos', route + 'sim?x=1', ''].join('\r\n'))
  const original = { sim: 2, menos: 0, gratis: 1 }
  assert.deepEqual(report(1).legacy, original)
  assert.deepEqual(report(7).legacy, original)
  assert.deepEqual(report(0).totals, blank)
  record('a', 'menos')
  appendFileSync(legacyPath, route + 'menos\n')
  const expanded = { ...original, menos: 1 }
  assert.deepEqual(report(1).legacy, expanded)
  reopen()
  assert.deepEqual(report(0).legacy, expanded)
  assert.deepEqual(report(0).totals, { ...blank, visitors: 1, menos: 1 })
  rmSync(legacyPath)
  reopen()
  assert.deepEqual(report(0).legacy, expanded)
})

test('votos sem medição entram na pesquisa do dia sem criar visitantes', t => {
  const { record, report, at, reopen } = setup(t)
  assert.equal(record(null, 'sim'), true)
  assert.equal(record(null, 'sim'), true)
  assert.equal(record(null, 'menos'), true)
  const first = { ...blank, sim: 2, menos: 1 }
  assert.deepEqual(report(1).totals, first)
  at('2025-01-01T03:00:00Z')
  record('a', 'sim')
  record(null, 'sim')
  record(null, 'gratis')
  reopen()
  const last = { ...blank, visitors: 1, sim: 2, gratis: 1 }
  assert.deepEqual(report(1).totals, last)
  assert.deepEqual(report(7).totals, { ...blank, visitors: 1, sim: 4, menos: 1, gratis: 1 })
  assert.deepEqual(report(0).series, [
    { date: '2024-12-31', ...first },
    { date: '2025-01-01', ...last },
  ])
})

test('rejeita parâmetros inválidos antes de persistir uma linha', t => {
  const { record, report } = setup(t)
  assert.throws(() => record('a', 'questions'), TypeError)
  assert.throws(() => record('', 'visit'), TypeError)
  assert.throws(() => record(null, 'visit'), TypeError)
  assert.throws(() => record(null, 'download'), TypeError)
  for (const days of [-1, '7', 2, 365, NaN]) assert.throws(() => report(days), RangeError)
  assert.deepEqual(report(0).totals, blank)
})
