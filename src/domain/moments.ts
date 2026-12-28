import type {Game} from './model.ts'
import {stage} from './content.ts'
import {intercept} from './relay.ts'
import {debutId,debut} from './debut.ts'
import {starOf} from './encounter.ts'
import {strike,touch} from './reef.ts'
import {playTurn} from './rescue.ts'

type Battle=Game['activity']
export type Moment={id:string;node:string;who:string;name:string;target:string;from?:string;star?:number;run:string}
const serial=(run:string)=>Number(run.match(/\/[1-4]-[1-6]\/(\d+)\//)?.[1]??0)

// Re-evaluate the exact two committed strokes with and without the companion.
// A full heart, a full charge or a finishing blow may completely absorb a gift.
function second(a:Battle,sky:number){
  const d=stage(a.node)
  const b:Battle={...a,phase:'choose',health:a.limit,energy:0,fog:d.initialFog,roundsDone:0,turns:[]}
  if(a.reef)b.reef={...a.reef,sky}
  if(a.sea)b.sea={...a.sea,sky}
  for(const z of a.turns!.slice(0,2)){
    b.active=z.active
    if(b.reef){
      strike(b,z.skill)
      if(z.secured)touch(b,z.exposed,z.secured)
    }else{
      const move=playTurn(b,b,z.skill,d.intent[b.roundsDone%d.intent.length],b.turns!)
      Object.assign(b,move.state)
      b.turns!.push(z)
    }
  }
  return b
}
export function savedGift(a:Battle){
  const star=starOf(a)
  if(!star||!a.turns?.[1]||a.reef?.pattern)return
  const before=second(a,0),after=second(a,star)
  if(before.fog>after.fog)return {star,target:'雾 −'+(before.fog-after.fog)}
  if(after.health>before.health)return {star,target:(star===1?'挡住 ':'回复 ')+(after.health-before.health)}
  if(after.fog&&a.turns.length>2&&after.energy>before.energy)return {star,target:'蓄力 +'+(after.energy-before.energy)}
}
// All pictures use the same signed-off history as the awards. Nothing in
// this album can be submitted, edited or redeemed a second time.
export function moments(s:Game){
  const v=s.voyage,p=v?.pets,out:Moment[]=[]
  if(!v||!p)return out
  const add=(m:Moment)=>{if(!out.some(z=>z.id===m.id))out.push(m)}
  for(const [who,wins] of Object.entries(p.wins??{})){
    for(const [node,run] of Object.entries(wins)){
      if(debutId(run)!==who)continue
      const a=debut(who,node)
      add({id:'guest-'+who,who,node,run,name:a.name,target:node==='1-2'?'桥绳':node==='1-6'?'船锚':a.claw?'铜扣':'雾怪'})
    }
  }
  for(const [who,m] of Object.entries(p.memories)){
    if(m.kind!=='fight')continue
    const run=p.wins?.[who]?.[m.node]
    if(run)add({id:'guest-'+who,who,node:m.node,run,name:m.act,target:m.act==='救船'?'小艇':m.act==='挡浪'?'海浪':'雾怪'})
  }
  const rows=[...Object.values(v.scales??{}),...Object.values(v.firstStars??{})].sort((a,b)=>serial(a.id)-serial(b.id))
  for(const row of rows){
    const {node,id:run}=row,move=intercept(row)
    if(move&&v.scales?.[node+'*']?.id===run)add({id:'duo-'+move.to,who:move.to,from:move.from,run,node,name:move.name,target:'双箭'})
    const star=starOf(row)
    if(!star||out.some(z=>z.star===star))continue
    const gift=savedGift(row)
    if(gift)add({id:'star-'+star,who:row.turns![1].active,run,node,name:'第 2 招',...gift})
  }
  return out.sort((a,b)=>serial(a.run)-serial(b.run))
}
