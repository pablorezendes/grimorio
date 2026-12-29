import { createContext, useContext, useEffect, useState, useRef, type ReactNode } from 'react'
import { books } from './data/books'
import { cards } from './data/cards'

export const roman = 'I II III IV V VI VII VIII IX X XI XII'.split(' ')
export const allLessons = books.flatMap((b,i) => b.lessons.map((_,j) => i+'-'+j))
export const lessonUrl = (id:string) => '#/jornada/'+id.split('-').map(x=>Number(x)+1).join('/')
export const pct = (part:number,total:number) => Math.round(100*part/total)
export const normalize = (s:string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim()

declare global {
  interface Window { offlineAssets?:Record<string,string> }
}
export const asset = (path:string) => window.offlineAssets?.[path] || './'+path
export const picture = (idx:number) => asset('cards/'+idx+'.webp')
export const cover = (idx:number) => asset('art/livro-'+idx+'.webp')

export function today() {
  const date = new Date()
  return new Date(date.valueOf() - date.getTimezoneOffset()*60000).toISOString().slice(0,10)
}
export const formatDate = (d:string) => new Date(d+'T12:00:00').toLocaleDateString('pt-BR',{day:'numeric', month:'long',year:'numeric'})

export type Entry = {id:string; day:string; title:string; body:string; review:string; cards:number[]; positions:string[]; kind:'Nota'|'Carta do dia'|'Tiragem'|'Estudo'}
export function newEntry(props:Partial<Entry>={}):Entry {
  return { id:Date.now().toString(36), day:today(), title:'', body:'', review:'', cards:[], positions:[], kind:'Nota', ...props }
}
export type DialogState = {type:'card'; index:number} | {type:'entry'; item:Entry} | {type:'profile'|'search'|'day'}
type Data = {
  name:string; completed:string[]; favorites:number[]; last:string; entries:Entry[]
  daily?: {day:string;index:number}; motion:boolean
}
const empty:Data = {name:'Jhu',completed:[],favorites:[],last:'',entries:[],motion:true}
const storageKey = 'tarot-da-jhu.v1'

function parseData(raw:string):Data {
  const d = JSON.parse(raw)
  const text = (x:unknown)=>typeof x==='string'
  const validCard = (x:number)=>Number.isInteger(x)&&!!cards[x]
  const validDay = (s:string)=>/^\d{4}-\d\d-\d\d$/.test(s)&&!isNaN(Date.parse(s))
  if(!d || !text(d.name)||!d.name.trim()||d.name.length>32||!text(d.last)||d.last&&!allLessons.includes(d.last)||
    !Array.isArray(d.completed)||!d.completed.every((k:string)=>allLessons.includes(k))||
    !Array.isArray(d.favorites)||!d.favorites.every(validCard)||typeof d.motion!=='boolean'||
    (d.daily&&(!validDay(d.daily.day)||!validCard(d.daily.index))) ||
    !Array.isArray(d.entries)||!d.entries.every((e:Entry)=>e&&validDay(e.day)&&[e.id,e.title,e.body,e.review].every(text)&&
      ['Nota','Tiragem','Estudo','Carta do dia'].includes(e.kind)&&Array.isArray(e.cards)&&e.cards.every(validCard)&&
      Array.isArray(e.positions)&&e.positions.every(text))) throw Error('Arquivo inválido')
  return {...d,completed:[...new Set<string>(d.completed)],favorites:[...new Set<number>(d.favorites)]}
}
function readData() {
  try {
    const raw=localStorage.getItem(storageKey)
    return raw?parseData(raw):empty
  } catch { return empty }
}
function useAppState() {
  const [data,setData] = useState<Data>(readData)
  const [problem,setProblem]=useState(false)
  const [modal,setModal]=useState<DialogState|null>(null)
  const [notice,setNotice]=useState('')
  // Preserve the current table during the sample without storing an unsaved question.
  const [table,setTable]=useState({method:1,question:'',dealt:[] as number[],open:[] as number[]})
  const timeout=useRef<number>(undefined)
  const say=(s:string)=>{
    clearTimeout(timeout.current)
    setNotice(s)
    timeout.current=window.setTimeout(()=>setNotice(''),3100)
  }
  function save(next:Data) {
    setData(next)
    try {
      localStorage.setItem(storageKey,JSON.stringify(next))
      setProblem(false)
    } catch { setProblem(true) }
  }
  const update=(partial:Partial<Data>)=>save({...data,...partial})
  const close=()=>setModal(null)
  const inspect=(index:number)=>setModal({type:'card',index})
  const write=(props:Partial<Entry>={})=>setModal({type:'entry',item:newEntry(props)})
  const star=(index:number)=>update({favorites:data.favorites.includes(index)?data.favorites.filter(x=>x!==index):[...data.favorites,index]})
  const resume=data.last&&!data.completed.includes(data.last)?data.last:allLessons.find(id=>!data.completed.includes(id))
  const finished=data.completed.length===allLessons.length
  useEffect(()=>{ document.documentElement.dataset.motion=data.motion?'on':'off' },[data.motion])
  return {data,update,save,parseData,modal,setModal,close,say,notice,problem,inspect,write,star,resume,finished,table,setTable}
}
const Context=createContext<ReturnType<typeof useAppState>|null>(null)
export const useApp=()=>useContext(Context)!
export function Provider({children}:{children:ReactNode}){
  const state=useAppState()
  return <Context.Provider value={state}>{children}</Context.Provider>
}
