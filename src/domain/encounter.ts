import {validTwin} from './pennants.ts'
import {memoryOf,validRivals,type Memory} from './feint.ts'
import {coveredPair,inDuel,needsChase,parried,tell} from './duel.ts'
import {firstWatch,intercept,crewOf,opening,validCrew,rosterFor,type Crew} from './relay.ts'
import {family,stage,type Skill} from './content.ts'
import {tidePath} from './currents.ts'
import type {Game,Args} from './model.ts'

type Field={rival?:Memory;sky?:number;sync?:55|62|70|71;crew?:Crew;forms?:Record<string,number>}
type Stroke={active:string;skill:Skill;secured?:string}
type Board={party?:string[];id?:string;node?:string;reef?:Field;sea?:Field&{coast?:true;signal?:number};turns?:Stroke[];energy?:number}
type Gain={damage:number;shield:number;heal:number;energy:number}
type Battle=Game['activity']
export type StarNest={eggs:Record<number,{node:string;run:string;step:number}>;active:number}
export const starNames=['','翠翼团雀','月泡鳐','枫火龙','彗尾狐']
export const starGifts=['','护盾 +5','回复 +4','追击 +3','蓄力 +1']
export const beasts=['岩盔螺','冲浪犀','吞灯蝠','镜面鳐']
const species:Record<string,number>={
  '1-3':0,'1-4':1,'1-5':2,
  '2-1':1,'2-2':3,'2-3':0,'2-4':2,'2-5':3,
  '3-1':1,'3-2':2,'3-3':3,'3-4':0,'3-5':1,
  '4-1':3,'4-2':0,'4-3':1,'4-4':2,'4-5':0
}
export const starOf=(a:Board)=>(a.reef??a.sea)?.sky
export function beast(a:Board){
  if(starOf(a)!==undefined&&a.node&&Object.hasOwn(species,a.node))return species[a.node]
}
export function validSky(a:Board){
  const n=starOf(a)
  const version=(a.reef??a.sea)?.sync
  if(!validCrew(a)||!validTwin(a))return false
  if(version!==undefined&&(version!==55&&version!==62&&version!==70&&version!==71||n===undefined||!a.id?.includes('/pets12/')||a.sea&&!tidePath(a)))return false
  return n===undefined||Number.isInteger(n)&&n>=0&&n<=4&&beast(a)!==undefined
}
export function setOut(s:Game,old?:Battle){
  const a=s.activity,field=a.reef??a.sea,p=s.voyage?.pets
  if(!p||!field||a.mission||!Object.hasOwn(species,a.node))return
  const sky=old?starOf(old):p.nest?.active??0
  if(sky!==undefined)field.sky=sky
  if(sky!==undefined&&(!old||syncOn(old)))field.sync=55
  const frozen=old&&crewOf(old)
  if(old&&memoryOf(old))field.rival={...memoryOf(old)!}
  if(frozen){field.sync=(old.reef??old.sea)?.sync??62;field.crew={...frozen}}
}
export function syncOn(a:Board){
  const version=(a.reef??a.sea)?.sync
  return (version===55||version===62||version===70||version===71)&&beast(a)!==undefined
}
export const hornWave=[3,2,9,2]
export const breaks=['破壳','撞回','截火','破镜']
// Read the original wave, not the final "incoming" field (a finisher cancels it).
// Recompute the same prefix for a preview, a strike, a replay and a saved medal.
export function duet(a:Board,stroke?:Stroke){
  if(!syncOn(a))return
  const turns=stroke?[...a.turns??[],stroke]:a.turns??[],kind=beast(a)!
  const special=intercept(a,turns)
  if(inDuel(a)){
    const broken=parried(a,turns)
    const escorted=a.sea?!!(special||tidePath({...a,turns})?.saved):turns.some(t=>!!t.secured)
    const label=broken?(tell(a,turns)==='guard'?'盾反':tell(a,turns)==='light'?'截击':'破甲'):
      turns.length>=3?'追击':special?.name??breaks[kind]
    return {kind,broken,escorted,at:broken?2:-1,combo:broken&&escorted,label}
  }
  if(special)return {kind,broken:true,at:special.name==='破炉'&&turns[1].skill!=='burst'?2:1,escorted:!!a.sea||turns.some(z=>!!z.secured),combo:!!a.sea||turns.some(z=>!!z.secured),label:special.name}
  const route=tidePath({...a,turns})
  const escorted=route?.saved??turns.some(z=>!!z.secured)
  const at=turns.findIndex((z,i)=>{
    const prev=turns[i-1],swap=!!prev&&prev.active!==z.active
    switch(kind){
      case 0:return swap||z.skill==='burst'||prev?.skill==='light'&&(z.skill==='light'||
        a.node==='2-3'&&z.skill==='guard'&&!!tidePath({...a,turns:turns.slice(0,i+1)})?.saved)
      case 1:{
        const hits=a.reef?hornWave:stage(a.node!).intent
        return z.skill==='guard'&&prev?.skill!=='guard'&&hits[i%hits.length]>=8
      }
      case 2:return z.skill==='burst'||!!a.sea&&i===1&&prev.skill==='guard'&&z.skill==='light'
      case 3:return i===1&&(swap||prev.skill!==z.skill)
    }
    return false
  })
  const broken=at>=0
  return {kind,broken,at,escorted,combo:broken&&escorted,label:kind===2&&turns[at]?.skill==='burst'?'爆灯':breaks[kind]}
}
export const hasTag=(xs:Stroke[])=>xs.some((v,i)=>i>0&&v.active!==xs[i-1].active)
export const bonds=[
  {name:'同心盾',icon:'shield',delta:'盾 +5',damage:0,shield:5,heal:0,energy:0},
  {name:'春雨',icon:'heart',delta:'心 +4 盾 +2',damage:0,shield:2,heal:4,energy:0},
  {name:'燎原',icon:'sword',delta:'追击 +4',damage:4,shield:0,heal:0,energy:0},
  {name:'蒸汽',icon:'bolt',delta:'能 +1 盾 +2',damage:0,shield:2,heal:0,energy:1}
] as const
export function pairing(from:string,to:string){
  const a=family(from).element,b=family(to).element
  const has=(e:string)=>e===a||e===b
  return a===b?0:!has('焰')?1:!has('潮')?2:3
}
export const firstTag=(turns:Stroke[],id:string)=>turns.length>0&&turns.at(-1)!.active!==id&&!hasTag(turns)?
  pairing(turns.at(-1)!.active,id):undefined
// A move icon on the creature and on the matching key. No timer or separate phase.
export function stance(a:Board,hit:number,active:string){
  const kind=beast(a)
  if(kind===undefined)return
  const steps=a.turns??[],last=steps.at(-1)
  const swap=!!last&&last.active!==active
  // The escort can give a spark before the second compulsory fire. Protect
  // that stroke, otherwise the passenger would ask for an uncastable burst.
  const path=kind===2&&a.energy===2?tidePath(a):undefined
  const tending=!!path&&!path.saved&&path.guide==='light'
  const full=a.energy===2&&!tending
  const cracked=last?.skill==='light'
  let counter:Skill|undefined
  if(kind===0)counter=full?'burst':'light'
  if(kind===1&&hit>=8&&last?.skill!=='guard')counter='guard'
  if(kind===2)counter=full?'burst':'light'
  if(kind===3&&last)counter=full&&last.skill!=='burst'?'burst':last.skill==='light'&&!swap?'guard':'light'
  const label=kind===0?(cracked||swap||full?'破壳':'硬壳'):kind===1?(counter?'冲撞':'蓄势'):
    kind===2?(full?'偷火':'追火'):last?(swap?'破镜':'模仿'):'照镜'
  if(syncOn(a)){
    if(kind===2&&!last&&tidePath(a)?.guide==='guard')counter='guard'
    if(kind===0&&a.node==='2-3'&&cracked&&tidePath(a)?.guide==='guard')counter='guard'
  }
  return {kind,counter,label,swap,full,cracked,mimic:kind===3&&last?.skill}
}
export function encounterEffect(out:Gain,a:Board,id:string,skill:Skill,hit:number){
  const pose=stance(a,hit,id)
  if(!pose)return ''
  const steps=a.turns??[],labels:string[]=[]
  const big=skill==='burst',light=skill==='light'
  const path=crewOf(a)?.[id]
  if(path&&light&&!steps.length){
    const lift=opening(path,hit)
    out.shield=Math.max(out.shield,lift.shield)
    out.energy=Math.max(out.energy,lift.energy)
    labels.push(path==='guard'?'护航':'追浪')
  }
  if(path&&firstWatch(a)&&!steps.length&&skill==='guard'){
    out.shield=Math.max(hit,out.shield)
    out.energy=Math.max(out.energy,2)
    labels.push('蓄满')
  }
  if(pose.kind===0){
    if(big||pose.swap||pose.cracked&&(light||pose.counter==='guard'&&skill==='guard')){out.damage+=3;labels.push('破壳')}
    else{out.damage=Math.max(1,out.damage-2);labels.push('硬壳')}
  }
  if(pose.kind===1&&pose.counter&&skill==='guard'){
    out.shield+=4;out.damage+=4;labels.push('撞回')
  }
  if(pose.kind===2&&pose.full){
    if(big){out.damage+=4;labels.push('爆灯')}
    else if(light){out.energy=-1;labels.push('偷火')}
  }
  if(pose.kind===2&&a.sea&&syncOn(a)&&steps.length===1&&steps[0].skill==='guard'&&light){
    out.shield+=4;labels.push('截火')
  }
  if(pose.mimic){
    if(pose.mimic===skill&&!pose.swap){out.damage=Math.max(1,out.damage-4);labels.push('镜挡')}
    else{out.shield+=2;out.damage+=2;labels.push('破镜')}
  }
  const duo=firstTag(steps,id)
  if(duo!==undefined){
    const gift=bonds[duo]
    out.damage+=gift.damage;out.shield+=gift.shield;out.heal+=gift.heal;out.energy+=gift.energy
    labels.push(gift.name)
  }
  const star=starOf(a)
  if(star&&steps.length===1){
    if(star===1)out.shield+=5
    if(star===2)out.heal+=4
    if(star===3)out.damage+=3
    if(star===4){
      if((a.energy??0)+out.energy>=2)out.damage+=3
      else out.energy++
    }
    labels.push(starNames[star])
  }
  if(inDuel(a)){
    if(coveredPair(a,id,skill)){
      out.shield=Math.max(hit,out.shield)
      labels.push('合挡')
    }
    if(steps.length===1&&(skill!=='burst'||memoryOf(a)?.wins))out.energy=Math.max(out.energy,2-(a.energy??0))
    if(steps.length>=2){
      if(steps.length===2&&skill===tell(a)&&needsChase(a,id)){
        out.shield=Math.max(hit,out.shield)
        labels.push('挡下')
      }else if(steps.length===2&&skill===tell(a))labels.push(skill==='guard'?'盾反':skill==='light'?'截击':'破甲')
      else labels.push(steps.length===2?'闪身':'追击')
    }
  }
  return labels.join(' · ')
}

export function hideout(s:Game,island:number){
  return 3+((s.lap??1)+['F01','F02','F03'].indexOf(s.voyage!.starter!)+island)%3
}
export function findStar(s:Game){
  const p=s.voyage?.pets,a=s.activity,k=+a.node[0],n=+a.node[2]
  if(!p||beast(a)===undefined||a.mission||n<3||p.nest?.eggs[k]||
     n<hideout(s,k)&&!a.volley?.shot?.net&&!hasTag(a.turns??[]))return
  const nest=p.nest??={active:0,eggs:{}}
  nest.eggs[k]={node:a.node,run:a.id,step:0}
}
export function handleStar(s:Game,args:Args){
  const v=s.voyage!,a=s.activity,{area:id,key,action}=args,nest=v.pets?.nest
  if(!nest||!id||!Number.isInteger(id)||id<1||id>4||!Object.hasOwn(nest.eggs,id)||v.suspended||
    a.issued||Object.keys(args).length!==3)return false
  const egg=nest.eggs[id]
  if(key==='follow'){
    const hatch=v.screen==='fight'&&a.phase==='won'&&a.id===egg.run&&!!a.volley?.shot
    if(v.screen!=='crew'&&!hatch||egg.step!==2||nest.active===id||action!==nest.active)return false
    nest.active=id
    return true
  }
  if(key!=='touch'||egg.step!==action||action>=2||
    !(v.screen==='crew'||v.screen==='fight'&&a.phase==='won'&&(!a.contact||a.joined)&&egg.run===a.id))return false
  egg.step++
  if(egg.step===2&&!nest.active)nest.active=id
  return true
}
export function validNest(s:Game){
  const v=s.voyage!,a=s.activity,nest=v.pets?.nest
  if(nest!==undefined){
    if(!nest||typeof nest!=='object'||Array.isArray(nest)||Object.keys(nest).length!==2||
       !Number.isInteger(nest.active)||!nest.eggs||typeof nest.eggs!=='object'||Array.isArray(nest.eggs)||
       !Object.keys(nest.eggs).length)return false
    let friends=0
    for(const [key,egg] of Object.entries(nest.eggs)){
      if(!/^[1-4]$/.test(key)||!egg||typeof egg!=='object'||Array.isArray(egg)||Object.keys(egg).length!==3||
        ![0,1,2].includes(egg.step)||!s.growth.clears.includes(egg.node)||egg.node[0]!==key||
        !/^[1-4]-[3-5]$/.test(egg.node)||typeof egg.run!=='string'||!egg.run.startsWith(s.profile+'/'+egg.node+'/')||
        !egg.run.includes('/pets12/')||egg.run.length>240)return false
      const serial=Number(egg.run.slice(s.profile.length+1).split('/')[1])
      if(!Number.isSafeInteger(serial)||serial<3||serial>s.rev)return false
      if(egg.run===a.id&&(!a.outcome||beast(a)===undefined||+egg.node[2]<hideout(s,+key)&&!a.volley?.shot?.net&&!hasTag(a.turns??[])))return false
      if(!s.study.history.some(h=>h.done&&(h.battleRun===egg.run||h.lampRun===egg.run))&&!s.withdrawn)return false
      if(egg.step===2)friends++
    }
    if(friends?nest.eggs[nest.active]?.step!==2:nest.active!==0)return false
  }
  for(const b of [a,...Object.values(v.fleet??{}),...Object.values(v.scales??{}),...Object.values(v.firstStars??{}),...Object.values(v.pennants??{})]){
    const n=starOf(b)
    if(!validSky(b)||n&&(!nest||nest.eggs[n]?.step!==2||nest.eggs[n].run===b.id))return false
  }
  if(!validRivals(s))return false
  const c=crewOf(a)
  if(!a.outcome&&(v.screen==='fight'||v.suspended)){
    if(!!c!==!!(v.relay62&&a.volley))return false
    if(c){
      if(!!v.coast71!==inDuel(a))return false
      const wanted=rosterFor(s)
      if(a.party.some(id=>c[id]!==wanted[id]))return false
    }
  }
  const active=starOf(a)
  if(active!==undefined&&!a.outcome&&(v.screen==='fight'||v.screen==='story'||v.suspended)&&active!==(nest?.active??0))return false
  return true
}
