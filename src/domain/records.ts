import {rules,type Skill} from './content.ts'
import type {Game} from './model.ts'

import {nightResult,better,score,recordKey,type Crossing,type Sailing} from './crossing.ts'

export interface Turn {
  twin?:string
  echo?:true
  rescue?:Crossing
  scene?:string
  exposed?:string
  secured?:'pull'|'steady'|'float'
  independent?:boolean
  issue?:number
  item?:string
  active:string
  skill:Skill
  incoming:number
  health:number
  fog:number
}
export const version='voyage-0.15.0/'+rules.version
export interface LocalRecord {
  source:'offline'
  runId:string
  stageId:string
  mission?:string
  ruleVersion:string
  move?:import('./starBow.ts').Intervention
  released?:true
  shot?:import('./starBow.ts').Shot
  turns:Turn[]
  outcome:'invite'|'clear'|'lost'
  firstClear:boolean
}
export function settleRecord(s:Game) {
  const t=s.voyage,a=s.activity
  if(!t)return
  t.last={...a.volley?.move?{move:a.volley.move}:{},...a.volley?.shot?{shot:a.volley.shot}:{},source:'offline',runId:a.id,stageId:a.node,ruleVersion:version,turns:a.turns!.slice(),
    outcome:a.outcome??'lost',firstClear:!!a.reward}
  if(a.volley?.released)t.last.released=true
  if(a.reef&&!a.reef.edition)t.last.ruleVersion='voyage-0.10.0/'+rules.version
  if(a.reef?.pattern&&a.outcome){
    if(!t.crossings&&t.best[a.node])t.oldBridgeBest=t.best[a.node]
    const result=score(a,rules.startHp+rules.hpGain*(a.rank-1))
    if(a.reef.night!==undefined){nightResult(t,a.reef.night,result,a);return}
    const best=t.crossings??={},key=recordKey(result)
    if(best[key])t.beforeDock=best[key]
    else delete t.beforeDock
    if(better(result,best[key]))best[key]=result
    t.docking=result
  }
  if(a.mission){t.last.mission=a.mission;return}
  if(a.outcome)t.best[a.node]=Math.min(a.roundsDone,t.best[a.node]??Infinity)
}
