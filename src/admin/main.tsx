import { useEffect, useRef, useState, type FormEvent } from 'react'
import { createRoot } from 'react-dom/client'
import {
  ArrowRight, ArrowUpRight, ChevronDown, Download, Eye, EyeOff, FileDown, Heart,
  Info, KeyRound, LoaderCircle, LogOut, MessageCircle, RefreshCw, UsersRound,
} from 'lucide-react'
import { Sigil, Spark } from '../Visuals'
import { Trends, Answers } from './Charts'
import type { AnswersCount, Report } from './types'
import './admin.css'

const periods = [[1,'Hoje'],[7,'7 dias'],[30,'30 dias'],[90,'90 dias'],[0,'Tudo']] as const
const number = (value:number) => value.toLocaleString('pt-BR')
const ratio = (part:number,total:number) => total
  ? (part/total).toLocaleString('pt-BR',{style:'percent',maximumFractionDigits:1}) : '—'
const br = (iso:string) => iso.split('-').reverse().join('/')
const time = new Intl.DateTimeFormat('pt-BR',{timeZone:'America/Sao_Paulo',hour:'2-digit',minute:'2-digit'})
const totalVotes = (values:AnswersCount) => values.sim + values.menos + values.gratis
const firstDay = (r:Report) => r.from < r.started ? r.started : r.from

function summary(r:Report) {
  const {sim,menos,gratis} = r.totals
  return r.days ? {sim,menos,gratis} : {
    sim:sim+r.legacy.sim, menos:menos+r.legacy.menos, gratis:gratis+r.legacy.gratis
  }
}

function exportCsv(report:Report) {
  const lines = [
    ['Dia (Brasília)','Visitantes distintos','Abriram o caderno','Iniciaram o dia 1','Baixaram a amostra','Envios do PDF','Pagariam R$ 19,90','Só por menos','Preferem grátis'],
    ...report.series.filter(d=>d.date>=report.started).map(d=>[br(d.date),d.visitors,d.sample,d.practice,d.downloads,d.transfers,d.sim,d.menos,d.gratis])
  ]
  const old = report.legacy
  if (!report.days && totalVotes(old)) lines.push(['Sem data','','','','','',old.sim,old.menos,old.gratis])
  const t=report.totals, votes=summary(report)
  lines.push(['Total do período',t.visitors,t.sample,t.practice,t.downloads,t.transfers,votes.sim,votes.menos,votes.gratis])
  const link = document.createElement('a')
  link.href=URL.createObjectURL(new Blob(['\uFEFF'+lines.map(l=>l.join(';')).join('\r\n')],{type:'text/csv;charset=utf-8'}))
  link.download='Tarot-da-Jhu-'+firstDay(report)+'-a-'+report.to+'.csv'
  link.click()
  setTimeout(()=>URL.revokeObjectURL(link.href),3000)
}

async function api(path:string, data?:object) {
  return fetch('/api/admin/'+path,{
    method:data?'POST':'GET',
    headers:{'X-Grimorio':'painel',...(data?{'Content-Type':'application/json'}:{})},
    body:data?JSON.stringify(data):undefined,
    cache:'no-store', credentials:'same-origin', signal:AbortSignal.timeout(12000),
  })
}

function Login({onLogin,expired}:{onLogin:()=>void;expired:boolean}){
  const [show,reveal]=useState(false)
  const [error,warn]=useState(expired?'Sua sessão terminou. Entre novamente.':'')
  const [busy,wait]=useState(false)
  async function submit(event:FormEvent<HTMLFormElement>){
    event.preventDefault()
    const key=String(new FormData(event.currentTarget).get('key')).trim()
    if(!key||busy)return
    warn('')
    wait(true)
    try {
      const response=await api('entrar',{key})
      if(response.status===204)return onLogin()
      if(response.status===401)warn('Chave inválida. Confira se copiou a chave inteira.')
      else if(response.status===429)warn('Muitas tentativas. Aguarde um minuto e tente outra vez.')
      else warn('Painel indisponível no momento. Tente novamente.')
    } catch { warn('Não foi possível conectar. Confira sua conexão e tente de novo.') }
    finally { wait(false) }
  }
  return <main className="gate">
    <div className="orbits" aria-hidden="true"><i/><i/><i/><Spark size={16}/><Spark size={22}/><Spark size={12}/></div>
    <section className="gate-box reveal">
      <div className="identity"><Sigil size={62}/>Tarot da Jhu</div>
      <div className="divider"><Spark size={13}/></div>
      <h1>Painel de resultados</h1>
      <p>Área exclusiva da administração</p>
      <form method="post" onSubmit={submit}>
        <label htmlFor="key">Chave de acesso</label>
        <div className="field"><KeyRound size={18}/>
          <input id="key" name="key" type={show?'text':'password'} required autoComplete="current-password"
            autoCapitalize="none" spellCheck={false} maxLength={100} placeholder="Cole sua chave aqui"/>
          <button type="button" onClick={()=>reveal(!show)} aria-label={show?'Ocultar chave':'Mostrar chave'}>{show?<EyeOff size={19}/>:<Eye size={19}/>}</button>
        </div>
        {error&&<p className="error" role="alert">{error}</p>}
        <button className="primary" disabled={busy}>{busy?'Entrando…':'Entrar no painel'}<ArrowRight size={18}/></button>
      </form>
      <a href="/">Voltar ao grimório <ArrowUpRight size={15}/></a>
    </section>
  </main>
}

function Highlights({r}:{r:Report}) {
  const {visitors,downloads,transfers}=r.totals
  const votes=summary(r), responses=totalVotes(votes)
  const items=[
    {icon:UsersRound,title:'Visitantes únicos',count:visitors,detail:'Por navegador no período',color:'mint'},
    {icon:FileDown,title:'Baixaram a amostra',count:downloads,detail: number(transfers)+(transfers===1?' download no total':' downloads no total'),color:'lilac'},
    {icon:MessageCircle,title:'Respostas à pesquisa',count:responses,detail:'Todas as opções de preço',color:'blue'},
    {icon:Heart,title:'Pagariam R$ 19,90',count:votes.sim,detail:responses?ratio(votes.sim,responses)+' de quem respondeu':'Sem respostas até agora',color:'honey'}
  ]
  return <section className="kpis" aria-label="Resumo do período">
    {items.map(({icon:Icon,title,count,detail,color})=><article className={'tile '+color} key={title}>
      <h2><Icon size={19}/>{title}</h2>
      <strong>{number(count)}</strong><p>{detail}</p>
    </article>)}
  </section>
}

function Sample({r}:{r:Report}){
  const {visitors,sample,practice,downloads}=r.totals
  return <section className="product tile">
    <div className="product-heading">
      <img src="/art/capa.webp" alt=""/>
      <div><div className="overline">Amostra gratuita</div><h2>21 dias de Tarot</h2>
      <p>Participação entre os visitantes</p></div>
    </div>
    <div className="progress-list">
      {([['Abriram o caderno',sample],['Iniciaram o dia 1',practice],['Baixaram o PDF',downloads]] as const).map(([label,count])=>
        <div key={label}><div className="bar-label">{label} <b>{number(count)}</b><span>{ratio(count,visitors)}</span></div>
          <div className="bar"><i style={{width:(visitors?100*count/visitors:0)+'%'}}/></div>
        </div>)}
    </div>
  </section>
}

function Details({r}:{r:Report}) {
  const legacy=totalVotes(r.legacy)
  return <>
    <details className="tile details">
      <summary>Dados por dia <ChevronDown size={18}/></summary>
      <div className="table-scroll" tabIndex={0}>
        <table><thead><tr>{['Data','Visitantes','Caderno','Dia 1','Baixaram','Downloads','Sim','Por menos','Grátis'].map(t=><th key={t}>{t}</th>)}</tr></thead>
          <tbody>{r.series.filter(d=>d.date>=r.started).reverse().map(d=>
            <tr key={d.date}><th scope="row">{br(d.date)}</th>{[d.visitors,d.sample,d.practice,d.downloads,d.transfers,d.sim,d.menos,d.gratis].map((n,i)=><td key={i}>{number(n)}</td>)}</tr>)}
            {!r.days&&legacy>0&&<tr><th scope="row">Sem data</th><td colSpan={5}>—</td><td>{r.legacy.sim}</td><td>{r.legacy.menos}</td><td>{r.legacy.gratis}</td></tr>}
          </tbody>
        </table>
      </div>
    </details>
    <details className="details how">
      <summary><Info size={16}/> Como ler os números <ChevronDown size={16}/></summary>
      <p>O acompanhamento diário começou em {br(r.started)}, no horário de Brasília. Um mesmo navegador conta uma vez no período, mesmo que apareça em vários dias. Trocar de aparelho ou limpar cookies pode gerar outra visita. Quem desativa a medição fica fora das métricas de navegação.</p>
      <p>“Baixaram” conta navegadores distintos. “Downloads” inclui repetições e mede envios do PDF pelo site. Não é possível confirmar se o arquivo foi salvo ou lido. A prática online e o PDF são independentes.</p>
      <p>O percentual de interesse considera só as respostas voluntárias. Quem desativou a medição pode responder sem vincular a escolha a uma visita. A pesquisa não gera pedidos nem confirma vendas.</p>
      {legacy>0&&<p>Há {legacy} respostas anteriores sem data. Elas entram apenas em “Tudo”, fora dos gráficos diários.</p>}
    </details>
  </>
}

function App(){
  const [r,setReport]=useState<Report>()
  const [state,setState]=useState<'loading'|'login'|'dashboard'|'failure'>('loading')
  const [busy,setBusy]=useState(false)
  const [error,warn]=useState('')
  const [updated,setUpdated]=useState<Date>()
  const requestId=useRef(0)
  const seen=useRef(false)
  const period=useRef(0)
  const signingOut=useRef(false)

  async function load(days=period.current) {
    if (signingOut.current) return
    const id=++requestId.current
    setBusy(true)
    try {
      const response=await api('resumo?dias='+days)
      if(id!==requestId.current)return
      if(response.status===401){setReport(undefined);setState('login');return}
      if(response.status!==200)throw Error()
      const report:Report=await response.json()
      if(report.days!==days || !report.totals || !Array.isArray(report.series))throw Error()
      if(id!==requestId.current)return
      period.current=days
      setReport(report)
      setState('dashboard')
      seen.current=true
      setUpdated(new Date())
      warn('')
    } catch {
      if(id!==requestId.current)return
      if(!seen.current||!r)setState('failure')
      warn('Não foi possível atualizar. Confira sua conexão e tente novamente.')
    } finally {if(id===requestId.current)setBusy(false)}
  }

  async function logout(){
    signingOut.current=true
    requestId.current++
    setBusy(true)
    try {
      const response=await api('sair',{})
      if(response.status!==204)throw Error()
      seen.current=false
      setReport(undefined)
      setState('login')
      period.current=0
      warn('')
    } catch {warn('Não foi possível encerrar a sessão. Tente sair novamente.')}
    finally {signingOut.current=false;setBusy(false)}
  }
  useEffect(()=>{void load()},[])
  useEffect(()=>{
    if(state!=='dashboard')return
    const refresh=()=>{if(document.visibilityState==='visible')void load()}
    const timer=window.setInterval(refresh,60000)
    document.addEventListener('visibilitychange',refresh)
    window.addEventListener('pageshow',refresh)
    return ()=>{
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange',refresh)
      window.removeEventListener('pageshow',refresh)
    }
  },[state])
  if(state==='login')return <Login expired={seen.current} onLogin={()=>{setState('loading');void load()}}/>
  if(!r)return <main className="loading"><Sigil/>{state==='failure'?<><p role="alert">{error}</p><button className="action" onClick={()=>load()}>Tentar novamente</button></>:<p role="status">Carregando painel…</p>}</main>
  const from=firstDay(r)
  return <>
    <header><div className="max topline">
      <div className="identity"><Sigil size={42}/>Tarot da Jhu</div>
      <span className="admin-tag">Administração</span>
      <a href="/" target="_blank" rel="noopener">Ver grimório <ArrowUpRight size={16}/></a>
      <button onClick={logout}><LogOut size={17}/>Sair</button>
    </div></header>
    <main className="max board">
      <div className="title-row">
        <div><div className="overline"><Spark size={13}/>Grimório interativo</div><h1>Visão geral</h1></div>
        <div className="actions">
          <button className="action refresh" disabled={busy} title="Atualizar" aria-label="Atualizar" onClick={()=>load()}>{busy?<LoaderCircle className="spin" size={17}/>:<RefreshCw size={17}/>}</button>
          <button className="action" onClick={()=>exportCsv(r)}><Download size={17}/>Exportar CSV</button>
        </div>
      </div>
      <div className="tools">
        <div className="filters" role="group" aria-label="Período">
          {periods.map(([days,name])=><button key={days} aria-pressed={r.days===days} onClick={()=>load(days)}>{name}</button>)}
        </div>
        <p className="status">{br(from)}{from!==r.to?' a '+br(r.to):''}<span>·</span>Atualizado às {updated&&time.format(updated)} <span> (Brasília)</span></p>
      </div>
      {error&&<div role="alert" className="error">{error}</div>}
      <div className="results reveal" key={r.days}>
        <Highlights r={r}/>
        <div className="graphs"><article className="tile"><Trends report={r}/></article><article className="tile"><Answers report={r}/></article></div>
        <Sample r={r}/>
        <Details r={r}/>
      </div>
    </main>
  </>
}

createRoot(document.getElementById('root')!).render(<App/>)
