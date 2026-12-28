import type {Args,Game} from './model.ts'
import {family,stage} from './content.ts'
import {crewOf,intercept} from './relay.ts'
import {beast,duet,hasTag,syncOn} from './encounter.ts'
import {receipt} from './study.ts'

type Battle=Game['activity']
export type Shot={family:string;key:'paw'|'star';net?:true}
export type Volley={held?:number;shot?:Shot}
export type Lights=Record<string,{paw?:string;star?:string}>
export type Wing={id:number;level:number;art:'ward'|'bolt'}
export const shapeWing=(w:Wing)=>!!w&&typeof w==='object'&&!Array.isArray(w)&&Object.keys(w).length===3&&
  Number.isInteger(w.id)&&w.id>=1&&w.id<=4&&Number.isInteger(w.level)&&w.level>=1&&w.level<=3&&
  (w.art==='ward'||w.art==='bolt')
export function lights(s:Game,id:number){
  const rows=Object.entries(s.voyage?.lights??{}).filter(([k])=>+k[0]===id)
  const level=Math.min(3,rows.filter(([,v])=>v.star).length),paws=rows.filter(([,v])=>v.paw).length
  const art=s.voyage?.arts?.[id]??(id<=2?'ward':'bolt')
  return {level,paws,art}
}
export function wing(s:Game,id=s.voyage?.pets?.nest?.active):Wing|undefined{
  if(!id||s.voyage?.pets?.nest?.eggs[id]?.step!==2)return
  const {level,art}=lights(s,id)
  if(level)return {level,art,id}
}
export function knows(s:Game,w:Wing){
  return shapeWing(w)&&(wing(s,w.id)?.level??0)>=w.level
}
export function teach(s:Game,args:Args){
  const t=s.voyage!,{area:id,key,action}=args
  const newlyHatched=t.screen==='fight'&&s.activity.phase==='won'&&id&&t.pets?.nest?.eggs[id]?.run===s.activity.id
  if(t.screen!=='crew'&&!newlyHatched||t.suspended||!id||!Number.isInteger(id)||!wing(s,id)||Object.keys(args).length!==3||
    key!=='ward'&&key!=='bolt'||lights(s,id).art===key||action!==lights(s,id).level)return false
  ;(t.arts??={})[id]=key
  return true
}
export function outfitBow(s:Game){
  const a=s.activity
  if(!s.voyage?.starBow||a.mission)return
  if(syncOn(a))a.volley={}
  else if(stage(a.node).type==='守塔'){
    const w=wing(s),field=a.reef??a.sea
    if(w&&field)field.wing=w
  }
}
// The paid log keeps the total it funded for old replays. Only the first
// part lands immediately. The rest is reserved for a separate player shot.
export const reserve=(a:Battle,beforeObject?:number)=>Math.ceil((beforeObject||a.turns!.at(-2)?.fog||stage(a.node).initialFog)/2)
export function drawBow(a:Battle,beforeObject?:number){
  if(!a.volley||a.fog||!a.health||a.outcome)return false
  a.fog=a.volley.held=reserve(a,beforeObject)
  a.phase='choose'
  return true
}
export function pattern(a:Battle){
  const opener=a.turns![0].active,kind=beast(a)!
  // The shell and mirror react to the opposite element, the horn and bat
  // to a specific job. An opening relay can reverse the arrow back to the lead.
  const prev=family(opener)
  const element=['芽','潮','焰'],role=['守','愈','攻']
  const special=!!intercept(a)&&!!duet(a)?.combo
  const linked=crewOf(a)?special:hasTag(a.turns!)&&!!duet(a)?.combo
  const target=element[(element.indexOf(prev.element)+1+(kind===3?1:0))%3]
  const wanted=role[(role.indexOf(prev.role)+1+(kind===2?1:0))%3]
  return {opener,kind,linked,target,wanted,special}
}
export function doubleShot(a:Battle,id:string){
  const p=family(id),{opener,kind,linked,target,wanted,special}=pattern(a)
  if(special)return a.party.includes(id)
  return linked&&id===opener||id!==opener&&((kind===0||kind===3?p.element===target:p.role===wanted)||
    linked&&(p.element===target||p.role===wanted))
}
export function partner(a:Battle,id:string){
  const used=new Set(a.turns!.map(x=>x.active))
  return a.party.find(k=>k!==id&&!used.has(k))
}
export function targets(a:Battle,shot:Shot){
  const both=doubleShot(a,shot.family),paw=both||shot.key==='paw',star=both||shot.key==='star'
  return {both,paw,star,mate:paw&&!shot.net?partner(a,shot.family):undefined}
}
export const nestLane=(a:Battle)=>(beast(a)!+Number(a.node[2])+Number(a.turns![0].active.slice(1))+a.roundsDone)%3
export function hunt(s:Game){
  const a=s.activity,d=stage(a.node)
  return !!a.volley?.held&&d.invite&&!s.growth.families[d.family]&&!a.pausedInvite&&!!receipt(s)
}
export function bowView(s:Game){
  const a=s.activity,v=s.voyage
  if(!a.volley)return
  const shot=a.volley.shot,net=hunt(s),row=v?.lights?.[a.node]
  // A fourth station may earn its own stamp without raising a three-star wing.
  const raised=row?.star===a.id&&Object.entries(v!.lights??{}).filter(([node,r])=>
    node[0]===a.node[0]&&r.star&&r.star!==a.id).length<3
  return {held:a.volley.held,shot,net,raised,match:a.turns?.length?pattern(a):undefined,lane:nestLaneSafe(a),paw:row?.paw===a.id,star:row?.star===a.id,
    oldPaw:!!row?.paw,oldStar:!!row?.star,result:shot?targets(a,shot):undefined,
    slots:a.turns?.length?a.party.map(id=>({id,double:doubleShot(a,id),mate:partner(a,id)})):[]}
}
const nestLaneSafe=(a:Battle)=>a.turns?.length?nestLane(a):0
export function shoot(s:Game,args:Args){
  const a=s.activity,b=a.volley,v=s.voyage!,{family:id,key,action}=args
  if(!b?.held||!id||!a.party.includes(id)||Object.keys(args).length!==(args.area===undefined?3:4)||
     action!==a.roundsDone||key!=='star'&&key!=='paw')return false
  const net=key==='paw'&&hunt(s)
  if(net?args.area!==nestLane(a):args.area!==undefined)return false
  const shot:Shot=b.shot={family:id,key,...net?{net:true}:{}}
  const row=(v.lights??={})[a.node]??={}
  const gains=targets(a,shot)
  if(gains.paw)row.paw??=a.id
  if(gains.star)row.star??=a.id
  delete b.held
  a.fog=0
  return true
}
export function validBow(s:Game){
  const v=s.voyage!,a=s.activity,b=a.volley
  if(v.starBow!==undefined&&v.starBow!==true)return false
  if(v.lights!==undefined){
    if(!v.starBow||!v.lights||typeof v.lights!=='object'||Array.isArray(v.lights)||!Object.keys(v.lights).length)return false
    const earned=new Set(s.study.history.filter(h=>h.done).flatMap(h=>[h.battleRun,h.lampRun]))
    for(const [node,row] of Object.entries(v.lights)){
      if(!/^(1-[345]|[234]-[1-5])$/.test(node)||!s.growth.clears.includes(node)||!row||Array.isArray(row)||!Object.keys(row).length)return false
      for(const [key,run] of Object.entries(row)){
        if(!['star','paw'].includes(key)||typeof run!=='string'||!run.startsWith(s.profile+'/'+node+'/')||
          !run.includes('/pets12/')||run.length>240||!earned.has(run)&&!s.withdrawn)return false
        const n=Number(run.slice(s.profile.length+1).split('/')[1])
        if(!Number.isSafeInteger(n)||n<3||n>s.rev)return false
        if(run===a.id&&(!b?.shot||!targets(a,b.shot)[key as 'star'|'paw']))return false
      }
    }
  }
  if(v.arts!==undefined&&(!v.arts||Array.isArray(v.arts)||!Object.keys(v.arts).length||
     Object.entries(v.arts).some(([k,art])=>!/^[1-4]$/.test(k)||!wing(s,+k)||!['ward','bolt'].includes(art))))return false
  for(const item of [a,...Object.values(v.fleet??{})] as Pick<Battle,'reef'|'sea'|'node'>[]){
    const w=(item.reef??item.sea)?.wing
    if(w!==undefined&&(stage(item.node).type!=='守塔'||!knows(s,w)))return false
  }
  const current=(v.screen==='fight'||v.suspended)&&!a.outcome&&!a.mission
  if(v.starBow&&current&&stage(a.node).type==='守塔'){
    const w=(a.reef??a.sea)?.wing,n=wing(s)
    if(w?.art!==n?.art||w?.level!==n?.level||w?.id!==n?.id)return false
  }
  if(b===undefined)return !(v.starBow&&syncOn(a)&&v.screen!=='story')
  if(!b||!v.starBow||!syncOn(a)||Array.isArray(b)||typeof b!=='object'||
    Object.keys(b).some(k=>k!=='held'&&k!=='shot'))return false
  const last=a.turns?.at(-1)
  if(b.held!==undefined)return !b.shot&&!!current&&a.phase==='choose'&&!a.issued&&!a.swapped&&
    last?.fog===0&&(!last.exposed||!!last.secured)&&a.fog===b.held&&(a.reef||b.held===reserve(a))&&!!a.health
  if(b.shot!==undefined){
    const h=b.shot,row=v.lights?.[a.node]
    if(!h||Array.isArray(h)||!a.party.includes(h.family)||!['star','paw'].includes(h.key)||
      Object.keys(h).length!==(h.net?3:2)||!row||a.outcome!=='clear'||last?.fog!==0)return false
    const hits=targets(a,h)
    if(hits.paw&&!row.paw||hits.star&&!row.star)return false
    if(h.net!==undefined&&(h.net!==true||h.key!=='paw'||!hits.paw||!a.joined||!s.study.bonds?.some(q=>q.run===a.id&&q.method==='receipt'&&q.family===stage(a.node).family)))return false
  }else if(a.outcome==='clear')return false
  return true
}
