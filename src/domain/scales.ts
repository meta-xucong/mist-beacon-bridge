import type {Game} from './model.ts'
import {lowFog} from './battle.ts'
import {rankOf,rules,stage} from './content.ts'
import {duet,hasTag,starOf,validSky} from './encounter.ts'
import {validPower} from './partnerLevel.ts'
import {validReef} from './reef.ts'
import {validFleet,passage} from './seas.ts'

type Battle=Game['activity']
export type Scales=Record<string,Battle>
// One receipt per successful station. Only a later upgrade needs a second one.
// Preserve the initial crew and the spent cards, never a mutable points counter.
function receipt(a:Battle):Battle{
  const {id,node,rank,party,limit,health,fog,energy,roundsDone,turns,subject,unit,training,reef,sea,outcome}=a
  // A switch immediately before an invitation is not a stroke.
  const active=turns!.at(-1)!.active
  return {id,node,rank,party,limit,active,health,fog,energy,roundsDone,turns,subject,unit,training,...(reef?{reef}:{sea}),outcome,
    kind:'battle',balance:5,phase:'won',knots:0,swapped:false,issued:null,subjectCursorAdvanced:false}
}
export function value(a?:Battle){
  if(!a)return 0
  const d=duet(a)
  return d?Number(d.combo)+Number(!!a.sea&&d.escorted):0
}
export function scaleBook(s:Game){
  const rows=s.voyage?.scales??{},levels:Record<string,number>={}
  let count=0,gain=0,painted=false
  const rainbow:string[]=[]
  for(const [key,b] of Object.entries(rows)){
    if(key.endsWith('*')){
      rainbow.push(b.node)
      if(b.id===s.activity.id)painted=true
      continue
    }
    const n=value(b),delta=n-Number(key.endsWith('+'))
    count+=delta
    levels[b.node]=Math.max(n,levels[b.node]??0)
    if(b.id===s.activity.id)gain=delta
  }
  return {count,gain,levels,rainbow,painted,price:75-count*2,owned:s.growth.purchased.includes('whale')}
}
export function bank(s:Game){
  const a=s.activity,n=value(a)
  if(!n||!s.voyage||!a.outcome)return
  const book=s.voyage.scales??={},old=value(book[a.node])
  if(a.volley?.shot&&a.outcome==='clear'&&duet(a)?.combo&&hasTag(a.turns!)&&!book[a.node+'*']){
    book[a.node+'*']=receipt(a)
    s.growth.shells+=2
  }
  if(n<=old||book[a.node+'+'])return
  book[a.node+(old?'+':'')]=receipt(a)
  if(s.growth.purchased.includes('whale'))s.growth.shells+=2*(n-old)
}
export function validScales(s:Game){
  const v=s.voyage!,book=v.scales
  if(book===undefined)return !s.activity.outcome||!value(s.activity)
  if(!book||typeof book!=='object'||Array.isArray(book)||!Object.keys(book).length||!v.pets)return false
  for(const [key,b] of Object.entries(book)){
    if(!/^(1-[345]|[234]-[1-5])[+*]?$/.test(key)||!b||key.slice(0,3)!==b.node||
       !s.growth.clears.includes(b.node)||typeof b.id!=='string'||!b.id.startsWith(s.profile+'/'+b.node+'/')||
       !Array.isArray(b.turns)||!b.turns.length||b.turns.length!==b.roundsDone||!b.health||
       (b.outcome==='clear'?b.fog!==0:b.outcome!=='invite'||!stage(b.node).invite||
         !s.growth.families[stage(b.node).family]||!lowFog(b.fog,stage(b.node).initialFog))||
       !!b.reef!==(b.node[0]==='1')||!!b.sea===!!b.reef||
       !Number.isInteger(b.rank)||b.rank<1||b.rank>rankOf(s.growth.xp)||
       !rules.failureBonus.includes(b.limit-rules.startHp-rules.hpGain*(b.rank-1))||
       !b.party?.length||b.party.length>rules.maxTeam||new Set(b.party).size!==b.party.length||
       b.party.some(k=>!s.growth.families[k])||!validSky(b)||!validPower(b)||!value(b))return false
    if(b.mission||b.startFog!==undefined||b.knots!==0||b.balance!==5||b.issued!==null||
       b.phase!=='won'||b.swapped!==false||b.kind!=='battle'||Object.keys(b).length!==Object.keys(receipt(b)).length||
       !b.training||Object.entries(b.training).some(([id,l])=>!b.party.includes(id)||!v.rescue?.prizes[id]||
         ![1,2,3].includes(l.level)||l.level>s.growth.families[id]||!['signature','support'].includes(l.style)))return false
    const serial=Number(b.id.slice(s.profile.length+1).split('/')[1]),star=starOf(b)
    if(!Number.isSafeInteger(serial)||serial<3||serial>s.rev||
       star&&v.pets.nest?.eggs[star]?.step!==2||b.active!==b.turns.at(-1)?.active)return false
    if(key.endsWith('*')&&(!v.starBow||!book[b.node]||b.outcome!=='clear'||!duet(b)?.combo||
       !hasTag(b.turns)||!v.lights?.[b.node]||value(book[b.node+'+']??book[b.node])<value(b)))return false
    if(key.endsWith('+')&&(value(book[b.node])!==1||value(b)!==2||
       Number(book[b.node].id.slice(s.profile.length+1).split('/')[1])>=serial))return false
    if(b.id===s.activity.id&&(!s.activity.outcome||b.outcome!==s.activity.outcome||
       b.rank!==s.activity.rank||b.limit!==s.activity.limit||b.party.join()!==s.activity.party.join()||
       JSON.stringify(b.turns)!==JSON.stringify(s.activity.turns)||
       JSON.stringify(b.reef??b.sea)!==JSON.stringify(s.activity.reef??s.activity.sea)))return false
    if(b.sea){
      const end=b.turns.at(-1)!
      if(end.fog!==b.fog||end.health!==b.health)return false
    }
    const check:Game={...s,activity:b,voyage:{...v,screen:'map',fleet:{[b.node]:b}}}
    if(b.reef?!validReef(check):!validFleet(check)||!v.fleet?.[b.node]||passage(v.fleet[b.node]).boats!==2)return false
  }
  const a=s.activity
  return !a.outcome||value(a)<=value(book[a.node+'+']??book[a.node])
}
