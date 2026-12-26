import {cardsFor,stage,question,type Skill} from './content.ts'
import {resolve} from './battle.ts'
import {sequence} from './voyage.ts'
import type {Weekly,Order} from '../platform/week.ts'

const d=stage('1-6')
const day=86400000
export function period(now:number){
  const ms=now+8*3600000
  const date=new Date(ms)
  return new Date(ms-((date.getUTCDay()+6)%7)*day).toISOString().slice(0,10)
}
const bank=cardsFor().filter(q=>q.kind==='base'&&q.subject==='M'&&q.unit==='MA1')
export const stormWeek=(week:string)=>(Date.parse(week)-Date.UTC(2026,11,21))%(14*day)!==0
const waves=[2,9,4,9]
const incoming=(r:Run)=>r.storm?waves[r.roundsDone%4]:d.intent[r.roundsDone%3]
export const scoreboard='guard21'
export type Run={prior?:number;resting?:true;storm?:boolean;saved?:number;id:string;step:number;phase:'fight'|'ask'|'rope'|'win'|'loss'
  health:number;fog:number;roundsDone:number;energy:number;rope:number;skill?:Skill;quiz:string[];removed:string[];score?:number}
function start(id:string,draw:(n:number)=>number):Run{
  const pool=bank.slice(),quiz:string[]=[]
  while(pool.length)quiz.push(pool.splice(draw(pool.length),1)[0].id)
  return {id,step:0,phase:'fight',health:32,fog:d.initialFog,roundsDone:0,energy:0,rope:0,quiz,removed:[]}
}
function legal(r:Run,skill:Skill){
  return skill==='light'||skill==='guard'&&!r.resting||skill==='burst'&&r.energy===2
}
function impact(r:Run,skill:Skill){
  const wave=incoming(r)
  const out=resolve({...r,active:r.storm?'F03':'F02',rank:2,limit:32},skill,wave,d.element)
  const blocked=!!r.storm&&skill==='guard'&&out.fog>0&&wave>=8
  return {out,blocked}
}
function advance(r:Run,key:string){
  if(r.phase==='fight'){
    if(!legal(r,key as Skill))throw Error('MOVE')
    r.skill=key as Skill;r.phase='ask'
  }else if(r.phase==='ask'){
    const q=question(r.quiz[r.roundsDone])
    if(!q.choices.some(c=>c.id===key)||r.removed.includes(key))throw Error('OPTION')
    if(q.answer!==key)r.removed.push(key)
    else{
      const {out,blocked}=impact(r,r.skill!)
      Object.assign(r,out)
      if(blocked)r.saved=(r.saved??0)+1
      if(r.skill==='guard')r.resting=true
      else delete r.resting
      delete r.skill;r.removed=[]
      if(!r.fog){
        r.phase='win'
        // Only tactics count. No bonus for speed, first answers or grinding.
        r.score=100+5*r.health+(10-r.roundsDone)*10+(r.saved??0)*10
      }else if(r.health<=0)r.phase='loss'
      else r.phase=r.fog<=d.initialFog/2&&r.rope<3?'rope':'fight'
    }
  }else if(r.phase==='rope'){
    if(sequence(d.node)[r.rope]!==key)throw Error('ROPE')
    if(++r.rope===3)r.phase='fight'
  }else throw Error('DONE')
  r.step++
}

export const alias=(p:number)=>['珊瑚','晨风','潮汐','星光','蓝鲸','贝壳'][p%6]+'号'+String(p).padStart(3,'0')

export function validateOrder(body:Order & {token?:string}){
  if(!body||!['open','start','move','exit'].includes(body.op)||Object.keys(body).some(k=>!['op','id','step','key','token'].includes(k)))throw Error('INPUT')
}

// Only operate on a transaction's private snapshot. Never expose quiz or answer keys.
export function playWeek(run:Run|undefined,body:Order,fresh:()=>string,draw:(n:number)=>number,storm=false,prior=0){
  if(body.op==='open')return run
  if(body.op==='start')return !run||run.phase==='win'||run.phase==='loss'?{...start(fresh(),draw),storm,prior}:run
  if(!run||run.id!==body.id||run.step!==body.step||['win','loss'].includes(run.phase))throw Error('STALE')
  if(body.op==='exit'){run.phase='loss';run.step++}
  else{
    if(typeof body.key!=='string')throw Error('KEY')
    advance(run,body.key)
  }
  return run
}

// The client gets the consequence of a legal move, never a card or an answer key.
function forecast(r:Run,skill:Skill){
  if(!legal(r,skill))return
  const {out,blocked}=impact(r,skill)
  return {clear:r.fog-out.fog,loss:r.health-out.health,bonus:blocked?10:0}
}
export function matchView(run:Run):NonNullable<Weekly['match']>{
  const q=run.phase==='ask'?question(run.quiz[run.roundsDone]):undefined
  const moves=run.phase==='fight'?{light:forecast(run,'light'),guard:forecast(run,'guard'),burst:forecast(run,'burst')}:undefined
  return {id:run.id,step:run.step,phase:run.phase,prior:run.prior,moves,hp:run.health,fog:run.fog,energy:run.energy,
    round:run.roundsDone+1,resting:run.resting,incoming:run.fog?incoming(run):0,storm:run.storm,saved:run.saved,rope:run.rope,removed:run.removed,
    prompt:q?.prompt,options:q?.choices,score:run.score}
}
