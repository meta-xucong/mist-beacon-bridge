import {voyageTools as tools} from './sailing.ts'
import type {Game} from '../domain/model.ts'

const localDB='mist-harbor-demo-v1'
// Only the static title screen offers a read-only way out of pre-0.99.13 guest storage.
export async function hasLegacy(){
  try{if(localStorage.getItem('harbor-voyage-mode'))return true}catch{}
  try{return (await indexedDB.databases()).some(d=>d.name===localDB)}catch{return false}
}
function snapshots(){
  return new Promise<Game[]>((ok,no)=>{
    const open=indexedDB.open(localDB)
    open.onupgradeneeded=()=>open.transaction?.abort()
    open.onerror=open.onblocked=()=>no()
    open.onsuccess=()=>{
      const db=open.result
      try{
        const t=db.transaction('bridge','readonly'),list:Game[]=[]
        const cursor=t.objectStore('bridge').openCursor()
        cursor.onsuccess=()=>{
          const row=cursor.result
          if(!row)return
          const match=/^personal-v1\/(?:copy-\d+\/)?(island|pinyin)(?:\/lap-\d+)?$/.exec(String(row.key))
          if(match){
            const mode=match[1]==='pinyin'?'pinyin':'island'
            const g=tools.read(row.value?.current,mode)||tools.read(row.value?.previous,mode)
            if(g)list.push(g)
          }
          row.continue()
        }
        t.oncomplete=()=>ok(list)
        t.onabort=()=>no()
      }catch{no()}finally{db.close()}
    }
  })
}
export async function exportLegacy(){
  if(document.getElementById('legacy-saves'))return
  const dialog=document.createElement('dialog')
  dialog.id='legacy-saves'
  dialog.setAttribute('aria-label','导出旧进度')
  const title=document.createElement('h2'),close=document.createElement('button')
  title.textContent='导出旧进度'
  close.textContent='返回'
  dialog.append(title,close)
  close.onclick=()=>dialog.close()
  dialog.onclose=()=>dialog.remove()
  document.body.appendChild(dialog)
  dialog.showModal()
  try{
    const games=await snapshots()
    if(!games.length)throw Error()
    for(const g of games.sort((a,b)=>b.day.localeCompare(a.day)||b.rev-a.rev)){
      const b=document.createElement('button'),s=tools.logbook(g)
      b.textContent=[s.pet||'新伙伴',s.node,s.day,'导出'].join(' · ')
      b.onclick=()=>tools.files.download(tools.archive(g),'灯塔队-旧进度-'+g.day+'-'+g.rev+'.json')
      dialog.insertBefore(b,close)
    }
  }catch{title.textContent='未读到旧进度'}
}
