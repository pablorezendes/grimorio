import { useId, useState } from 'react'
import { ChevronLeft, ChevronRight, Sparkles } from 'lucide-react'
import type { Report } from './types'
import './charts.css'

const metrics = [
  { key: 'visitors', label: 'Visitantes', color: 'var(--teal)' },
  { key: 'downloads', label: 'Baixaram', color: 'var(--charts-lilac)' },
  { key: 'sim', label: 'Pagariam', color: 'var(--gold)' },
] as const
const answers = [
  { key: 'sim', label: 'Sim, eu pagaria', color: 'var(--gold)' },
  { key: 'menos', label: 'Só por menos', color: 'var(--charts-lilac)' },
  { key: 'gratis', label: 'Prefiro o gratuito', color: 'var(--teal)' },
] as const

type Day = Report['series'][number]
type Metric = typeof metrics[number]['key']
const number = new Intl.NumberFormat('pt-BR')
const compact = new Intl.NumberFormat('pt-BR', { notation: 'compact', maximumFractionDigits: 1 })
const display = (count: number) => (count >= 100000 ? compact : number).format(count)
const percentage = new Intl.NumberFormat('pt-BR', { style: 'percent', maximumFractionDigits: 1 })
const date = new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })
const shortDate = (iso: string) => iso.slice(8) + '/' + iso.slice(5, 7)

function scale(max: number) {
  const power = 10 ** Math.floor(Math.log10(Math.max(max / 4, 1)))
  const step = [1, 2, 2.5, 5, 10].map(n => n * power).find(n => Number.isInteger(n) && n * 4 >= max) ?? power * 10
  const count = Math.max(2, Math.ceil(max / step))
  return { top: count * step, lines: Array.from({ length: count + 1 }, (_, i) => (count - i) * step) }
}

function labels(days: Day[], max: number) {
  const count = Math.min(max, days.length)
  return Array.from({ length: count }, (_, i) => {
    const index = Math.round(i * (days.length - 1) / (count - 1))
    return <span key={index} style={{ left: index * 100 / (days.length - 1) + '%' }}>{shortDate(days[index].date)}</span>
  })
}

export function Trends({ report }: { report: Report }) {
  // Antes do início da medição um dia sem registro não equivale a zero.
  const days = report.series.filter(day => day.date >= report.started)
  return <TrendPlot key={report.from + report.to} days={days}/>
}

function TrendPlot({ days }: { days: Day[] }) {
  const id = useId()
  const [selected, select] = useState<number | null>(null)
  const [hidden, hide] = useState<Metric[]>([])
  const visible = metrics.filter(metric => !hidden.includes(metric.key))
  const last = days.length - 1
  const current = Math.min(selected ?? last, last)
  const day = days[current]
  const active = days.some(row => metrics.some(m => row[m.key] > 0))
  const many = last > 0
  const { top, lines } = scale(days.reduce((max, row) => Math.max(max, ...visible.map(m => row[m.key])), 0))
  const x = (i: number) => i * 100 / last
  const y = (value: number) => 100 - value * 100 / top
  const spoken = day && [date.format(new Date(day.date)), ...metrics.map(m => m.label + ' ' + number.format(day[m.key]))].join(', ')

  return <div className="charts charts-trends">
    <div className="charts-heading">
      <h2>Atividade diária</h2>
      {day && <div className="charts-calendar">
        {many && <button type="button" aria-label="Dia anterior" disabled={current === 0} onClick={() => select(current - 1)}><ChevronLeft size={16}/></button>}
        <time dateTime={day.date} aria-live="polite">{date.format(new Date(day.date))}</time>
        {many && <button type="button" aria-label="Próximo dia" disabled={current === last} onClick={() => select(current + 1)}><ChevronRight size={16}/></button>}
      </div>}
    </div>
    <div className="charts-metrics" role="group" aria-label="Indicadores do dia selecionado">
      {metrics.map(({ key, label, color }) => {
        const shown = !hidden.includes(key)
        const locked = shown && visible.length === 1
        return <button key={key} type="button" aria-pressed={shown} disabled={!many || !active || locked}
          title={!many || !active ? undefined : locked ? 'Mantenha pelo menos um indicador visível' : (shown ? 'Ocultar ' : 'Mostrar ') + label.toLowerCase()}
          onClick={() => hide(shown ? [...hidden, key] : hidden.filter(k => k !== key))}>
          <span><i className="charts-dot" style={{ color }}/>{label}</span>
          <strong title={day && number.format(day[key])}>{day ? display(day[key]) : '—'}</strong>
        </button>
      })}
    </div>
    {!active ? <div className="charts-empty">
      <Sparkles size={24}/><p>Ainda não há visitas neste período.</p>
    </div> : <div className="charts-area">
      <div className="charts-axis" aria-hidden="true">{lines.map(n => <span key={n}>{display(n)}</span>)}</div>
      <div className="charts-plot">
        {lines.map(n => <i className="charts-grid" key={n} style={{ top: y(n) + '%' }}/>)}
        {many ? <>
          <svg className="charts-graph" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            {visible.map(({ key, color }) => {
              const path = days.map((row, i) => (i ? 'L' : 'M') + x(i) + ' ' + y(row[key])).join(' ')
              const gradient = id + key
              return <g key={key}>
                <defs><linearGradient id={gradient} x2="0" y2="1">
                  <stop stopColor={color} stopOpacity=".21"/><stop offset="1" stopColor={color} stopOpacity=".01"/>
                </linearGradient></defs>
                <path d={path + ' L100 100 L0 100Z'} fill={'url(#' + gradient + ')'}/>
                <path d={path} stroke={color} strokeWidth="2" strokeLinejoin="round" vectorEffect="non-scaling-stroke" fill="none"/>
              </g>
            })}
          </svg>
          <i className="charts-cursor" style={{ left: x(current) + '%' }}/>
          <svg className="charts-graph" aria-hidden="true">
            {visible.map(({ key, color }) => <g key={key}>
              {days.length <= 14 && days.map((row, i) => <circle key={row.date} cx={x(i)+'%'} cy={y(row[key])+'%'} r="2.5" fill={color}/>)}
              <circle cx={x(current)+'%'} cy={y(day[key])+'%'} r="5" fill={color} stroke="var(--panel)" strokeWidth="2"/>
            </g>)}
          </svg>
          <div className="charts-dates" aria-hidden="true">{labels(days, 7)}</div>
          <div className="charts-dates charts-narrow" aria-hidden="true">{labels(days, 3)}</div>
          <input className="charts-range" type="range" min={0} max={last} value={current}
            aria-label="Consultar atividade por dia" aria-valuetext={spoken}
            onChange={e => select(e.currentTarget.valueAsNumber)}
            onPointerMove={e => {
              if (e.pointerType !== 'mouse') return
              const box = e.currentTarget.getBoundingClientRect()
              select(Math.max(0, Math.min(last, Math.round(last * (e.clientX - box.left) / box.width))))
            }}/>
        </> : <div className="charts-bars" aria-hidden="true">
          {metrics.map(({ key, label, color }) => <div key={key}>
            <i style={{ color, height: day[key] * 100 / top + '%' }}/><span>{label}</span>
          </div>)}
        </div>}
      </div>
    </div>}
  </div>
}

export function Answers({ report }: { report: Report }) {
  const legacy = report.days === 0 ? report.legacy : null
  const prior = legacy ? legacy.sim + legacy.menos + legacy.gratis : 0
  const values = answers.map(item => report.totals[item.key] + (legacy?.[item.key] ?? 0))
  const total = values.reduce((sum, count) => sum + count, 0)
  const [choice, choose] = useState<number | null>(null)
  const selected = choice !== null && values[choice] ? choice : null
  return <div className="charts charts-answers">
    <h2>Interesse no preço</h2>
    <p>{!total ? 'Nenhuma resposta neste período.' : 'Quem pagaria R$ 19,90 pelo caderno?'}</p>
    <div className="charts-ring" aria-hidden="true">
      <svg viewBox="0 0 150 150">
        <circle cx="75" cy="75" r="72" fill="none" stroke="var(--line)" strokeDasharray="1 6"/>
        <g fill="none" strokeWidth="13" transform="rotate(-90 75 75)">
          <circle cx="75" cy="75" r="58" stroke="var(--line)"/>
          {answers.map(({ key, color }, i) => {
            if (!values[i]) return null
            const part = values[i] / total * 100
            const gap = part === 100 ? 0 : Math.min(part / 4, 0.9)
            const start = values.slice(0, i).reduce((sum, n) => sum + n, 0) / total * 100
            return <circle key={key} cx="75" cy="75" r="58" pathLength="100" stroke={color}
              strokeDasharray={(part - gap) + ' 100'} strokeDashoffset={-start - gap / 2}
              opacity={selected === null || selected === i ? 1 : 0.24}/>
          })}
        </g>
      </svg>
      <div>
        <strong title={number.format(total)} style={{ color: selected === null ? undefined : answers[selected].color }}>
          {selected === null ? display(total) : percentage.format(values[selected] / total)}
        </strong>
        <span>{selected === null ? (total === 1 ? 'resposta' : 'respostas') : answers[selected].label}</span>
      </div>
    </div>
    <div className="charts-options" role="group" aria-label="Respostas sobre o valor de R$ 19,90">
      {answers.map(({ key, label, color }, i) => <button type="button" key={key} aria-pressed={selected === i}
        disabled={!values[i]} onClick={() => choose(selected === i ? null : i)}>
        <i className="charts-dot" style={{ color }}/><span>{label}</span>
        <b>{number.format(values[i])}</b><span>{total ? percentage.format(values[i] / total) : '—'}</span>
      </button>)}
    </div>
    {prior > 0 && <small>Inclui {prior === 1 ? '1 resposta anterior' : number.format(prior) + ' respostas anteriores'} sem data.</small>}
  </div>
}
