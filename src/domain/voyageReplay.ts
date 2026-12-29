import type {Game,Args} from './model.ts'
import {duetLine,handoff} from './duet.ts'
import {codeOf,familyId} from './homeward.ts'
import {chasers,grade,hunt,pattern,portOf,sailors,tide,trick,type TideBoard,type Atlas,type TideRun,type Tides,type Trip} from './tides.ts'

// The original route is immutable. A rematch contains only strokes, never
// an editable score, seed, badge, finisher, gate, or prize.
export type Chart=Trip&{teams:string[];records?:Record<number,string[]>}
export type Heat={lap:number;goal:number;logs:string[];previous?:string[]}
export type Journal={
  gallery?:Record<number,Chart>;pages?:Record<number,Chart>;pin?:number;run?:Heat;boarding?:string[]
  tint?:Trip;useTint?:true
}
const shape=(v:object,keys:string[])=>!!v&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).every(k=>keys.includes(k))
const slot=(v:number|undefined,n:number)=>Number.isSafeInteger(v)&&v!>=0&&v!<n
const roster=(s:Game)=>Object.keys(s.growth.families).map(codeOf).sort().join('')
const keyOf=(r:Trip)=>r.path.map(p=>p.q+'/'+p.v+'/'+p.log).join('|')
const match=(xs:string[],ys:string[])=>xs.length===ys.length&&xs.every((s,i)=>s===ys[i])
const compatible=(path:TideRun[])=>path.length===3&&path.every(r=>r?.v===60)
const original=(p:Chart)=>p.path.map(r=>r.log)
const clone=(t:Trip):Trip=>({lap:t.lap,path:t.path.map(r=>({...r}))})
const lineup=(a:Atlas,lap:number)=>a.orbit&&lap>=a.orbit.start?chasers(a.orbit,lap):undefined
function witnessed(a:Atlas,lap:number,path:TideRun[]){
  const crew=a.orbit&&lap>=a.orbit.start?a.orbit.crew:''
  return [...new Set([...crew,...path.flatMap(r=>sailors(r.log).map(String))])].sort().join('')
}
export function chart(book:Tides,lap:number):Chart|undefined{
  const a=book.atlas,j=book.journal,p=j?.pages?.[lap]??Object.values(j?.gallery??{}).find(v=>v.lap===lap)
  if(p)return p
  if(!a?.recent)return
  // Pre-journal saves may still prove an original route but not its full bench.
  const path=lap===a.lap-1?a.recent:Object.values(a.best??{}).find(v=>v.lap===lap)?.path
  if(!path||!compatible(path))return
  return {...clone({lap,path}),teams:path.map((_,k)=>witnessed(a,lap,path.slice(0,k+1)))}
}
export function choices(book:Tides){
  const a=book.atlas,j=book.journal
  const ids=[(a?.lap??0)-1,j?.pin,j?.run?.lap]
  return ids.filter((id,i):id is number=>id!==undefined&&id>=0&&ids.indexOf(id)===i&&!!chart(book,id))
}
// The drawer and the three live slots share a single copy of each lap.
// All ranks are reconstructed. Never store editable seals or point totals.
export function memento(a:Atlas,page:Chart){
  const route=pattern(page.lap,page.path)!
  const stamps=[0,1,2].map(k=>canRace(page,k,a)&&scoreLine(a,page,k,topLine(page,k)).count===3)
  const marks=stamps.filter(Boolean).length
  const linked=scoreLine(a,page,3,topLine(page,3)).count===3
  return {page,route,stamps,marks,crown:marks===3,linked}
}
type Keepsake=ReturnType<typeof memento>
function prefer(x:Keepsake,y:Keepsake){
  return (x.marks-y.marks||Number(x.linked)-Number(y.linked)||x.route.golds-y.route.golds||
    y.route.steps-x.route.steps||y.page.lap-x.page.lap)>0
}
export function representatives(book:Tides){
  const a=book.atlas!,j=book.journal
  const rows=new Array<Keepsake|undefined>(8).fill(undefined)
  const laps=new Set([a.lap-1,...Object.values(a.best??{}).map(p=>p.lap),
    ...Object.values(j?.gallery??{}).map(p=>p.lap),...Object.values(j?.pages??{}).map(p=>p.lap)])
  for(const lap of laps){
    const p=chart(book,lap)
    if(!p)continue
    const x=memento(a,p),id=x.route.id,old=rows[id]
    if(!old||prefer(x,old))rows[id]=x
  }
  return rows
}
function trim(j:Journal,latest:number,a:Atlas){
  if(!j.pages)return
  for(const [k,p] of Object.entries(j.pages)){
    if([latest,j.pin,j.run?.lap].includes(+k))continue
    const x=memento(a,p),id=x.route.id,shelf=j.gallery??={},old=shelf[id]
    if(!old||prefer(x,memento(a,old)))shelf[id]=p
    delete j.pages[+k]
  }
  if(!Object.keys(j.pages).length)delete j.pages
}
function retain(j:Journal,a:Atlas,p:Chart){
  if(j.gallery){
    for(const [k,row] of Object.entries(j.gallery))if(row.lap===p.lap)delete j.gallery[+k]
    if(!Object.keys(j.gallery).length)delete j.gallery
  }
  ;(j.pages??={})[p.lap]=p
  trim(j,a.lap-1,a)
}
// Predict the exact fate of the previous pin without touching the live journal.
export function swapPreview(book:Tides,to?:number){
  const a=book.atlas!,j=book.journal!,old=j.pin!
  const copy:Journal={...j,pages:{...j.pages},gallery:{...j.gallery}}
  if(to===undefined)delete copy.pin
  else copy.pin=to
  retain(copy,a,chart(book,to??old)!)
  if(old===a.lap-1)return '最近保留'
  if(old===j.run?.lap)return '重赛保留'
  const kept=representatives({...book,journal:copy}).find(row=>row?.page.lap===old)
  return kept?.page===j.pages![old]?'星图保留':kept?'只留原局':'移出航程簿'
}
// Called only by official gate wins, before advancing the atlas lap.
// A historical partial route can at least use its proven original sailors.
export function embarkLeg(s:Game,book:Tides,a:Atlas,path:TideRun[]){
  const j=book.journal??={}
  const seats=j.boarding??a.path.map((_,n)=>witnessed(a,a.lap,a.path.slice(0,n+1)))
  seats.push(roster(s))
  if(path.length<3){j.boarding=seats;return}
  delete j.boarding
  if(compatible(path)){
    const pages=j.pages??={}
    pages[a.lap]={...clone({lap:a.lap,path}),teams:seats}
  }
  trim(j,a.lap,a)
  if(!Object.keys(j).length)delete book.journal
}
export const goalTitles=(a:Atlas,p:Chart)=>[p.lap?'金珠':'金章',lineup(a,p.lap)?'流星':'换尾','换阵']
export function canRace(p:Chart,k:number,a?:Atlas){
  if(!slot(k,4))return false
  if(k===3)return p.teams.every(xs=>xs.length>=2)&&pattern(p.lap,p.path)!.lights.every((v,i)=>
    !!duetLine(v.q,v.goal,p.teams[i])||sailors(p.path[i].log).every(f=>p.teams[i].includes(String(f)))&&!!handoff(v.q,p.path[i].log))
  if(k===2)return p.teams.every(xs=>xs.length>=2)
  if(k!==1||!a)return true
  const required=lineup(a,p.lap)
  if(required)return required.every((f,n)=>p.teams[n].includes(String(f)))
  return [...p.teams[0]].some(x=>[...p.teams[1]].some(y=>y!==x&&[...p.teams[2]].some(z=>z!==x&&z!==y)))
}
export const topLine=(p:Chart,k:number)=>p.records?.[k]??original(p)
export const replayLeg=(p:Chart,n:number,log:string)=>tide(portOf(p.path[n].q),{...p.path[n],log})!
export function courseMap(a:Atlas,p:Chart){
  const route=pattern(p.lap,p.path)!
  return {route,finish:lineup(a,p.lap),whale:hunt(p.lap,p.path,route)}
}
export function usedPair(p:Chart,logs:string[],leg:number,team:number[]){
  if(team.length!==2||p.teams[leg].length<3)return false
  return logs.slice(0,leg).some(log=>{
    const old=sailors(log)
    return old.length===2&&old.includes(team[0])&&old.includes(team[1])
  })
}
// The live meter, port verdict and final ranking all use the same rule.
function portScore(view:ReturnType<typeof courseMap>,p:Chart,goal:number,logs:string[],k:number,gold:boolean){
  const {route,finish,whale}=view,log=logs[k],team=sailors(log),head=+log[0]
  const closer=log.at(-2)
  const finishOK=finish?Number(closer)===finish[k]:!logs.slice(0,k).some(s=>s.at(-2)===closer)
  const changed=head!==+p.path[k].log[0]&&team.length===2&&!usedPair(p,logs,k,team)
  const pearl=whale?trick(whale.kind,route.lights[k].i,log)?1+Number(gold):0:gold?2:0
  const pair=goal===3?handoff(p.path[k].q,log):undefined
  const pass=[pearl===2,finishOK,changed,!!pair][goal]
  return {pass,pair,head,pearl,team,finishOK,changed}
}
export function liveMarks(p:Chart,h:Heat,view:ReturnType<typeof courseMap>,board:TideBoard){
  return p.path.map((_,i)=>{
    if(i>=h.logs.length)return 0
    const b=i===h.logs.length-1?board:replayLeg(p,i,h.logs[i])
    if(!b.won||b.pilots[view.route.lights[i].goal]<0)return 0
    const row=portScore(view,p,h.goal,h.logs,i,grade(b)===3)
    return row.pass?2:h.goal===0?row.pearl:0
  })
}
export function scoreLine(a:Atlas,p:Chart,goal:number,logs:string[]){
  const view=courseMap(a,p),path=logs.map((log,k)=>({...p.path[k],log}))
  const series=pattern(p.lap,path)!
  const rows=series.lights.map((l,k)=>({...l,...portScore(view,p,goal,logs,k,l.gold)}))
  const count=rows.filter(v=>v.pass).length
  const extra=goal===0&&view.whale?rows.filter(r=>r.pearl>0).length:0
  return {rows,count,steps:series.steps,extra}
}
type Result=ReturnType<typeof scoreLine>
export const compare=(x:Result,y:Result)=>x.count-y.count||x.extra-y.extra||y.steps-x.steps
const ahead=(a:Atlas,p:Chart,k:number,line:string[],other:string[])=>compare(scoreLine(a,p,k,line),scoreLine(a,p,k,other))>0
export function position(p:Chart,h:Heat){
  const leg=h.logs.length-1,log=h.logs[leg],board=replayLeg(p,leg,log)
  const gate=pattern(p.lap,p.path)!.lights[leg]
  const lit=board.pilots[gate.goal]>=0
  return {leg,log,board,gate,lit,clear:board.won&&lit,done:leg===2&&board.won&&lit}
}
export function savedTint(j?:Journal){
  const t=j?.tint
  return t&&hunt(t.lap,t.path,pattern(t.lap,t.path)!)
}
export function playAgain(s:Game,book:Tides,args:Args){
  const a=book.atlas
  if(!a?.recent||s.voyage!.screen==='shop')return false
  const lap=args.area!,key=args.key,j=book.journal??={},run=j.run
  if(!slot(lap,a.lap))return false
  if(key==='tripTint'||key==='tripRetint'){
    if(!shape(args,['key','area','action'])||!slot(args.action,3))return false
    const spray=a.sprays?.[args.action!]
    if(!spray||spray.lap!==lap||j.tint?.lap===lap||(key==='tripRetint')!==!!j.tint)return false
    j.tint=clone(spray);j.useTint=true;a.escort=args.action
    return true
  }
  if(key==='tripWear'||key==='tripLatest'){
    if(!shape(args,['key','area'])||lap!==j.tint?.lap)return false
    const k=savedTint(j)!.kind
    if(key==='tripWear'){if(j.useTint&&k===a.escort)return false;j.useTint=true}
    else {if(!j.useTint)return false;delete j.useTint}
    a.escort=k
    return true
  }
  const p=chart(book,lap)
  if(!p)return false
  if(key==='tripPin'||key==='tripRepin'||key==='tripUnpin'){
    if(!shape(args,['key','area']))return false
    if(key==='tripUnpin'){
      if(j.pin!==lap)return false
      delete j.pin
    }else{
      if(j.pin===lap||(key==='tripRepin')!==(j.pin!==undefined))return false
      j.pin=lap
    }
    retain(j,a,p)
    if(!Object.keys(j).length)delete book.journal
    return true
  }
  if(key==='tripStart'||key==='tripRestart'){
    if(!shape(args,['key','area','action'])||!canRace(p,args.action!,a))return false
    const abandon=!!run&&!position(j.pages![run.lap],run).done
    if((key==='tripRestart')!==abandon)return false
    j.run={lap,goal:args.action!,logs:['']}
    retain(j,a,p)
    return true
  }
  if(!run||run.lap!==lap)return false
  const {leg,log,board,done,clear}=position(p,run)
  if(done||args.action!==board.step||args.attempt!==board.q||args.issue!==leg)return false
  const expected=['key','area','action','attempt','issue']
  if(key==='tripReset'||key==='tripNext'){
    if(!shape(args,expected))return false
    if(key==='tripReset'){
      if(!log)return false
      run.logs[leg]=''
    }else{
      if(!clear||leg>=2)return false
      run.logs.push('')
    }
    return true
  }
  if(key!=='tripCast'||board.end||!shape(args,[...expected,'family','option'])||
     typeof args.family!=='string'||!/^F(0[1-9]|10)$/.test(args.family)||
     typeof args.option!=='string'||!/^[012]$/.test(args.option)||!board.left[+args.option])return false
  const id=codeOf(args.family)
  if(!p.teams[leg].includes(String(id)))return false
  run.logs[leg]+=String(id)+args.option
  const after=replayLeg(p,leg,run.logs[leg])
  if(!after)return false
  if(leg===2&&after.won&&after.pilots[pattern(lap,p.path)!.lights[leg].goal]>=0){
    const top=topLine(p,run.goal)
    if(ahead(a,p,run.goal,run.logs,top)){
      run.previous=top.slice()
      const records=p.records??={}
      records[run.goal]=run.logs.slice()
    }
  }
  return true
}

type Owned=Game['growth']['families']
function teamOK(team:string,owned:Owned,log:string){
  return typeof team==='string'&&/^\d{1,10}$/.test(team)&&team.split('').every((id,n)=>
    (!n||id>team[n-1])&&Object.hasOwn(owned,familyId(+id)))&&sailors(log).every(f=>team.includes(String(f)))
}
function legal(p:Chart,logs:string[],partial=false){
  if(!Array.isArray(logs)||logs.length>3||logs.length<(partial?1:3))return false
  const route=pattern(p.lap,p.path)!
  for(let n=0;n<logs.length;n++){
    const log=logs[n],b=replayLeg(p,n,log)
    if(!b||sailors(log).some(f=>!p.teams[n].includes(String(f))))return false
    if((!partial||n<logs.length-1)&&(!b.won||b.pilots[route.lights[n].goal]<0))return false
  }
  return true
}
// An old pinned trip must satisfy the same chronological, port, whale and
// constellation bounds as a retained official trip. Only originals are
// included in that check. Personal improvements never enter official scores.
export function validJournal(j:Journal,a:Atlas,owned:Owned,trips:Trip[]){
  if(!shape(j,['gallery','pages','pin','run','boarding','tint','useTint'])||!Object.keys(j).length)return false
  if(j.boarding!==undefined&&(!Array.isArray(j.boarding)||j.boarding.length!==a.path.length||!a.path.length||
    a.path.some((r,i)=>!teamOK(j.boarding![i],owned,r.log))))return false
  const bind=(p:Trip)=>{
    if(!slot(p.lap,a.lap)||!Array.isArray(p.path)||!compatible(p.path))return false
    const v=pattern(p.lap,p.path,owned),w=v&&a.best?.[v.id],high=w&&pattern(w.lap,w.path,owned)
    if(!v||!high||v.golds>high.golds||v.golds===high.golds&&v.steps<high.steps)return false
    const old=trips.find(t=>t.lap===p.lap)
    if(old)return keyOf(old)===keyOf(p)
    trips.push(p)
    return true
  }
  if(j.useTint!==undefined&&(j.useTint!==true||!j.tint))return false
  if(j.tint!==undefined){
    if(!shape(j.tint,['lap','path'])||!bind(j.tint))return false
    const spray=savedTint(j)
    if(!spray?.rainbow||!a.sprays?.[spray.kind]||a.sprays[spray.kind].lap<j.tint.lap)return false
  }
  const pages=j.pages,run=j.run
  if(j.pin!==undefined&&(!slot(j.pin,a.lap)||!pages?.[j.pin]))return false
  if(run!==undefined&&(!shape(run,['lap','goal','logs','previous'])||!slot(run.lap,a.lap)||!pages?.[run.lap]))return false
  if(pages!==undefined&&(!shape(pages,[a.lap-1,j.pin,run?.lap].filter(x=>x!==undefined).map(String))||!Object.keys(pages).length))return false
  const gallery=j.gallery
  if(gallery!==undefined&&(!shape(gallery,[...'01234567'])||!Object.keys(gallery).length))return false
  const laps=new Set<number>()
  for(const [slot,p] of [...Object.entries(pages??{}),...Object.entries(gallery??{})]){
    const stored=gallery?.[+slot]===p
    const lap=stored?p?.lap:+slot
    if(laps.has(lap))return false
    laps.add(lap)
    if(!shape(p,['lap','path','teams','records'])||p.lap!==+lap||!bind(p)||!Array.isArray(p.teams)||p.teams.length!==3||
      p.path.some((r,i)=>!teamOK(p.teams[i],owned,r.log)||
        i>0&&[...p.teams[i-1]].some(id=>!p.teams[i].includes(id))))return false
    if(stored&&(lap===a.lap-1||pattern(lap,p.path)!.id!==+slot))return false
    if(a.orbit&&p.lap>=a.orbit.start&&p.teams.some(team=>[...a.orbit!.crew].some(f=>!team.includes(f))))return false
    if(p.records!==undefined){
      if(!shape(p.records,['0','1','2','3'])||!Object.keys(p.records).length)return false
      for(const [k,line] of Object.entries(p.records)){
        if(!canRace(p,+k,a)||!legal(p,line)||!ahead(a,p,+k,line,original(p)))return false
      }
    }
  }
  if(run){
    const p=pages![run.lap],k=run.goal,logs=run.logs
    if(!canRace(p,k,a)||!legal(p,logs,true))return false
    const done=position(p,run).done,top=topLine(p,k)
    if(run.previous!==undefined){
      const old=run.previous
      if(!done||!legal(p,old)||!match(top,logs)||!ahead(a,p,k,logs,old)||
        !match(old,original(p))&&!ahead(a,p,k,old,original(p)))return false
    }
    if(done&&ahead(a,p,k,logs,top))return false
  }
  return true
}
