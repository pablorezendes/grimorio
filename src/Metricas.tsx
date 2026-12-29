import { useEffect, useState, type MouseEvent } from 'react'
import { ShieldCheck } from 'lucide-react'
import { Dialog } from './Visuals'

export const sitePublicado=import.meta.env.PROD && /^https?:$/.test(location.protocol)

function privateMode(){
  try{return document.cookie.split(';').some(cookie=>cookie.trim()==='jhu_privado=1')}
  catch{return true}
}

// A visita inicial estabelece o cookie do navegador antes dos demais eventos.
let queue=Promise.resolve()
let firstVisit:Promise<void>|null=null
let visitedOn=''
function post(path:string,automatic=false){
  const request=queue.then(async()=>{
    if(automatic&&privateMode())return
    const response=await fetch(path,{
      method:'POST',headers:{'X-Grimorio':'caderno'},credentials:'same-origin',
      referrerPolicy:'no-referrer',cache:'no-store',signal:AbortSignal.timeout(automatic?3000:9000),
    })
    if(response.status!==204)throw Error('Não foi possível registrar a escolha.')
  })
  // As medições nunca bloqueiam o estudo nem impedem uma próxima tentativa.
  queue=request.catch(()=>{})
  return request
}

export function sendVote(option:string){
  return post('/interesse/21-dias/1990/'+option)
}

function measure(event:'visit'|'sample'|'practice'){
  if(!sitePublicado||document.visibilityState!=='visible'||privateMode())return
  const date=new Date().toLocaleDateString('pt-BR',{timeZone:'America/Sao_Paulo'})
  if(visitedOn!==date){
    visitedOn=date
    post('/api/eventos/visit',true).catch(()=>{if(visitedOn===date)visitedOn=''})
    firstVisit=queue
    void firstVisit.then(()=>{firstVisit=null})
  }
  if(event!=='visit')void post('/api/eventos/'+event,true)
}

export function useVisits(section:string){
  useEffect(()=>{
    if(!sitePublicado)return
    let opened=false
    function check(){
      if(document.visibilityState!=='visible'||privateMode())return
      const sample=section==='caderno'&&!opened
      measure(sample?'sample':'visit')
      opened=true
    }
    check()
    document.addEventListener('visibilitychange',check)
    window.addEventListener('pageshow',check)
    window.addEventListener('focus',check)
    return ()=>{
      document.removeEventListener('visibilitychange',check)
      window.removeEventListener('pageshow',check)
      window.removeEventListener('focus',check)
    }
  },[section])
}

export function startPractice(){measure('practice')}

export function waitForVisitor(event:MouseEvent<HTMLAnchorElement>){
  if(!firstVisit||event.button!==0||event.ctrlKey||event.metaKey||event.altKey||event.shiftKey)return
  event.preventDefault()
  const link=event.currentTarget.cloneNode(false) as HTMLAnchorElement
  // Apenas para cliques imediatamente após abrir o site. O PDF continua acessível se a visita falhar.
  void Promise.race([firstVisit,new Promise(resolve=>setTimeout(resolve,1000))]).then(()=>link.click())
}

export function Privacy(){
  const [open,setOpen]=useState(false)
  const [disabled,setDisabled]=useState(false)
  const [state,setState]=useState<'ready'|'saving'|'error'>('ready')
  if(!sitePublicado)return null
  async function toggle(){
    setState('saving')
    try{
      await post('/api/privacidade/'+(disabled?'ativar':'desativar'))
      if(privateMode()===disabled)throw Error('Não foi possível salvar a preferência.')
      setDisabled(!disabled)
      visitedOn=''
      setState('ready')
      if(disabled)measure('visit')
    }catch{setState('error')}
  }
  return <>
    <button className="privacy-link" aria-haspopup="dialog" onClick={()=>{
      setDisabled(privateMode())
      setOpen(true)
    }}>Privacidade</button>
    {open&&<Dialog label="Privacidade" className="metrics-preferences" onClose={()=>setOpen(false)}>
      <div className="eyebrow"><ShieldCheck size={17}/> Tarot da Jhu</div>
      <h2>Sua privacidade</h2>
      <p>Contamos visitas, aberturas do caderno, inícios da prática e downloads da amostra. Um cookie com código aleatório permite reconhecer este navegador por até 180 dias.</p>
      <p>Seu nome, suas tiragens e anotações ficam neste navegador. As estatísticas não guardam seu endereço IP.</p>
      <p>Responder à pesquisa de preço é opcional. Com a medição ativa, usamos o código para evitar votos repetidos. Se você desativar a medição, ainda poderá votar sem vincular a escolha a este navegador.</p>
      <p role="status">Medição {disabled?'desativada':'ativada'} neste navegador.</p>
      <button className="btn" disabled={state==='saving'} onClick={toggle}>
        {state==='saving'?'Salvando…':disabled?'Reativar medição':'Desativar medição'}
      </button>
      {state==='error'&&<p role="alert">Não foi possível salvar a preferência. Verifique sua conexão e se o navegador permite cookies deste site.</p>}
    </Dialog>}
  </>
}
