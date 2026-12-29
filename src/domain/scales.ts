import {ownedSky} from './voyageStars.ts'
import {flagsReady,sameFlags} from './pennants.ts'
import {memoryOf,rivalAfter,legalRingArrow} from './feint.ts'
import {lifted,pearlValue,sweep} from './prism.ts'
import {inDuel,relayFinish} from './duel.ts'
import type {Game} from './model.ts'
import {validShelter} from './mentoring.ts'
import {savedGift} from './moments.ts'
import {lowFog} from './battle.ts'
import {rankOf,rules,stage} from './content.ts'
import {crewOf,intercept} from './relay.ts'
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
  return {...a.volley?.shot?.ring||a.volley?.shot?.support==='flag'?{volley:{shot:a.volley.shot}}:{},id,node,rank,party,limit,active,health,fog,energy,roundsDone,turns,subject,unit,training,...(reef?{reef}:{sea}),outcome,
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
    if(key.endsWith('~'))continue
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
  const chest=rows[s.activity.node+'~']
  return {treasure:chest?.id===s.activity.id,taken:!!chest,count,gain,levels,rainbow,painted,price:75-count*2,owned:s.growth.purchased.includes('whale')}
}
export const earnsRainbow=(b:Battle)=>!!duet(b)?.combo&&(inDuel(b)?relayFinish(b):crewOf(b)?!!intercept(b):hasTag(b.turns!))
export function bank(s:Game){
  const a=s.activity,n=value(a)
  if(!s.voyage||!a.outcome)return
  const v=s.voyage,star=starOf(a)
  if(v.pennants&&memoryOf(a)?.race&&a.outcome==='clear'&&a.volley?.shot)v.pennants[a.node]=receipt(a)
  if(star&&crewOf(a)&&!v.firstStars?.[star]&&savedGift(a)){
    const level=value(v.scales?.[a.node])
    const writes=n&&(n>level&&!v.scales?.[a.node+'+']||
      a.volley?.shot&&a.outcome==='clear'&&earnsRainbow(a)&&!v.scales?.[a.node+'*'])
    if(!writes&&!Object.values(v.scales??{}).some(b=>starOf(b)===star&&savedGift(b))){
      const stars=v.firstStars??={}
      stars[star]=receipt(a)
    }
  }
  if(a.outcome==='clear'&&a.volley?.shot&&lifted(a)&&!v.scales?.[a.node+'~']){
    ;(v.scales??={})[a.node+'~']=receipt(a)
    s.growth.shells+=pearlValue
  }
  if(!n)return
  const book=s.voyage.scales??={},old=value(book[a.node])
  if(a.volley?.shot&&a.outcome==='clear'&&earnsRainbow(a)&&!book[a.node+'*']){
    book[a.node+'*']=receipt(a)
    s.growth.shells+=2
  }
  if(n<=old||book[a.node+'+'])return
  book[a.node+(old?'+':'')]=receipt(a)
  if(s.growth.purchased.includes('whale'))s.growth.shells+=2*(n-old)
}
export function validScales(s:Game){
  const v=s.voyage!,book=v.scales??{},stars=v.firstStars
  if(s.activity.outcome&&lifted(s.activity)&&!book[s.activity.node+'~'])return false
  if(v.pennants&&Object.keys(v.pennants).length&&!v.scales)return false
  if(v.scales===undefined&&stars===undefined)return !s.activity.outcome||!value(s.activity)
  if(!v.pets)return false
  for(const table of [v.scales,stars]){
    if(table!==undefined&&(!table||typeof table!=='object'||Array.isArray(table)||!Object.keys(table).length))return false
  }
  const entries=Object.entries(book).map(([key,b])=>({key,b,story:false}))
  for(const [key,b] of Object.entries(stars??{}))entries.push({key,b,story:true})
  for(const [node,b] of Object.entries(v.pennants??{})){
    if(!b||node!==b.node)return false
    entries.push({key:node+'!',b,story:false})
  }
  for(const {key,b,story} of entries){
    if(!b||typeof b.node!=='string'||!/^(1-[345]|[234]-[1-5])$/.test(b.node))return false
    const treasure=!story&&key===b.node+'~',flag=!story&&key===b.node+'!'
    if(story){
      if(!v.relay62||!/^[1-4]$/.test(key)||+key!==starOf(b)||!crewOf(b))return false
    }else if(!flag&&!treasure&&![b.node,b.node+'+',b.node+'*'].includes(key))return false
    if(!s.growth.clears.includes(b.node)||typeof b.id!=='string'||!b.id.startsWith(s.profile+'/'+b.node+'/')||
       !Array.isArray(b.turns)||!b.turns.length||b.turns.length!==b.roundsDone||!b.health||
       (b.outcome==='clear'?b.fog!==0:b.outcome!=='invite'||!stage(b.node).invite||
         !s.growth.families[stage(b.node).family]||!lowFog(b.fog,stage(b.node).initialFog))||
       !!b.reef!==(b.node[0]==='1')||!!b.sea===!!b.reef||
       !Number.isInteger(b.rank)||b.rank<1||b.rank>rankOf(s.growth.xp)||
       !rules.failureBonus.includes(b.limit-rules.startHp-rules.hpGain*(b.rank-1))||
       !b.party?.length||b.party.length>rules.maxTeam||new Set(b.party).size!==b.party.length||
       b.party.some(k=>!s.growth.families[k])||!validSky(b)||!validPower(b)||!flag&&!story&&!treasure&&!value(b))return false
    if(b.mission||b.startFog!==undefined||b.knots!==0||b.balance!==5||b.issued!==null||
       b.phase!=='won'||b.swapped!==false||b.kind!=='battle'||Object.keys(b).length!==Object.keys(receipt(b)).length||
       !b.training||Object.entries(b.training).some(([id,l])=>!b.party.includes(id)||!v.rescue?.prizes[id]||
         ![1,2,3].includes(l.level)||l.level>s.growth.families[id]||!['signature','support'].includes(l.style)))return false
    const serial=Number(b.id.slice(s.profile.length+1).split('/')[1]),star=starOf(b)
    if(!Number.isSafeInteger(serial)||serial<3||serial>s.rev||
       star&&v.pets.nest?.eggs[star]?.step!==2||b.active!==b.turns.at(-1)?.active)return false
    if(b.volley!==undefined){
      const prior=v.lights?.[b.node]
      if(!flag||!b.volley?.shot||Object.keys(b.volley).length!==1)return false
      if(!validShelter(b)&&(!legalRingArrow(b,b.volley.shot)||
         !prior?.paw||!prior.star||prior.paw===b.id||prior.star===b.id))return false
    }
    if(flag){
      const m=memoryOf(b),row=v.rivals?.[b.node]
      if(!m?.race||!m.tide||m.race.sail&&!m.twin||m.twin&&!v.twin75||!inDuel(b)||!row?.race||b.party.length!==3||b.outcome!=='clear'||
        !flagsReady(book,b.node,b.id)||!v.lights?.[b.node]||m.wins!==row.wins-1||m.race.legs>=m.wins||
        [book[b.node+'~'],book[b.node+'*']].some(x=>!x||typeof x.id!=='string'||
          Number(x.id.slice(s.profile.length+1).split('/')[1])>=serial))return false
      if(m.orbit&&(!v.sky76||[...m.orbit].some(c=>!ownedSky(s.growth.families).includes(c)))||m.race.sail?.sky&&!m.orbit)return false
      const replay=rivalAfter(b)
      if(!replay||!sameFlags(row.race,replay.race)||row.last!==replay.last||row.played!==replay.played||
        row.trail!==replay.trail||s.activity.outcome&&s.activity.node===b.node&&memoryOf(s.activity)?.race&&
        b.id!==s.activity.id)return false
    }
    if(treasure&&(!v.cross73||!v.starBow||b.outcome!=='clear'||!lifted(b)||earnsRainbow(b)!==sweep(b)||!v.lights?.[b.node]||
      !v.rivals?.[b.node]||!inDuel(b)||(b.reef??b.sea)!.rival!.wins>=v.rivals[b.node].wins||
      Object.values(book).some(other=>other!==b&&other?.id===b.id&&JSON.stringify(other)!==JSON.stringify(b))))return false
    if(key.endsWith('*')&&(!v.starBow||!book[b.node]||b.outcome!=='clear'||!earnsRainbow(b)||!v.lights?.[b.node]||value(book[b.node+'+']??book[b.node])<value(b)))return false
    if(key.endsWith('+')&&(value(book[b.node])!==1||value(b)!==2||
       Number(book[b.node].id.slice(s.profile.length+1).split('/')[1])>=serial))return false
    if(b.id===s.activity.id&&(!s.activity.outcome||b.outcome!==s.activity.outcome||
       b.rank!==s.activity.rank||b.limit!==s.activity.limit||b.party.join()!==s.activity.party.join()||
       JSON.stringify(b.turns)!==JSON.stringify(s.activity.turns)||
       flag&&(b.volley||s.activity.volley?.shot?.ring||s.activity.volley?.shot?.support==='flag')&&JSON.stringify(b.volley?.shot)!==JSON.stringify(s.activity.volley?.shot)||
       JSON.stringify(b.reef??b.sea)!==JSON.stringify(s.activity.reef??s.activity.sea)))return false
    if(b.sea){
      const end=b.turns.at(-1)!
      if(end.fog!==b.fog||end.health!==b.health)return false
    }
    const check:Game={...s,activity:b,voyage:{...v,screen:'map',fleet:{[b.node]:b}}}
    if(b.reef?!validReef(check):!validFleet(check)||!v.fleet?.[b.node]||passage(v.fleet[b.node]).boats<(story||treasure||flag?passage(b).boats:2))return false
    if(story){
      const egg=v.pets.nest!.eggs[star!]
      if(serial<=Number(egg.run.slice(s.profile.length+1).split('/')[1])||!savedGift(b))return false
    }
  }
  const a=s.activity
  return !a.outcome||value(a)<=value(book[a.node+'+']??book[a.node])
}
