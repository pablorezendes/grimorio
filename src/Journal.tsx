import {useState} from 'react'
import {Check, Download, Feather, NotebookPen, Plus, Printer, Trash2, Upload, X, ArrowRight} from 'lucide-react'
import {cards} from './data/cards'
import {books} from './data/books'
import {useApp, picture, today, formatDate, normalize, allLessons, pct, lessonUrl, type Entry} from './store'
import {SearchBox, matches} from './Arcana'
import {Dialog, Progress, Spark} from './Visuals'

export function Journal(){
  const {data,write,setModal}=useApp()
  const [query,setQuery]=useState('')
  const [kind,setKind]=useState('Todos')
  const visible=data.entries.filter(e=>(kind==='Todos'||kind===e.kind)&&normalize([e.title,e.body,e.review,e.day,...e.cards.map(i=>cards[i].name)].join(' ')).includes(normalize(query))).sort((a,b)=>b.day.localeCompare(a.day))
  return <div className="page wrap">
    <div className="page-head"><div><div className="eyebrow"><Spark size={16}/>Grimório pessoal</div>
      <h1>Diário de {data.name}</h1><p>Reúna suas interpretações e volte mais tarde para registrar o que mudou.</p></div>
      <button className="btn primary" onClick={()=>write()}><Plus size={19}/>Nova anotação</button></div>
    {data.entries.length>0&&<div className="journal-filters">
      <div className="filters">{['Todos','Nota','Estudo','Tiragem','Carta do dia'].map(k=>
        <button key={k} aria-pressed={kind===k} onClick={()=>setKind(k)}>{k}</button>)}</div>
      <SearchBox value={query} onChange={setQuery} placeholder="Buscar no diário"/>
    </div>}
    {visible.length?<div className="journal-grid">{visible.map(entry=>
      <button className="panel note" key={entry.id} onClick={()=>setModal({type:'entry',item:entry})}>
        <div className="eyebrow">{entry.kind}</div>
        <h3>{entry.title}</h3>
        {entry.cards.length>0&&<div>{entry.cards.map(i=><img key={i} src={picture(i)} alt={cards[i].name}/>)}</div>}
        <p>{entry.body}</p>
        <div className="note-date">{formatDate(entry.day)}<ArrowRight size={16}/></div>
      </button>)}</div>:
      <div className="panel empty">
        <Feather size={48}/>
        <h2>{data.entries.length?'Nenhum registro encontrado':'A primeira página é sua'}</h2>
        {data.entries.length?<button className="link" onClick={()=>{setKind('Todos');setQuery('')}}>Limpar filtros</button>:<>
          <p>Comece com uma pergunta, um símbolo que chamou sua atenção ou a carta de hoje.</p>
          <button className="link" onClick={()=>setModal({type:'day'})}>Descobrir a carta do dia <ArrowRight size={16}/></button></>}
      </div>}
  </div>
}

export function Editor({item}:{item:Entry}){
  const {close,data,update,say}=useApp()
  const [draft,set]=useState(item)
  const existing=data.entries.some(e=>e.id===item.id)
  const [confirm,ask]=useState<'delete'|'discard'|null>(null)
  const change=(patch:Partial<Entry>)=>{set({...draft,...patch});ask(null)}
  const dismiss=()=>JSON.stringify(draft)!==JSON.stringify(item)?ask('discard'):close()
  const others=data.entries.filter(e=>e.id!==item.id)
  function save(){
    update({entries:[{...draft,title:draft.title.trim()||draft.body.trim().split('\n')[0].slice(0,80)||'Anotação de '+formatDate(draft.day)},...others]})
    say('Registro salvo no diário.')
    close()
  }
  return <Dialog label="Anotação" onClose={dismiss} className="editor">
    <div className="eyebrow"><NotebookPen size={17}/> Diário · {item.kind}</div>
    <h2>{existing?'Editar registro':'Novo registro'}</h2>
    <form className="fields" onSubmit={e=>{e.preventDefault();save()}}>
      <div className="edit-row">
        <label>{draft.kind==='Tiragem'?'Pergunta':'Título'}<input maxLength={160} autoFocus={!item.title} placeholder="O que descobri hoje" value={draft.title} onChange={e=>change({title:e.target.value})}/></label>
        <label>Data<input type="date" required max="9999-12-31" value={draft.day} onChange={e=>change({day:e.target.value})}/></label>
      </div>
      {draft.cards.length>0&&<div className="edit-cards">{draft.cards.map((index,k)=>
        <span key={index}><img src={picture(index)} alt=""/><span>{draft.positions[k]&&<small>{draft.positions[k]}</small>}{cards[index].name}</span>
          {draft.kind!=='Tiragem'&&<button type="button" aria-label={'Remover '+cards[index].name} onClick={()=>change({cards:draft.cards.filter(id=>id!==index)})}><X size={14}/></button>}
        </span>)}</div>}
      {draft.kind!=='Tiragem'&&draft.cards.length<3&&<select aria-label="Associar carta" value="" onChange={e=>{if(e.target.value)change({cards:[...draft.cards,Number(e.target.value)]})}}>
        <option value="">+ Associar uma carta</option>
        {cards.map((c,i)=>!draft.cards.includes(i)&&<option key={i} value={i}>{c.name}</option>)}
      </select>}
      <label>Observações e interpretação<textarea autoFocus={!!item.title} placeholder="Qual era o contexto? Que símbolos sustentam a sua leitura?" rows={5} value={draft.body} onChange={e=>change({body:e.target.value})}/></label>
      <label>Revisão posterior<textarea rows={2} placeholder="O que aconteceu depois? O que você leria de outro jeito?" value={draft.review} onChange={e=>change({review:e.target.value})}/></label>
      {confirm?<div className="confirm" role="alert">
        <strong>{confirm==='delete'?'Excluir este registro do diário?':'Descartar as alterações?'}</strong>
        <div className="actions"><button type="button" className="btn" onClick={()=>ask(null)}>Cancelar</button>
        <button type="button" className="btn danger" onClick={()=>{if(confirm==='delete'){update({entries:others});say('Registro excluído.')}close()}}>{confirm==='delete'?'Excluir':'Descartar'}</button></div>
      </div>:<div className="actions">
        <button className="btn primary" disabled={!draft.title.trim()&&!draft.body.trim()&&!draft.cards.length}><Check size={17}/>Salvar registro</button>
        <button type="button" aria-label="Imprimir registro" title="Imprimir registro" className="round" onClick={()=>window.print()}><Printer size={17}/></button>
        {existing&&<button type="button" className="round danger push" aria-label="Excluir registro" onClick={()=>ask('delete')}><Trash2 size={17}/></button>}
      </div>}
    </form>
    <section className="print-note"><h3>{draft.title}</h3>{formatDate(draft.day)}
      {draft.cards.map((id,k)=><figure key={id}><img src={picture(id)} alt=""/><figcaption>{draft.positions[k]} {cards[id].name}</figcaption></figure>)}
      <p>{draft.body}</p><h3>Revisão posterior</h3><p>{draft.review}</p></section>
  </Dialog>
}

export function Profile(){
  const {data,update,close,save,parseData,say}=useApp()
  const [name,rename]=useState(data.name)
  const [motion,toggle]=useState(data.motion)
  const [pending,request]=useState<typeof data|null>(null)
  const [error,setError]=useState('')
  const progress=pct(data.completed.length,allLessons.length)
  function backup(){
    const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}))
    const anchor=document.createElement('a')
    anchor.download='Tarot-da-Jhu-'+today()+'.json'
    anchor.href=url
    anchor.click()
    setTimeout(()=>URL.revokeObjectURL(url),2000)
  }
  return <Dialog label="Perfil e preferências" className="profile">
    <div className="eyebrow"><Spark size={17}/>Meu perfil</div>
    <h2>Olá, {data.name}</h2>
    <p>{data.completed.length} de {allLessons.length} lições concluídas · {progress}%</p>
    <Progress value={progress}/>
    <form className="fields" onSubmit={e=>{e.preventDefault();if(!name.trim())return;update({name:name.trim(),motion});close();say('Preferências salvas.')}}>
      <label>Seu nome<input maxLength={32} required value={name} onChange={e=>rename(e.target.value)}/></label>
      <label className="toggle"><input type="checkbox" checked={motion} onChange={e=>toggle(e.target.checked)}/>Efeitos e animações</label>
      <button className="btn primary" disabled={!name.trim()}>Salvar preferências</button>
    </form>
    <h3>Cópia de segurança</h3>
    <p>Seu progresso, diário e favoritas ficam neste navegador. Exporte uma cópia antes de trocar de dispositivo ou limpar os dados. Guarde o arquivo em um lugar privado.</p>
    <div className="actions">
      <button className="btn" onClick={backup}><Download size={17}/>Exportar</button>
      <label className="btn"><Upload size={17}/>Importar<input className="sr-only" type="file" accept=".json,application/json" onChange={async e=>{
        const file=e.target.files?.[0]
        e.currentTarget.value=''
        if(!file)return
        try{request(parseData(await file.text()));setError('')}catch{setError('Cópia inválida. Selecione um arquivo JSON exportado pelo Tarot da Jhu.');request(null)}
      }}/></label>
    </div>
    {error&&<p role="alert" className="danger">{error}</p>}
    {pending&&<div className="confirm"><p>Esta cópia tem {pending.entries.length} registros e {pending.completed.length} lições concluídas. Substituir os dados atuais?</p>
      <div className="actions"><button className="btn" onClick={()=>request(null)}>Cancelar</button>
      <button className="btn primary" onClick={()=>{save(pending);close();say('Cópia restaurada.')}}>Restaurar</button></div>
    </div>}
  </Dialog>
}

export function Finder(){
  const {close,inspect}=useApp()
  const [q,setQ]=useState('')
  const found=cards.map((_,i)=>i).filter(i=>matches(i,q))
  const lessons=allLessons.filter(id=>{
    const [i,j]=id.split('-').map(Number)
    return normalize(books[i].title+' '+books[i].lessons[j].title).includes(normalize(q))
  })
  return <Dialog label="Busca no grimório" className="finder">
    <h2>Buscar no grimório</h2>
    <SearchBox value={q} onChange={setQ} placeholder="Nome da carta, lição ou palavra-chave" focus/>
    {!lessons.length&&!found.length?<p>Nenhum resultado. Tente outra palavra.</p>:
      <div className="results">
        <div>{found.length>0&&<h3>Arcanos</h3>}{found.slice(0,q?78:4).map(id=><button key={id} onClick={()=>inspect(id)}><img src={picture(id)} alt=""/>{cards[id].name}</button>)}</div>
        <div>{lessons.length>0&&<h3>Lições</h3>}{lessons.slice(0,q?allLessons.length:4).map(id=>{
          const [i,j]=id.split('-').map(Number)
          return <a href={lessonUrl(id)} key={id} onClick={close}>{books[i].lessons[j].title}</a>
        })}</div>
      </div>}
  </Dialog>
}
