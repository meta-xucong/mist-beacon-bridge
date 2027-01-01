import {family,stage,question,rules,type Skill} from './content.ts'
import type {Game} from './model.ts'
import type {Turn} from './records.ts'
import {stray,crossing,forecast,guidance,steer,relayFor,type Route,type Pattern} from './crossing.ts'
import {reserve} from './starBow.ts'
import {impact,inDuel,remainingAfterPull} from './duel.ts'
import {intercept} from './relay.ts'
import {duet,hornWave} from './encounter.ts'
import {tactics} from './tactics.ts'
import {debutId} from './debut.ts'

export interface Reef {
  wing?:import('./starBow.ts').Wing
  rival?:import('./feint.ts').Memory
  sync?:55|62|70|71;crew?:import('./relay.ts').Crew
  sky?:number
  hunt?:true
  power?:import('./partnerLevel.ts').Power
  relay?:13
  night?:number
  target?:Route
  root?:true
  moor?:number
  edition?:11
  pattern?:Pattern
  forms:Record<string,number>
  start:number
  bulbs:{issue:number;item:string}[]
}
type Battle=Game['activity']
// The only free stroke can be the final burst of a cleared, unsealed shore.
function finishingBlow(a:Battle){
  return !!(a.reef?.edition&&!a.reef.pattern&&(a.reef.hunt||a.id.includes('/buoy15/'))&&
    (!a.fog||a.volley?.held)&&a.roundsDone===a.reef.bulbs.length*2+1&&a.roundsDone>=3&&a.turns?.at(-1)?.skill==='burst')
}
export const lamp=(a:Battle)=>inDuel(a)?a.reef!.bulbs.length*4-a.roundsDone:
  a.reef!.bulbs.length*2-a.roundsDone+Number(finishingBlow(a))
export function finisher(a:Battle){
  return !!(a.reef?.edition&&!a.reef.pattern&&(a.reef.hunt||a.id.includes('/buoy15/'))&&
    a.phase==='choose'&&!a.issued&&a.health&&a.fog&&a.energy===2&&lamp(a)===0&&
    !exposed(a)&&!tide(a).object&&effect(a,'burst').fog===0)
}
// A single teammate can close a one-hit gap with the existing tag bonus.
// Offer the swap, never spend the move on the player's behalf.
export function finishingPartner(a:Battle){
  if(!a.reef||a.swapped||a.issued||a.energy!==2||a.phase!=='choose'||lamp(a)!==0||
     a.party.length<2||exposed(a)||finisher(a))return
  return a.party.find(id=>id!==a.active&&finisher({...a,active:id,swapped:true}))
}
function revealed(a:Battle){
  const last=a.turns!.at(-1)
  return !last?.secured?last?.exposed:undefined
}
// Older battles clamped fog at one. Give a stranded player an exit without
// retroactively changing a single stroke, parked question or paid swap.
function stranded(a:Battle){
  if(a.fog===1&&a.health&&a.turns!.length&&!a.reef?.pattern&&!a.id.includes('/buoy15/')&&/^1-[2-5]$/.test(a.node))
    return tide(a).object
}
export const exposed=(a:Battle)=>revealed(a)??(!a.swapped&&!a.issued&&a.phase==='choose'?stranded(a):undefined)
export function secured(a:Battle){return a.turns!.filter(v=>v.secured).length}
export const objects:Record<string,string[]>={
  '1-1':[],'1-2':['rope'],'1-3':['leaf'],'1-4':['bubble'],'1-5':['bell'],'1-6':['anchor','ferry','bridge']
}
export const labels:Record<string,string>={rope:'拉绳',leaf:'取扣',bubble:'捞绳',bell:'敲钟',anchor:'扣紧',ferry:'开船',bridge:'落桥'}
export const talents:Record<string,[string,string,string]>={
  F01:['叶刃','连击追风','连击闪避'],
  F02:['水泡','大招回血','水盾回血'],
  F03:['火花','大招点火','余火追击'],
  F04:['蟹钳','格挡反击','反击蓄星']
}
export function trait(id:string,form:number){
  const t=talents[id]
  if(!t)return family(id).burst
  return form===3?t[2]+'＋':t[form]
}
// Forecast, hit resolution and saved encounter replay share the same tide table.
const waves:Record<string,number[][]>={
  '1-1':[[2,2,3]], '1-2':[[9,2,4]], '1-3':[[2,4,7,2]],
  '1-4':[hornWave], '1-5':[[4,8,2,5]], '1-6':[[3,3,10,2],[8,2,4],[2,3,9]]
}
export function tide(a:Battle){
  const done=secured(a),turns=a.turns!,list=waves[a.node],pattern=a.reef?.hunt?[2,8,3]:list[Math.min(list.length-1,done)]
  let n=0
  for(let j=turns.length-1;j>=0&&!turns[j].secured;j--)n++
  if(list.length===1)n=turns.length
  const {hit,next}=a.reef?.pattern?forecast(a,objects[a.node][done]):{hit:pattern[n%pattern.length],next:pattern[(n+1)%pattern.length]}
  return {done,n,hit,next,object:objects[a.node][done],heavy:hit>=8}
}
export function effect(a:Battle,skill:Skill,powered=true){
  const id=a.active,form=a.reef!.forms[id],d=stage(a.node)
  const {hit,object,heavy,n}=tide(a),last=a.turns!.at(-1)
  const light=skill==='light',guard=skill==='guard',big=skill==='burst',fresh=last?.skill!=='guard'
  const block=guard&&fresh,tag=!!last&&last.active!==id
  const pair=light&&last?.skill==='light'&&!last.secured
  const edge=rules.advantage[family(id).element as keyof typeof rules.advantage]===d.element
  let damage=(light?5:big?10:block?2:1)+Math.min(2,Math.floor((a.rank-1)/3))+(edge?1:0)
  let shield=block?10:0,heal=0,energy=big?-2:light||block&&heavy?1:0
  let tech=''
  // The opening lesson gives every first-form starter a reason to spend two sparks.
  if(a.id.includes('/dawn15/')&&a.node==='1-1'&&light&&id==='F03'&&form===1&&a.rank===1)damage=5
  if(a.reef?.hunt&&block&&heavy){damage++;tech='反击'}
  if(tag){damage+=2;tech='接力'}
  if(big){damage+=2*(form-1);tech=family(id).burst}
  if(id==='F01'&&pair){
    // One dodge per completed pair, never permanent invulnerability on repeated taps.
    let run=0
    for(let j=a.turns!.length-1;j>=0&&a.turns![j].skill==='light'&&!a.turns![j].secured;j--)run++
    if(run%2){damage+=form+1;shield+=form>=2?hit:0;tech=form>=2?'闪避':'追风'}
  }
  if(id==='F02'&&big){heal+=3+form;shield+=form>=2?6:0;tech='水泡'}
  if(id==='F03'){
    if(big)damage+=2
    if(last?.active===id&&last.skill==='burst'){damage+=2*form;tech='余火'}
  }
  if(id==='F04'&&block){damage+=Math.min(hit,2+form);energy=form>=2?1:energy;tech='反击'}
  if(!talents[id]&&big){
    if(family(id).role==='愈')heal+=4
    if(family(id).role==='守')shield+=6
    if(family(id).role==='攻')damage+=2
  }
  const out=tactics({damage,heal,shield,energy},a,id,skill,true,hit)
  out.tech=[tech,out.tech].filter(Boolean).join('＋')
  if(a.reef!.pattern){
    const {z,reveal,breakWave,shield:cover,heal:gift}=steer(a,object,skill,block,hit,powered)
    out.shield+=cover;out.heal+=gift
    if(z.relay)out.tech=({F01:'避浪',F02:'回春',F03:'火盾',F04:'稳船'} as Record<string,string>)[id]
    const incoming=hit
    if(breakWave||last?.secured==='pull')out.shield+=2+(breakWave?hit:0)
    const health=Math.max(0,Math.min(a.limit,a.health+out.heal)-Math.max(0,incoming-out.shield))
    return {...out,damage:0,fog:a.fog,health,incoming,power:Math.min(2,a.energy+out.energy),
      target:health&&reveal?object:undefined,rescue:z,scene:undefined}
  }
  let scene:string|undefined
  if(a.reef!.edition&&object){
    if(object==='rope'&&light&&heavy)scene='抢拉'
    if(object==='bubble'){
      if(id==='F02'&&form>=2&&light)scene='托绳'
      if(id==='F04'&&light&&last?.scene==='托绳'&&!last.secured)scene='压绳'
    }
    if(object==='bell'){
      if(id==='F01'&&form>=2&&tech==='闪避')scene='抬叶'
      if(id==='F03'&&light&&last?.scene==='抬叶'&&!last.secured)scene='传火'
    }
    if(object==='leaf'&&light&&tag)scene='接叶'
    if(object==='leaf'&&!a.roundsDone&&debutId(a.id)==='F04')scene='夹扣'
    if(scene)out.tech=a.reef!.sky!==undefined&&out.tech?scene+' · '+out.tech:scene
  }
  const catchUp=a.roundsDone===1&&intercept(a,[...a.turns!,{active:id,skill}])
  const key=catchUp?true:object==='rope'?block&&heavy||big:
    object==='leaf'?pair||tag&&light||scene==='夹扣':
    object==='bubble'?block&&heavy||id==='F02'&&big||scene==='压绳':
    object==='bell'?big||scene==='传火':object==='ferry'?n>0&&(big||last?.skill==='burst'&&light):
    object==='anchor'?block&&heavy:object==='bridge'?pair:false
  // A held gate never lets damage spill into the next phase.
  const shore=!!object&&a.id.includes('/buoy15/')
  const floor=object==='anchor'?34:object==='ferry'?17:object&&!shore&&!inDuel(a)?1:0
  const left=inDuel(a)?a.fog-impact(a,a.fog,skill,out.damage,id):duet(a,{active:id,skill})?.combo?0:a.fog-out.damage
  const fog=shore&&left<=1?0:Math.max(floor,left)
  const reveal=!!object&&((shore||inDuel(a))&&fog===0||key&&(object!=='bridge'||fog<=6))
  const incoming=fog>0?hit:0
  if(object==='ferry'&&n===0&&big){out.shield+=hit;out.tech='破浪'}
  const health=Math.max(0,Math.min(a.limit,a.health+out.heal)-Math.max(0,incoming-out.shield))
  return {...out,damage:a.fog-fog,fog,health,incoming,power:Math.min(2,a.energy+out.energy),
    target:health&&reveal?object:undefined,scene,rescue:undefined}
}
export function strike(a:Battle,skill:Skill,powered=true){
  const b=effect(a,skill,powered)
  const turn:Turn={active:a.active,skill,health:b.health,fog:b.fog,incoming:b.incoming}
  if(b.target)turn.exposed=b.target
  if(b.rescue)turn.rescue=b.rescue
  if(b.scene)turn.scene=b.scene
  a.turns!.push(turn)
  a.health=b.health;a.fog=b.fog;a.energy=b.power;a.roundsDone++
  a.swapped=false
}
export function floatTarget(a:Battle){
  const last=a.turns!.at(-1)
  if(!a.reef?.edition||!a.health||exposed(a)||!last||last.secured||last.exposed||tide(a).heavy)return
  if(secured(a))return
  if(a.node==='1-2'&&a.turns!.some(t=>t.scene==='抢拉'))return 'rope'
  if(a.node==='1-4'&&a.turns!.some(t=>t.scene==='托绳'))return 'bubble'
}
export function touch(a:Battle,key?:string,choice='pull'){
  if(choice==='float'){
    if(!key||key!==floatTarget(a))return false
    const last=a.turns!.at(-1)!
    last.exposed=key;last.secured='float'
    a.fog=last.fog=duet(a)?.combo?0:remainingAfterPull(a,a.fog,3)
    return true
  }
  if(!key||(revealed(a)??stranded(a))!==key||choice!=='pull'&&choice!=='steady'||
      (key==='bridge'||!a.fog)&&choice!=='pull')return false
  const last=a.turns!.at(-1)!
  last.exposed=key
  last.secured=choice
  const safe=choice==='steady'
  if(safe){
    if(a.health===a.limit)a.energy=Math.min(2,a.energy+1)
    a.health=last.health=Math.min(a.limit,a.health+5)
  }
  if(a.reef?.pattern){
    const n=a.reef.night
    if(n!==undefined&&a.id.includes('/wake15/')&&last.rescue&&stray(n,key)===choice){
      // Forecast copies the turn shallowly. Do not mutate its live nested crossing.
      last.rescue={...last.rescue,brace:true,event:'护航'}
    }
    a.fog=last.fog=a.fog-1;return true
  }
  a.fog=last.fog=!safe&&duet(a)?.combo||key==='bridge'?0:key==='anchor'?Math.min(a.fog,37)-(safe?0:3):
    key==='ferry'?Math.min(a.fog,20)-(safe?0:3):remainingAfterPull(a,a.fog,safe?1:5)
  return true
}
export function pathHint(a:Battle):Skill{
  const {object,heavy}=tide(a)
  if(a.reef?.pattern)return guidance(a,object,heavy)
  if(object==='leaf'||object==='bridge')return 'light'
  if(heavy&&a.turns!.at(-1)?.skill!=='guard'&&object!=='ferry')return 'guard'
  if(object==='ferry'&&a.turns!.at(-1)?.skill==='burst')return 'light'
  if(a.energy===2&&object!=='anchor'&&(object!=='bubble'||a.active==='F02'))return 'burst'
  return 'light'
}
export function canMoor(a:Battle){
  return !!a.reef?.root&&a.reef.moor===undefined&&a.phase==='choose'&&!a.issued&&
    !exposed(a)&&lamp(a)>0&&!crossing(a).drift
}
export function inspect(a:Battle){
  const t=tide(a)
  const ready=exposed(a)
  const choice=(option:string)=>{
    if(!ready)return
    const b={...a,turns:[...a.turns!.slice(0,-1),{...a.turns!.at(-1)!}]}
    if(!touch(b,ready,option))return
    const held=a.volley&&!b.fog?reserve(b,a.fog):0
    return {fog:a.fog-b.fog-(a.fog?held:0),held,health:b.health-a.health,energy:b.energy-a.energy}
  }
  const current=a.reef!.pattern?crossing(a):undefined
  const winch=!!current&&a.id.includes('/winch51/')&&t.object==='anchor'&&current.bolts===2&&!current.post&&
    (current.drift||current.event==='拉回'&&t.heavy)
  const scene=a.turns!.at(-1)?.scene
  const relay=scene==='托绳'?'F04':scene==='抬叶'?'F03':undefined
  const partner=relay&&!t.done&&a.party.includes(relay)?relay:undefined
  const passes=Object.fromEntries(a.party.map(id=>[id,relayFor(a,id,t.hit)]))
  const night=a.reef!.night
  const visitor=night===undefined||!a.id.includes('/wake15/')?undefined:{
    guest:['F05','F08','F10'][night%3],choice:stray(night,t.object),
    saved:a.turns!.filter(v=>v.rescue?.event==='护航'&&v.secured).length}
  return {...t,hunt:a.reef!.hunt,finisher:finisher(a),closer:finishingPartner(a),ready,winch,finish:!!ready&&!current&&a.fog<=1,current,passes,visitor,night:a.reef!.night,target:a.reef!.target,root:a.reef!.root,moored:a.reef!.moor!==undefined,canMoor:canMoor(a),pattern:a.reef!.pattern,scene,partner,float:floatTarget(a),
    fixed:a.turns!.find(v=>v.secured)?.secured,pull:choice('pull'),steady:choice('steady'),left:lamp(a),hint:pathHint(a),last:a.turns!.at(-1)?.skill,
    moves:{light:effect(a,'light'),guard:effect(a,'guard'),burst:effect(a,'burst')}}
}

// Validate the proof of each pair of actions, including a partially spent pair.
// Only a withdrawn card may cease to have a corresponding history row.
export function validReef(s:Game){
  const a=s.activity,r=a.reef!,t=s.voyage!,node=stage(a.node)
  if(r.hunt!==undefined&&(r.hunt!==true||a.node!=='1-1'||!r.edition||!a.friendStart||a.friendStart!==r.start||
    !a.id.includes('/pets12/dawn15/r11-shore')))return false
  if(a.id.includes('/winch51/')&&(a.node!=='1-6'||r.pattern!=='A'||!r.relay||
    r.root||r.target||r.night!==undefined||!a.id.endsWith('/winch51/c13/r11-A')))return false
  if(a.id.includes('/buoy15/')&&(!/^1-[2-5]$/.test(a.node)||!r.edition))return false
  if(r.relay!==undefined){
    if(r.relay!==13||!r.pattern||!a.id.includes('/c13/'))return false
  }else if(a.id.includes('/c13/'))return false
  if(r.target!==undefined){
    if(!r.relay||!s.growth.clears.includes('1-6')||a.reward||!['fast','escort'].includes(r.target)||
       !a.id.endsWith('/c13/'+(r.night===undefined?'':'night14-'+r.night+'/')+'goal-'+r.pattern+'-'+r.target+'/r11-'+r.pattern))return false
  }else if(a.id.includes('/goal-'))return false
  if(r.root!==undefined){
    if(r.root!==true||!t.pets||!r.pattern||!a.id.includes('/pets12/root/')||!s.growth.clears.includes('1-6')||a.reward)return false
  }else if(a.id.includes('/root/')||r.moor!==undefined||r.pattern&&a.id.includes('/pets12/')&&s.growth.clears.includes('1-6')&&!a.reward)return false
  if(r.moor!==undefined&&(!Number.isSafeInteger(r.moor)||r.moor<0||r.moor>a.roundsDone||
      r.moor===a.roundsDone&&!canMoor({...a,reef:{...r,moor:undefined}})))return false
  if(r.edition!==undefined){
    if(r.edition!==11||!a.id.startsWith(s.profile+'/'+a.node+'/')||
      !a.id.endsWith('/r11-'+(r.pattern??'shore'))||
      (a.node==='1-6'?r.pattern!=='A'&&r.pattern!=='B':r.pattern!==undefined)||
      r.pattern==='B'&&(!s.growth.clears.includes('1-6')||a.reward))return false
  }else if(r.pattern!==undefined||a.id.includes('/r11-'))return false
  if(!objects[a.node]||a.mission||a.balance!==5||a.knots!==0||!Array.isArray(r.bulbs)||
    !Number.isSafeInteger(r.start)||r.start<1||r.start>s.nextIssue||
    !Number.isInteger(lamp(a))||lamp(a)<0||(inDuel(a)?r.bulbs.length>1||lamp(a)>4:lamp(a)>2)||
    Object.keys(r.forms).length!==a.party.length)return false
  for(const id of a.party){
    const n=r.forms[id],now=s.growth.families[id]
    if(!Number.isInteger(n)||n<1||n>now||!a.outcome&&(t.suspended||t.screen==='fight'||t.screen==='story')&&n!==now)return false
  }
  if(a.issued?.skill&&(a.issued.skill!=='light'||lamp(a)!==0))return false
  const history=new Map(s.study.history.map(z=>[z.issue,z]))
  let prev=r.start-1
  for(const b of r.bulbs){
    if(!Number.isSafeInteger(b.issue)||b.issue<=prev||b.issue>=s.nextIssue)return false
    const h=history.get(b.issue),q=question(b.item)
    if(!q||q.subject!==a.subject||(!h?s.withdrawn?.[b.item]!==q.revision:h.lampRun!==a.id||!h.done||h.id!==b.item||h.kind==='invite'||h.kind==='verify'||(node.type==='守塔')!==(h.kind==='tower')))return false
    prev=b.issue
  }
  const copy:Battle={...a,turns:[],health:a.limit,fog:r.pattern?3:node.initialFog,roundsDone:0,energy:0}
  for(const v of a.turns!){
    if(inDuel(a)?copy.roundsDone>=4*r.bulbs.length:copy.roundsDone>=2*r.bulbs.length&&(!finishingBlow(a)||tide(copy).object))return false
    if(!copy.health||!copy.fog||revealed(copy)||!a.party.includes(v.active)||
      !['guard','light','burst'].includes(v.skill)||v.skill==='burst'&&copy.energy!==2)return false
    if(r.moor===copy.roundsDone&&crossing(copy).drift)return false
    copy.active=v.active
    // Preserve old blows on a suspended board. New input always uses the live effect.
    strike(copy,v.skill,v.rescue?.surge===true)
    const before=copy.fog
    if(v.secured&&!touch(copy,v.exposed,v.secured))return false
    if(a.volley?.held&&copy.roundsDone===a.roundsDone&&a.volley.held!==reserve(copy,v.secured?before:undefined))return false
    const z=copy.turns!.at(-1)!
    if(z.scene!==v.scene||JSON.stringify(z.rescue)!==JSON.stringify(v.rescue))return false
    if(z.exposed!==v.exposed||z.secured!==v.secured||z.health!==v.health||z.fog!==v.fog||z.incoming!==v.incoming)return false
  }
  if((a.outcome||a.phase==='invite')&&tide(a).object||exposed(a)&&(a.issued||a.swapped||a.phase!=='choose'))return false
  if(t.screen==='story'&&r.bulbs.length)return false
  if(a.swapped?a.active===(a.turns!.at(-1)?.active??a.party[0]):a.active!==(a.turns!.at(-1)?.active??a.party[0]))return false
  if(a.issued&&(!Number.isSafeInteger(a.issued.issue)||a.issued.skill&&a.issued.issue<=prev||a.issued.issue>=s.nextIssue))return false
  return copy.health===a.health&&copy.fog===(a.volley?.held?0:a.fog)&&copy.energy===a.energy
}
