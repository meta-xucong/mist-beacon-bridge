import {targets} from './starBow.ts'
import {campaign,stage} from './content.ts'
import {debutId} from './debut.ts'
import type {Game} from './model.ts'

// One stamp per (partner, main stage). The winning run is also a receipt
// for the animation, including after a reload or a second, post-win invite.
export type Victories=Record<string,Record<string,string>>
export type Power=Record<string,number>
export const milestones=[1,3,6,10]
export const powerAt=(n:number)=>milestones.filter(k=>k<=n).length
export function progress(s:Game,id:string){
  const book=s.voyage?.pets?.wins?.[id]
  const wins=book?Object.keys(book).length:0
  const earned=!!s.activity.outcome&&book?.[s.activity.node]===s.activity.id
  const boost=powerAt(wins)
  return {wins,earned,level:boost+1,before:powerAt(wins-Number(earned))+1,goal:milestones[boost]}
}
export function fighters(a:Game['activity']){
  const ids=new Set(a.turns?.map(t=>t.active))
  const h=debutId(a.id)
  if(h&&ids.size)ids.add(h)
  const shot=a.volley?.shot
  if(shot){
    if(a.volley?.move)ids.add(a.volley.move.family)
    if(a.volley?.move?.support)ids.add(a.volley.move.support)
    ids.add(shot.family)
    const mate=targets(a,shot).mate
    if(mate)ids.add(mate)
  }
  return ids
}
export function markVictory(s:Game){
  const a=s.activity,pet=s.voyage?.pets
  if(!pet||a.mission)return
  const book=pet.wins??={}
  for(const id of fighters(a)){
    const row=book[id]??={}
    row[a.node]??=a.id
  }
}
type Board={node:string;party:string[];id:string;reef?:{power?:Power};sea?:{power?:Power}}
export function freezePower(s:Game){
  const a=s.activity,field=a.reef??a.sea
  if(!field||a.mission||stage(a.node).type==='守塔')return
  const power:Power={}
  for(const id of a.party){
    const n=powerAt(progress(s,id).wins)
    if(n)power[id]=n
  }
  if(Object.keys(power).length)field.power=power
}
export function validPower(a:Board,maxWins=campaign.length){
  const power=(a.reef??a.sea)?.power
  return power===undefined||!!power&&typeof power==='object'&&!Array.isArray(power)&&
    stage(a.node).type!=='守塔'&&Object.keys(power).length>0&&
    Object.entries(power).every(([id,n])=>a.party.includes(id)&&Number.isInteger(n)&&n>0&&n<=powerAt(maxWins))
}
export function validGrowth(s:Game){
  const a=s.activity,p=s.voyage!.pets,book=p?.wins,g=s.growth
  if(book!==undefined){
    if(!book||typeof book!=='object'||Array.isArray(book))return false
    const participants=fighters(a)
    for(const [id,row] of Object.entries(book)){
      if(!Object.hasOwn(g.families,id)||!row||typeof row!=='object'||Array.isArray(row)||!Object.keys(row).length)return false
      const bond=s.study.bonds?.find(q=>q.family===id)
      const joined=bond?Number(bond.run.slice(s.profile.length+1).split('/')[1]):0
      for(const [node,run] of Object.entries(row)){
        if(!g.clears.includes(node)||typeof run!=='string'||!run.startsWith(s.profile+'/'+node+'/')||run===bond?.run)return false
        const serial=run.slice(s.profile.length+node.length+2).split('/')[0],n=Number(serial)
        if(!Number.isSafeInteger(n)||String(n)!==serial||n<3||n>s.rev||n<=joined||run.length>240)return false
        if(run===a.id&&(!a.outcome||a.mission||node!==a.node||!participants.has(id)))return false
      }
    }
  }
  // Old records predate individual training. Historical fleet records may
  // have less power than a pet has today, but never more.
  for(const l of [a,...Object.values(s.voyage!.fleet??{}),...Object.values(s.voyage!.scales??{}),...Object.values(s.voyage!.firstStars??{})] as Board[]){
    if(!validPower(l))return false
    const items=(l.reef??l.sea)?.power
    for(const [id,v] of Object.entries(items??{})){
      const row=book?.[id]
      if(!row||v>powerAt(Object.keys(row).length-Number(row[l.node]===l.id)))return false
    }
    if(l===a&&!a.mission&&(a.reef||a.sea)&&stage(a.node).type!=='守塔'&&
       (a.outcome||s.voyage!.suspended||['story','fight'].includes(s.voyage!.screen))){
      for(const id of a.party)if((items?.[id]??0)!==progress(s,id).before-1)return false
    }
  }
  return true
}
