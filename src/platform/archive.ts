import {courses,allQuestions,question,type Profile} from '../domain/content.ts'
import type {Game} from '../domain/model.ts'
import {stamp,pack,unpack,type Snapshot} from './save.ts'

const limit=12*1024*1024
let identity=''
export function catalog(){
  return identity||=stamp(JSON.stringify(allQuestions.map(q=>[q.id,q.revision,q.evidenceId,q.choices.map(c=>c.id)]))).toString(16)
}
const source=()=>courses.length?'personal':'demo'
export interface Copy {id:number;lap:number;day:string;clears:number}
export interface Portable {
  choose:()=>Promise<string|undefined>
  download:(body:string,name:string)=>void
}
export function archive(s:Game){
  if(!s.voyage)throw Error('MODE')
  const body=JSON.stringify({kind:'mist-harbour',format:1,source:source(),version:'0.99.13',catalog:catalog(),mode:s.mode,save:pack(s)})
  if(new Blob([body]).size>limit)throw Error('SIZE')
  inspectArchive(body,s.mode)
  return body
}
export function inspectArchive(body:string,mode:Profile){
  if(body.length>limit||new Blob([body]).size>limit)throw Error('SIZE')
  const a=JSON.parse(body)
  if(!a||a.kind!=='mist-harbour'||a.format!==1||!['0.20.0','0.21.0','0.22.0','0.23.0','0.24.0','0.25.0','0.26.0','0.27.0','0.28.0','0.29.0','0.30.0','0.31.0','0.32.0','0.33.0','0.34.0','0.35.0','0.36.0','0.37.0','0.38.0','0.38.1','0.39.0','0.40.0','0.41.0','0.42.0','0.43.0','0.44.0','0.45.0','0.46.0','0.47.0','0.48.0','0.49.0','0.49.1','0.50.0','0.51.0','0.52.0','0.52.1','0.53.0','0.54.0','0.55.0','0.56.0','0.57.0','0.58.0','0.59.0','0.60.0','0.61.0','0.62.0','0.63.0','0.64.0','0.65.0','0.66.0','0.67.0','0.68.0','0.69.0','0.70.0','0.71.0','0.72.0','0.73.0','0.74.0','0.75.0','0.76.0','0.77.0','0.78.0','0.79.0','0.80.0','0.90.0','0.91.0','0.91.1','0.91.2','0.91.3','0.92.0','1.0.0-rc.1','0.93.0','0.94.0','0.95.0','0.96.0','0.97.0','0.98.0','0.99.0','0.99.1','0.99.2','0.99.3','0.99.4','0.99.5','0.99.6','0.99.9','0.99.10','0.99.11','0.99.12','0.99.13'].includes(a.version)||a.source!==source()||a.mode!==mode||
    (a.version==='0.99.13'||a.version==='0.99.12'||a.version==='0.99.11'||a.version==='0.99.10'||a.version==='0.99.9'||a.version==='0.99.6'||a.version==='0.99.5'||a.version==='0.99.4'||a.version==='0.99.3'||a.version==='0.99.2'||a.version==='0.99.1'||a.version==='0.99.0'||a.version==='0.98.0'||a.version==='0.97.0'||a.version==='0.96.0'||a.version==='0.95.0'||a.version==='0.94.0'||a.version==='0.93.0'||a.version==='1.0.0-rc.1'||a.version==='0.92.0'||a.version==='0.91.3'||a.version==='0.91.2'||a.version==='0.91.1'||a.version==='0.91.0'||a.version==='0.90.0'||a.version==='0.80.0'||a.version==='0.79.0'||a.version==='0.78.0'||a.version==='0.77.0'||a.version==='0.76.0'||a.version==='0.75.0'||a.version==='0.74.0'||a.version==='0.73.0'||a.version==='0.72.0'||a.version==='0.71.0'||a.version==='0.70.0'||a.version==='0.69.0'||a.version==='0.68.0'||a.version==='0.67.0'||a.version==='0.66.0'||a.version==='0.65.0'||a.version==='0.64.0'||a.version==='0.63.0'||a.version==='0.62.0'||a.version==='0.61.0'||a.version==='0.60.0'||a.version==='0.59.0'||a.version==='0.58.0'||a.version==='0.57.0'||a.version==='0.56.0'||a.version==='0.55.0'||a.version==='0.54.0'||a.version==='0.53.0'||a.version==='0.52.1'||a.version==='0.52.0'||a.version==='0.51.0'||a.version==='0.50.0'||a.version==='0.49.1'||a.version==='0.49.0'||a.version==='0.48.0'||a.version==='0.47.0'||a.version==='0.46.0'||'catalog' in a?a.catalog!==catalog()||Object.keys(a).sort().join()!=='catalog,format,kind,mode,save,source,version':
      Object.keys(a).sort().join()!=='format,kind,mode,save,source,version')||typeof a.save?.body!=='string'||Object.keys(a.save).sort().join()!=='body,sum'||
    /"(?:__proto__|constructor|prototype|auth|token|password|weekToken)"\s*:/.test(a.save.body))throw Error('FORMAT')
  // Inspect parsed keys too, including escaped spellings nested in the snapshot.
  JSON.parse(a.save.body,(key,value)=>{
    if(['__proto__','constructor','prototype','auth','token','password','weekToken','email','cookie','recoveryKey','session','accessToken','secret'].includes(key))throw Error('FORMAT')
    return value
  })
  const game=unpack(a.save as Snapshot,mode)
  if(!game?.voyage||!game.study.history.every(row=>!!question(row.id))||
    game.study.history.some(row=>question(row.id)?.ref&&!courses.length))throw Error('BAD_SAVE')
  return game
}
export const files:Portable={
  download(body,name){
    const src=URL.createObjectURL(new Blob([body],{type:'application/json'}))
    const a=document.createElement('a')
    a.href=src;a.download=name;document.body.append(a);a.click();a.remove()
    setTimeout(()=>URL.revokeObjectURL(src),12000)
  },
  choose:()=>new Promise((ok,no)=>{
    const el=document.createElement('input')
    el.type='file';el.hidden=true;el.accept='.json,application/json'
    const done=()=>{el.remove();window.removeEventListener('focus',returned)}
    const cancel=()=>{done();ok(undefined)}
    const returned=()=>setTimeout(()=>{if(el.isConnected&&!el.files?.length)cancel()},650)
    el.addEventListener('cancel',cancel)
    el.onchange=()=>{
      const f=el.files?.[0];done()
      if(!f)return ok(undefined)
      if(f.size>limit)return no(Error('SIZE'))
      f.text().then(ok,no)
    }
    document.body.append(el);window.addEventListener('focus',returned)
    el.click()
  })
}
