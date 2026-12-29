import { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { House, BookOpen, GalleryVerticalEnd, Sparkles, Feather, NotebookTabs, Search, Volume2, VolumeX, ChevronDown } from 'lucide-react'
import { Provider, asset, useApp } from './store'
import { books } from './data/books'
import { Sigil, Spark } from './Visuals'
import { Home, Journey } from './Home'
import { BookView, LessonView } from './Study'
import { Arcana, CardDetail, Daily, Readings } from './Arcana'
import { Editor, Finder, Journal, Profile } from './Journal'
import { Workbook } from './Workbook'
import { Privacy, useVisits } from './Metricas'
import './style.css'
import './pages.css'
import './workbook.css'

const links=[
  {id:'inicio',label:'Início',icon:House},
  {id:'jornada',label:'Jornada',icon:BookOpen},
  {id:'arcanos',label:'Arcanos',icon:GalleryVerticalEnd},
  {id:'tiragens',label:'Tiragens',icon:Sparkles},
  {id:'diario',label:'Diário',icon:Feather},
  {id:'caderno',label:'Caderno',icon:NotebookTabs}
]

function Sound(){
  const {say}=useApp()
  const ref=useRef<HTMLAudioElement>(null)
  const [on,setOn]=useState(false)
  async function toggle(){
    const audio=ref.current!
    if(!audio.paused){audio.pause();return}
    audio.volume=.35
    try{await audio.play()}catch{say('Não foi possível reproduzir o som ambiente.')}
  }
  return <>
    <audio ref={ref} src={asset('luar.mp3')} loop preload="none" onPlay={()=>setOn(true)} onPause={()=>setOn(false)}/>
    <button className="tool" aria-label={on?'Silenciar':'Ativar som ambiente'} title={on?'Silenciar':'Ativar som ambiente'} onClick={toggle} aria-pressed={on}>
      {on?<Volume2/>:<VolumeX/>}
    </button>
  </>
}

function Header({active}:{active:string}){
  const {data,setModal}=useApp()
  return <header><div className="nav-wrap">
    <a className="brand" href="#/inicio" aria-label="Tarot da Jhu, início"><Sigil/><span>Tarot da Jhu</span></a>
    <nav aria-label="Principal">
      {links.map(({id,label,icon:Icon})=><a href={'#/'+id} key={id} aria-current={id===active?'page':undefined}>
        <Icon/>{label}</a>)}
    </nav>
    <div className="tools">
      <button className="tool" title="Buscar no grimório" aria-label="Buscar no grimório" onClick={()=>setModal({type:'search'})}><Search/></button>
      <Sound/>
      <div className="vline"/>
      <button className="avatar" title="Perfil e preferências" aria-label="Perfil e preferências" onClick={()=>setModal({type:'profile'})}>
        <span>{Array.from(data.name)[0].toUpperCase()}</span><ChevronDown size={15}/>
      </button>
    </div>
  </div></header>
}

function App(){
  const [hash,navigate]=useState(location.hash)
  const {modal,notice,problem,close,setModal}=useApp()
  const [,route,b,l]=hash.split('/')
  const i=Number(b)-1,j=Number(l)-1
  const active=links.find(link=>link.id===route)?.id||'inicio'
  useVisits(active)
  useEffect(()=>{
    function change(){navigate(location.hash);close();window.scrollTo(0,0)}
    window.addEventListener('hashchange',change)
    return ()=>window.removeEventListener('hashchange',change)
  },[])
  const section=links.find(link=>link.id===active)!.label
  useEffect(()=>{document.title='Tarot da Jhu · '+(active==='jornada'?books[i]?.lessons[j]?.title||books[i]?.title||section:section)},[hash])
  return <>
    <Header active={active}/>
    {problem&&<div className="warning" role="alert">O navegador não salvou suas alterações. <button onClick={()=>setModal({type:'profile'})}>Exporte uma cópia pelo perfil.</button></div>}
    <main key={hash} className={active==='inicio'?'home':'inside'}>
      {active==='inicio'&&<Home/>}
      {active==='jornada'&&(books[i]?.lessons[j]?<LessonView i={i} j={j}/>:books[i]?<BookView i={i}/>:<Journey/>)}
      {active==='arcanos'&&<Arcana/>}
      {active==='tiragens'&&<Readings/>}
      {active==='diario'&&<Journal/>}
      {active==='caderno'&&<Workbook/>}
    </main>
    <footer className="wrap"><Spark size={14}/>Tarot da Jhu <span>·</span> Grimório de estudos<Privacy key={hash}/></footer>
    {modal?.type==='card'&&<CardDetail key={modal.index} index={modal.index}/>}
    {modal?.type==='day'&&<Daily/>}
    {modal?.type==='entry'&&<Editor item={modal.item}/>}
    {modal?.type==='search'&&<Finder/>}
    {modal?.type==='profile'&&<Profile/>}
    {notice&&<div role="status" className="toast"><Spark size={15}/>{notice}</div>}
  </>
}
createRoot(document.getElementById('root')!).render(<Provider><App/></Provider>)
