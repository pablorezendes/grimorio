import { useEffect, useState } from 'react'
import { ArrowLeft, ArrowRight, Check, CircleCheck, Circle, ChevronRight, BookOpen, PenLine, Printer, ExternalLink, RotateCcw } from 'lucide-react'
import { books, type Lesson } from './data/books'
import { cards } from './data/cards'
import { Progress, Spark } from './Visuals'
import { useApp, allLessons, cover, picture, lessonUrl, pct, roman } from './store'

function Reference({text}:{text:string}){
  const match=text.match(/^\[(.+)\]\((https:\/\/.+)\)$/)
  return <li>{match?<a href={match[2]} target="_blank" rel="noreferrer">{match[1]} <ExternalLink size={13}/></a>:text}</li>
}

export function BookView({i}:{i:number}){
  const {data}=useApp()
  const book=books[i]
  const ids=book.lessons.map((_,j)=>i+'-'+j)
  const complete=ids.filter(id=>data.completed.includes(id)).length
  const next=ids.includes(data.last)&&!data.completed.includes(data.last)?data.last:ids.find(id=>!data.completed.includes(id))
  return <div className="page wrap">
    <a className="back" href="#/jornada"><ArrowLeft size={17}/> Jornada de estudos</a>
    <div className="book-layout">
      <div className="book-poster">
        <img src={cover(i)} alt=""/>
        <div className="eyebrow">Livro {roman[i]}</div>
        <h1>{book.title}</h1>
        <p>{book.description}</p>
        <a className="btn primary" href={lessonUrl(next||ids[0])}>{next?complete?'Continuar livro':'Iniciar livro':'Revisar livro'}<ArrowRight size={18}/></a>
      </div>
      <section className="chapters">
        <div className="section-row"><h2>Lições</h2><span className="push">{complete} de {ids.length} concluídas</span></div>
        <Progress value={pct(complete,ids.length)}/>
        {book.lessons.map((l,j)=><a href={lessonUrl(ids[j])} key={j}>
          {data.completed.includes(ids[j])?<CircleCheck className="gold"/>:<span>{String(j+1).padStart(2,'0')}</span>}
          {l.title}<ChevronRight size={18} className="push"/>
        </a>)}
      </section>
    </div>
  </div>
}

function Quiz({lesson,id}:{lesson:Lesson;id:string}){
  const {data,update,say}=useApp()
  const {quiz}=lesson
  const done=data.completed.includes(id)
  const [chosen,choose]=useState<number|null>(null)
  const [reviewing,setReviewing]=useState(false)
  const next=allLessons[allLessons.indexOf(id)+1]
  const correct=chosen===quiz.correct
  function finish(){
    if(!done){
      update({completed:[...data.completed,id]})
      say(data.completed.length+1===allLessons.length?'Parabéns! Jornada completa.':'Lição concluída. Seu progresso foi atualizado.')
    }
    setReviewing(false)
  }
  return <section className="quiz panel" aria-label="Exercício">
    <div className="eyebrow">{done&&!reviewing?<><CircleCheck size={17}/> Lição concluída</>:<><Spark size={16}/> Teste seu conhecimento</>}</div>
    {done&&!reviewing?<>
      <h3>{next?'Próxima lição':'Fim do último livro'}</h3>
      {next&&<p>{books[+next.split('-')[0]].lessons[+next.split('-')[1]].title}</p>}
      <div className="actions">
        <a className="btn primary" href={next?lessonUrl(next):'#/jornada'}>{next?'Avançar':'Ver jornada'} <ArrowRight size={17}/></a>
        <button className="link" onClick={()=>{choose(null);setReviewing(true)}}><RotateCcw size={15}/> Refazer exercício</button>
      </div>
    </>:<>
      <h3>{quiz.question}</h3>
      {quiz.choices.map((answer,j)=><button className={'choice '+(chosen===j?(correct?'right':'wrong'):'')} disabled={correct} key={j} onClick={()=>choose(j)}>
        {chosen===j&&correct?<CircleCheck size={18}/>:<Circle size={18}/>}{answer}
      </button>)}
      <div aria-live="polite">{chosen!==null&&<p className={correct?'success':'retry'}>{correct?'Muito bem! '+quiz.explanation:'Ainda não. Releia a questão e tente outra alternativa.'}</p>}</div>
      {correct&&<button className="btn primary" onClick={finish}><Check size={17}/>{done?'Terminar revisão':'Concluir lição'}</button>}
    </>}
  </section>
}

function Illustrations({lesson}:{lesson:Lesson}){
  const {inspect,setModal}=useApp()
  const content=[...lesson.sections.map(s=>s.text),lesson.practice].join(' ').toLowerCase()
  const mentioned=cards.map((c,index)=>({index,at:content.indexOf(c.name.toLowerCase())})).filter(c=>c.at>=0).sort((a,b)=>a.at-b.at)
  return <aside className="examples">
    {mentioned.length>0&&<><div className="eyebrow">Observe as cartas</div>
      <div className={'mentioned '+(mentioned.length===1?'single':'')}>{mentioned.map(({index})=><button key={index} onClick={()=>inspect(index)}>
        <img src={picture(index)} alt=""/>{cards[index].name}
      </button>)}</div></>}
    <button className="link" onClick={()=>setModal({type:'search'})}><BookOpen size={17}/> Consultar um arcano</button>
  </aside>
}

export function LessonView({i,j}:{i:number;j:number}){
  const {update,write,data}=useApp()
  const book=books[i]
  const lesson=book.lessons[j]
  const id=i+'-'+j
  useEffect(()=>{ if(data.last!==id)update({last:id}) },[id])
  return <div className="page wrap lesson-page">
    <div className="lesson-tools">
      <a className="back" href={'#/jornada/'+(i+1)}><ArrowLeft size={17}/> {book.title}</a>
      <button className="link" onClick={()=>window.print()}><Printer size={16}/> Imprimir</button>
    </div>
    <div className="reading-layout">
      <article className="reading">
        <div className="eyebrow">Livro {roman[i]} <Spark size={11}/> Lição {j+1} de {book.lessons.length}</div>
        <h1>{lesson.title}</h1>
        <Illustrations lesson={lesson}/>
        {lesson.sections.map(s=><section key={s.title}><h2>{s.title}</h2><p>{s.text}</p></section>)}
        <section className="exercise">
          <h3>Para o seu diário</h3>
          <p>{lesson.practice}</p>
          <button className="link" onClick={()=>write({kind:'Estudo',title:lesson.title,body:lesson.practice+'\n\n'})}><PenLine size={16}/> Registrar reflexão</button>
        </section>
        <details className="references"><summary>Fontes e leituras</summary><ul>{lesson.references.map((r,k)=><Reference key={k} text={r}/>)}</ul></details>
        <Quiz lesson={lesson} id={id}/>
      </article>
      <Illustrations lesson={lesson}/>
    </div>
  </div>
}
