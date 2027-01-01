import {watchReward} from './mentoring.ts'
import {canFly,digitFor,longRing} from './starRing.ts'
import {legalRingArrow,shotCourse} from './feint.ts'
import type {Arrow} from './starRing.ts'
import type {Args,Game} from './model.ts'
import {family,stage} from './content.ts'
import {inDuel,relayFinish} from './duel.ts'
import {crewOf,intercept,nativePath} from './relay.ts'
import {beast,duet,hasTag,syncOn} from './encounter.ts'
import {debutId} from './debut.ts'
import {receipt} from './study.ts'

type Battle=Game['activity']
export type Shot=Arrow
export type Intervention={family:string;key:'guard'|'chase';support?:string;pass?:string}
export type Volley={released?:true;held?:number;shot?:Shot;move?:Intervention;draft?:string}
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
  const special=!!duet(a)?.combo&&(inDuel(a)?relayFinish(a):!!intercept(a))
  const linked=crewOf(a)?special:hasTag(a.turns!)&&!!duet(a)?.combo
  const target=element[(element.indexOf(prev.element)+1+(kind===3?1:0))%3]
  const wanted=role[(role.indexOf(prev.role)+1+(kind===2?1:0))%3]
  return {opener,kind,linked,target,wanted,special}
}
export function doubleShot(a:Battle,id:string){
  const p=family(id),{opener,kind,linked,target,wanted,special}=pattern(a)
  if(inDuel(a))return special&&id===a.turns![2]?.active
  if(special)return a.party.includes(id)
  return linked&&id===opener||id!==opener&&((kind===0||kind===3?p.element===target:p.role===wanted)||
    linked&&(p.element===target||p.role===wanted))
}
// Split the reserved damage, never the study turn or its cost. A clean opening
// already intercepted the threat. Even a solo pet can play either lane.
export const needsMove=(s:Game)=>!!(!inDuel(s.activity)&&s.voyage?.coast65&&s.activity.volley?.held&&!s.activity.volley.move&&!pattern(s.activity).special)
export function pilots(a:Battle){
  const guest=debutId(a.id)
  return [...new Set(guest?[guest,...a.party]:a.party)].map(id=>({
    id,guest:id===guest,path:crewOf(a)?.[id]??nativePath(id)}))
}
export function intervention(a:Battle,m=a.volley?.move){
  if(!m)return
  const actor=pilots(a).find(x=>x.id===m.family)
  if(!actor)return
  const expert=actor.guest||actor.path===m.key
  const mist=a.volley?.held??0
  return {...m,expert,damage:Math.floor(mist*(expert?2/3:1/2)),safe:expert&&m.key==='guard',carry:expert&&m.key==='chase'}
}
// Follow the order shown on the deck. An off-deck guest starts at the
// corresponding end. A solo opener keeps both of the original ways to play.
export function receiver(a:Battle,id:string,key:Intervention['key']){
  if(a.party.length<2)return
  const i=a.party.indexOf(id),n=a.party.length
  return a.party[i<0?(key==='guard'?0:n-1):(i+(key==='guard'?1:n-1))%n]
}
export function linkedArcher(a:Battle,id:string){
  return a.volley?.move?.pass===id||doubleShot(a,id)
}
// Ignore the receipts just written by this win, so reload and post-win
// adoption reconstruct the exact same passenger as the pre-shot preview.
function escort(s:Game,id:string,pass?:string){
  const a=s.activity,v=s.voyage!,d=stage(a.node)
  if(d.invite&&(!s.growth.families[d.family]||a.joined))return
  const played=new Set([id,debutId(a.id),...a.turns!.map(t=>t.active)])
  const passengers=Object.keys(s.growth.families).filter(k=>!played.has(k)&&!(a.joined&&k===d.family))
    .map(k=>{
      const stamps=v.pets?.wins?.[k]??{}
      const wins=Object.values(stamps).filter(run=>run!==a.id).length
      return {k,wins,eligible:(!stamps[a.node]||stamps[a.node]===a.id)&&wins<10}
    }).filter(p=>p.eligible)
  // Prefer a pet that cannot be reached by switching archers, then the least trained.
  const affinity=(k:string)=>Number(!!pass&&family(k).element===family(pass).element)
  return passengers.sort((p,q)=>Number(a.party.includes(p.k))-Number(a.party.includes(q.k))||
    affinity(q.k)-affinity(p.k)||
    p.wins-q.wins||(p.k<q.k?-1:1))[0]?.k
}
function passenger(s:Game,m:Intervention){
  return intervention(s.activity,m)?.safe?escort(s,m.family,m.pass):undefined
}
export function intervene(s:Game,args:Args){
  const a=s.activity,{family,key,action}=args
  const link=args.option==='pass'
  if(!needsMove(s)||!family||key!=='guard'&&key!=='chase'||action!==a.roundsDone||Object.keys(args).length!==(link?4:3))return false
  const pass=link?receiver(a,family,key):undefined
  if(link&&!pass)return false
  const move:Intervention={family,key,...pass?{pass}:{}},r=intervention(a,move)
  if(!r)return false
  const escortId=passenger(s,move)
  if(escortId)move.support=escortId
  a.volley!.move=move
  a.fog-=r.damage
  return true
}
export function partner(a:Battle,id:string){
  const used=new Set(a.turns!.map(x=>x.active))
  if(a.volley?.move){
    used.add(a.volley.move.family)
    if(a.volley.move.support)used.add(a.volley.move.support)
    const guest=debutId(a.id)
    if(guest)used.add(guest)
  }
  return a.party.find(k=>k!==id&&!used.has(k))
}
export function targets(a:Battle,shot:Shot){
  const both=linkedArcher(a,shot.family),move=intervention(a)
  const paw=both||shot.key==='paw'||!move?.pass&&move?.key==='guard'
  const star=both||shot.key==='star'||!move?.pass&&move?.key==='chase'
  const learner=shot.support&&shot.support!=='flag'?shot.support:undefined
  return {both,paw,star,mate:learner??(paw&&(!shot.net||move?.carry)?partner(a,shot.family):undefined)}
}
export const nestLane=(a:Battle)=>(beast(a)!+Number(a.node[2])+Number(a.turns![0].active.slice(1))+a.roundsDone)%3
function rescueAvailable(s:Game){
  const a=s.activity,d=stage(a.node)
  return d.invite&&!s.growth.families[d.family]&&!a.pausedInvite&&!!receipt(s)
}
export function hunt(s:Game){
  return !!s.activity.volley?.held&&rescueAvailable(s)
}
// Lock the offer, not the species. Old victories lack a decision record.
// Finish a greeting already started there, but never start a second choice.
export function released(s:Game){
  const a=s.activity,b=a.volley
  return !!b?.released||!!(b?.shot?.key==='star'&&!a.contact&&a.phase==='won'&&rescueAvailable(s))
}
// Preview the two legal shots separately. A net replaces the extra training
// partner on that path only. The same victory stamp cannot be earned twice.
export function shotPlan(s:Game,id:string,key:Shot['key'],net:boolean){
  const a=s.activity,row=s.voyage?.lights?.[a.node]
  const plan:Shot={family:id,key,...net&&key==='paw'?{net:true}:{}}
  const hit=targets(a,plan)
  const fresh=(run?:string)=>!run||run===a.id
  const extra=hit.mate&&hit.mate!==debutId(a.id)&&fresh(s.voyage?.pets?.wins?.[hit.mate]?.[a.node])
  return {net:!!plan.net,paw:hit.paw&&fresh(row?.paw),star:hit.star&&fresh(row?.star),
    mate:extra?hit.mate:undefined}
}
export function bowView(s:Game){
  const a=s.activity,v=s.voyage
  if(!a.volley)return
  const shot=a.volley.shot,net=hunt(s),row=v?.lights?.[a.node]
  // A fourth station may earn its own stamp without raising a three-star wing.
  const raised=row?.star===a.id&&Object.entries(v!.lights??{}).filter(([node,r])=>
    node[0]===a.node[0]&&r.star&&r.star!==a.id).length<3
  const support=shot?shot.support:a.volley.held?watchReward(s)?.target:undefined
  return {support,released:released(s),draft:a.volley.draft,pending:needsMove(s),pilots:pilots(a).map(p=>({...p,guard:receiver(a,p.id,'guard'),chase:receiver(a,p.id,'chase'),
      support:a.volley?.held?passenger(s,{family:p.id,key:'guard',pass:receiver(a,p.id,'guard')}):undefined,
      trainee:a.volley?.held?partner({...a,volley:{move:{family:p.id,key:'chase'}}},receiver(a,p.id,'chase')??a.active):undefined})),move:intervention(a),held:a.volley.held,shot,net,raised,match:a.turns?.length?pattern(a):undefined,lane:nestLaneSafe(a),paw:row?.paw===a.id,star:row?.star===a.id,
    oldPaw:!!row?.paw,oldStar:!!row?.star,result:shot?targets(a,shot):undefined,
    slots:a.turns?.length?a.party.map(id=>{
      const left=shotPlan(s,id,'paw',net||!!shot?.net),right=shotPlan(s,id,'star',false)
      if(support&&support!=='flag'&&id===a.active)right.mate=support
      const double=linkedArcher(a,id)
      // One release only when the arrows agree, including a pending adoption
      // and training. Never collapse a conditional streak or a sail decision.
      const plain=double&&!support&&!shot&&!a.volley?.draft&&!ringOffer(s)
      const together=(!!a.volley?.move?.pass||plain)&&!left.net&&!right.net&&
        left.paw===right.paw&&left.star===right.star&&left.mate===right.mate
      return {id,double,mate:partner(a,id),together,left,right}
    }):[]}
}
const nestLaneSafe=(a:Battle)=>a.turns?.length?nestLane(a):0
// A rescue or a previously unclaimed stamp always gets the original bow.
export function ringOffer(s:Game){
  const a=s.activity,row=s.voyage?.lights?.[a.node]
  return a.volley?.held&&row?.star&&row.paw&&!hunt(s)?shotCourse(a):undefined
}
export function shoot(s:Game,args:Args){
  const a=s.activity,b=a.volley,v=s.voyage!,{family:id,key,action}=args
  const dock=args.option==='dock78',relay=dock||args.option==='fly78'
  const ring=relay||args.option==='ring77',assist=args.option==='watch80'
  if(assist){
    const w=watchReward(s)
    if(!w||w.mentor!==id||w.target!==args.point||key!=='star'||action!==3)return false
  }else if(args.option!==undefined&&!ring)return false
  if(!b?.held||needsMove(s)||!id||!a.party.includes(id)||Object.keys(args).length!==(relay||assist?5:ring||args.area!==undefined?4:3)||
     action!==a.roundsDone||key!=='star'&&key!=='paw'||b.draft&&!relay)return false
  const offered=hunt(s),net=key==='paw'&&offered
  if(net?args.area!==nestLane(a):args.area!==undefined)return false
  const shot:Shot={family:id,key,...assist?{support:args.point}:{},...net?{net:true}:{},...ring?{ring:true}:{}}
  const sail=ring?ringOffer(s):undefined
  if(relay){
    if(!sail||!longRing(sail))return false
    const prefix=sail.ring?.line??'',draft=b.draft??''
    const index=prefix.length+draft.length
    if(args.attempt!==index||!Number.isInteger(index)||index>=6)return false
    const digit=String(digitFor(a.party,shot))
    if(dock&&(!draft||draft.at(-1)!==digit))return false
    const flight=dock?draft:draft+digit
    if(!canFly(sail,flight))return false
    if(!dock&&index<5){
      b.draft=flight
      return true
    }
    shot.flight=flight
  }
  if(ring&&(!sail||!legalRingArrow(a,shot)))return false
  delete b.draft
  if(offered&&!net)b.released=true
  b.shot=shot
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
    Object.keys(b).some(k=>k!=='held'&&k!=='shot'&&k!=='move'&&k!=='draft'&&k!=='released'))return false
  if(b.released!==undefined&&(b.released!==true||b.shot?.key!=='star'||b.shot.ring||!stage(a.node).invite||
     !a.friendStart||a.joined||a.contact!==undefined||a.phase==='invite'||a.pausedInvite||
     s.study.bonds?.some(bond=>bond.run===a.id)))return false
  if(b.draft!==undefined){
    const sail=ringOffer(s)
    if(!sail||!b.held||b.move||b.shot||!canFly(sail,b.draft)||(sail.ring?.line.length??0)+b.draft.length>=6)return false
  }
  const last=a.turns?.at(-1)
  if(inDuel(a)&&(b.held||b.shot)&&a.roundsDone<3)return false
  if(b.move!==undefined){
    if(inDuel(a)||!v.coast65||!b.move||Array.isArray(b.move)||
      Object.keys(b.move).sort().join()!==['family','key',...b.move.pass?['pass']:[],...b.move.support?['support']:[]].join()||
      b.move.pass!==undefined&&b.move.pass!==receiver(a,b.move.family,b.move.key)||
      !['guard','chase'].includes(b.move.key)||!intervention(a)||!b.held&&!b.shot||!last||pattern(a).special||
      b.move.support!==passenger(s,b.move))return false
  }else if(!inDuel(a)&&v.coast65&&b.shot&&(!last||!pattern(a).special))return false
  if(b.held!==undefined)return !b.shot&&!!current&&a.phase==='choose'&&!a.issued&&!a.swapped&&
    last?.fog===0&&(!last.exposed||!!last.secured)&&a.fog===b.held-(intervention(a)?.damage??0)&&(a.reef||b.held===reserve(a))&&!!a.health
  if(b.shot!==undefined){
    const h=b.shot,row=v.lights?.[a.node]
    if(!h||Array.isArray(h)||!a.party.includes(h.family)||!['star','paw'].includes(h.key)||
      h.flight!==undefined&&!h.ring||Object.keys(h).length!==(h.flight!==undefined?4:h.net||h.ring||h.support?3:2)||!row||a.outcome!=='clear'||last?.fog!==0)return false
    if(h.support!==undefined){
      const w=watchReward(s)
      if(h.key!=='star'||!w||w.mentor!==h.family||w.target!==h.support||
        h.support!=='flag'&&v.pets?.wins?.[h.support]?.[a.node]!==a.id)return false
    }
    if(h.ring!==undefined&&(!legalRingArrow(a,h)||!row.star||!row.paw||row.star===a.id||row.paw===a.id))return false
    const hits=targets(a,h)
    if(hits.paw&&!row.paw||hits.star&&!row.star)return false
    if(h.net!==undefined&&(h.net!==true||h.key!=='paw'||!hits.paw||!a.joined||!s.study.bonds?.some(q=>q.run===a.id&&q.method==='receipt'&&q.family===stage(a.node).family)))return false
  }else if(a.outcome==='clear')return false
  return true
}
