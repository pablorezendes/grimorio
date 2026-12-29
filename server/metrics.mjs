import { mkdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { DatabaseSync } from 'node:sqlite'

const calendar = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit', day: '2-digit',
})
const choices = new Set(['sim', 'menos', 'gratis'])
const events = new Set(['visit', 'sample', 'practice', 'download', ...choices])
const empty = { visitors: 0, sample: 0, practice: 0, downloads: 0, transfers: 0, sim: 0, menos: 0, gratis: 0 }

// A data já está no calendário de São Paulo. Avance dias civis, sem depender
// do fuso da máquina nem da duração de um dia em horário de verão.
function shift(day, n) {
  const date = new Date(day + 'T00:00:00Z')
  date.setUTCDate(date.getUTCDate() + n)
  return date.toISOString().slice(0, 10)
}

const counts = `
  count(*) AS visitors,
  coalesce(sum(sample), 0) AS sample,
  coalesce(sum(practice), 0) AS practice,
  count(*) FILTER (WHERE transfers > 0) AS downloads,
  coalesce(sum(transfers), 0) AS transfers,
  count(*) FILTER (WHERE vote = 'sim') AS sim,
  count(*) FILTER (WHERE vote = 'menos') AS menos,
  count(*) FILTER (WHERE vote = 'gratis') AS gratis`

export function createMetrics({ dir, legacyPath, now = () => new Date() }) {
  mkdirSync(dir, { recursive: true, mode: 0o700 })
  const db = new DatabaseSync(join(dir, 'metrics.sqlite'))
  const today = () => calendar.format(now())
  db.exec(`
    PRAGMA busy_timeout = 5000;
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS history (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      started TEXT NOT NULL,
      bytes INTEGER NOT NULL DEFAULT 0,
      sim INTEGER NOT NULL DEFAULT 0,
      menos INTEGER NOT NULL DEFAULT 0,
      gratis INTEGER NOT NULL DEFAULT 0
    ) STRICT;
    CREATE TABLE IF NOT EXISTS daily (
      date TEXT NOT NULL,
      visitor TEXT NOT NULL,
      sample INTEGER NOT NULL,
      practice INTEGER NOT NULL,
      transfers INTEGER NOT NULL,
      vote TEXT CHECK (vote IN ('sim', 'menos', 'gratis')),
      PRIMARY KEY (date, visitor)
    ) STRICT, WITHOUT ROWID;
    CREATE UNIQUE INDEX IF NOT EXISTS one_response ON daily(visitor) WHERE vote IS NOT NULL;
    CREATE TABLE IF NOT EXISTS anonymous (
      date TEXT PRIMARY KEY,
      sim INTEGER NOT NULL,
      menos INTEGER NOT NULL,
      gratis INTEGER NOT NULL
    ) STRICT, WITHOUT ROWID;
  `)
  db.prepare('INSERT OR IGNORE INTO history (id, started) VALUES (1, ?)').run(today())
  const history = db.prepare('SELECT * FROM history WHERE id = 1')
  const saveLegacy = db.prepare(`
    UPDATE history SET bytes = ?, sim = ?, menos = ?, gratis = ? WHERE id = 1 AND bytes < ?`)

  // O antigo Nginx só gravava a opção. Recontar o arquivo se ele crescer
  // durante a migração evita somar as mesmas linhas a cada reinicialização.
  function importLegacy() {
    if (!legacyPath) return
    const file = statSync(legacyPath, { throwIfNoEntry: false })
    if (!file || file.size <= history.get().bytes) return
    const bytes = readFileSync(legacyPath)
    const answers = { sim: 0, menos: 0, gratis: 0 }
    const lines = /^\/interesse\/21-dias\/1990\/(sim|menos|gratis)$/gm
    for (const [, choice] of bytes.toString('utf8').matchAll(lines)) answers[choice]++
    saveLegacy.run(bytes.length, answers.sim, answers.menos, answers.gratis, bytes.length)
  }
  importLegacy()

  const activity = db.prepare(`
    INSERT INTO daily (date, visitor, sample, practice, transfers) VALUES (?, ?, ?, ?, ?)
    ON CONFLICT(date, visitor) DO UPDATE SET
      sample = max(sample, excluded.sample),
      practice = max(practice, excluded.practice),
      transfers = transfers + excluded.transfers
    WHERE excluded.sample > sample OR excluded.practice > practice OR excluded.transfers > 0`)
  const respond = db.prepare(`
    UPDATE OR IGNORE daily SET vote = ? WHERE date = ? AND visitor = ? AND vote IS NULL`)
  const anonymous = db.prepare(`
    INSERT INTO anonymous (date, sim, menos, gratis) VALUES (?, ?, ?, ?)
    ON CONFLICT(date) DO UPDATE SET
      sim = sim + excluded.sim,
      menos = menos + excluded.menos,
      gratis = gratis + excluded.gratis`)

  function record(visitorId, event) {
    // Sem consentimento de medição, só a resposta voluntária é contada.
    // Nenhum identificador é criado para associá-la a visitas ou downloads.
    if (visitorId === null && choices.has(event)) {
      anonymous.run(today(), Number(event === 'sim'), Number(event === 'menos'), Number(event === 'gratis'))
      return true
    }
    if (typeof visitorId !== 'string' || !visitorId || visitorId.length > 256 || !events.has(event)) {
      throw new TypeError('Evento ou identificador inválido.')
    }
    const day = today()
    activity.run(day, visitorId, Number(event === 'sample'), Number(event === 'practice'), Number(event === 'download'))
    if (!choices.has(event)) return true
    return respond.run(event, day, visitorId).changes === 1
  }

  const byDay = db.prepare(`
    SELECT date, ${counts} FROM daily WHERE date BETWEEN ? AND ? GROUP BY date ORDER BY date`)
  const anonymousByDay = db.prepare('SELECT * FROM anonymous WHERE date BETWEEN ? AND ?')
  // A mesma pessoa pode voltar em dias diferentes. Os totais de navegadores
  // são calculados sobre o período inteiro, sem somar os valores dos dias.
  const byVisitor = db.prepare(`
    SELECT ${counts} FROM (
      SELECT max(sample) AS sample, max(practice) AS practice,
             sum(transfers) AS transfers, max(vote) AS vote
      FROM daily WHERE date BETWEEN ? AND ? GROUP BY visitor
    )`)

  function report(days) {
    if (![0, 1, 7, 30, 90].includes(days)) throw new RangeError('Período inválido.')
    importLegacy()
    const { started, sim, menos, gratis } = history.get()
    const to = today()
    const from = days ? shift(to, 1 - days) : started
    const totals = { ...byVisitor.get(from, to) }
    const recorded = new Map(byDay.all(from, to).map(row => [row.date, row]))
    for (const row of anonymousByDay.all(from, to)) {
      const day = recorded.get(row.date) ?? { ...empty }
      for (const key of choices) {
        totals[key] += row[key]
        day[key] += row[key]
      }
      recorded.set(row.date, day)
    }
    const series = []
    for (let date = from; date <= to; date = shift(date, 1)) {
      series.push({ date, ...(recorded.get(date) ?? empty) })
    }
    return { started, from, to, days, totals, series, legacy: { sim, menos, gratis } }
  }

  return { record, report, close: () => db.close() }
}
