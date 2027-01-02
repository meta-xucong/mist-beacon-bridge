import {shoreStroke} from '../domain/relay.ts'
import {watchReward} from '../domain/mentoring.ts'
import {admitsFlight,ownedSky,liftStar,target as skyGoal,actor as skyActor} from '../domain/voyageStars.ts'
import {chartSail,emptySail,twinHits,type Sail} from '../domain/starSail.ts'
import {formation as assignWatch,watch,linedUp,matches,flagsReady,scores,racePoints,freshFlags} from '../domain/pennants.ts'
import {patternFor,memoryOf} from '../domain/feint.ts'
import {canRechoose,caughtPearl,circuit,crossOn,freePair,sweep} from '../domain/prism.ts'
import {achieved as festivalCups} from '../domain/festival.ts'
import {knownSkills} from '../domain/sigils.ts'
import {ringOffer,bowView,lights,wing,reserve} from '../domain/starBow.ts'
import {moments} from '../domain/moments.ts'
import {coveredPair,finishers,inDuel,needsChase,reaction} from '../domain/duel.ts'
import {intercept,crewOf,nextTrick,nativePath} from '../domain/relay.ts'
import {scaleBook} from '../domain/scales.ts'
import {duet} from '../domain/encounter.ts'
import {openings} from '../domain/firstWatch.ts'
import {optionsFor} from '../domain/actionPreview.ts'
import {apparatus,type Sketch} from '../domain/manipulatives.ts'
import {prerequisiteFor} from '../domain/school.ts'
import {emptyCove} from '../domain/cove.ts'
import {habitat,trails} from '../domain/trails.ts'
import {companions,petals,meeting} from '../domain/companions.ts'
import {tidePath} from '../domain/currents.ts'
import {canSignal,orderFor,passage} from '../domain/seas.ts'
import {errand,workPlan,echoReady,paired} from '../domain/rescue.ts'
import {filled} from '../domain/crossing.ts'
import {inspect} from '../domain/reef.ts'
import {pilot} from '../domain/pilot.ts'
import {familyReport} from '../domain/family-report.ts'
import {coach} from '../domain/coaching.ts'
import {home,courses,campaign,region,supply,cardsFor,lands,maxForm,rankOf,stage,profiles,question,family,pointName,rules,type Profile,type Skill} from '../domain/content.ts'
import {mission,missions,unlocked,goalMet,nextTactic} from '../domain/rescue.ts'
import {keepsakes} from '../domain/tides.ts'
import {emptyRoute,goldFleet,crowned} from '../domain/homeward.ts'
import {towerArts,linkAtSea} from '../domain/tactics.ts'
import {progress} from '../domain/partnerLevel.ts'
import {canInvite} from '../domain/game.ts'
import {knotNeeded} from '../domain/voyage.ts'
import {bookOf,type Path} from '../domain/footprints.ts'
import {dressed,pilot as paradeLead} from '../domain/outfits.ts'
import {story} from './story.ts'
import {values,bonus} from '../domain/battle.ts'
import {courseStep,stageLabel,report,allowed} from '../domain/study.ts'
import {mistakes,availablePoints,courseFor,taskFor,reportFor} from '../domain/school.ts'
import type {Weekly} from '../platform/week.ts'
import type {Game} from '../domain/model.ts'

export const spriteIndex:Record<string,number>={F01:2,F02:0,F03:3,F04:1,F05:16,F06:19,F07:22,F08:25,F09:28,F10:31}
import type {CupState} from '../platform/cup.ts'
import {stance,starOf,hasTag,firstTag} from '../domain/encounter.ts'
// Prefer two actual short exercises. Longer subjects show the two topic names.
export function bookSample(b?:typeof courses[number]){
  if(!b)return '可以先试一试'
  const cards=cardsFor(b.id).filter(q=>q.kind==='base'&&!q.ref?.aid&&q.prompt.length<=7&&q.prompt.endsWith('？'))
  const first=cards.find(q=>q.difficulty===1)
  const later=cards.find(q=>q.difficulty>=3&&q.prompt!==first?.prompt)??cards.find(q=>q.difficulty===2&&q.prompt!==first?.prompt)
  if(first&&later)return first.prompt+'  →  '+later.prompt
  const a=b.points[0]?.name,z=b.points.at(-1)?.name
  return a===z?a??b.title:a+'  →  '+z
}
export type Panel='settingsMenu'|'leaveTrial'|'lampNight'|'voyageReplay'|'crewStories'|'tideRoom'|'coatRoom'|'bannerBook'|'starBench'|'starNest'|'starEgg'|'lapCheck'|'arcade'|'cup'|'fair'|'arena'|'paints'|'partners'|'wild'|'compare'|'field'|'twinBook'|'twins'|'recap'|'shore'|'toolTest'|'freight'|'sky'|'wings'|'ledger'|'pennants'|'sandbox'|'homeward'|'breakers'|'salvage'|'charms'|'courses'|'cove'|'postcard'|'races'|'river'|'copies'|'discovery'|'trial'|'reunion'|'regatta'|'lineup'|'trail'|'rehearsal'|'flowers'|'roots'|'confirmEnd'|'bookmark'|'practiceDemo'|'collection'|'manage'|'transform'|'original'|'enroll'|'placement'|'trainingChoice'|'dispatch'|'jobs'|'casefile'|'briefing'|'abandon'|'calendar'|'pace'|'mistakes'|'shelves'|'volumes'|'contents'|'letter'|'memoryPage'|'mailbox'|'waiting'|'lesson'|'guide'|'hub'|'atlas'|'study'|'family'|'permit'|'scope'|'trends'|'report'|'challenge'|'work'|'photo'|'detail'|'week'|'weekInfo'|'weekly'|'league'|'tag'|'book'|'play'|'pause'|'journal'|'records'|'profiles'|'help'|'switch'|'reset'|'restart'|'blocked'|'error'|'unavailable'|'rest'
export type Motion={start:number;kind:Skill|'join'|'wrong'|'change';damage:number;taken:number;heal:number}
export interface Frame {
  nightEdit?:'mate'|'chart'
  selectTide?:boolean
  crewFocus?:string
  keepsakes?:boolean
  changeGoal?:boolean
  castingMate?:{id:string;rev:number}
  pastScores?:boolean
  standIn?:string
  destination?:string
  nocked?:{actor:string;choice:'paw'|'star';turn:number}
  archer?:string; fishing?:'paw'|'star'; popped?:number
  choosingSkill?:boolean
  bringGuest?:boolean
  copies?:import('../platform/archive.ts').Copy[]
  copy?:number
  retryLog?:string
  minLap?:number
  copyPreview?:import('../platform/archive.ts').Copy
  portable?:boolean
  branch?:Path
  pairLab?:import('./bond.ts').PairLab
  festivalAim?:number;festivalAsk?:boolean;festivalPrize?:number
  bouncing?:number
  refund?:boolean
  practiceShot?:{j:number;tool:number;far?:boolean}
  gated?:boolean
  localWeek?:boolean
  shipAccount?:string
  branchError?:string
  trial?:boolean
  legacy?:boolean
  staticHome?:boolean
  cloud?:boolean
  honor?:boolean
  honorWear?:number
  mechanismPeek?:boolean
  lockedShelf?:number
  cupMode?:'home'|'local'|'file';cup?:CupState
  model:ReturnType<typeof present>
  panel:Panel
  muted:boolean
  reduced:boolean
  temporary:boolean
  chapter?:import('./plot.ts').Chapter
  reunionStep?:number
  sailing?:{node:string;alt:boolean}
  woven?:boolean
  photoAt?:number
  moved:number
  motion:Motion|null
  tails?:{at:number;element:string;guard:boolean}[]
  toast:string
  draft?:string
  keyDesk?:number
  retryDraft?:boolean
  bead?:{issue:number;value:string}
  markAt?:number;marks?:number[]
  sketch?:Sketch
  blockDrag?:{x:number;y:number;from?:number}
  relicDrag?:{x:number;y:number;tool:number;rev:number;area:number;action:number;moving:boolean}
  slide?:{id:string;x:number;y:number;start:number}
  lapFailed?:boolean
  damaged?:boolean
  recovery?:boolean
  furthest?:number
  dragX?:number
  tension?:number
  grown?:string
  dissect?:number
  aimLamp?:number
  lightFrom?:number
  scout?:string
  challenge?:import('../domain/homeward.ts').Pennant
  lab?:{restore?:ReturnType<typeof import('./portGuide.ts').example>;turn:number;f:number;tool:number;j?:number;current?:boolean;seal?:import('../domain/sigils.ts').Seal}
  // Optional local views never enter a save, a replay or the action log.
  fold?:'routes'|'loot'|'port'
  helmRoster?:{i:number;log:string}
  waveHint?:{rev:number;i:number;log:string;f:number;j:number}
  twinAim?:number
  skyTrial?:string
  skySwap?:string
  skyAtlas?:boolean
  skyPage?:number
  skyRing?:'now'|'last'
  waveSwap?:import('./waveSwap.ts').Comparison
  tideTeam?:boolean
  tideKit?:boolean
  sailRoute?:boolean
  sailWish?:number
  polished?:number
  whaleBook?:boolean
  voyageBrowse?:{from?:number;goal?:number}
  lampResult?:boolean
  ringCard?:number
  relayReview?:number
  ringFinish?:'first'|'better'|'tie'|'longer'|'miss'
  lampGhost?:import('../domain/lanterns.ts').Outing
  lampUndo?:number
  lampTarget?:number
  lampPeek?:number
  lampEdit?:'oar'|'pool'
  lampReset?:boolean
  lampStatus?:ReturnType<typeof import('../domain/lanterns.ts').landing>
  lampPrevious?:import('../domain/lanterns.ts').Outing
  voyagePage?:number
  voyageGoal?:number
  voyageView?:'choose'|'board'|'detail'|'tints'|'gallery'
  voyageAsk?:'tripRestart'|'tripRepin'|'tripUnpin'|'tripRetint'|'tripReset'
  voyageLeg?:number
  voyageFrame?:number
  voyageTrace?:boolean
  voyageHistory?:boolean
  tideWon?:boolean
  tideHigh?:boolean
  tideGift?:number
  tideReset?:boolean
  newCoat?:number
  showRoute?:boolean
  skyRoute?:boolean
  sailFresh?:number[]
  duo?:{tool:number;f:number;j:number}
  gained?:number
  waveDrill?:'light'|'guard'
  sealGoal?:import('../domain/sigils.ts').Seal
  sealLesson?:import('./sealLesson.ts').Lesson
  tideReview?:ReturnType<typeof import('./portGuide.ts').example>
  tideTip?:ReturnType<typeof import('./portGuide.ts').example>
  fx?:{type:string;start:number;target?:string;pulled?:number;safe?:boolean;energy?:boolean;miss?:boolean;win?:boolean;amount?:number}
  demoAt?:number;replay?:boolean
  compass?:boolean
  missed?:string
  wildPhoto?:boolean
  demo?:boolean
  dress?:string
  group?:string
  subject?:string
  option?:string
  resetRange?:boolean
  reviewRow?:number
  preview?:ReturnType<typeof import('../domain/school.ts').inspectBook>
  laterExample?:boolean
  bookSample?:boolean
  plan?:import('../domain/school.ts').Preferences
  checked?:{count:number;check:boolean}
  dirtyPlan?:boolean
  voice?:boolean
  earnedGem?:number
  lastMiss?:number
  pressed:string
  hover:string
  busy:boolean
  rest:number
  since:number
  tab:number;focus:string;stack:{panel:Panel;tab:number;focus:string}[];week?:Weekly;weekMsg:string;online:boolean
}
export const person=(id:string,form=1)=>({id,form,index:spriteIndex[id]>=16?spriteIndex[id]+form-1:form===3?({F01:34,F02:35,F03:36,F04:12} as Record<string,number>)[id]:spriteIndex[id]+(form===2?8:0),name:family(id).forms[form-1],role:family(id).role,element:family(id).element,burst:family(id).burst})
export const modes=(Object.keys(profiles) as Profile[]).map((mode,i)=>({mode,title:profiles[mode][0],subtitle:profiles[mode][1],image:[0,2,0,1,2,3][i]}))
import {guest,debut,debutId,canRetarget} from '../domain/debut.ts'
// Compare one stroke only. Never extrapolate a reaction after changing its prefix.
export function reviewHands(a:Game['activity']){
  const f=watch(a),turns=a.turns
  if(!a.outcome||!f||!turns?.[2]||a.mission)return
  const hands=turns.map(({skill,active})=>({skill,active}))
  const [one]=hands
  const shore=a.sea?.rival?.shore
  const start=shore?shoreStroke(a,0):one.skill==='guard'?'guard':'light'
  const next=start==='light'?'guard':'light'
  const targets=[
    {active:f[start],skill:start},
    {active:f[next],skill:shore?shoreStroke(a,1):next},
    {active:f.back,skill:patternFor(a)!.skill}
  ]
  const index=targets.findIndex(({active,skill},i)=>hands[i].active!==active||hands[i].skill!==skill)
  // A fourth hit can legitimately be needed after a different opening.
  const focus=index<0?2:index
  return {hands,focus,tryHand:index<0?undefined:targets[index],clean:sweep(a)}
}

export function present(s:Game) {
  const a=s.activity,i=a.phase==='choose'?null:a.issued
  const q=i?question(i.item):null
  const d=stage(a.node),ix=campaign.indexOf(d),t=s.voyage,g=s.growth,script=story[ix]
  const area=t?.area??0,land=a.sea?.coast&&area===3?{...lands[area],order:orderFor(a)}:lands[area],island=region(area),school=t?.school??{}
  const total=g.clears.length
  const member=(id:string)=>({...person(id,g.families[id]),growth:progress(s,id)})
  const helper=debutId(a.id),offer=t?.screen==='story'?guest(s):undefined
  const stats=report(s)
  const reef=a.reef?inspect(a):undefined
  const boss=d.type==='守塔',revenge=reef?.hit??d.intent[a.roundsDone%d.intent.length]
  const screen=t?.screen??'fight',cleared=Math.min(6,total-area*6),rank=rankOf(g.xp)
  const all=cleared===island.length,invite=canInvite(s)
  const tired=!!(a.balance&&a.turns?.[a.turns.length-1]?.skill==='guard')
  const job=mission(a.mission),turns=a.turns??[],achieved=job&&goalMet(job,turns)
  const missed=a.reef?.pattern?turns.reduce((n,v,i)=>v.rescue?.event==='偏航'&&v.incoming===9?i:n,-1):-1
  const work=job&&errand(a)?workPlan(job,turns,a.energy,revenge):undefined
  const independent=turns.filter(v=>v.independent).length
  const tactic=job?.elite?nextTactic(job,turns):''
  const answerGoal=independent>=2?'首答已达标':'独立首答 '+independent+'/2'
  const book=t?.rescue
  const earned=Object.keys(book?.prizes??{})
  const quests=missions.map(task=>({...task,lock:unlocked(s,task),done:earned.includes(task.id)}))
  const art=a.balance===5&&boss?towerArts[home(d.node)]:''
  const forecast=(skill:Skill)=>reef?reef.moves[skill]:values(skill,a.active,a.rank,d.element,a)
  const preview=(['light','guard','burst'] as Skill[]).map(k=>k==='burst'&&a.energy!==2?'':forecast(k).tech).filter(Boolean)
  const guide=work?job!.goal:tired?'连续守击无法抵挡，换一招恢复防护。':job?(achieved?'目标达成，清雾后回港！':job.goal):preview.length?'本回合可触发  '+[...new Set(preview)].join(' · '):a.issued?'选好招式，继续刚才的题。':invite?'可以邀请'+d.enemy+'上船啦！':
    revenge>=rules.triggerGuard?'重击 '+revenge+'！守击能挡下 '+forecast('guard').shield+' 点。':a.roundsDone?script.event:script.tip
  const caption=work?job!.title+'。'+job!.goal:screen==='story'?script.title+'。'+script.lines.join(''):screen==='map'?land.name+'。已完成 '+cleared+' 站。队伍 '+rank+' 级。灯贝 '+g.shells:
    screen==='finish'?land.number+'通关，获得'+land.medal:'雾海灯塔队 · 四岛归航'
  const roster=Object.keys(g.families).map(member)
  const pets=companions(s),places=petals(s)
  const seen=campaign.filter(d=>d.invite&&g.clears.includes(d.node)).map(d=>d.family)
  const lighting=knotNeeded(a)
  const castOptions=screen==='fight'&&a.issued?.skill&&a.sea&&paired(a)&&!job?
    optionsFor({...a,phase:'choose',issued:null}):[]
  const tricks=Object.fromEntries(a.party.map(id=>[id,nextTrick(a,id)]))
  const special=tricks[a.active],route=tidePath(a),pose=stance(a,revenge,a.active)
  const tip=(area>0||job)&&screen==='fight'&&a.phase==='choose'&&!lighting?pilot(a):undefined
  const library=courseFor(s),visible=availablePoints(s)
  const basics=cardsFor(s.voyage?.school?.library).filter(q=>q.kind==='base'&&allowed(s,q))
  const remaining=Object.entries(s.study.mail).filter(([k,m])=>visible.some(p=>p.id===k)&&m.step<3)
  const trends=familyReport(s,visible),oldAttempts=mistakes(s)
  const reportRedo=trends.next&&trends.next.first!=='right'&&oldAttempts.some(r=>r.id===trends.next!.id)?trends.next.id:undefined
  const details=visible.map(p=>({...reportFor(s,p.id),remedy:prerequisiteFor(s,p.id),guide:p.guide,visual:p.visual,tip:p.tip,example:p.example,worked:p.worked,capacity:p.capacity&&{...p.capacity,base:p.capacity.base+cardsFor(school.library).filter(q=>q.point===p.id&&q.kind==='base'&&/^H(?:2[06]|33|41)_/.test(q.id)).length,diagnostic:cardsFor(school.library).filter(q=>q.kind==='diagnostic'&&q.point===p.id).length},usable:basics.filter(q=>q.point===p.id).length,allowed:s.selection.points.includes(p.id),known:s.selection.learned.includes(p.id),
    target:s.selection.mode==='fixed'&&s.selection.target===p.id,
    hands:(()=>{const q=taskFor(s,p.id,'hands');return q&&apparatus(q)?.type})(),
    tasks:['practice','hands','remedy','transfer','tower','mail','retry'].filter(k=>!!taskFor(s,p.id,k))}))
  const eligible=details.filter(q=>q.allowed&&q.tasks.length)
  const suggestion=eligible.find(q=>q.tasks.includes('mail'))??eligible.find(q=>q.needs&&q.tasks.includes('remedy'))??
    eligible.find(q=>q.target)??eligible.find(q=>!q.stars)??eligible.find(q=>q.tasks.includes('transfer'))??eligible[0]
  const card=school.card,lesson=card?question(card.item):null,summary=school.result?question(school.result):null
  const formation=watch(a),rival=memoryOf(a),previous=rival?.race
  const brief=screen==='story'&&a.volley&&a.party.length===3&&!a.mission&&/^(1-[345]|[234]-[1-5])$/.test(a.node)
    ?assignWatch(a.node,a.party,t?.rivals?.[a.node]?.wins??0):undefined
  const onTrack=rival?.shore?!!formation&&(!turns.length||turns.length===1&&
    turns[0].skill===shoreStroke(a,0)&&matches(formation,turns[0])||turns.length>=2&&freePair(a)):
    !!formation&&(!turns.length||turns.length===1&&matches(formation,turns[0])||
    turns.length>=2&&linedUp(formation,turns))
  const incomingPair=patternFor(a)
  const settled=a.outcome?t?.rivals?.[a.node]?.race:undefined
  const draft=rival?.twin&&previous&&scores(previous).best>=12?previous.sail??emptySail():undefined
  const starPaths=Object.fromEntries(roster.map(p=>[p.id,t?.fieldbook?.paths[p.id]??nativePath(p.id)]))
  const port=brief&&t?.rivals?.[a.node]?.race
  const portStart=port&&scores(port).best>=12&&admitsFlight(port.sail)?port.sail??emptySail():undefined
  const previewStars=(sail:Sail,f:NonNullable<typeof brief>,book:string,rig:{forms?:Record<string,number>;crew?:Record<string,string>})=>({
    aim:skyGoal(a.node,sail,book),
    blue:liftStar(sail,f,rig,false),gold:liftStar(sail,f,rig,true),
    stars:[...sail.sky?.stars??''].map(skyActor)
  })
  const skyPort=brief&&portStart?{
    course:{node:a.node,party:a.party,book:ownedSky(g.families),start:portStart,
      rig:{crew:starPaths,forms:g.families},wins:t!.rivals![a.node].wins},
    sail:portStart,board:chartSail(a.node,portStart)!,paths:starPaths,
    ...previewStars(portStart,brief,ownedSky(g.families),{crew:starPaths,forms:g.families})
  }:undefined
  const weave=draft&&{
    sky:rival?.orbit&&formation?previewStars(draft,formation,rival.orbit,(a.reef??a.sea)!):undefined,
    start:draft,now:settled?.sail??draft,board:chartSail(a.node,draft)!,
    done:!!settled?.sail&&settled.sail.laps>draft.laps
  }
  const twin=turns[2]?.twin&&rival?twinHits(a.node,rival.wins,turns[2].twin):undefined
  const race=previous&&formation?{
    protected:a.volley?.shot?.support==='flag',weave,shots:twin&&[twin.first===incomingPair?.skill,twin.second===incomingPair?.echo],
    prior:scores(previous),...scores(settled??previous),
    gold:!!turns[0]&&formation.gold===turns[0].active,
    recover:onTrack&&turns.length===3&&turns[0].active!==formation.gold&&
      turns[2].active===formation.back&&turns[2].skill!==incomingPair?.skill,
    gain:racePoints(a,incomingPair?.skill,incomingPair?.echo),tail:(settled??previous).tail,
    number:previous.legs+1
  }:undefined
  const again74=!!(formation&&t&&a.outcome&&!a.joined&&flagsReady(t.scales,a.node))
  const flags:Record<string,ReturnType<typeof scores>&{sail?:Sail}>={}
  if(t)for(const [node,row] of Object.entries(t.rivals??{})){
    if(flagsReady(t.scales,node))flags[node]={...scores(row.race??freshFlags()),...row.race?.sail?{sail:row.race.sail}:{}}
  }
  const canPreview=screen==='fight'&&a.phase==='choose'
  const canEarn=turns.length===1&&crossOn(a)&&!t?.scales?.[a.node+'~']
  const previews=(active:string)=>{
    const acting=active===a.active
    return optionsFor(acting?a:{...a,active,swapped:true},acting?reef:undefined).map(move=>({...move,
      cover:coveredPair(a,active,move.skill),
      bonus:canEarn&&move.health>0&&freePair(a,[...turns,{skill:move.skill,active}])}))
  }
  const options=canPreview?previews(a.active):[]
  return {
    chasing:a.roundsDone===2?a.party.filter(id=>needsChase(a,id)):[],
    watchReward:a.roundsDone===2?watchReward(s,true):undefined,
    wake:a.phase==='won'?reviewHands(a):undefined,
    formation,brief,skyPort,onTrack,firstHand:turns[0]?.active,race,flags,again74,
    duel:inDuel(a),rival:(a.reef??a.sea)?.rival,
    crossed:crossOn(a),lines:a.roundsDone===2?circuit(a,a.active):undefined,
    freeShot:!t?.scales?.[a.node+'~']&&sweep(a),
    freePair:!t?.scales?.[a.node+'~']&&freePair(a),
    gathering:!t?.scales?.[a.node+'~']&&caughtPearl(a),
    finishers:a.roundsDone===2?finishers(a).filter(active=>
      !needsChase(a,active)&&(!a.sea||duet(a,{active,skill:reaction(a)!.skill})?.combo)):[],
    reply:screen==='fight'&&a.phase==='choose'&&!a.issued&&!a.volley?.held&&!reef?.ready&&a.fog>0?reaction(a):undefined,
    lanterns:t?.lanterns,
    moments:screen==='crew'||screen==='shop'?moments(s):[],
    openings:screen==='fight'?openings(a).sort((l,r)=>Number(l.route==='gold')-Number(r.route==='gold')):[],crew:crewOf(a),intercept:intercept(a),tricks,
    ringOffer:ringOffer(s),bow:bowView(s),glints:[0,1,2,3,4].map(k=>lights(s,k)),aura:(a.reef??a.sea)?.wing,
    pose:pose&&special?.relay?{...pose,label:special.name,counter:special.skill}:pose,sky:starOf(a)??(a.reef??a.sea)?.wing?.id,tagged:hasTag(turns),pairReady:firstTag(turns,a.active),
    pairWon:turns.length>1?firstTag(turns.slice(0,-1),turns.at(-1)!.active):undefined,
    surprise:a.outcome&&pets.nest?.eggs[+a.node[0]]?.run===a.id?+a.node[0]:0,
    wild:!!(t&&!a.mission&&!boss&&(d.invite||a.reef?.hunt)),
    currentPower:(a.reef??a.sea)?.power?.[a.active]??0,
    options,
    guest:offer?{...offer,actor:member(offer.pet)}:undefined,
    helper:helper?{...debut(helper,a.node),actor:member(helper)}:undefined,
    queued:canRetarget(a)?castOptions:[],
    castOutcome:castOptions.find(o=>o.skill===a.issued?.skill),
    swaps:canPreview&&a.party.length>1?a.party.map(active=>active===a.active?options:previews(active)):[],
    skills:knownSkills(s),
    collection:keepsakes(s),tides:t?.tides,
    cove:t?.cove??emptyCove(),homeward:{...t?.homeward??emptyRoute(),wing:wing(s)},tideCrown:!!t?.homeward&&crowned(t.homeward),goldFleet:goldFleet(t?.cove),
    links:a.party.map(id=>linkAtSea(a,id)),link:linkAtSea(a,a.active),
    blocks:turns.filter((z,i)=>z.skill==='guard'&&z.incoming>=8&&turns[i-1]?.skill!=='guard').length,
    paired:paired(a),echo:echoReady(a),night:t?.night,
    seaGuide:route?.guide,route:route&&special?.relay?{...route,guide:special.skill}:route,routeMove:special?.skill??tip?.skill,
    escorts:(['light','guard','burst'] as Skill[]).map(skill=>!!a.sea&&!!tidePath({...a,turns:[...turns,{skill,active:a.active}]})?.saved),
    sea:a.sea?{...passage(a),available:canSignal(a)}:undefined,
    habitat:habitat(s,area),
    habitats:trails.map((_,i)=>habitat(s,i+1)).filter(a=>a!==undefined),
    rare:trails.filter(a=>t?.trails?.[a.family]===a.path).map(a=>a.family),
    beacons:Object.entries(t?.fleet??{}).filter(([,log])=>passage(log).beacon).map(([id])=>id),
    fleet:Object.fromEntries(Object.entries(t?.fleet??{}).map(([node,log])=>[node,passage(log).boats])),
    pets,places,seen,blossom:places>=pets.at,meeting:meeting(s),familiar:!!a.contact,
    enroll:!!(courses.length&&t?.screen==='map'&&!school.confirmed&&!t.suspended&&!card&&!summary&&!a.issued&&!s.waiting),
    waiting:school.pending,scheduled:courses.find(c=>c.id===school.pending?.id),lastMoves:turns.slice(-2),
    missedCrest:missed>=0,crestObject:missed<0?undefined:['anchor','ferry','bridge'][turns.slice(0,missed).filter(v=>v.secured).length],
    locked:!!(t?.suspended||screen==='fight'||screen==='story'||card||summary||a.issued),
    lap:s.lap??1,canReplay:total===24&&!t?.suspended&&['finish','map'].includes(screen)&&!school.active&&!school.pending&&!a.issued&&!s.waiting,
    count:courses.length,bookSteps:school.steps,independentPace:!!(library&&school.custom?.[library.id]),
    boardingBook:library??courses.find(b=>b.subject===(s.mode==='pinyin'?'Y':'M'))??courses[0],
    library,trends,reportRedo,mistakes:oldAttempts,hold:!!s.dateHold,pace:courseStep(s),hasLibrary:!!courses.length,step:library&&a.courseStep?'学习第'+a.courseStep+'/24站':stageLabel(d.node),limited:!!library&&basics.length<6,
    lastSource:s.study.history.slice().reverse().map(h=>question(h.id)?.ref).find(r=>r?.book===library?.id&&!!r),
    canCheck:!!school.check?.length||cardsFor(s.voyage?.school?.library).some(q=>q.kind==='diagnostic'&&(!!library||s.selection.learned.includes(q.point))&&allowed(s,q)&&!s.study.seen.includes(q.evidenceId)),
    supply:library?library.title+'    ·    可练基础题 '+basics.length+' 道':['M','Y'].map((subject,i)=>(i?'语文 ':'数学 ')+supply(cardsFor(s.voyage?.school?.library).filter(q=>q.kind==='base'&&q.subject===subject&&allowed(s,q)).length)).join('    ·    '),
    pickToday:suggestion,reviewed:!!s.withdrawn,profile:s.profile,details,allCleared:total===24,total,area,land,island,forms:maxForm(g.xp),equipment:dressed(s),field:t?.starter?bookOf(s):[],
    guideArt:area===0?13:36+area,medalArt:area===0?15:39+area,cups:t?.homeward?.festival?festivalCups(t.homeward.festival):0,dateHold:s.dateHold,day:s.day,
    difficulty:s.selection.difficultyCap,eligible:!!basics.length,
    permits:!!school.permits,minutes:school.rest??15,diagnostics:school.check?.length??0,pins:school.pins??{},
    lesson:lesson&&card?{id:lesson.id,work:card.work,kit:apparatus(lesson),issue:card.issue,part:card.pairStart?2:1,expired:card.purpose==='verify'&&card.first==='none'&&(s.dateHold||s.day!==card.verifyDay),format:card.work?'number':lesson.format,reasons:lesson.reasons,ref:lesson.ref,title:lesson.prompt,point:lesson.point,choices:card.work?[]:lesson.choices,removed:card.eliminated,
      hint:coach(lesson,card.hintLevel),level:card.hintLevel,kind:card.purpose}:null,
    summary:summary?{verified:s.study.history.at(-1)?.passed,verification:s.study.history.at(-1)?.kind==='verify',transfer:summary.kind==='transfer',repeat:s.study.history.at(-1)?.repeat,ref:summary.ref,point:summary.point,title:summary.prompt,text:summary.explanation,hint:coach(summary,2)}:null,
    follow:school.follow,studying:!!school.active,shine:Object.entries(school.pins??{}).some(([k,v])=>k.startsWith('shine-')&&v===a.active),
    lights:filled(t?.crossings??{}),guideBoat:paradeLead(dressed(s),t?.guide),beforeDock:t?.beforeDock,oldBridgeBest:t?.oldBridgeBest,docking:t?.docking,results:t?.crossings??{},
    reef,screen,stage:a.startFog?{...d,initialFog:a.startFog}:d,story:script,job,work,quests,art,earned,
    keepsake:a.keepsake,achieved,styles:book?.styles??{},independent,tactic,answerGoal,
    starSail:earned.filter(id=>id[0]==='T').length===4,index:ix%6,boss,revenge,guide,caption,rank,all,cleared,
    lighting,knots:a.knots??0,review:a.review,best:t?.best??{},last:t?.last,evolved:t?.evolved?member(t.evolved):null,
    ownedItems:g.purchased,roster,squad:g.squad.map(member),suspended:t?.suspended,
    isVoyage:!!t,enemy:person(d.family,family(d.family).forms.indexOf(d.enemy)+1).index,
    leveled:a.reward&&rank>a.rank,phase:a.phase,player:member(a.active),hp:a.health,maxHp:a.limit,fog:a.volley&&reef?.ready&&!a.fog?reserve(a):a.fog,energy:a.energy,
    round:a.roundsDone+1,mode:s.mode,canInvite:invite,
    reselect:canRechoose(a),canSwap:a.party.length>1&&(!a.swapped||canRechoose(a)),swapped:a.swapped,party:a.party.map(member),afterWin:!!a.outcome,
    reward:a.reward,joined:a.joined,atPort:a.joined&&!s.growth.squad.includes(d.family),owned:!!g.families[d.family],win:a.outcome,
    light:forecast('light'),guard:forecast('guard'),burst:forecast('burst'),
    subject:a.subject,pending:!!a.issued, 
    task:!i||!q?null:{issue:i.issue,work:i.work,again:i.purpose==='tower'&&q.revision===1&&s.study.history.some(h=>h.id===q.id&&h.issue!==i.issue),kit:apparatus(q),format:i.work?'number':q.format,reasons:q.reasons&&i.optionOrder.map(key=>q.reasons![q.choices.findIndex(c=>c.id===key)]),rejected:i.eliminated,ref:q.ref,prompt:q.prompt,id:q.id,choices:i.work?[]:i.optionOrder.map(key=>({key,label:q.choices.find(c=>c.id===key)!.label,
      removed:i.eliminated.includes(key)})),skill:i.skill,purpose:i.purpose,hintLevel:i.hintLevel,first:i.first,
      hint:coach(q,i.hintLevel),explanation:!q.ref&&i.hintLevel>1?q.explanation:''},
    scales:scaleBook(s),duet:duet(a),stats, xp:s.growth.xp,shells:s.growth.shells,aid:bonus(g.failures[d.node]||0),
    mail:s.dateHold?'请核对设备日期，复习已暂停':remaining.map(([key,m])=>pointName(key)+'  '+m.step+'/3  ·  '+m.due?.slice(5).replace('-','月')+'日').join('    '),
    stars:s.selection.points.map(p=>({point:pointName(p),count:s.study.stars[p]||0})),
    moves:turns.map(t=>t.skill[0]).join(''),artReady:a.balance===5,partner:!special?.relay&&tip?.partner?member(tip.partner):undefined,
    suggestion:special?.skill??(work?work.next==='G'?'guard':work.next==='B'?'burst':'light':reef?reef.hint:tip&&(!invite||!!a.sea&&tip.skill==='burst'&&passage(a).boats<2)?tip.skill:invite?'invite':forecast('light').damage>=a.fog?'light':a.energy===2&&forecast('burst').damage>=a.fog?'burst':
      !tired&&revenge>=rules.triggerGuard&&forecast('guard').shield>0?'guard':a.energy===2?'burst':'light'),
  }
}
