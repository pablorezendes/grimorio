import { useEffect, useRef, type ReactNode, type CSSProperties } from 'react'
import { X } from 'lucide-react'
import { asset, useApp } from './store'

export function Spark({size=24}:{size?:number}) {
  return <svg width={size} height={size} viewBox="0 0 32 32" fill="currentColor" aria-hidden="true">
    <path d="M16 0C17.5 13 19 14.5 32 16C19 17.5 17.5 19 16 32C14.5 19 13 17.5 0 16C13 14.5 14.5 13 16 0Z"/>
  </svg>
}

export function Sigil({size=51}:{size?:number}) {
  return <svg width={size} height={size} viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="1.45" strokeLinejoin="round" aria-hidden="true">
    {Array.from({length:32},(_,i)=><path key={i} d={'M32 13V'+(i%4===0?1:i%2===0?5:9)} transform={'rotate('+11.25*i+' 32 32)'} strokeWidth={i%2===0?1.5:1}/>)}
    <circle cx="32" cy="32" r="16" strokeWidth=".9"/>
    <path d="M8 32Q32 10 56 32Q32 54 8 32Z" fill="#08131d" strokeWidth="1.8"/>
    <circle cx="32" cy="32" r="9"/>
    <path d="M32 24C33 30 34 31 39 32C34 33 33 34 32 40C31 34 30 33 25 32C30 31 31 30 32 24" fill="currentColor" stroke="none"/>
    <path d="M29 9L32 2L35 9L32 16Z M29 55L32 48L35 55L32 62Z" fill="currentColor" stroke="none"/>
  </svg>
}

function Orrery(){
  return <svg viewBox="0 0 600 600" aria-hidden="true" className="orrery" fill="none" stroke="currentColor">
    <circle cx="300" cy="300" r="276" strokeWidth=".65" opacity=".85"/>
    <circle cx="300" cy="300" r="262" strokeDasharray="1 7" strokeWidth="1.75"/>
    <circle cx="300" cy="300" r="223" strokeWidth=".8"/>
    <circle cx="300" cy="300" r="217" strokeWidth=".5"/>
    <g className="zodiac">{Array.from({length:144},(_,i)=>
      <path key={i} transform={'rotate('+i*2.5+' 300 300)'} d={'M300 24v'+(i%12===0?53:i%3===0?11:5)} strokeWidth={i%3===0?1.3:.7}/>)}</g>
    {Array.from({length:12},(_,i)=><g key={i} transform={'rotate('+(30*i+15)+' 300 300)'}>
        <path d="M300 45Q301 56 309 57Q301 58 300 69Q299 58 291 57Q299 56 300 45" fill="currentColor"/>
        <path d="M294 51L306 63M294 63L306 51" strokeWidth=".8"/>
        <circle cx="300" cy="24" r="3" fill="currentColor"/>
      </g>)}
    <ellipse cx="300" cy="300" rx="338" ry="157" transform="rotate(-22 300 300)" strokeWidth=".75" opacity=".8"/>
    <ellipse cx="300" cy="300" rx="338" ry="157" transform="rotate(22 300 300)" strokeWidth=".75" opacity=".8"/>
  </svg>
}

export function Dust(){
  return <div className="dust" aria-hidden="true">{Array.from({length:56},(_,i)=><i key={i} style={{left:(17.13*i%99)+'%',top:(i*i*1.52+8*i)%97+'%',animationDelay:-i*.47+'s', animationDuration:5+i%6+'s'}}>{i%5===0?<Spark size={i%3===0?15:9}/>:null}</i>)}</div>
}

export function Constellation() {
  const {inspect}=useApp()
  return <div className="constellation">
    <Orrery/>
    <div className="deck">{['A Estrela','A Lua','O Sol'].map((name,i)=>
      <button type="button" key={i} className={'sky-card sky-'+i} onClick={()=>inspect(17+i)} aria-label={'Estudar '+name}>
        <span className="gilding">
          <span className="number">{['XVII','XVIII','XIX'][i]}</span>
          <img draggable="false" src={asset('art/ceu-'+i+'.webp')} alt=""/>
          <span className="sky-name">{name}</span>
          {[0,1,2,3].map(k=><svg className={'edge edge-'+k} viewBox="0 0 40 40" key={k} fill="none" stroke="currentColor"><path d="M2 38V23Q2 2 23 2H38 M4 21Q12 10 21 4 M5 4L12 6L6 12Z"/><circle cx="4" cy="4" r="2.5" fill="currentColor"/></svg>)}
        </span>
      </button>)}</div>
    {[['5%','44%'],['90%','29%'],['72%','88%'],['33%','8%'],['100%','63%'],['19%','80%']].map(([left,top],i)=>
      <span key={i} className="beacon" style={{left,top,animationDelay:-i*1.2+'s'} as CSSProperties}><Spark size={[21,27,16,12,10,14][i]}/></span>)}
  </div>
}

export function Dialog({children, label, className='', onClose}:{children:ReactNode;label:string;className?:string;onClose?:()=>void}){
  const ref=useRef<HTMLDialogElement>(null)
  const {close}=useApp()
  const dismiss=onClose||close
  useEffect(()=>{
    const el=ref.current!
    el.showModal()
    document.body.style.overflow='hidden'
    return ()=>{ el.close(); document.body.style.overflow='' }
  },[])
  return <dialog ref={ref} aria-label={label} className={'modal '+className} onCancel={e=>{e.preventDefault();dismiss()}} onClick={e=>{if(e.target===ref.current)dismiss()}}>
    <div className="modal-box">
      <button type="button" className="round x" aria-label="Fechar" onClick={dismiss}><X size={19}/></button>
      {children}
    </div>
  </dialog>
}
export function Progress({value}:{value:number}){
  return <div className="progress" role="progressbar" aria-label="Progresso" aria-valuemin={0} aria-valuemax={100} aria-valuenow={value}><span style={{width:value+'%'}}/></div>
}
