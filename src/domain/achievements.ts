import type {Game} from './model.ts'
import {campaign,lands} from './content.ts'
import {weekOf} from './regatta.ts'
import {periodAt} from './starfleet.ts'
import {board,goldFleet,stars,qualifies,crowned,codeOf,type Crossing} from './homeward.ts'
import {orderFor} from './seas.ts'
import {habitat,species,bonded} from './wild.ts'
import {badges,twinRun} from './twins.ts'
import {trails} from './trails.ts'

export const honorRule='voyage-1'
export const titles=['探险','伙伴','稀有','解谜','战术']
export const limits=[140,100,280,300,180]
export const ranks=['见习','扬帆','破浪','领航','追星','灯塔大师']
export const thresholds=[1,150,300,500,700,900]
export const ornaments=['潮纹船旗','月光船帆','极光尾迹','赛季金冠']
export const tier=(n:number)=>thresholds.filter(x=>x<=n).length-1
export const awards=(place:number,n:number)=>!Number.isSafeInteger(place)||place<1||n<10?0:
  [Math.floor(n/2),Math.floor(n/5),Math.floor(n/10),1].filter(x=>place<=x).length
export const grace=48*3600000
export function calendar(now:number){
  const q=periodAt(1,now),m=periodAt(0,now),w=weekOf(now)
  return [q,m,{start:w,until:w+7*86400000}]
}
// Keys are earned milestones, never client-supplied points. All keys are bounded by the catalogue.
export type Marks=Record<string,number>
export type Proof=[string,number,...unknown[]]
export interface Entry {proof:Proof; past?:boolean}
export function combine(to:Marks,from:Marks){
  for(const [k,v] of Object.entries(from))if(v>(to[k]??0))to[k]=v
  return to
}
export const lasting=(k:string)=>'RPVCB'.includes(k[0])
export function total(m:Marks){
  const n=(k:string,len:number)=>Array.from({length:len},(_,i)=>+(!!m[k+i])).reduce((a,b)=>a+b,0)
  const cruise=4*n('R',35),pets=6*n('P',10)+4*n('V',10),wild=10*n('C',4)+40*n('B',3)
  const aid=[0,1,2].reduce((v,i)=>v+20*Math.min(2,n('H'+i+'.',11)),0)
  const puzzles=20*(n('K',4)+n('D',2))+6*n('G',12)+3*n('X',36)
  const craft=4*(n('F',12)+Array.from({length:11},(_,i)=>m['S'+i]||0).reduce((a,b)=>a+b,0))
  const items=[cruise,pets,wild+aid,puzzles,craft]
  return {items,points:items.reduce((a,b)=>a+b,0),kept:cruise+pets+wild}
}
export function marks(proof:Proof,past=false):Marks{
  const [k,i]=proof,m:Marks={}
  if(k==='shore'){
    m['R'+i]=1
    if(i%6===5)for(let j=i-5;j<i;j++)m['R'+j]=1
    if(i%6===5&&!past)m['K'+Math.floor(i/6)]=1
  }else if(k==='pet'){
    m['P'+i]=1
    if(proof[2]===3)m['V'+i]=1
  }else if(k==='coat')m['C'+i]=1
  else if(k==='bond')m['B'+i]=1
  else if(k==='net'&&!past)m['D'+i]=1
  else if(k==='chart'&&!past){
    const a=twinRun(i,proof[2] as string)
    if(a?.win)m['G'+i]=1
    if(a?.stamp)m['X'+(i*3+badges.indexOf(a.stamp))]=1
  }else if(k==='port'){
    const run=proof[2] as Crossing,b=board(i,run)
    if(!b?.won)return m
    m['R'+(24+i)]=1
    if(!past){
      m['S'+i]=stars(b)
      if(b.helped&&b.friend)m['H'+(b.friend-1)+'.'+i]=1
      if(proof[3]===1&&i>=5){
        if(qualifies('solo',run,b))m['F'+(i-5)*2]=1
        if(qualifies('bare',run,b))m['F'+((i-5)*2+1)]=1
      }
    }
  }
  return m
}
export function shoreProof(s:Game):Proof{
  const a=s.activity,i=campaign.findIndex(d=>d.node===a.node)
  const reef=a.reef?{...a.reef,start:1,bulbs:undefined}:null
  const suffix=a.id.slice(a.id.indexOf('/'+a.node+'/')+a.node.length+2).replace(/^\d+/,'')
  return ['shore',i,a.rank,a.limit,suffix,a.party,reef,a.sea??null,a.training??{},a.knots?
    orderFor(a).slice(0,a.knots).join(''):'',a.outcome==='invite'?1:0,
    (a.turns??[]).map(t=>[codeOf(t.active),['light','burst','guard'].indexOf(t.skill),t.incoming,t.health,t.fog,t.exposed||'',t.secured||'',+(!!t.rescue?.surge)])]
}
export function milestones(prev:Game|undefined,s:Game):Entry[]{
  const v=s.voyage,g=s.growth,old=prev?.voyage,before=prev?.growth
  if(!v?.starter||!['island','pinyin'].includes(s.mode))return []
  const out:Entry[]=[],past=!prev
  const add=(proof:Proof)=>out.push(past?{proof,past:true}:{proof})
  const a=s.activity
  if(a.outcome&&!a.mission&&a.turns?.length&&(!prev?.activity.outcome||prev.activity.id!==a.id))add(shoreProof(s))
  // A saved fleet log can supply a missing two-boat witness, never a new seasonal score.
  if(past)for(const log of Object.values(v.fleet??{})){
    const d=campaign.find(x=>x.node===log.node)
    if(!d||!log.turns?.length||log.node===a.node&&a.outcome)continue
    const saved={...log,knots:d.type==='守塔'?lands[Number(d.node[0])-1].order.length:0,
      outcome:log.turns.at(-1)?.fog?'invite':'clear'} as Game['activity']
    add(shoreProof({...s,activity:saved}))
  }
  for(const [id,form] of Object.entries(g.families)){
    if(!before?.families[id]||form===3&&before.families[id]!==3){
      const dock=id==='F04'&&s.study.bonds?.some(b=>b.family===id&&b.run.startsWith(s.profile+'/1-1/'))
      const at=id===v.starter?-1:dock?0:campaign.findIndex(d=>d.invite&&d.family===id&&g.clears.includes(d.node))
      add(['pet',codeOf(id),form,at])
    }
  }
  if(g.families.F04&&v.pets?.crown&&!(before?.families.F04&&old?.pets?.crown))
    add(['coat',0,s.lap??1,codeOf(v.starter),v.pets.at])
  trails.forEach((r,i)=>{
    const path=v.trails?.[r.family]
    if(path===r.path&&old?.trails?.[r.family]!==path)add(['coat',i+1,path])
  })
  const sea=v.homeward,was=old?.homeward
  if(!sea)return out
  for(const id of species)if(bonded(sea,id)&&(!was||!bonded(was,id)))
    add(['bond',id-1,s.lap??1,sea.wild!.sites[id]!.path])
  for(const [key,slot] of Object.entries(sea.ports)){
    const i=Number(key),run=past?slot.best:slot.run
    if(!run||!past&&was?.ports[i]?.run?.log===run.log)continue
    if(board(i,run)?.won){
      const proof:Proof=['port',i,run,+(!past&&!!was&&crowned(was))]
      if(i===5&&!sea.ports[4]?.best&&goldFleet(v.cove))proof.push(v.cove!.runs.map(r=>r.records))
      add(proof)
    }
  }
  if(past)return out
  for(let k=0;k<2;k++){
    const t=sea.dives?.[k],b=was?.dives?.[k]
    if(t?.path.length===3&&(b?.path!==t.path||t.round!==b?.round))add(['net',k,t.seed,t.round,t.path])
  }
  const t=sea.sky?.twins,b=was?.sky?.twins
  if(t&&(t.at!==b?.at||t.line!==b.line)&&twinRun(t.at,t.line)?.win)add(['chart',t.at,t.line])
  return out
}
export function pathOK(i:number,lap:number,path:string){
  const id=species[i]
  if(!id||!Number.isSafeInteger(lap)||lap<1||typeof path!=='string'||!/^[0-2]{3,6}\*$/.test(path))return false
  let prefix=''
  for(const c of path){
    const v=habitat(id,lap,prefix)
    if(v.ready?c!=='*':!v.options.includes(Number(c)))return false
    prefix+=c
  }
  return true
}
export function localLegacy(s:Game):Marks{
  const m:Marks={}
  if(s.voyage){
    for(const entry of milestones(undefined,s))combine(m,marks(entry.proof,true))
    for(let i=0;i<s.growth.clears.length;i++)m['R'+i]=1
  }
  return m
}
export const lockOrder=(i:number,reverse=false)=>(reverse?[...lands[i].order].reverse():lands[i].order).join('')
