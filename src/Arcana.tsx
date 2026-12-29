import { useState } from 'react'
import { Heart, Search, PenLine, ChevronLeft, ChevronRight, Sun, Moon, Printer, X, Sparkles, Layers, RefreshCw } from 'lucide-react'
import { cards } from './data/cards'
import { useApp, normalize, picture, today, formatDate } from './store'
import { Dialog, Spark, Sigil } from './Visuals'
import { SampleInvite } from './Workbook'

export function SearchBox({value,onChange,placeholder,focus=false}:{value:string;onChange:(s:string)=>void;placeholder:string;focus?:boolean}){
  return <div className="search"><Search size={19}/><input aria-label={placeholder} placeholder={placeholder} value={value} autoFocus={focus} onChange={e=>onChange(e.target.value)}/>{value&&<button aria-label="Limpar busca" onClick={()=>onChange('')}><X size={17}/></button>}</div>
}

export function matches(index:number,term:string){
  const c=cards[index]
  return normalize([c.name,c.number,c.suit,...c.keywords,c.correspondence].join(' ')).includes(normalize(term))
}
export function Arcana(){
  const [filter,select]=useState('Todas')
  const [query,setQuery]=useState('')
  const {data,star,inspect}=useApp()
  const visible=cards.map((_,i)=>i).filter(i=>(
    filter==='Todas'||filter===cards[i].suit||(filter==='Corte'&&i>=22&&(i-22)%14>=10)||
    (filter==='Menores'&&i>=22)||(filter==='Favoritas'&&data.favorites.includes(i))
  ) && matches(i,query))
  return <div className="wrap page">
    <div className="page-head">
      <div><div className="eyebrow"><Spark size={16}/>Rider-Waite-Smith</div><h1>Biblioteca de arcanos</h1>
      <p>Escolha uma carta para investigar seus símbolos e possíveis leituras.</p></div>
      <SearchBox value={query} onChange={setQuery} placeholder="Buscar carta ou palavra-chave"/>
    </div>
    <div className="filters">
      {['Todas','Maiores','Menores','Paus','Copas','Espadas','Ouros','Corte','Favoritas'].map(f=>
        <button key={f} aria-pressed={f===filter} onClick={()=>select(f)}>{f==='Favoritas'&&<Heart size={14}/>}{f}</button>)}
      <span className="push muted">{visible.length} {visible.length===1?'carta':'cartas'}</span>
    </div>
    <div className="arcana-grid">{visible.map(i=><div key={i}>
      <button className="card-open" onClick={()=>inspect(i)}>
        <img loading="lazy" src={picture(i)} alt=""/><h3>{cards[i].name}</h3>
      </button>
      <button className="round heart" aria-pressed={data.favorites.includes(i)} aria-label={'Favoritar '+cards[i].name} onClick={()=>star(i)}><Heart size={16}/></button>
    </div>)}</div>
    {visible.length===0&&<div className="empty"><Heart/>{filter==='Favoritas'&&!data.favorites.length?'Toque no coração de uma carta para guardá-la aqui.':'Nenhuma carta encontrada.'}<button className="link" onClick={()=>{setQuery('');select('Todas')}}>Ver todas as cartas</button></div>}
    <div className="credits">Ilustrações de Pamela Colman Smith para o Tarot Rider-Waite-Smith, publicado em 1909. <a href="https://commons.wikimedia.org/wiki/Category:Rider-Waite-Smith_tarot_deck_(Geldard)" target="_blank" rel="noreferrer">Coleção Geldard</a></div>
  </div>
}

export function CardDetail({index}:{index:number}){
  const card=cards[index]
  const {data,star,write,inspect}=useApp()
  return <Dialog label={card.name} className="detail">
    <div className="detail-layout">
      <div className="specimen">
        <img src={picture(index)} alt={card.name}/>
        <div className="actions">
          <button className="round" aria-label="Carta anterior" onClick={()=>inspect((index+77)%78)}><ChevronLeft size={18}/></button>
          <button className="round heart" aria-pressed={data.favorites.includes(index)} aria-label="Favoritar carta" onClick={()=>star(index)}><Heart size={17}/></button>
          <button className="round" aria-label="Imprimir ficha" onClick={()=>window.print()}><Printer size={17}/></button>
          <button className="round" aria-label="Próxima carta" onClick={()=>inspect((index+1)%78)}><ChevronRight size={18}/></button>
        </div>
      </div>
      <article>
        <div className="eyebrow">{card.suit==='Maiores'?'Arcano maior':card.suit} · {card.number}</div>
        <h2>{card.name}</h2>
        <p className="keywords">{card.keywords.join('  ·  ')}</p>
        <h3>Anatomia do arcano</h3><p>{card.anatomy}</p>
        <p className="correspondence"><strong>Golden Dawn</strong> {card.correspondence}</p>
        <h3>Leituras possíveis</h3>
        <p><b><Sun size={15}/> Luz</b> {card.light}</p><p><b><Moon size={15}/> Sombra</b> {card.shadow}</p>
        <p><b>Relações</b> {card.relationships}</p><p><b>Trabalho</b> {card.work}</p>
        <div className="exercise"><h3>Para refletir</h3><p>{card.reflection}</p>
        <button className="link" onClick={()=>write({kind:'Estudo',title:card.name,cards:[index],body:card.reflection+'\n\n'})}><PenLine size={16}/> Escrever no diário</button></div>
        <small>Imagem de Pamela Colman Smith. <a href="https://en.wikisource.org/wiki/The_Pictorial_Key_to_the_Tarot" target="_blank" rel="noreferrer">Texto de Waite</a> · <a href="https://beltarot.app/en/learn/correspondences" target="_blank" rel="noreferrer">Correspondências herméticas</a>. Leituras autorais.</small>
      </article>
    </div>
  </Dialog>
}

function Back(){
  return <span className="card-back" aria-hidden="true"><span><Spark/><Sigil size={84}/><Spark/></span></span>
}
function Flip({index,show}:{index:number;show:boolean}){
  const [failure,setFailure]=useState<{index:number;retry:string|null}>()
  if(!show)return <span className="flip"><Back/></span>

  // A face visível independe da animação. Em caso de falha, tente outra vez sem o cache.
  const name=cards[index].name
  const original=picture(index)
  const src=failure?.index===index?failure.retry:original
  function recover(){
    const retry=src===original&&!original.startsWith('data:')?original+'?retry='+Date.now():null
    setFailure({index,retry})
  }
  return <span className="flip flipped">
    {src?<img src={src} alt={name} width={504} height={864} onError={recover}/>:
      <span className="card-error" role="status"><Spark size={20}/>{name}<small>Imagem indisponível</small>Abrir ficha</span>}
  </span>
}
function draw(count:number){
  const rest=cards.map((_,i)=>i)
  return Array.from({length:count},()=>rest.splice(Math.floor(Math.random()*rest.length),1)[0])
}

export function Daily(){
  const {data,update,inspect,write}=useApp()
  const day=today()
  const saved=data.daily?.day===day?data.daily.index:null
  const [index]=useState(()=>saved??draw(1)[0])
  const revealed=saved!==null
  const card=cards[index]
  const reveal=()=>update({daily:{day,index}})
  return <Dialog label="Carta do dia" className="daily">
    <div className="eyebrow"><Sun size={16}/>{formatDate(day)}</div>
    <h2>{revealed?card.name:'Carta do dia'}</h2>
    <button className="draw-card" aria-label={revealed?'Ver ficha da carta':'Virar carta'} onClick={revealed?()=>inspect(index):reveal}><Flip index={index} show={revealed}/></button>
    {revealed?<div className="appear">
      <p className="keywords">{card.keywords.join(' · ')}</p>
      <p>{card.reflection}</p>
      <div className="actions"><button className="btn primary" onClick={()=>write({kind:'Carta do dia',title:'Carta do dia · '+card.name,cards:[index],body:card.reflection+'\n\n'})}><PenLine size={16}/> Registrar</button>
      <button className="btn" onClick={()=>inspect(index)}>Ver ficha</button></div>
    </div>:<>
      <p>Respire fundo e pense no que gostaria de observar hoje. A carta ficará com você até o fim do dia.</p>
      <button className="btn primary" onClick={reveal}><Sparkles size={17}/> Revelar carta</button></>}
  </Dialog>
}

const spreads=[
  {name:'Uma carta',positions:['Foco'],hint:'O que merece minha atenção hoje?'},
  {name:'Três cartas',positions:['Situação','Desafio','Conselho'],hint:'Como posso lidar com esta situação?'},
  {name:'Dois caminhos',positions:['Caminho A','Caminho B','Ponto em comum'],hint:'O que posso aprender com cada escolha?'},
]
export function Readings(){
  const {inspect,setModal,write,table,setTable}=useApp()
  const {method,question:q,dealt,open}=table
  const patch=(changes:Partial<typeof table>)=>setTable(current=>({...current,...changes}))
  const spread=spreads[method]
  const complete=open.length===spread.positions.length
  return <div className="wrap page table-page">
    <div className="page-head"><div><div className="eyebrow"><Spark size={16}/>Prática de leitura</div>
      <h1>Mesa de tiragens</h1><p>Experimente uma pergunta aberta e observe como as cartas conversam.</p></div>
      <button className="btn" onClick={()=>setModal({type:'day'})}><Sun size={18}/>Carta do dia</button>
    </div>
    <div className="reading-table panel">
      <div className="filters">{spreads.map((s,i)=><button key={s.name} aria-pressed={i===method} onClick={()=>{if(i!==method)patch({method:i,dealt:[],open:[]})}}>{s.name}</button>)}</div>
      {dealt.length?<h2>{q.trim()||spread.hint}</h2>:
        <label>Sua pergunta <span className="muted">(opcional)</span><input value={q} maxLength={160} placeholder={spread.hint} onChange={e=>patch({question:e.target.value})}/></label>}
      <div className="layout-spread">
        {spread.positions.map((pos,k)=>{
          const shown=open.includes(k)
          return <div key={pos}>
            <span>{pos}</span>
            <button className="draw-card" disabled={!dealt.length} aria-label={(shown?'Estudar ':'Revelar ')+pos} onClick={()=>shown?inspect(dealt[k]):patch({open:[...open,k]})}>
              {dealt.length?<Flip index={dealt[k]} show={shown}/>:<Back/>}
            </button>
            {shown&&<div className="appear"><h3>{cards[dealt[k]].name}</h3><p>{cards[dealt[k]].keywords.join(' · ')}</p></div>}
          </div>
        })}
      </div>
      <div className="actions">{!dealt.length?
        <button className="btn primary" onClick={()=>patch({dealt:draw(spread.positions.length)})}><Layers size={18}/>Embaralhar e distribuir</button>:
        <>{complete?
          <button className="btn primary" onClick={()=>write({kind:'Tiragem',title:q.trim()||spread.hint,cards:dealt,positions:spread.positions})}><PenLine size={17}/>Salvar no diário</button>:
          <button className="btn primary" onClick={()=>patch({open:dealt.map((_,i)=>i)})}><Sparkles size={17}/>{spread.positions.length===1?'Revelar carta':'Revelar todas'}</button>}
          <button className="btn" onClick={()=>patch({open:[],dealt:[],question:''})}><RefreshCw size={16}/>Nova tiragem</button></>}
      </div>
      {dealt.length>0&&<p className="muted">{complete?'Toque em uma carta para estudar sua ficha.':'Escolha uma carta para virá-la.'}</p>}
    </div>
    {complete&&<SampleInvite origin="tiragens"/>}
  </div>
}
