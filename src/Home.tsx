import {useState, useRef, useEffect} from 'react'
import { ArrowRight, ArrowUpRight, BookOpen, Check, ChevronLeft, ChevronRight, Sun, Layers, NotebookPen, Orbit } from 'lucide-react'
import { books } from './data/books'
import { useApp, cover, asset, roman, pct, lessonUrl, allLessons } from './store'
import { Constellation, Spark, Progress, Dust } from './Visuals'
import { SampleInvite } from './Workbook'

function BookCard({i}:{i:number}){
  const {data}=useApp()
  const book=books[i]
  const count=book.lessons.length
  const done=data.completed.filter(k=>k.startsWith(i+'-')).length
  return <a className="book-tile" href={'#/jornada/'+(i+1)}>
    <div className="tile-art"><img src={cover(i)} loading={i<4?'eager':'lazy'} alt=""/></div>
    <small className="book-tag">Livro {roman[i]}</small>
    {done===count&&<span className="seal" aria-label="Livro concluído"><Check size={18}/></span>}
    <div className="tile-copy">
      <h3>{book.title.replace(/^(Os|As) \d+ /,'')}</h3>
      <div className="tile-meta"><BookOpen size={16}/> {done?done+' de ':''}{count} lições
        <ArrowRight className="push" size={19}/>
      </div>
      {done>0&&<Progress value={pct(done,count)}/>}
    </div>
  </a>
}
function Shelf(){
  const shelf=useRef<HTMLDivElement>(null)
  const [limits,setLimits]=useState([true,false])
  const measure=()=>{
    const el=shelf.current!
    setLimits([el.scrollLeft<3,el.scrollWidth-el.scrollLeft-el.clientWidth<3])
  }
  useEffect(()=>{
    const observer=new ResizeObserver(measure)
    observer.observe(shelf.current!)
    return ()=>observer.disconnect()
  },[])
  function slide(direction:number){
    const el=shelf.current!
    const step=(el.children[1] as HTMLAnchorElement).offsetLeft-(el.children[0] as HTMLAnchorElement).offsetLeft
    const count=Math.max(1,Math.round(el.clientWidth/step))
    el.scrollBy({left:direction*step*count})
  }
  return <section className="shelf wrap" aria-label="Jornada de estudos">
    <div className="section-row">
      <h2><Spark size={27}/>Jornada de estudos</h2>
      <a className="view-all push" href="#/jornada">Ver todos <span>os livros</span><ArrowUpRight size={17}/></a>
      <div className="arrows">
        <button aria-label="Livros anteriores" disabled={limits[0]} className="round" onClick={()=>slide(-1)}><ChevronLeft size={19}/></button>
        <button aria-label="Próximos livros" disabled={limits[1]} className="round" onClick={()=>slide(1)}><ChevronRight size={19}/></button>
      </div>
    </div>
    <div className="carousel" ref={shelf} onScroll={measure}>
      {books.map((_,i)=><BookCard key={i} i={i}/>)}
    </div>
  </section>
}

export function Home(){
  const {data,setModal,finished,resume}=useApp()
  const started=data.last||data.completed.length
  return <>
    <section className="hero">
      <div className="vista" style={{backgroundImage:'url("'+asset('art/noite.webp')+'")'}}/>
      <Dust/>
      <div className="wrap hero-inner">
        <div className="intro">
          <div className="eyebrow"><Spark size={18}/>Grimório interativo<span className="trail"/></div>
          <h1>Tarot <em>da Jhu</em></h1>
          <p>{finished?'Você concluiu os 12 livros. Releia suas descobertas e pratique novas combinações.':started?'Continue sua jornada pelos arcanos e registre novas descobertas no seu grimório.':'Explore os mistérios do Tarot, domine os 78 arcanos e construa seu próprio grimório.'}</p>
          <div className="actions">
            <a className="btn primary" href={resume?lessonUrl(resume):'#/jornada'}>{finished?'Rever jornada':started?'Continuar jornada':'Iniciar jornada'}<ArrowRight size={19}/></a>
            <button className="btn" onClick={()=>setModal({type:'day'})}><Sun size={20}/> Carta do dia</button>
          </div>
        </div>
        <Constellation/>
      </div>
      <div className="separator"><i/><Spark size={18}/><i/></div>
    </section>
    <Shelf/>
    <div className="wrap"><SampleInvite origin="inicio"/></div>
    <section className="wrap shortcuts">
      <div className="section-row"><h2><Spark size={27}/>Seu grimório</h2></div>
      <div className="shortcut-grid">
        <a href="#/arcanos"><Layers/><div><h3>Biblioteca de arcanos</h3><p>Explore as 78 cartas do Tarot</p></div><ArrowUpRight className="push"/></a>
        <a href="#/tiragens"><Orbit/><div><h3>Mesa de tiragens</h3><p>Pratique a leitura das cartas</p></div><ArrowUpRight className="push"/></a>
        <a href="#/diario"><NotebookPen/><div><h3>Diário pessoal</h3><p>{data.entries.length?data.entries.length+' '+(data.entries.length===1?'registro':'registros'):'Anote suas descobertas'}</p></div><ArrowUpRight className="push"/></a>
      </div>
    </section>
  </>
}

export function Journey(){
  const {data,finished,resume}=useApp()
  const total=allLessons.length
  const done=data.completed.length
  return <div className="wrap page">
    <div className="page-head">
      <div><div className="eyebrow"><Spark size={16}/>12 livros · {total} lições</div>
        <h1>Jornada de estudos</h1>
        <p>Comece pelos fundamentos ou escolha um livro para explorar.</p></div>
      {resume&&<a className="btn primary" href={lessonUrl(resume)}>{done||data.last?'Continuar jornada':'Iniciar jornada'}<ArrowRight size={18}/></a>}
    </div>
    <div className="journey-progress"><span>{finished?'Jornada completa':done+' de '+total+' lições concluídas'}</span><Progress value={pct(done,total)}/><b>{pct(done,total)}%</b></div>
    <div className="book-grid">{books.map((_,i)=><BookCard key={i} i={i}/>)}</div>
  </div>
}
