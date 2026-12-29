export type AnswersCount = { sim: number; menos: number; gratis: number }
export type Counts = AnswersCount & {
  visitors: number
  sample: number
  practice: number
  downloads: number
  transfers: number
}
export type Report = {
  started: string
  from: string
  to: string
  days: number
  totals: Counts
  series: (Counts & { date: string })[]
  legacy: AnswersCount
}
