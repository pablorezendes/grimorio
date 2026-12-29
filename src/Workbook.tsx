import { useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, BookOpen, Check, Download, Feather, Share2 } from 'lucide-react'
import { Spark } from './Visuals'
import { asset, newEntry, picture, useApp } from './store'

const sampleUrl='https://grimorio.tarotdajhu.com.br/#/caderno'
const pdf=window.offlineAssets?.['amostra.pdf']||'./amostra.pdf?v=1'
const pollKey='tarot-da-jhu.interesse.21-dias.1990'
const options=[
  ['sim','Sim, eu pagaria'],
  ['menos','Só por menos'],
  ['gratis','Prefiro o gratuito']
]

function Interest(){
  const [status,setStatus]=useState<'ready'|'busy'|'done'|'error'>(()=>{
    try{return localStorage.getItem(pollKey)?'done':'ready'}catch{return 'ready'}
  })
  // A response contains only a fixed choice. No question, notes or profile data leave the app.
  async function vote(id:string){
    if(status==='busy')return
    setStatus('busy')
    try{
      const response=await fetch('./interesse/21-dias/1990/'+id,{
        method:'POST',headers:{'X-Grimorio':'caderno'},credentials:'omit',
        referrerPolicy:'no-referrer',signal:AbortSignal.timeout(9000),
      })
      if(response.status!==204)throw Error('Resposta não registrada')
      try{localStorage.setItem(pollKey,'1')}catch{/* Storage is optional. */}
      setStatus('done')
    }catch{setStatus('error')}
  }
  if(location.protocol==='file:')return null
  return <section className="interest" aria-label="Pesquisa opcional">
    {status==='done'?<p role="status"><Check size={17}/> Obrigada pela resposta! Você pode repetir a prática quando quiser.</p>:<>
      <div className="eyebrow"><Spark size={15}/>Pesquisa opcional</div>
      <h2>Você pagaria R$ 19,90 uma única vez pelas 21 práticas?</h2>
      <p>Estamos testando o preço do caderno completo. Sua resposta não gera pedido nem cobrança.</p>
      <div className="actions">{options.map(([id,name])=><button key={id} className="btn" disabled={status==='busy'} onClick={()=>vote(id)}>{name}</button>)}</div>
      <small role="status">{status==='error'?'A resposta não foi registrada. Tente novamente quando estiver online.':status==='busy'?'Registrando sua resposta…':'Só a opção escolhida vai para a pesquisa. Sua anotação fica neste navegador.'}</small>
    </>}
  </section>
}

export function SampleInvite({origin}:{origin:'tiragens'|'inicio'}){
  return <aside className="sample-invite appear">
    <img src={asset('art/capa.webp')} alt="" loading="lazy"/>
    <div>
      <div className="eyebrow">Caderno de prática <Spark size={10}/> Amostra grátis</div>
      <h2>{origin==='tiragens'?'Uma carta, duas interpretações':'21 dias de Tarot'}</h2>
      <p>{origin==='tiragens'?'Treine seu olhar com O Louco. Sua tiragem continua aqui enquanto você pratica.':'Experimente a primeira atividade e descubra como um gesto muda a leitura de uma carta.'}</p>
    </div>
    <a className="btn" href="#/caderno">Experimentar grátis<ArrowRight size={17}/></a>
  </aside>
}

const views=[
  ['Convite','O viajante olha para o alto e o cão salta ao lado dele. Se for um convite, os dois podem estar prestes a explorar um caminho novo. Que detalhe sugere entusiasmo?'],
  ['Alerta','O pé do viajante já se aproxima da borda. Se for um alerta, o cão talvez tente fazê-lo olhar para o chão. O que ele pode perceber se parar um instante?']
]
const question='O que muda se o latido for um convite em vez de um alerta?'
function Trial(){
  const {inspect,update,data,say}=useApp()
  const [view,setView]=useState<number|null>(null)
  const [note,setNote]=useState('')
  const [savedId,setSavedId]=useState('')
  const [lastSaved,setLastSaved]=useState('')
  const saved=!!savedId&&note.trim()===lastSaved
  function record(){
    if(!note.trim()||saved)return
    const entry=newEntry({kind:'Estudo',title:'Dia 1 · O salto do cão',cards:[0],body:question+'\n\n'+note.trim()})
    const existing=data.entries.find(e=>e.id===savedId)
    if(existing)entry.id=existing.id
    update({entries:[entry,...data.entries.filter(e=>e.id!==entry.id)]})
    setLastSaved(note.trim())
    setSavedId(entry.id)
    say('Prática registrada no diário.')
  }
  return <div className="trial" id="dia-1">
    <button className="trial-card" aria-label="Examinar O Louco" onClick={()=>inspect(0)}>
      <img src={picture(0)} alt="O Louco, um viajante e um cão à beira do precipício"/>
      <span>0 · O Louco</span>
    </button>
    <div>
      <div className="eyebrow">Dia 1 <Spark size={12}/> Observar</div>
      <h2>O salto do cão</h2>
      <p>Um cão salta junto aos pés do viajante. Imagine que você ouve o latido. Qual é sua primeira impressão?</p>
      <div className="filters">{views.map(([label],i)=><button key={i} aria-pressed={view===i} onClick={()=>setView(i)}>{label}</button>)}</div>
      <p className="example" aria-live="polite">{view===null?'Escolha uma hipótese e depois experimente a outra. A cena é a mesma. O que muda no seu olhar?':views[view][1]}</p>
      <label>{question}
        <textarea rows={3} maxLength={3000} value={note} onChange={e=>setNote(e.target.value)} placeholder="Na primeira vez que olhei, percebi…"/>
      </label>
      <div className="actions">
        <button className="btn primary" disabled={!note.trim()||saved} onClick={record}>
          {saved?<Check size={16}/>:<Feather size={16}/>}{saved?'Salvo no diário':savedId?'Atualizar anotação':'Salvar no diário'}
        </button>
        {saved&&<a className="link" href="#/diario">Ver anotação <ArrowRight size={16}/></a>}
      </div>
    </div>
  </div>
}

export function Workbook(){
  const {table,say}=useApp()
  const sample=useRef<HTMLElement>(null)
  const [shareUrl,showUrl]=useState(false)
  const [started,start]=useState(false)
  const [downloaded,download]=useState(false)
  async function share(){
    try{
      if(navigator.share)await navigator.share({title:'21 dias de Tarot · Amostra gratuita',url:sampleUrl})
      else {await navigator.clipboard.writeText(sampleUrl);say('Link da amostra copiado.')}
    }catch(e){if(!(e instanceof Error&&e.name==='AbortError'))showUrl(true)}
  }
  function begin(){
    start(true)
    requestAnimationFrame(()=>{
      sample.current?.focus({preventScroll:true})
      sample.current?.scrollIntoView({block:'start'})
    })
  }
  return <div className="wrap page workbook">
    <div className="lesson-tools">
      <a className="back" href={table.dealt.length?'#/tiragens':'#/inicio'}><ArrowLeft size={16}/>{table.dealt.length?'Voltar à tiragem':'Início'}</a>
      <button className="link" onClick={share}><Share2 size={16}/>Compartilhar amostra</button>
    </div>
    {shareUrl&&<input className="share-url" aria-label="Link da amostra" readOnly value={sampleUrl} onFocus={e=>e.target.select()}/>}
    <section className="workbook-hero panel">
      <div className="book-scene"><img src={asset('art/capa.webp')} alt="Capa do caderno de prática 21 dias de Tarot"/></div>
      <div className="workbook-intro">
        <div className="eyebrow"><Spark size={16}/>Caderno de prática</div>
        <h1>21 dias de <em>Tarot</em></h1>
        <p>Como transformar o que você vê em uma leitura? Comece com uma carta, compare duas interpretações e escreva a sua.</p>
        <div className="actions">
          <button className="btn primary" onClick={begin}><BookOpen size={18}/>{started?'Voltar à prática':'Praticar o dia 1'}</button>
          <a className="btn" href={pdf} download="Tarot-da-Jhu-Amostra.pdf" onClick={()=>download(true)}><Download size={18}/>Baixar amostra</a>
        </div>
        <small>Primeiro dia gratuito · Sem cadastro · PDF para preencher ou imprimir</small>
      </div>
    </section>
    <section ref={sample} className="sample-section" tabIndex={-1} aria-label="Amostra gratuita">
      {started&&<Trial/>}
      {(started||downloaded)&&<Interest/>}
    </section>
    <section className="phases">
      <h2>As três etapas do caderno</h2>
      <div>{[
        ['01 a 07','Observar','Separe o que está desenhado na carta da primeira história que você imaginou.'],
        ['08 a 14','Combinar','Coloque cartas lado a lado e descubra como as figuras conversam entre si.'],
        ['15 a 21','Interpretar','Experimente uma tiragem, escreva uma hipótese e volte para revisar sua leitura.']
      ].map(([period,name,desc])=><article key={period}><div className="eyebrow">Dias {period}</div><h3>{name}</h3><p>{desc}</p></article>)}</div>
      <p className="muted">Por enquanto, só o dia 1 está disponível. As 48 lições, as 78 cartas e o diário do grimório continuam gratuitos.</p>
    </section>
  </div>
}
