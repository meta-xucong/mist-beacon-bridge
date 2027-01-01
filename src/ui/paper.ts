import type {Frame} from './model.ts'
import type {Game} from '../domain/model.ts'
import {perGroup,type Sketch,type Kit} from '../domain/manipulatives.ts'

// A local, replaceable scratch sheet. Never a game action or a cloud save.
export function sheetStamp(s:Game){
  const i=s.activity.issued??s.voyage?.school?.card
  return i&&JSON.stringify([s.mode,s.lap??1,s.rev,s.activity.id,s.voyage?.school?.library,
    s.activity.issued?'battle':'lesson',i.issue,i.item])
}
function indices(a:unknown,max:number,length=max):a is number[]{
  return Array.isArray(a)&&a.length<=length&&new Set(a).size===a.length&&a.every(n=>Number.isInteger(n)&&n>=0&&n<max)
}
function validSketch(v:Sketch,kit:Kit){
  if(!v||!indices(v.cells,16,4)||!Array.isArray(v.bundles)||!Array.isArray(v.album)||
    v.album.length>2||new Set(v.album).size!==v.album.length||v.album.some(k=>k!=='bar'&&k!=='square')||
    v.again!==undefined&&typeof v.again!=='boolean')return false
  if(kit.type==='blocks')return !v.bundles.length
  return !v.cells.length&&!v.album.length&&v.bundles.every(n=>n===1||n===10&&kit.total>=100)&&perGroup(v)*kit.groups<=kit.total
}
export function sheetValue(s:Game,u:Frame){
  const stamp=sheetStamp(s),task=u.model.task??u.model.lesson
  if(!stamp||!task)return ''
  return JSON.stringify({stamp,draft:u.draft??'',marks:u.marks??[],retry:!!u.retryDraft,keys:u.keyDesk===task.issue,sketch:u.sketch})
}
export function restoreSheet(s:Game,u:Frame,text:string){
  const task=u.model.task??u.model.lesson,stamp=sheetStamp(s)
  if(!task||!stamp||!text||text.length>4096)return
  try{
    const v=JSON.parse(text)
    if(v?.stamp!==stamp||typeof v.draft!=='string'||!indices(v.marks,128))return
    if(v.draft&&!(task.format==='number'?/^-?\d{0,7}(?:\.\d{0,4})?$/:/^[ABC]{1,3}$/).test(v.draft))return
    if(v.sketch!==undefined&&(!task.kit||!validSketch(v.sketch,task.kit)))return
    u.draft=v.draft;u.marks=v.marks;u.retryDraft=v.retry===true
    u.keyDesk=v.keys===true?task.issue:undefined
    u.sketch=v.sketch
  }catch{ /* An unreadable scratch sheet must never block the saved game. */ }
}
