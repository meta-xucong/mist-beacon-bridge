import {scores,flagsReady} from './pennants.ts'
import {memoryOf} from './feint.ts'
import {pearlCount,pearlValue} from './prism.ts'
import {compete,shellDelta,validFestival} from './festival.ts'
import {explore} from './wild.ts'
import {rideTide,validTides,type Tides} from './tides.ts'
import {expedition,soar,validHomeward,type Homeward} from './homeward.ts'
import {voyageCove,validCove,type Cove} from './cove.ts'
import {followTrail,validTrails,type Trails} from './trails.ts'
import {letterPending,canSignal,orderFor,validFleet,type Fleet} from './seas.ts'
import {validPets,needsPractice,visit,type Companions} from './companions.ts'
import {course,filled,validNight,type NightLog,better,recordKey,score,type Sailing} from './crossing.ts'
import {validReef} from './reef.ts'
import {embark,guest} from './debut.ts'
import {configure,trainPath} from './tandem.ts'
import {isPath,followPrint,validBook,sighting,type Fieldbook} from './footprints.ts'
import {launchCrew} from './relay.ts'
import {validScales,type Scales} from './scales.ts'
import {validBow,teach,outfitBow,type Lights,type Wing} from './starBow.ts'
import {tailor,wardrobe,outfit,priceOf} from './outfits.ts'
import {family,campaign,island,rankOf,rules,stage,lands,home,maxForm} from './content.ts'
import {paired,mission,replay,team,unlocked,validRescue,type Rescue} from './rescue.ts'
import {bonus,lowFog} from './battle.ts'
import {version} from './records.ts'
import type {Game,Command} from './model.ts'
import type {LocalRecord} from './records.ts'

export type Screen='title'|'starter'|'map'|'story'|'fight'|'finish'|'crew'|'evolved'|'shop'
import {sailLights,validLanterns,type Lanterns} from './lanterns.ts'
export interface Voyage {
  lanterns?:Lanterns
  homeward?:Homeward
  tides?:Tides
  cove?:Cove
  trails?:Trails
  fleet?:Fleet
  scales?:Scales
  firstStars?:Scales
  relay62?:true
  coast65?:true
  coast70?:true
  coast71?:true
  shore993?:true
  tactics992?:true
  balance991?:true
  cross73?:true
  pennants?:Scales
  sky76?:true
  twin75?:true
  rivals?:Record<string,import('./feint.ts').Memory>
  starBow?:true
  lights?:Lights
  arts?:Record<number,Wing['art']>
  pets?:Companions
  rescue?:Rescue
  area?:number
  wear?:string[]
  fieldbook?:Fieldbook
  school?:import('./school.ts').School
  screen:Screen
  starter?:string
  evolved?:string
  suspended:boolean
  last?:LocalRecord
  oldBridgeBest?:number
  night?:NightLog
  crossings?:Record<string,Sailing>
  docking?:Sailing
  beforeDock?:Sailing
  guide?:'flag'|'star'
  best:Record<string,number>
}
export const knots=lands[0].order
export const sequence=(id:string)=>lands[home(id)].order
export const isBoss=(s:Game)=>stage(s.activity.node).type==='守塔'
export const knotNeeded=(a:Game['activity'])=>!a.reef&&stage(a.node).type==='守塔' && a.fog>0 && a.fog*2<=(a.startFog??stage(a.node).initialFog) && (a.knots??0)<sequence(a.node).length && a.health>0
export const medal='苔桥守灯章'
export const trophy=(id:string)=>stage(id).type==='守塔'?lands[home(id)].medal:'灯镜·'+id
export function voyage(v:Command,s:Game,begin:(id:string,quest?:string)=>void) {
  const a=s.activity,g=s.growth,t=s.voyage!,p=t.screen
  const {family:id,node,key}=v.args
  const area=t.area??0
  const complete=g.clears.length>=(area+1)*6
  const shops=g.clears.length>=6
  const free=!t.suspended
  if(t.pets&&p==='crew'&&(v.type==='harbor'||v.type==='evolve'))delete t.pets.drill
  switch(v.type){
    case 'lantern':return sailLights(s,v.args)
    case 'starArt':return teach(s,v.args)
    case 'starPet':return handleStar(s,v.args)
    case 'soar':return soar(s,v.args)
    case 'explore':return explore(s,v.args)
    case 'festival':return compete(s,v.args)
    case 'tide':return rideTide(s,v.args)
    case 'expedition':return expedition(s,v.args)
    case 'cove':return voyageCove(s,v.args)
    case 'trace':
      return followTrail(s,v.args)
    case 'start':
      if(p!=='title')return false
      t.screen='starter'
      break
    case 'adopt':
      if(p!=='starter'||!id||!rules.starters.includes(id))return false
      t.starter=id
      g.squad=[id];g.families={[id]:1}
      begin(island[0].node)
      t.screen='map'
      break
    case 'travel':
      if(!free||!['map','finish'].includes(p)||!Number.isInteger(v.args.area)||!lands[v.args.area!]||v.args.area!*6>g.clears.length)return false
      t.area=v.args.area;t.screen='map'
      break
    case 'mission':{
      const task=mission(key)
      if(p!=='map'||!free||!task||unlocked(s,task)||node!==undefined||id!==undefined)return false
      t.area=home(task.node)
      begin(task.node,task.id)
      t.screen='story'
      break
    }
    case 'giveUp':
      if(p!=='fight'||!a.mission||a.phase!=='choose'||a.issued||knotNeeded(a))return false
      begin(a.node)
      t.screen='map'
      break
    case 'train':{
      const r=t.rescue
      if(!r||!id||!family(id)||!free||p!=='map'||!r.prizes[id]||key!=='signature'&&key!=='support'||
        (r.styles[id]??'signature')===key)return false
      r.styles[id]=key
      break
    }
    case 'followPrint':return free&&p==='crew'&&followPrint(s,v.args)
    case 'pairUp':return free&&p==='crew'&&configure(s,v.args)
    case 'choosePath':
      if(!free||p!=='crew'||typeof id!=='string'||!Object.hasOwn(g.families,id)||!isPath(key)||
        !(g.families[id]>=2)||g.families[id]!==v.args.action||
        Object.keys(v.args).length!==3||t.fieldbook?.paths[id]===key)return false
      trainPath(s,id,key)
      break
    case 'sail':{
      const dest=stage(node!)
      if(p==='crew'){
        if(typeof id!=='string'||!t.fieldbook||!Object.hasOwn(t.fieldbook.tracks,id)||
          !node||sighting(s,id).next!==node||Object.keys(v.args).length!==2)return false
        if(t.pets)delete t.pets.drill
      }else if(p!=='map')return false
      if(!free||!dest||(dest.needClear&&!g.clears.includes(dest.needClear)))return false
      t.area=home(dest.node)
      const goal=v.args.option
      if(goal==='night'){
        if(dest.node!=='1-6'||filled(t.crossings??{})!==4||key!==undefined)return false
        begin(dest.node)
        const n=t.night?.count??0,{pattern,target}=course(n),b=s.activity
        Object.assign(b.reef!,{pattern,target,night:n})
        b.id=b.id.slice(0,-6).replace('/c13','/wake15/c13')+'/night14-'+n+'/goal-'+pattern+'-'+target+'/r11-'+pattern
        t.screen='story'
        break
      }
      if((goal!==undefined||key!==undefined)&&(dest.node!=='1-6'||!g.clears.includes('1-6')||
        key!=='A'&&key!=='B'||goal!=='fast'&&goal!=='escort'))return false
      begin(dest.node)
      if(goal==='fast'||goal==='escort'){
        const b=s.activity
        b.reef!.pattern=key as 'A'|'B';b.reef!.target=goal
        b.id=b.id.slice(0,-6)+'/goal-'+key+'-'+goal+'/r11-'+key
      }
      t.screen='story'
      break
    }
    case 'land':
      if(p!=='story'||v.args.option!==undefined&&v.args.option!=='bow'&&v.args.option!=='relay62'&&v.args.option!=='coast65'&&v.args.option!=='coast70'&&v.args.option!=='coast71'&&v.args.option!=='coast72'&&v.args.option!=='coast73'&&v.args.option!=='coast74'&&v.args.option!=='coast75'&&v.args.option!=='coast76'&&v.args.option!=='coast991'&&v.args.option!=='coast992'&&v.args.option!=='coast993'||Object.keys(v.args).some(k=>!['key','family','option'].includes(k)))return false
      if(v.args.option==='coast993')t.shore993=true
      if(v.args.option==='coast992'||t.shore993)t.tactics992=true
      if(v.args.option==='coast991'||t.tactics992)t.balance991=true
      if(v.args.option==='coast76'||t.balance991)t.sky76=true
      if(t.sky76||v.args.option==='coast75')t.twin75=true
      if(t.twin75||v.args.option==='coast74')t.pennants??={}
      if(t.pennants||v.args.option==='coast73')t.cross73=true
      if(t.cross73||v.args.option==='coast72')t.rivals??={}
      if(v.args.option==='coast71'||t.rivals)t.coast71=true
      if(v.args.option==='coast70'||t.coast71)t.coast70=true
      if(v.args.option==='coast65'||t.coast70)t.coast65=true
      if(v.args.option==='relay62'||t.coast65)t.relay62=true
      if(v.args.option==='bow'||t.relay62){t.starBow=true;outfitBow(s);launchCrew(s,!!t.balance991)}
      if(id!==undefined){
        if(!id||id!==guest(s)?.pet)return false
        a.id=embark(a.id,id)
      }
      if(key==='coast'&&a.sea&&area===3){
        a.sea.coast=true
        a.id=a.id.replace(/\/(sea1[45])$/,'/coast/$1')
      }else if(key!==undefined){
        if(a.reef?.target||key!=='B'||!a.reef?.pattern||!g.clears.includes('1-6'))return false
        a.reef.pattern=key;a.id=a.id.slice(0,-1)+key
      }
      t.screen='fight'
      break
    case 'harbor':
      if(p==='fight'){
        if(a.phase==='won')return false
        t.suspended=a.phase!=='lost'
      }else if(!['shop','crew','finish','story'].includes(p))return false
      t.screen='map'
      break
    case 'resume':
      if(p!=='map'||free)return false
      t.suspended=false;t.screen='fight'
      break
    case 'signal':
      if(p!=='fight'||!canSignal(a))return false
      if(key==='carry'&&letterPending(a))a.sea!.carry=a.roundsDone
      else if(key===undefined)a.sea!.signal=a.roundsDone
      else return false
      break
    case 'knot':
      if(p!=='fight'||a.phase!=='choose'||!knotNeeded(a)||letterPending(a)||key!==orderFor(a)[a.knots??0])return false
      a.knots=(a.knots??0)+1
      break
    case 'claim':
      if(p!=='fight'||a.phase!=='won'||!a.outcome)return false
      if(key==='race74'){
        if(v.args.option!==a.id||node!==a.node||Object.keys(v.args).length!==3||!t.pennants||
          !memoryOf(a)?.tide||a.party.length!==3||!flagsReady(t.scales,a.node)||a.joined)return false
        begin(a.node)
        t.screen='story'
        break
      }
      if(id!==undefined){
        // A guest can take the lead only on their own recruitment screen.
        if(!a.joined||id!==stage(a.node).family||!g.families[id]||v.args.node!==a.node)return false
        g.squad=[id,...g.squad.filter(k=>k!==id)].slice(0,rules.maxTeam)
      }
      delete a.pausedInvite
      t.screen=isBoss(s)&&a.reward?'finish':'map'
      break
    case 'ending':
      if(!free||!complete||p!=='map')return false
      t.screen='finish'
      break
    case 'shop':
      if(!free||!shops||!['map','finish'].includes(p))return false
      t.screen='shop'
      break
    case 'conduct':
    case 'refund':
    case 'equip':
    case 'buy':return Object.keys(v.args).length===1&&tailor(s,v.type,key)
    case 'crew':
      if(!free||!['map','finish','evolved'].includes(p))return false
      t.screen='crew';delete t.evolved
      break
    case 'exchange':{
      if(v.args.option==='sky76'){
        const row=t.rivals?.[a.node]?.race
        if(!free||p!=='story'||!row||scores(row).best<12||!flagsReady(t.scales,a.node)||a.mission||
           !a.volley||a.roundsDone||a.issued||a.outcome||a.party.length!==3||a.node!==node||
           Object.keys(v.args).length!==4||typeof id!=='string'||!Object.hasOwn(g.families,id)||
           g.squad.includes(id)||typeof key!=='string'||!g.squad.includes(key))return false
        g.squad[g.squad.indexOf(key)]=id
        begin(a.node)
        break
      }
      if(!free||p!=='crew'||!id||!key||key===id||!Object.hasOwn(g.families,id)||!Object.hasOwn(g.families,key))return false
      const i=g.squad.indexOf(id),j=g.squad.indexOf(key)
      if(j<0)return false
      g.squad[j]=id
      if(i>=0)g.squad[i]=key
      break
    }
    case 'lead':
      if(!free||p!=='crew'||!id||!Object.keys(g.families).includes(id)||g.squad[0]===id)return false
      g.squad=[id,...g.squad.filter(k=>k!==id)].slice(0,rules.maxTeam)
      break
    case 'rehearse':
    case 'garland':return visit(s,v)
    case 'evolve':
      if(id&&needsPractice(s,id))return false
      if(!free||p!=='crew'||!id||!Object.keys(g.families).includes(id)||g.families[id]>=maxForm(g.xp))return false
      if(key!==undefined&&(key!=='aboard'||v.args.action!==g.families[id]))return false
      if(v.args.option!==undefined){
        if(key!=='aboard'||!isPath(v.args.option))return false
        trainPath(s,id,v.args.option)
      }
      g.families[id]++
      // Older clients and saves may still use the full screen celebration.
      if(!key){t.evolved=id;t.screen='evolved'}
      break
    default: return false
  }
  return true
}

// Re-evaluate the current encounter from its own opening stats. These checks
// catch accidental cross-run restores. They are not online score verification.
function matchesRun(s:Game){
  const a=s.activity,t=s.voyage!,d=stage(a.node),g=s.growth
  const played=a.turns!,party=a.party
  if(a.balance!==undefined&&a.balance!==4&&a.balance!==5||a.courseStep!==undefined&&(!Number.isInteger(a.courseStep)||a.courseStep<1||a.courseStep>24))return false
  if(a.opening&&(!Array.isArray(a.opening)||a.opening.length!==Math.min(d.type==='守塔'?2:0,a.reef?.bulbs.length??(paired(a)?Math.ceil(a.roundsDone/2):a.roundsDone))))return false
  if(!Array.isArray(played)||typeof a.id!=='string'||!a.id||!party.length||party.length>rules.maxTeam||
    new Set(party).size!==party.length||a.rank!==rankOf(g.xp-(a.reward?d.xp:0)))return false
  if((t.suspended||t.screen==='story'||t.screen==='fight')&&!a.outcome&&party.join()!==team(s,mission(a.mission)).join())return false
  const failures=g.failures[d.node]??0
  const bonusHP=a.limit-rules.startHp-rules.hpGain*(a.rank-1)
  if(!validRescue(s))return false
  if(!a.mission&&(!Number.isSafeInteger(failures)||failures<0||!rules.failureBonus.includes(bonusHP)||
    (!a.outcome&&bonusHP!==bonus(failures-Number(a.phase==='lost')))))return false
  if(!a.reef&&a.id.includes('/r11-'))return false
  if(a.reef){
    if(!validReef(s))return false
  }else{
    const state=replay(a)
    if(!state||state.fog!==(a.volley?.held?0:a.fog)||state.health!==a.health||state.energy!==a.energy||state.roundsDone!==a.roundsDone)return false
  }
  if(a.phase==='invite'&&(!d.invite||g.families[d.family]||a.fog&&!lowFog(a.fog,d.initialFog)))return false
  if(a.outcome){
    if(!g.clears.includes(d.node)||!a.roundsDone||!t.last||t.last.source!=='offline'||![version,'voyage-0.14.0/'+rules.version,'voyage-0.13.0/'+rules.version,'voyage-0.12.0/'+rules.version,'voyage-0.11.0/'+rules.version,'voyage-0.10.1/'+rules.version,'voyage-0.10.0/'+rules.version,'voyage-0.9.0/'+rules.version,'voyage-0.8.0/'+rules.version,'voyage-0.7.0/'+rules.version,'voyage-0.6.0/'+rules.version,'voyage-0.5.0/'+rules.version,'voyage-0.4.0/'+rules.version,'voyage-0.3.0/'+rules.version,'harbor-0.2.0/'+rules.version].includes(t.last.ruleVersion)||
      t.last.released!==a.volley?.released||JSON.stringify(t.last.move)!==JSON.stringify(a.volley?.move)||JSON.stringify(t.last.shot)!==JSON.stringify(a.volley?.shot)||t.last.mission!==a.mission||t.last.runId!==a.id||t.last.stageId!==a.node||t.last.outcome!==a.outcome||t.last.firstClear!==a.reward||
      JSON.stringify(t.last.turns)!==JSON.stringify(played)||a.reward&&g.clears[g.clears.length-1]!==d.node)return false
    if(a.outcome==='invite'?(!a.joined||!lowFog(a.fog,d.initialFog)):a.outcome!=='clear'||a.fog!==0)return false
    if(a.joined&&(!d.invite&&!a.reef?.hunt||!g.families[d.family]))return false
  }else if(a.reward||a.joined)return false
  return true
}

import {handleStar,validNest} from './encounter.ts'
import {validGrowth} from './partnerLevel.ts'
export function validVoyage(s:Game){
  const t=s.voyage!,g=s.growth,a=s.activity,n=g.clears.length,p=t.screen
  const done=campaign.slice(0,n),area=t.area??0
  if(t.shore993!==undefined&&(t.shore993!==true||!t.tactics992))return false
  if(t.tactics992!==undefined&&(t.tactics992!==true||!t.balance991))return false
  if(t.balance991!==undefined&&(t.balance991!==true||!t.sky76))return false
  if(t.coast71!==undefined&&(t.coast71!==true||!t.coast70))return false
  if(t.coast70!==undefined&&(t.coast70!==true||!t.coast65))return false
  if(t.coast65!==undefined&&(t.coast65!==true||!t.relay62))return false
  if(t.relay62!==undefined&&(t.relay62!==true||!t.starBow))return false
  if(!validBook(s)||!validPets(s)||!validGrowth(s)||!validNest(s)||!validBow(s)||!validFleet(s)||!validScales(s)||!validTrails(s)||!validCove(s)||!validHomeward(s)||!validTides(s)||!validFestival(s)||!validLanterns(s))return false
  if(t.oldBridgeBest!==undefined&&(!Number.isSafeInteger(t.oldBridgeBest)||t.oldBridgeBest<1||!t.crossings))return false
  if(t.guide!==undefined&&(t.guide!=='flag'&&t.guide!=='star'||!g.purchased.includes(t.guide)))return false
  if(t.crossings||t.docking||t.beforeDock){
    if(n<6||!t.docking||!t.crossings||!t.crossings[recordKey(t.docking)])return false
    const latest=recordKey(t.docking)
    if(t.beforeDock&&recordKey(t.beforeDock)!==latest||better(t.docking,t.crossings[latest]))return false
    if(t.beforeDock&&JSON.stringify(better(t.docking,t.beforeDock)?t.docking:t.beforeDock)!==JSON.stringify(t.crossings[latest]))return false
    const rows=Object.entries(t.crossings)
    rows.push([latest,t.docking])
    if(t.beforeDock)rows.push([latest,t.beforeDock])
    for(const [key,row] of rows){
      if(row.edition===undefined?row.relays!==undefined:row.edition!==13||!Number.isInteger(row.relays)||row.relays!<0||row.relays!>=row.moves)return false
      if(key!==recordKey(row)||!['A','B'].includes(row.pattern)||!['escort','fast'].includes(row.route)||
        !Number.isSafeInteger(row.moves)||row.moves<(row.route==='escort'?8:7)||!Number.isInteger(row.hp)||
        !Number.isInteger(row.limit)||row.hp<1||row.hp>row.limit||typeof row.stable!=='boolean'||typeof row.aid!=='boolean')return false
    }
  }
  if(!validNight(s,rules.startHp+rules.hpGain*(a.rank-1)))return false
  if(a.reef?.night===undefined&&a.reef?.pattern&&a.outcome&&JSON.stringify(t.docking)!==JSON.stringify(score(a,rules.startHp+rules.hpGain*(a.rank-1))))return false
  if(!Number.isInteger(area)||!lands[area]||n<area*6||
    (p==='finish'&&n<(area+1)*6)||((p==='fight'||p==='story'||t.suspended)&&home(a.node)!==area)||
    g.purchased.some(id=>!wardrobe.some(k=>k.id===id&&(k.area+1)*6<=n))||
    t.wear!==undefined&&(!Array.isArray(t.wear)||t.wear.some(id=>!g.purchased.includes(id))||
      new Set(t.wear.map(id=>outfit(id)?.slot)).size!==t.wear.length))return false
  if(!['title','starter','map','story','fight','finish','crew','shop','evolved'].includes(p) ||
    typeof t.suspended!=='boolean'||(t.suspended&&p!=='map')||n>campaign.length ||
    done.some((d,i)=>g.clears[i]!==d.node||g.awards[i]!==trophy(d.node))||g.awards.length!==n||
    g.xp!==done.reduce((v,d)=>v+d.xp,0)||new Set(g.purchased).size!==g.purchased.length||
    g.shells!==pearlValue*pearlCount(t.scales)+2*Object.keys(t.scales??{}).filter(k=>k.endsWith('*')).length+shellDelta(t.homeward?.festival)+done.reduce((v,d)=>v+d.shells,0)-g.purchased.reduce((v,k)=>v+priceOf(s,k),0)||
    g.shells<0||n<6&&(g.purchased.length||['shop','finish'].includes(p)))return false
  if(!t.starter)return ['title','starter'].includes(p)&&!t.suspended&&!n&&!Object.keys(g.families).length&&!g.squad.length&&
    a.node==='1-1'&&a.phase==='choose'&&!a.issued
  const ids=Object.keys(g.families)
  const dock=s.study.bonds?.find(b=>b.family==='F04'&&b.run.startsWith(s.profile+'/1-1/'))
  if(dock&&(dock.method!=='receipt'||!g.clears.includes('1-1')||!dock.run.endsWith('/pets12/dawn15/r11-shore')))return false
  if(!rules.starters.includes(t.starter)||!ids.includes(t.starter)||['title','starter'].includes(p)||
    ids.some(id=>(id!==t.starter&&!(id==='F04'&&dock)&&!done.some(d=>d.invite&&d.family===id))||![1,2,3].includes(g.families[id])||g.families[id]>maxForm(g.xp))||
    g.squad.length!==Math.min(ids.length,rules.maxTeam)||new Set(g.squad).size!==g.squad.length||g.squad.some(id=>!ids.includes(id))||
    (p==='evolved'&&(!t.evolved||!(g.families[t.evolved]>=2)))||
    Object.keys(t.best).length!==n||Object.entries(t.best).some(([id,r])=>!g.clears.includes(id)||!Number.isSafeInteger(r)||r<1))return false
  if(!stage(a.node)||campaign.indexOf(stage(a.node))>n||a.party.some(id=>!ids.includes(id))||
    !Number.isInteger(a.knots)||(a.knots??0)<0||(a.knots??0)>sequence(a.node).length||(!isBoss(s)&&a.knots)||
    (a.fog*2>(a.startFog??stage(a.node).initialFog)&&a.knots)||!a.reef&&isBoss(s)&&a.phase==='won'&&a.knots!==sequence(a.node).length||
    (knotNeeded(a)&&(a.phase!=='choose'||a.issued))||a.roundsDone!==a.turns?.length||
    (p==='story'&&(a.phase!=='choose'||a.issued||a.roundsDone))||
    (a.phase==='won'&&!g.clears.includes(a.node))||t.suspended&&['won','lost'].includes(a.phase)||
    (a.issued&&p!=='fight'&&!t.suspended))return false
  return matchesRun(s)
}
