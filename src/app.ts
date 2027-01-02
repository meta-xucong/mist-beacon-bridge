import {duelPreview} from './ui/duelMoves.ts'
import {firstBurst} from './ui/rigging.ts'
import {waiting as awaitingStroke} from './ui/flagDeck.ts'
import {isLead} from './domain/guides.ts'
import {countTitle} from './ui/pictures.ts'
import {canListen} from './ui/quiz.ts'
import {longestLeg,nextAlbum,nextQuay,studyLeg} from './domain/lanternTargets.ts'
import {starDuo} from './domain/currentCharts.ts'
import {ringCourse} from './domain/ringWaters.ts'
import {firstChart,nextChart,mastered,detour,landing,keepsake,sixCrowns,ringId,nextRing,tryFork,drift,litQuay} from './domain/lanterns.ts'
import {pendingStar} from './ui/starPets.ts'
import {trackingDuo,goalFor,lesson as sealPractice,tryHit} from './ui/sealLesson.ts'
import {nextPrint} from './ui/field.ts'
import {hasMechanismChoice} from './ui/mechanism.ts'
import {games,shelves} from './ui/arcade.ts'
import {chartFor,charts,replay as raceBoard,freshFestival} from './domain/festival.ts'
import {editPair,openLab,available} from './ui/bond.ts'
import {equipped,atSeaPath} from './domain/tandem.ts'
import {habitat,isVisitor,nextSite} from './domain/wild.ts'
import {openDuo,partners} from './ui/duo.ts'
import {markOf,seals,prize} from './domain/sigils.ts'
import {canRace,chart,choices,position,representatives,savedTint} from './domain/voyageReplay.ts'
import {course,tide} from './domain/tides.ts'
import {previewRun,lastCaptain,pilotAllowed,canLink,convoyGoal,isBossPort,stars} from './domain/homeward.ts'
import {helped} from './ui/harborLife.ts'
import {shoreTasks} from './domain/companions.ts'
import {frames} from './ui/tale.ts'
import {cue,currentPage,sequenceFor,directDeparture} from './ui/plot.ts'
import {chosenPath,practiceAim,trainingSea} from './ui/paths.ts'
import {wheelOptions} from './ui/changeWatch.ts'
import {branch as waveBranch,compareWave} from './ui/waveSwap.ts'
import {power,rebounds,board,trialBest,codeOf,emptyRun,familyId,openPort,gearFor} from './domain/homeward.ts'
import {netView} from './domain/shoals.ts'
import {ringView} from './domain/starRing.ts'
import {ringSeat} from './ui/ringField.ts'
import {chartCourse} from './domain/skyCourse.ts'
import {newTwins,twinRun,pairs} from './domain/twins.ts'
import {freshSky,voyage} from './domain/starlight.ts'
import {chapters,trail} from './domain/cove.ts'
import {greetings,drills} from './domain/companions.ts'
import {blankSlate,placeBlock,editSketch} from './domain/manipulatives.ts'
import {sheetValue,restoreSheet,sheetStamp} from './ui/paper.ts'
import {editDraft,dropInOrder,railValue} from './ui/draft.ts'
import {keyLimits} from './domain/desks.ts'
import {adventure,checkContent,courses,profiles,rules,type Profile,type Skill} from './domain/content.ts'
import {command,initial,resetProfile,newLap,freshAdventure,type Game,type Operation,type Args} from './domain/model.ts'
import {apply} from './domain/game.ts'
import {memory,today,type Saves} from './platform/save.ts'
import {type Frame,present,type Panel} from './ui/model.ts'
import {Paint,type Images} from './ui/paint.ts'
import {rehearsal} from './ui/challenge.ts'
import {example,nextPort,relayOptions,sailingChoices} from './ui/portGuide.ts'
import {pullDistance,releasePull} from './ui/pull.ts'
import {mistLeft} from './ui/mist.ts'
import {animated,carry,PaintClock} from './ui/pacing.ts'
import {render} from './ui/render.ts'
import {round as cupRound,type Order as CupOrder} from './domain/cup.ts'
import type {CupLink} from './platform/cup.ts'
import {weekClient,type Order,type Transport,type WeeklyClient} from './platform/week.ts'
import {reconcile} from './domain/updates.ts'
import {recordDay} from './domain/study.ts'
import {shelfFor,shelf} from './ui/family.ts'
import {preferences,inspectPreferences,inspectBook,reasons} from './domain/school.ts'
import {arrowCue,mechanismCue,oceanCue,shoreCue,storyCue} from './ui/cues.ts'
import type {Tone} from './platform/chimes.ts'
export type {Tone}
import {archive,inspectArchive,type Portable} from './platform/archive.ts'

export interface Host {
  portable?:Portable
  context:CanvasRenderingContext2D
  images:Images
  hush?:()=>void
  tone:(name:Tone)=>void
  storage:()=>Promise<Saves>
  trial?:boolean
  legacy?:()=>void
  preview?:()=>void
  account?:{name:string;cloud?:unknown;branch?:()=>Promise<string>;leave:(destination?:string)=>void}
  honor?:import('./platform/honors.js').Honors
  pref:(key:string,value?:string)=>string
  fit?:(u:Frame)=>{w:number;h:number}
  buttons?:(p:Paint,u:Frame)=>void
  read?:(text:string)=>boolean
  canRead?:()=>boolean
  reduced?:boolean
  week?:Transport
  localWeek?:WeeklyClient
  cup?:CupLink
  cupMode?:'home'|'local'|'file'
}
export function viewport(width:number,height:number) {
  // Use a single design space on the web and mini-game. Small devices can scroll
  // the outer page in landscape, portrait reserves at least one 48px hit row.
  const wide=width/height>1.12 && width>=700
  const scale=wide?Math.min(width/960,height/700):Math.max(1,Math.min(width/390,height/810))
  const w=wide?Math.min(width/scale,1260):Math.min(620,width/scale)
  const h=wide?Math.min(height/scale,860):Math.max(530,Math.min(height/scale,950,w*2.4))
  return {w:Math.round(w),h:Math.round(h),scale}
}
export function createApp(host:Host) {
  checkContent('internal-test')
  const weekly=host.localWeek??(host.week?weekClient(host.week,host.pref):null)
  const clock=new PaintClock()
  const view=new Paint(host.context,host.images)
  let store:Saves|undefined
  let mode:Profile='island',state:Game=initial(mode,today()),w=390,h=844
  let noticeUntil=0,gate=0,ready=false,visible=true,dirty=true,lastFrame=0,active=0,restUntil=0,pausedAt=0
  let retry:(()=>Promise<void>)|null=null, afterRest:Panel='play'
  const saved=host.pref('voyage-mode')
  if(Object.prototype.hasOwnProperty.call(profiles,saved))mode=saved as Profile
  const ui:Frame={model:present(state),panel:'play',tab:0,focus:'T',stack:[],weekMsg:'',online:!!weekly,pressed:'',hover:'',temporary:!!host.trial,trial:!!host.trial,legacy:!!host.legacy,staticHome:!!host.preview,moved:0,
    muted:host.pref('muted')==='1',reduced:host.pref('reduced')?host.pref('reduced')==='1':!!host.reduced,
    motion:null,toast:'',busy:false,rest:0,since:Date.now()}
  ui.voice=!!host.read
  ui.localWeek=!!host.localWeek
  ui.cupMode=host.cupMode
  ui.shipAccount=host.account?.name
  ui.cloud=!!host.account?.cloud
  ui.honor=!!host.honor
  host.honor?.listen(wear=>{ui.honorWear=wear;dirty=true})
  let scopeBefore:typeof ui.plan,dirtyBefore=false
  function startPlan(){
    ui.plan=preferences(state)
    ui.dirtyPlan=false
    ui.checked=inspectPreferences(state,ui.plan)
  }
  function updatePlan(){
    ui.checked=inspectPreferences(state,ui.plan!)
    if(!ui.checked.check)ui.plan!.check=false
    const current=preferences(state),next=ui.plan!
    const same=(a:string[],b:string[])=>a.length===b.length&&a.every(k=>b.includes(k))
    ui.dirtyPlan=next.pace!==undefined||next.level!==current.level||next.minutes!==current.minutes||
      next.check!==current.check||next.permits!==current.permits||!same(next.points,current.points)||!same(next.learned,current.learned)
  }
  function reviewBook(id:string){
    ui.laterExample=false;ui.bookSample=false
    ui.preview=inspectBook(state,id,ui.option,ui.resetRange)
  }
  function refresh(){dirty=true;ui.pressed='';ui.hover='';ui.busy=false}
  function show(panel:Panel){
    if(panel!=='play'){ui.twinAim=undefined;ui.skySwap=undefined;ui.skyTrial=undefined;ui.skyAtlas=false;ui.skyPage=undefined;ui.skyRing=undefined}
    if(ui.panel!==panel){
      ui.fold=undefined;ui.destination=undefined;ui.nocked=undefined;ui.standIn=undefined;ui.nightEdit=undefined;ui.selectTide=false
      ui.changeGoal=false;ui.crewFocus=undefined;ui.reviewRow=undefined;ui.mechanismPeek=undefined;ui.lockedShelf=undefined
      ui.tideKit=false
      ui.helmRoster=undefined;ui.waveSwap=undefined;ui.waveHint=undefined;ui.retryLog=undefined;ui.sailFresh=undefined;ui.tideReset=undefined;ui.newCoat=undefined
      if(!['homeward','breakers','bannerBook','sandbox'].includes(panel)){ui.sailWish=undefined;ui.sailRoute=false}
      ui.wildPhoto=undefined
      if(panel!=='toolTest'&&ui.panel!=='toolTest')ui.tideTeam=false
      ui.duo=undefined;ui.gained=undefined;ui.waveDrill=undefined
      ui.sealLesson=undefined;ui.sealGoal=undefined
      ui.tideReview=undefined;ui.tideTip=undefined;ui.scout=undefined;ui.bouncing=undefined;ui.practiceShot=undefined;cancel()
      if(panel==='trial'&&ui.panel!=='transform'||panel==='transform'&&ui.panel!=='trial')ui.branch=undefined
      ui.fx=undefined;ui.tails=undefined;ui.motion=null
    }
    if(ui.panel==='original'&&panel!=='original'||ui.panel==='recap'&&panel!=='recap'||ui.chapter&&ui.panel!==panel)host.read?.('')
    if(panel==='original'||panel==='recap')ui.voice=!!host.canRead?.()
    if(panel!=='photo')ui.woven=false
    ui.photoAt=panel==='photo'&&!ui.reduced?Date.now():undefined
    ui.panel=panel;refresh()
  }
  function go(panel:Panel,focus=ui.focus,tab=0){
    ui.stack.push({panel:ui.panel,tab:ui.tab,focus:ui.focus})
    ui.tab=tab;ui.focus=focus;show(panel)
  }
  function home(){
    ui.stack=[];ui.tab=0;ui.plan=undefined;ui.dirtyPlan=false;ui.dress=undefined;ui.refund=false;ui.missed=undefined
    show(state.waiting?'waiting':ui.model.lesson||ui.model.summary?'lesson':ui.model.enroll?'enroll':'play')
  }
  function close(){
    if(ui.panel==='scope'&&scopeBefore){
      ui.plan=scopeBefore;ui.checked=inspectPreferences(state,ui.plan);ui.dirtyPlan=dirtyBefore
    }
    const prior=ui.stack.pop()
    if(!prior)return home()
    ui.tab=prior.tab;ui.focus=prior.focus;show(prior.panel)
  }
  function notice(s:string){ui.toast=s;noticeUntil=Date.now()+1800;dirty=true}
  function tone(id:Tone){if(!ui.muted&&visible)host.tone(id)}
  // Reading a scene is local to this window. Never issue a gameplay command
  // or replace the active question when a page turns.
  const watched=new Set<string>()
  function startChapter(key:string,manual=false){
    if(!key||!manual&&watched.has(key)||!sequenceFor(ui.model,key).length)return
    ui.chapter={key,part:0,at:Date.now(),manual}
    ui.voice=!!host.canRead?.()
    refresh()
  }
  function endChapter(){
    if(ui.chapter)host.read?.('')
    ui.chapter=undefined
  }
  function setState(next:Game){
    cancel();ui.fx=undefined;ui.mechanismPeek=undefined;ui.fold=undefined
    ui.choosingSkill=undefined;ui.bringGuest=undefined
    if(state.activity.issued?.issue!==next.activity.issued?.issue)ui.moved=0
    if(state.activity.issued?.issue!==next.activity.issued?.issue||state.voyage?.school?.card?.issue!==next.voyage?.school?.card?.issue||next.rev===0){
      ui.marks=[]
      if(ui.model.task||ui.model.lesson)host.read?.('')
      ui.voice=!!host.canRead?.()
    }
    const last=ui.model
    if(state.activity.id!==next.activity.id)watched.clear()
    endChapter()
    state=next;ui.model=present(state);ui.twinAim=undefined;ui.skySwap=undefined;ui.skyTrial=undefined;ui.skyAtlas=false;ui.skyPage=undefined;ui.skyRing=undefined
    ui.helmRoster=undefined
    if(ui.waveHint?.rev!==state.rev)ui.waveHint=undefined
    startChapter(cue(ui.model))
    if(last.screen!==ui.model.screen||last.lighting!==ui.model.lighting||next.rev===0)ui.since=Date.now()
    ui.toast='';ui.motion=null;ui.tails=undefined;refresh()
  }
  let pendingCopy:Game|undefined
  const fileKey=(profile:Profile)=>(courses.length?'course-':'demo-')+profile
  const selection=(profile:Profile)=>!host.portable||ui.temporary?0:
    ready&&profile===mode?ui.copy??0:Number(host.pref(fileKey(profile)+'-copy'))||0
  const lapKey=(profile:Profile,copy=selection(profile))=>fileKey(profile)+'-lap'+(copy?'-copy-'+copy:'')
  const weekProfile=(profile:string)=>(ui.copy?'copy-'+ui.copy+'/':'')+profile
  function lastLap(profile:Profile,copy=selection(profile)){
    const n=Number(host.pref(lapKey(profile,copy)))
    return !ui.temporary&&Number.isSafeInteger(n)&&n>0?n:1
  }
  // host.pref is already namespaced by account. Keep copies and laps separate.
  const paperKey=()=>['scratch',fileKey(mode),ui.copy??0,state.lap??1].join('/')
  function savePaper(){
    if(ui.temporary)return
    try{host.pref(paperKey(),sheetValue(state,ui))}catch{}
  }
  let requested=1
  async function open(profile:Profile,force=false,lap=lastLap(profile),seed?:Game,copy=selection(profile)){
    ui.damaged=false;ui.recovery=false;pendingCopy=undefined;ui.copyPreview=undefined
    ui.lapFailed=ready&&mode===profile&&lap!==(state.lap??1)
    requested=lap
    ui.grown=undefined;ui.lab=undefined;ui.aimLamp=undefined;ui.challenge=undefined
    ui.sketch=undefined;ui.slide=undefined;ui.marks=[];ui.earnedGem=undefined;ui.draft='';ui.bead=undefined;ui.keyDesk=undefined;ui.retryDraft=false;mode=profile;ui.dissect=undefined;ui.week=undefined;ui.weekMsg='';ui.stack=[];ui.tab=0;ui.busy=true;dirty=true
    try{
      store??=await host.storage()
      ui.portable=!!host.portable&&!!store.copies&&!!store.addCopy
      ui.copies=await store.copies?.(mode)??[]
      ui.copy=copy
      const entry=ui.copies.find(v=>v.id===copy)
      if(copy&&!entry)throw Error('MISSING_COPY')
      ui.minLap=ui.cloud?lap:entry?.lap??1
      lap=Math.max(ui.minLap,lap);requested=lap
      const result=await store.open(mode,today(),force,lap,seed,copy)
      ui.moved=0
      const current=result.readonly?result.game:reconcile(result.game)
      if(current!==result.game)await store.write(current,{kind:'migrate',day:today()})
      recordDay(current,today())
      ui.lapFailed=false;ui.compass=false;ui.demoAt=undefined;ui.missed=undefined;ui.replay=false
      watched.clear();setState(current);ui.since=Date.now()
      if(!result.readonly&&!ui.temporary&&!seed&&!force&&sheetStamp(state)){
        try{restoreSheet(state,ui,host.pref(paperKey()))}catch{}
      }
      const slot=lapKey(profile,copy)
      ui.furthest=ui.temporary?Math.max(ui.furthest??1,lap):Math.max(Number(host.pref(slot+'-max'))||1,lap)
      if(!result.readonly&&!ui.temporary){
        if(ui.portable)host.pref(fileKey(profile)+'-copy',String(copy))
        host.pref(slot,String(lap))
        host.pref(slot+'-max',String(ui.furthest))
      }
      if(result.readonly)show('blocked')
      else {
        host.honor?.opened(current)
        host.pref('voyage-mode',mode)
        home()
        if(ui.model.hasLibrary&&!ui.model.isVoyage&&!host.pref('training-v07'))show('trainingChoice')
        if(current!==result.game)notice('已按最新内容复核学习记录')
        else if(result.recovered)notice('已找回前一次保存的进度')
      }
    }catch(e){
      ui.damaged=e instanceof Error&&['BAD_SAVE','MISSING_COPY','MISSING_LAP'].includes(e.message)
      ui.recovery=!!(ui.damaged&&ui.portable&&adventure(profile))
      retry=()=>open(profile,false,lap,seed,copy)
      show('unavailable')
    }finally{ready=true;dirty=true}
  }
  async function commit(next:Game,type:Operation|'reset',panel=ui.panel,afterSave?:(()=>void),move?:import('./platform/sailing.ts').Move){
    // A touch pointer may leave the canvas while the save is in flight.
    const pulled=type==='secure'?ui.tension:undefined
    ui.busy=true;dirty=true
    try{
      await store!.write(next,move??{kind:'reset',day:next.day})
    }catch(e){
      if(e instanceof Error && e.message==='STALE_WRITER')show('blocked')
      else {retry=()=>commit(next,type,panel,afterSave,move);show('error')}
      return
    }
    host.honor?.committed(next)
    const old=ui.model,was=old.task
    if(old.task?.issue!==next.activity.issued?.issue||old.lesson?.issue!==next.voyage?.school?.card?.issue||type==='reset'||type==='restart'){ui.sketch=undefined;ui.slide=undefined;ui.draft='';ui.bead=undefined;ui.keyDesk=undefined;ui.retryDraft=false;ui.dissect=undefined}
    if(['buy','equip','conduct','refund','harbor','shop'].includes(type)){ui.dress=undefined;ui.refund=false}
    if(!['story','fight'].includes(next.voyage?.screen??'')||type==='sail'||type==='restart')ui.sailing=undefined
    if(type==='claim'&&!old.boss&&(old.sea?old.sea.boats===2&&(old.reward||old.scales.gain===(old.duet?.combo?2:1)):old.reward))ui.earnedGem=old.index+1
    else ui.earnedGem=undefined
    if(type!=='switch'&&type!=='charge'&&type!=='pick'&&type!=='hint')ui.compass=false
    ui.missed=undefined;ui.replay=false;ui.demoAt=undefined
    const prior={...ui}
    setState(next)
    if(old.task||old.lesson||ui.model.task||ui.model.lesson)savePaper()
    if(type!=='settings')ui.keepsakes=false
    ui.grown=type==='evolve'&&ui.model.screen==='crew'?prior.focus:undefined
    const m=ui.model,now=Date.now()
    if(m.reply?.again)ui.since=now
    ui.nocked=undefined;ui.standIn=undefined
    if(!m.bow?.held||type==='resume'){ui.archer=undefined;ui.fishing=undefined;ui.popped=undefined}
    if(type==='attack'||type==='secure')ui.tails=carry(prior,m,now)
    if(type==='settings'&&['shelves','contents','family'].includes(panel)){
      home()
      if(m.scheduled)notice('下场使用 '+m.scheduled.title)
      else if(panel==='contents'&&m.library)notice('✓  '+m.library.title)
      else if(panel==='shelves'&&old.scheduled)notice('已取消换书')
    }else if(m.enroll){
      home()
    }else if(panel==='arcade'&&(type==='crew'||type==='harbor')&&afterSave){
      // Crew activities and voyages require different persisted screens.
      // Keep the menu stack intact until the requested screen is durable.
      show('arcade')
    }else if(type==='lantern'&&panel==='lampNight'){
      show(panel)
      const run=m.lanterns?.live
      const before=old.lanterns?.live?.path
      ui.lampStatus=landing(old.lanterns,m.lanterns)
      ui.lampPrevious=ui.lampStatus==='better'?old.lanterns?.best?.[keepsake(m.lanterns!.last!).key]:undefined
      ui.lampResult=!!ui.lampStatus
      ui.ringFinish=undefined
      const active=old.lanterns?.live
      if(move?.kind==='turn'&&move.command.args.key==='next'){
        ui.ringCard=nextChart(m.lanterns!)
        ui.focus=studyLeg(m.lanterns!).pilot
      }
      if(active?.card!==undefined&&!run){
        const record=active.card>=6?m.lanterns?.relay?.last:m.lanterns?.night?.last
        ui.ringCard=active.card
        ui.focus=active.pilot
        if(record&&record.card===active.card&&record.pilot===active.pilot&&record.path.slice(0,-1)===active.path&&
           move?.kind==='turn'&&move.command.args.key==='row'){
          const prev=old.lanterns?.relay?.rows[record.card%3]
          const top=record.card>=6?(prev&&detour(prev)):old.lanterns?.night?.album[ringId(record.pilot,record.card)]?.length
          const steps=record.card>=6?detour(record):record.path.length
          ui.ringFinish=!drift(record)?.completed?'miss':top===undefined?'first':top>steps?'better':top===steps?'tie':'longer'
        }
      }
      ui.lampReset=false;ui.lampPeek=undefined
      ui.lampUndo=before&&run&&before.length>run.path.length?parseInt(before.slice(-1),12):undefined
      ui.demoAt=now
      tone(ui.ringFinish==='first'||ui.ringFinish==='better'||ui.lampStatus==='first'||ui.lampStatus==='better'?'win':run?.path||ui.lampResult?'chime':'bubble')
    }else if(type==='garland'&&panel==='flowers'){
      show(panel)
    }else if(type==='tide'&&panel==='voyageReplay'){
      show(panel)
      const run=m.tides?.journal?.run
      const b=run&&position(chart(m.tides!,run.lap)!,run)
      tone(ui.voyageView!=='board'?'chime':b?.clear?'win':b?.board.end?'wrong':'guard')
      ui.demoAt=now
    }else if(type==='tide'){
      show(panel)
      ui.tideReset=false
      const i=+ui.focus,row=m.tides?.ports?.[i],last=row?.last
      const prev=old.tides?.ports?.[i],retry=prev?.polish
      const op=move?.kind==='turn'?move.command.args.key:''
      if(op==='polish'||op==='reset')ui.tab=codeOf(m.squad[0].id)
      if(row?.polish){
        ui.tideWon=false;ui.polished=undefined;ui.tideGift=undefined
      }else if(retry&&op==='strike'){
        ui.tideWon=true
        ui.polished=tide(i,retry)!.kind
        ui.tideGift=m.collection.unlock>old.collection.unlock?m.collection.unlock-1:undefined
      }else if(panel==='tideRoom'&&prior.tideWon&&last?.q===prev?.last?.q){
        ui.tideWon=true
      }else{
        ui.tideWon=panel==='tideRoom'&&!!last&&!row?.live&&!!last.log&&
          (last.q!==old.tides?.ports?.[i]?.last?.q)
        ui.tideGift=m.collection.unlock>old.collection.unlock?m.collection.unlock-1:undefined
      }
      if(!prior.tideWon)ui.tideHigh=!!ui.tideWon&&Object.entries(row?.best??{}).some(([k,r])=>{
        const before=old.tides?.ports?.[i]?.best?.[+k]
        return r.q!==before?.q||r.log!==before?.log
      })
      const active=row?.polish??row?.live,b=active&&tide(i,active)
      tone(panel==='coatRoom'?'join':ui.tideWon?'win':b?.end?'wrong':b?.hits?'chime':'guard')
    }else if(type==='festival'){
      const r=m.homeward.festival?.run,b=r&&raceBoard(r.chart,r.weapon,r.line)
      ui.festivalAsk=false;ui.festivalAim=undefined;ui.demoAt=now
      ui.festivalPrize=panel==='arena'?Math.max(0,m.shells-old.shells):0
      if(panel==='fair'&&r&&!b?.end)go('arena')
      else show(panel)
      tone(panel==='paints'?'chime':b?.won?'win':b?.end?'wrong':r?.line?'guard':'bubble')
    }else if(type==='soar'){
      ui.scout=undefined
      const sky=m.homeward.sky!,alt=panel==='twins'||panel==='twinBook'?sky.twins:undefined
      const r=alt?twinRun(alt.at,alt.line)!:voyage(sky,sky.at,sky.line)!
      const switched=old.homeward.sky?.at!==undefined&&old.homeward.sky.at!==sky.at
      if(panel==='twins'&&(alt?.at??0)!==(old.homeward.sky?.twins?.at??0))ui.tab=0
      if(panel==='twinBook')go('twins')
      else if(panel==='wings'&&(switched||old.homeward.sky?.line&&!sky.line))close()
      else show(panel)
      tone(r.win?'win':r.end?'wrong':panel==='wings'?'grow':'chime')
    }else if(type==='explore'){
      show(panel);ui.demoAt=now
      const path=isVisitor(ui.tab)&&m.homeward.wild?.sites[ui.tab]?.path
      tone(path&&path.endsWith('*')?'join':'chime')
    }else if(type==='pairUp'){
      show(panel);ui.demoAt=now;tone('join')
    }else if(type==='followPrint'||type==='choosePath'){
      show(panel);ui.demoAt=now
      tone(type==='choosePath'||m.field.find(v=>v.id===ui.focus)?.found.length===3?'join':'chime')
    }else if(type==='expedition'){
      ui.bouncing=undefined
      const i=Number(ui.focus),run=m.homeward.ports[i]?.run
      const newSeal=seals.find(k=>m.homeward.ports[i]?.[k]&&!old.homeward.ports[i]?.[k])
      ui.gained=newSeal?prize(i,newSeal):undefined
      ui.newCoat=i<4&&m.collection.badges[i].level>old.collection.badges[i].level?i:undefined
      if(panel==='salvage'){
        ui.aimLamp=2;ui.lightFrom=0
        const spot=netView(m.homeward,i===1?0:1,m.lap)
        tone(spot.n===3?spot.round?'win':'join':'chime')
      }
      else{
        const b=run&&board(i,run)
        const atlas=m.homeward.banners
        if(ui.sailRoute&&b?.won&&convoyGoal(m.homeward,m.roster.length)?.i!==i){
          ui.sailWish=undefined;ui.sailRoute=false
        }
        ui.sailFresh=b?.won&&atlas?[0,1].filter(k=>{
          const r=atlas.ports[2*i+k]
          return r&&r.log!==old.homeward.banners?.ports[2*i+k]?.log
        }):undefined
        ui.tideTip=run&&b?.won&&!ui.challenge&&(!old.homeward.ports[i]?.best||!isBossPort(i)&&stars(b)<3)?
          example(i,run,m.total,b.hearts<3?1:2,m.roster.map(v=>codeOf(v.id))):undefined
        ui.tideKit=false
        if(run?.helm||i>=5)ui.tideTeam=false
        ui.tab=run?.log?lastCaptain(run)*10:!ui.challenge&&equipped(m.homeward)?equipped(m.homeward)!.lead*10:ui.tab-ui.tab%10
        if(!run&&!ui.challenge&&ui.sailWish===ui.tab/10){
          const other=m.roster.find(a=>codeOf(a.id)!==ui.sailWish)
          if(other)ui.tab=codeOf(other.id)*10
        }
        tone(oceanCue(i,b,run,!!(ui.gained||ui.sailFresh?.length)))
      }
      show(panel)
    }else if(type==='cove'){
      ui.missed=undefined
      if(panel==='charms')tone('chime')
      else if(panel==='courses'){
        show('river')
        tone('bubble')
      }else{
        const i=Number(ui.focus),r=m.cove.runs[i]
        const success=panel==='postcard'?m.cove.stories[i].length===3:r.path.length===6&&trail(i,r.lap,r.path).win
        tone(success?'win':'bubble')
      }
    }else if(type==='trace'){
      show('discovery')
      ui.demoAt=now
      tone(m.rare.includes(ui.focus)?'join':'chime')
    }else if(type==='train'){
      show('casefile');tone('join');notice('已保存培养路线')
    }else if(type==='rehearse'&&panel==='shore'){
      ui.tab=1;ui.demoAt=now;show(panel)
    }else if(type==='claim'&&old.job){
      home()
      go('arcade','map',2)
      go('dispatch')
      go('jobs',old.job.id[0],old.job.pet?Math.floor((Number(old.job.id.slice(1))-1)/5):0)
      go('casefile',old.job.id)
      tone(old.keepsake?'join':'tap')
    }else if(['settings','tag','pin','stopCheck'].includes(type)){
      if(panel==='enroll'||panel==='placement'||old.library?.id!==m.library?.id){
        home()
        if(panel!=='enroll'&&!m.library)notice('演练场 · 固定样题')
      }else show(panel)
      if(type==='settings'&&(panel==='calendar'||panel==='pace')){
        close()
        notice(panel==='calendar'?'日期已确认，来信将按间隔续排':'已更新本册进度，地图保持不变')
      }
      if(type==='tag'){close();notice('帮助方向已记录')}
      if(type==='pin')tone('join')
    }else if(type==='exchange'&&panel==='starBench'){
      close()
    }else if(type==='starPet'||type==='starArt'||type==='exchange'&&panel==='starNest'){
      show(panel)
      if(type==='starPet'){ui.fx={type,start:now};tone('join')}
    }else if(type==='leaveLesson'){
      if(panel==='confirmEnd'||panel==='bookmark'||old.library?.id!==m.library?.id)home()
      else if(ui.stack.length)close()
      else home()
    }else if(m.lesson||m.summary){
      if(type==='lesson'&&panel!=='lesson'){ui.panel=panel;go('lesson')}
      else show('lesson')
      if(type==='lessonPick'){
        tone(m.summary?'win':m.lesson?.part===2&&!m.lesson.level?'bubble':'wrong')
        if(m.lesson?.part===2&&!m.lesson.level)ui.marks=[]
      }
    }else{
      ui.stack=[];show('play')
      if(type==='shop')ui.tab=Math.min(m.area,Math.floor(m.total/6)-1)
      else if(!['buy','equip','refund','conduct','lead','evolve','rehearse','garland'].includes(type)&&!(type==='crew'&&old.screen==='evolved'))ui.tab=0
    }
    if(type==='claim'&&old.reward&&old.boss&&!old.job&&ui.panel==='play'){
      if(old.area===0&&m.total===6)startChapter('harbor-lights')
      if(old.area===3&&m.total===24)startChapter('homecoming')
    }
    if(type==='settings'&&panel==='enroll'&&old.enroll&&move?.kind==='turn'&&move.command.args.option==='keep'&&
       m.screen==='map'&&m.eligible&&!m.total&&!m.suspended&&!m.enroll&&ui.panel==='play'){
      // The book has been saved. Going back from the prologue still opens the map.
      return send('sail',{node:'1-1'})
    }
    if(!m.enroll)afterSave?.()
    gate=now+115
    if(!ui.reduced&&type==='expedition'&&panel==='breakers'){
      const port=Number(ui.focus),log=m.homeward.ports[port]?.run
      const sea=log&&board(port,log)
      if(sea&&(sea.end||!sea.turn))gate=now+275
      if(log&&/[A-Lmnop]$/.test(log.log))gate=now+275
    }
    const len=(a:typeof m)=>panel==='twins'?a.homeward.sky?.twins?.line.length??0:a.homeward.sky?.line.length??0
    if(!ui.reduced&&(type!=='soar'||len(m)===len(old)+1)){
      const key=type==='secure'?old.reef?.ready:type==='knot'?old.land.order[old.knots]:undefined
      const hit=type==='pick'&&was?.skill&&m.reef&&!m.task
      ui.fx={type:hit?'lit':type,start:now,target:key,pulled,safe:m.lastMoves.at(-1)?.secured==='steady',
        energy:(type==='secure'||type==='attack'||type==='pick')&&m.energy>old.energy,miss:type==='pick'&&!!m.task,win:m.phase==='won'&&old.phase!=='won',
        amount:type==='secure'?mistLeft(old)-mistLeft(m):undefined}
    }
    if(type==='adopt'||type==='mission')tone('bubble')
    if(type==='sail')tone('sail')
    if(type==='buy')tone('chime')
    if(type==='claim'){
      const arrival=old.reward&&old.boss&&!old.job
      tone(!arrival?old.reward?'win':'tap':old.area===3?'home':old.area===0&&m.docking?
        m.docking.route==='escort'?'convoy':'haven':'ignite')
    }
    if(type==='giveUp')notice('已回到海图，保留本次学习记录')
    if(type==='lead')notice(m.squad[0].name+'成为领队')
    if(type==='evolve')tone('grow')
    if(type==='exchange'||type==='conduct')tone('relay')
    if(type==='knot'){
      ui.demoAt=now
      tone(m.lighting?'guard':'win')
    }
    if(type==='reset'){
      ui.week=undefined;host.pref('week-'+weekProfile(old.profile),'');ui.moved=0;notice('已回到本档起点')
    }
    if(type==='garland'){
      ui.demo=true;ui.lastMiss=now;tone('join')
    }
    if(type==='rehearse'&&panel==='shore')tone('join')
    if(type==='rehearse'&&panel!=='shore'){
      tone(m.pets.drill===ui.focus?'bubble':'join')
      go('rehearsal',ui.focus,ui.tab)
    }
    if(type==='starPet'&&!ui.reduced)gate=now+325
    if(type==='starArt')tone('relay')
    if(type==='intervene'){
      ui.archer=undefined
      tone(m.bow?.move?.key==='guard'?'guard':'burst')
      gate=now+(ui.reduced?110:350)
    }
    if(type==='shoot'){
      if(m.bow?.draft&&m.ringOffer){
        const v=ringView(m.stage.node,m.ringOffer,false,m.bow.draft)
        ui.archer=undefined
        tone(!v.hit?'bubble':v.landings.at(-1)==='feather'?'relay':'chime')
        gate=now+(ui.reduced?125:365)
        return
      }
      if(old.bow?.draft&&m.bow?.shot?.flight===old.bow.draft){
        ui.fx=undefined
        tone('chime')
        gate=now+125
        return
      }
      tone(arrowCue(m))
      // The impact already played on the bow. The returning scene belongs to the rescue.
      ui.tails=undefined
      ui.motion=m.joined?{kind:'join',start:now+(ui.reduced?0:490),damage:0,taken:0,heal:0}:null
      gate=now+(ui.reduced?120:492)
    }
    if(type==='signal'){tone('relay');ui.demoAt=now;ui.missed=undefined}
    if(type==='moor'){tone('guard');ui.demoAt=now}
    if(type==='befriend'&&!m.joined){tone(m.meeting?'bubble':'join');ui.demoAt=now}
    if((type==='invite'||type==='befriend')&&m.joined){
      tone('join');ui.motion={kind:'join',start:now,damage:0,taken:0,heal:0}
    }
    if(type==='switch')tone('relay')
    if(type==='charge')tone('chime')
    if(type==='pick' && was){
      if(m.task){tone('wrong');gate=now+155;return}
      if(m.reef&&was.skill){tone('ignite');ui.demoAt=now;gate=now+148;return}
      const kind=was.skill??'join'
      ui.motion={kind,start:now,damage:mistLeft(old)-mistLeft(m),taken:old.hp-m.hp,heal:Math.max(0,m.hp-old.hp)}
      tone(m.phase==='won'?shoreCue(m):kind==='light'?'bubble':kind)
      gate=now+(m.lighting&&!ui.reduced?510:ui.reduced?105:172)
    }
    if(type==='attack'&&(m.reef||old.echo&&!m.task)){
      const kind=m.lastMoves.at(-1)!.skill
      ui.motion={kind,start:now,damage:mistLeft(old)-mistLeft(m),taken:Math.max(0,old.hp-m.hp),heal:Math.max(0,m.hp-old.hp)}
      tone(m.phase==='won'?shoreCue(m):m.reef?.current?.relay?'relay':m.reef?.heavy&&!m.reef.ready?'crest':kind==='light'?'bubble':kind)
      gate=now+(m.reef?.ready==='rope'?285:m.lighting&&!ui.reduced?510:ui.reduced?105:172)
    }
    if(type==='secure'){tone(mechanismCue(m,old));ui.demoAt=now;gate=now+146}
    if((type==='charge'||type==='attack')&&ui.model.task?.purpose==='mail')notice('这是一封伙伴来信')
  }
  async function send(type:Operation,args:Args={},afterSave?:()=>void){
    if(type==='land')args={...args,option:'coast993'}
    if(type==='expedition'&&args.key==='cast'&&args.action===0&&ui.challenge)
      args={...args,key:'trialCast'}
    else if(type==='expedition'&&args.key==='cast'&&args.action===0)args={...args,key:'portCast'}
    const cmd=command(state,type,args),day=today()
    const result=apply(state,cmd,day)
    if(!result.ok&&type==='knot'){ui.missed=args.key;ui.lastMiss=Date.now();tone('wrong');refresh();return}
    if(!result.ok){notice(result.reason==='NO_ELIGIBLE_CONTENT'?'请先在港口家庭区开放练习范围。':'当前不能这样操作');return}
    await commit(result.state,type,ui.panel,afterSave,{kind:'turn',command:cmd,day})
  }
  async function cupAction(id:string){
    const match=ui.cup!,board=match.board,r=board?.run,link=host.cup
    if(id==='back'){
      if(match.page==='drop'){match.page='race';return}
      if(match.page==='erase'){match.page=match.previous??'return';return}
      ui.festivalAim=undefined;ui.demoAt=undefined
      if(match.page==='race'){match.page='board';return}
      ui.cup=undefined
      return close()
    }
    if(!link)return
    async function transmit(order:CupOrder){
      const before=match.page
      ui.busy=true;dirty=true
      try{
        const result=await link!.request(order)
        ui.festivalAim=undefined;ui.demoAt=Date.now()
        if(typeof result==='string'){
          match.page=result
          if(result!=='offline')match.board=undefined
          if(order.op==='join'&&result==='invite')notice('暂时连不上，稍后再试')
          tone(result==='gone'?'chime':'wrong')
          return
        }
        const same=!board||board.day===result.day
        match.board=result;match.pageNo=0
        const racing=order.op==='shot'||order.op==='start'||before==='offline'
        match.page=same&&result.run&&racing?'race':'board'
        if(!same)notice('新的一天，换图了')
        const b=result.run&&cupRound(result.day,result.run)
        tone(match.page!=='race'?'chime':b?.won?'win':b?.end?'wrong':'guard')
      }finally{refresh();gate=Date.now()+140}
    }
    if(id==='cupJoin')return transmit({op:'join'})
    if(id==='cupRead')return transmit({op:'read'})
    if(id==='cupLeave'){match.previous=match.page;match.page='erase';return}
    if(id==='cupForget')return transmit({op:'forget'})
    if(!board)return
    if(id==='cupNext'||id==='cupPrev'){match.pageNo+=id==='cupNext'?1:-1;return}
    const {rev,day}=board
    if(id==='cupStart-0'||id==='cupStart-1')return transmit({op:'start',day,rev,weapon:Number(id.at(-1))})
    if(!r)return
    if(id==='cupResume'){ui.demoAt=undefined;match.page='race';return}
    if(id==='cupStop'){ui.festivalAim=undefined;match.page='drop';return}
    const step=r.line.length
    if(id==='cupDrop')return transmit({op:'drop',day,rev,id:r.id,step})
    if(id.startsWith('aimHeat-'+step+'-')){
      const lane=Number(id.at(-1))
      if(ui.festivalAim!==lane){ui.festivalAim=lane;ui.demoAt=undefined;tone('chime');return}
    }else if(id!=='fireHeat-'+step)return
    if(ui.festivalAim!==undefined)return transmit({op:'shot',day,rev,id:r.id,step,lane:ui.festivalAim})
  }
  async function requestWeek(op:Order['op'],key?:string){
    if(!weekly)return
    const run=ui.week?.match
    const move=op==='move'||op==='exit'
    if(op==='open'&&ui.panel==='weekInfo')go('week')
    ui.busy=true;dirty=true;ui.weekMsg=''
    try{
      ui.week=await weekly(weekProfile(state.profile),move?{op,id:run?.id,step:run?.step,key}:{op})
      ui.tab=0
      show(op==='start'||op==='move'&&ui.week.match?'weekly':'week')
      if(op==='move'){
        const after=ui.week.match
        const miss=run?.phase==='ask'&&after?.phase==='ask'
        if(!ui.reduced)ui.fx={type:'weekly',start:Date.now(),target:key,win:after?.phase==='win',miss}
        tone(after?.phase==='win'?'win':miss?'wrong':'bubble')
      }
    }catch(e){
      ui.weekMsg=host.localWeek?(e instanceof Error&&e.message==='CLOCK'?'请检查设备日期':'本机进度已变或无法保存，请重试。'):'连接中断或进度已变，重连可找回最新进度。'
      show('week')
    }
    gate=Date.now()+160
  }
  const boardKit=()=>ui.panel==='lesson'?ui.model.lesson?.kit:ui.panel==='play'?ui.model.task?.kit:undefined
  function chapterTwo(){
    const m=ui.model,next=nextPort(m.homeward,m.total,m.goldFleet)
    home()
    go('homeward','',Number(next===undefined?m.tideCrown:next>=5))
  }
  function openGames(tab:number){
    const m=ui.model
    if(m.locked||!['crew','map'].includes(m.screen))return
    go('arcade',m.screen,tab)
    gate=Date.now()+175
  }
  function onScreen(crew:boolean,action:()=>void){
    if(ui.model.screen===(crew?'crew':'map'))return action()
    return send(crew?'crew':'harbor',{},action)
  }
  function playGame(id:string){
    const m=ui.model
    ui.missed=undefined;ui.demoAt=undefined;ui.lastMiss=undefined
    gate=Date.now()+155
    switch(id){
      case 'earlyCharts':return go('twins')
      case 'go-cove':return go('cove')
      case 'flowers':case 'roots':
        ui.demo=false;ui.demoAt=Date.now();return go(id)
      case 'shore-F05':case 'shore-F08':return go('shore',id.slice(6))
      case 'sky':return go('sky')
      case 'findMoreCrew':{
        return go('field',nextPrint(m).id)
      }
      case 'visitTrail':{
        const a=m.habitats.find(a=>a.found!==a.path)??m.habitats[0]
        if(a)go('discovery',a.family)
        return
      }
      case 'wildDoor':return go('wild','',nextSite(m.homeward,m.total))
      case 'net-1':case 'net-3':
        ui.aimLamp=2;ui.lightFrom=0;return go('salvage',id.slice(4))
      case 'go-dispatch':return go('dispatch')
      case 'go-regatta':return go('regatta')
      case 'pennants':return go('pennants')
      case 'go-weekInfo':return go('weekInfo')
      case 'cupDoor':
        ui.cup={page:host.cup?.entry()??'setup',pageNo:0}
        ui.festivalAim=undefined;return go('cup')
      case 'raceDoor':
        ui.festivalAsk=false;ui.festivalAim=undefined;ui.festivalPrize=0
        return go('fair','',chartFor(m.day))
    }
  }
  async function input(id:string,pull=0,drag?:{from?:number;slot?:number;tool?:number;ratio?:number;issue?:number;mate?:{id:string;rev:number}}){
    if(!ready||!visible||ui.busy||ui.rest||ui.gated||Date.now()<gate)return
    if(!view.buttons.some(b=>b.id===id&&!b.disabled))return
    if(drag?.mate){
      const m=ui.model,from=drag.mate
      if(from.rev!==state.rev||!from.id.startsWith('quickCrew-')||!m.sea||!m.reselect||!m.crew||m.round>2||
        ui.chapter||ui.standIn||!view.buttons.some(b=>b.id===from.id&&!b.disabled))return
      const index=duelPreview({...ui,pressed:from.id})
      const skill=m.swaps[index]?.find(o=>o.skill===id)?.skill
      if(skill&&m.party[index].id===from.id.slice(10))
        return send('attack',{key:'hand998',family:m.party[index].id,action:m.round-1,skill})
      return
    }
    // These buttons only change what is drawn. Do not advance a day, send a
    // command, or let a second tap hit a newly exposed action in this frame.
    if(id==='keepsakes'||id==='otherGoals'){
      if(id==='keepsakes')ui.keepsakes=!ui.keepsakes
      else ui.changeGoal=!ui.changeGoal
      gate=Date.now()+195;cancel();refresh();tone('tap')
      return
    }
    if(ui.panel==='contents'&&(id==='bookSample'||id==='foldSample')){
      ui.bookSample=id==='bookSample';ui.laterExample=false
      gate=Date.now()+145;cancel();refresh();tone('tap')
      return
    }
    if(['showRoutes','showLoot','showPort','foldBack'].includes(id)){
      if(id==='foldBack'?!ui.fold:!!ui.fold)return
      if(id==='showPort'&&ui.panel!=='breakers'||(id==='showRoutes'||id==='showLoot')&&ui.panel!=='play')return
      ui.fold=id==='foldBack'?undefined:id==='showRoutes'?'routes':id==='showPort'?'port':'loot'
      gate=Date.now()+145
      cancel();refresh();tone('tap')
      return
    }
    // The object is a preview when the player still has a decision to make.
    // It never rolls the study day or spends a turn.
    if(ui.panel==='play'&&id==='secure-'+ui.model.reef?.ready&&hasMechanismChoice(ui.model.reef)){
      ui.mechanismPeek=true;dirty=true;tone('tap')
      return
    }
    ui.toast='';refresh()
    if(today()!==state.day){recordDay(state,today());ui.model=present(state)}
    if(!id.startsWith('option-')&&!id.startsWith('plot-')&&id!=='sound')tone('tap')
    if(id==='changeCast'&&ui.model.queued.length){ui.choosingSkill=true;return}
    if(ui.choosingSkill){
      ui.choosingSkill=undefined
      const skill=ui.model.queued.find(o=>id==='cast-'+o.skill)?.skill
      if(skill&&skill!==ui.model.task?.skill)return send('retarget',{skill})
      return
    }
    if(id==='adventureBoard'&&host.honor){
      host.read?.('')
      host.honor.open(target=>{
        const m=ui.model
        if(m.suspended||m.screen!=='map'||ui.busy)return home()
        if(target===4&&m.total){home();return openGames(0)}
        if(target===5&&m.total>=6)return chapterTwo()
        if(target===3&&m.total>=19){home();return openGames(1)}
        if(target===2)return go('book')
        home()
      })
      return
    }
    if(id==='legacy')return host.legacy?.()
    if(id==='practiceRoom'&&ui.cloud){ui.busy=true;return host.account?.leave('practice')}
    if(id==='official')return host.preview?.()
    if((id==='account'||id==='profiles'||id==='leaveNow'||id==='newLap')&&host.account&&(ui.cloud||ui.trial)){
      host.read?.('')
      if(id==='newLap'){ui.branchError='';return go('lapCheck')}
      if(ui.trial&&id!=='leaveNow'&&ui.model.screen!=='starter')return go('leaveTrial')
      ui.busy=true
      host.account.leave(id==='profiles'?'shelf':'home')
      return
    }
    if(id==='hub'&&ui.panel==='pause'){close();return go('hub')}
    if(id==='settingsMenu')return go('settingsMenu')
    if(id==='continueGame')return close()
    if((ui.trial||ui.cloud)&&(id.startsWith('mode-')||['memory','reset','doReset','nextLap','prevLap'].includes(id)))return
    const reel=currentPage(ui)
    if(reel){
      const {c,count,beat}=reel
      if(id==='plot-say'){
        if(!host.read?.(beat[1]+'说，'+beat[3]+beat[4]))ui.voice=false
        return
      }
      host.read?.('')
      if(id==='plot-exit'){
        host.hush?.()
        endChapter()
        if(c.manual)return
        if(c.key.startsWith('sea-'))return close()
        if(ui.model.screen==='story')return send('harbor')
        return
      }
      if(id!=='plot-next-'+c.key+'-'+c.part&&id!=='plot-prev')return
      const i=c.part+(id==='plot-prev'?-1:1)
      if(i<0)return
      if(i>=count){
        if(!c.manual&&c.key==='start'&&directDeparture(ui.model)){
          host.hush?.()
          const helper=ui.model.guest?.pet
          return send('land',helper?{family:helper}:{})
        }
        if(!c.manual)watched.add(c.key)
        ui.chapter=undefined
        ui.since=Date.now()
        host.hush?.()
      }else{
        ui.chapter={...c,part:i,at:Date.now()}
        const shot=sequenceFor(ui.model,c.key)[i][0]
        host.hush?.()
        tone(storyCue(shot))
      }
      gate=Date.now()+165
      return
    }
    if(id.startsWith('pad-')){
      const kit=boardKit(),s=ui.sketch??blankSlate()
      if(!kit)return
      if(drag){
        const to=Number(id.slice(9))
        if(kit.type!=='blocks'||s.cells.includes(to)||drag.from===undefined&&s.cells.length>=4)return
        ui.sketch=placeBlock(s,to,drag.from)
      }else ui.sketch=editSketch(kit,s,id)
      savePaper()
      if(ui.sketch.album.length>s.album.length)tone('chime')
      if(kit.type==='share'&&!ui.reduced&&ui.sketch.bundles.length>s.bundles.length){
        ui.slide={id,x:0,y:0,start:Date.now()}
        tone('bubble')
      }
      return
    }
    const desk=ui.panel==='lesson'?ui.model.lesson:ui.model.task
    if(id==='angleEntry'&&desk?.issue!==undefined){ui.keyDesk=desk.issue;savePaper();refresh();return}
    if(desk?.work&&(id==='keyDesk'||id==='backDesk')){
      ui.keyDesk=id==='keyDesk'?desk.issue:undefined;savePaper()
      return
    }
    if(desk?.work&&(id.startsWith('rail-')||id.startsWith('sea-'))){
      if(drag&&drag.issue!==desk.issue)return
      const val=railValue(id,ui.draft??'',keyLimits(desk.ref?.book).signed,drag?.ratio)
      if(val!==undefined){ui.draft=val;savePaper()}
      return
    }
    const previous=ui.panel==='lesson'?ui.model.lesson?.removed:ui.model.task?.rejected
    const replace=id.startsWith('digit-')&&desk?.format==='number'&&previous?.includes(String(Number(ui.draft)))&&ui.retryDraft
    const edited=drag?.slot!==undefined&&id.startsWith('place-')?
      dropInOrder(ui.draft??'',id.slice(6),drag.slot):editDraft(replace?'':ui.draft??'',id)
    if(edited!==undefined){
      if(id.startsWith('place-')&&!ui.reduced){
        const card=view.buttons.find(v=>v.id===id)!
        ui.slide={id,x:card.x,y:card.y,start:Date.now()}
      }
      ui.draft=edited;ui.retryDraft=false;savePaper()
      return
    }
    if(id==='unfold'){
      const issue=(ui.model.lesson??ui.model.task)?.issue
      ui.dissect=ui.dissect===issue?undefined:issue
      return
    }
    if(id==='submitDraft'){ui.retryDraft=true;return send(ui.panel==='lesson'?'lessonPick':'pick',{option:ui.draft})}
    if(id.startsWith('swapTry-')&&ui.panel==='switch'){ui.tab=Number(id.slice(8));return}
    if(['pause','help','switch','journal','records','profiles','restart','manage','collection','original'].includes(id)){
      const read=id==='original'&&canListen(ui)
      go(id as Panel)
      if(read&&!host.read?.(countTitle(ui.model.lesson?.title??ui.model.task?.prompt??'')))ui.voice=false
      return
    }
    const m=ui.model
    if((id==='tripShelf'||id==='tripDye'||id==='tripGallery')&&m.tides?.atlas&&m.screen!=='shop'&&
      (ui.panel==='coatRoom'||ui.panel==='tideRoom')){
      const book=m.tides,a=book.atlas!,run=book.journal?.run
      ui.voyageAsk=undefined;ui.voyageTrace=false;ui.voyageHistory=false
      if(id==='tripDye'){
        const first=Object.entries(a.sprays??{}).sort(([,x],[,y])=>y.lap-x.lap)[0]
        if(!first)return
        ui.voyageView='tints'
        return go('voyageReplay','',+first[0])
      }
      const left=run&&!position(chart(book,run.lap)!,run).done
      const page=ui.panel==='coatRoom'&&left?run.lap:choices(book)[0]
      if(page===undefined)return
      ui.voyageBrowse=id==='tripGallery'?{}:undefined
      ui.voyagePage=page;ui.voyageView=id==='tripGallery'?'gallery':'choose';ui.voyageGoal=run?.lap===page?run.goal:0
      return go('voyageReplay','',0)
    }
    if(ui.panel==='voyageReplay'){
      if(id!=='back'&&id!=='close'&&id!=='tripLeave')ui.changeGoal=false
      const book=m.tides!,j=book.journal,a=book.atlas!,run=j?.run
      const ask=ui.voyageAsk
      if(id==='back'||id==='close'||id==='tripLeave'||id==='tripCancel'){
        if(ask){ui.voyageAsk=undefined;return}
        if(ui.changeGoal){ui.changeGoal=false;return}
        if(ui.voyageView==='gallery'){
          const back=ui.voyageBrowse
          ui.voyageBrowse=undefined
          if(back?.from===undefined)return close()
          const home=chart(book,back.from)??chart(book,choices(book)[0])
          if(!home)return close()
          ui.voyagePage=home.lap
          ui.voyageGoal=home.lap===back.from&&canRace(home,back.goal!,a)?back.goal:0
          ui.voyageView='choose'
          return
        }
        if(ui.voyageView==='choose'&&ui.voyageBrowse){ui.voyageView='gallery';return}
        if(ui.voyageView==='detail'){ui.voyageView='board';return}
        if(ui.voyageView==='board'){ui.voyageHistory=false;ui.voyageView='choose';return}
        return close()
      }
      if(ask&&id!=='tripConfirm')return
      ui.voyageAsk=undefined
      if(ui.voyageView==='tints'){
        const t=a.sprays?.[ui.tab]!
        if(id==='tripWhales')return close()
        if(id.startsWith('spray-')&&a.sprays?.[+id.slice(6)])ui.tab=+id.slice(6)
        if(id==='tripSaveTint'||ask==='tripRetint'){
          if(j?.tint&&!ask){ui.voyageAsk='tripRetint';return}
          return send('tide',{key:ask??'tripTint',area:t.lap,action:ui.tab})
        }
        if(j?.tint&&(id==='tripWear'||id==='tripLatest'))
          return send('tide',{key:id,area:j.tint.lap},()=>{ui.tab=savedTint(j)!.kind})
        return
      }
      if(ui.voyageView==='gallery'){
        if(/^tripStar-[0-7]$/.test(id)){
          const row=representatives(book)[+id.at(-1)!]
          if(row){
            ui.voyagePage=row.page.lap
            ui.voyageGoal=run?.lap===row.page.lap?run.goal:row.page.records?.[3]?3:0
            ui.voyageView='choose';tone('chime')
          }
        }
        return
      }
      const area=ui.voyagePage!,page=chart(book,area)!
      const board=()=>{
        const r=ui.model.tides!.journal!.run!,{leg,log}=position(page,r)
        ui.voyageView='board';ui.voyageGoal=r.goal
        ui.tab=+(log.at(-2)??page.path[leg].log[0])
        ui.voyageTrace=false
      }
      if(id==='tripNew'){
        const pop=ui.stack.at(-1)?.panel==='tideRoom'
        close();if(pop)close()
        ui.showRoute=false;ui.whaleBook=false;ui.skyRoute=true
        return
      }
      if(id==='tripSave'||ask==='tripUnpin'||ask==='tripRepin'){
        if(j?.pin!==undefined&&!ask){ui.voyageAsk=j.pin===area?'tripUnpin':'tripRepin';return}
        return send('tide',{key:ask??'tripPin',area},()=>{
          const fresh=ui.model.tides!
          if(!chart(fresh,area)){
            const to=choices(fresh)[0]
            if(to===undefined)return close()
            ui.voyagePage=to;ui.voyageGoal=0
          }
        })
      }
      const inspect=()=>{
        if(/^tripInspect-[012]$/.test(id)){
          ui.voyageLeg=+id.at(-1)!;ui.voyageView='detail';ui.voyageFrame=0
        }
        if(id.startsWith('tripStep-'))ui.voyageFrame=+id.slice(9)
      }
      if(ui.voyageHistory)return inspect()
      if(id==='tripStart'||ask==='tripRestart'){
        if(!ask&&run&&!position(chart(book,run.lap)!,run).done){ui.voyageAsk='tripRestart';return}
        return send('tide',{area,key:ask??'tripStart',action:ui.voyageGoal},board)
      }
      if(ui.voyageView==='choose'){
        if(id.startsWith('tripPage-')&&choices(book).includes(+id.slice(9))){
          ui.voyagePage=+id.slice(9);ui.voyageGoal=run?.lap===ui.voyagePage?run.goal:0
        }
        if(id==='tripGallery'){
          ui.voyageBrowse??={from:area,goal:ui.voyageGoal}
          ui.voyageView='gallery'
          return
        }
        if(/^tripGoal-[0-3]$/.test(id)&&canRace(page,+id.at(-1)!,a)){ui.voyageGoal=+id.at(-1)!;tone('relay')}
        if(id==='tripHistory'&&page.records?.[ui.voyageGoal!]){ui.voyageHistory=true;ui.voyageView='board'}
        if(run?.lap===area&&id==='tripContinue')board()
        return
      }
      if(!run||run.lap!==area)return
      const {leg,board:b,done}=position(page,run)
      if(done)return inspect()
      const stamp={area,issue:leg,attempt:b.q,action:b.step}
      if(id==='tripTrace')ui.voyageTrace=!ui.voyageTrace
      if(id==='tripReset'&&!b.end){ui.voyageAsk='tripReset';return}
      if(id==='tripNext'||id==='tripReset'||ask==='tripReset')
        return send('tide',{...stamp,key:ask??id},board)
      if(id.startsWith('rider-')&&page.teams[leg].includes(id.at(-1)!)){
        ui.tab=+id.at(-1)!;tone('relay');return
      }
      if(id.startsWith('strike-'+b.q+'-'+b.step+'-'+ui.tab+'-'))
        return send('tide',{...stamp,key:'tripCast',family:familyId(ui.tab),option:id.slice(-1)})
      return
    }
    if(id==='portReplay'&&ui.panel==='homeward'&&m.collection.next){
      ui.showRoute=true;ui.skyRoute=false;ui.whaleBook=false
      return go('coatRoom','returnPort',Math.max(0,m.collection.badge))
    }
    if(id==='coatRoom'){
      ui.showRoute=false;ui.skyRoute=false;ui.whaleBook=false
      return go('coatRoom','',Math.max(0,ui.newCoat??m.collection.badge))
    }
    if(id==='nightChart'&&m.collection.stars&&m.screen!=='shop'){
      if(ui.panel==='tideRoom')close()
      if(ui.panel==='coatRoom'){ui.showRoute=false;ui.skyRoute=true;ui.whaleBook=false;tone('chime');refresh()}
      return
    }
    if(id.startsWith('ride-')){
      const i=+id.slice(5),row=m.tides?.ports?.[i],r=row?.polish??row?.live
      if(!m.collection.rows[i]?.open||m.screen==='shop')return
      const f=r?.log?+r.log.at(-2)!:codeOf(m.squad[0].id)
      ui.polished=undefined
      ui.tideWon=false;ui.tideHigh=false;ui.tideGift=undefined
      if(ui.panel==='tideRoom'){ui.focus=String(i);ui.tab=f;return}
      return go('tideRoom',String(i),f)
    }
    if(ui.panel==='coatRoom'){
      if(id==='back'||id==='close'){
        if(ui.whaleBook){ui.whaleBook=false;return}
        if(ui.skyRoute){ui.skyRoute=false;ui.showRoute=ui.focus==='returnPort';return}
        if(ui.showRoute){ui.showRoute=false;if(ui.focus==='returnPort')close();return}
        return close()
      }
      if(id==='chartTides'){ui.showRoute=true;return}
      if(ui.skyRoute&&m.collection.stars?.race){
        if(id==='whaleBook'){ui.whaleBook=!ui.whaleBook;tone('chime');return}
        if(ui.whaleBook&&id.startsWith('escort-')){
          const k=+id.at(-1)!
          if(k!==m.collection.stars.escort)return send('tide',{key:'escort',area:k})
          return
        }
      }
      if(id.startsWith('pattern-')&&ui.skyRoute){
        const k=+id.slice(8)
        if(m.collection.stars?.wear!==k)return send('tide',{key:'constellation',area:k})
        return
      }
      if(id.startsWith('coat-')||id.startsWith('stream-')){
        const k=Number(id.at(-1)),medal=id.startsWith('coat-')
        ui.tab=k+(medal?0:4)
        if(medal?m.collection.badges[k].level&&m.tides?.badge!==k:k<m.collection.unlock&&m.tides?.wake!==k)
          return send('tide',{area:k,key:medal?'badge':'wake'})
      }
      return
    }
    if(ui.panel==='tideRoom'){
      const area=+ui.focus,row=m.tides?.ports?.[area],r=course(area,row)
      const action=r.log.length/2,attempt=r.q
      if(id==='showRiders'){ui.selectTide=!ui.selectTide;refresh();return}
      if(id==='back'||id==='close'){
        if(ui.selectTide){ui.selectTide=false;refresh();return}
        if(ui.tideReset){ui.tideReset=false;return}
        if(row?.polish)return send('tide',{area,key:'leavePolish',action,attempt},close)
        return close()
      }
      if(id.startsWith('polish-')){
        const k=+id.at(-1)!,last=row?.last
        const target=ui.tideWon&&last&&tide(area,last)?.kind===k?last:row?.best?.[k]
        if(target)return send('tide',{area,key:'polish',attempt:target.q,action:target.log.length/2})
        return
      }
      if(id==='wearNew'&&ui.tideWon&&ui.tideGift!==undefined)return send('tide',{key:'wake',area:ui.tideGift})
      if(id==='redoTide'){ui.tideReset=true;return}
      if(id==='stayTide'){ui.tideReset=false;return}
      if(id==='resetTide'&&(ui.tideReset||tide(area,r)?.end))
        return send('tide',{area,key:'reset',attempt,action})
      if(id.startsWith('rider-')){ui.selectTide=false;ui.tab=Number(id.at(-1));tone('relay');refresh();return}
      if(id.startsWith('strike-'+attempt+'-'+action+'-'+ui.tab+'-'))ui.selectTide=false
      if(id.startsWith('strike-'+attempt+'-'+action+'-'+ui.tab+'-'))
        return send('tide',{area,key:'strike',action,attempt,family:familyId(ui.tab),option:id.slice(-1)})
      return
    }
    if(m.bow?.held&&ui.panel==='play'){
      const b=m.bow,family=ui.archer??m.player.id,action=m.round-1
      if(b.pending){
        if(id.startsWith('pilot-')){ui.archer=id.slice(6);tone('relay');return}
        if(id==='cast-guard'||id==='cast-chase')
          return send('intervene',{family:ui.archer??b.pilots[0].id,key:id.slice(5),action,...m.party.length>1?{option:'pass'}:{}})
        return
      }
      if(m.ringOffer){
        const v=ringView(m.stage.node,m.ringOffer,false,b.draft??'')
        const i=ringSeat(ui,v),actor=m.party[i].id
        const attempt=v.line.length
        if(id==='plain77'&&!b.draft)return send('shoot',{family:m.player.id,key:'star',action})
        if(b.draft&&id==='dock78-'+attempt){
          const d=Number(b.draft.at(-1))
          return send('shoot',{family:m.party[d>>1].id,key:d%2?'star':'paw',action,option:'dock78',attempt})
        }
        if(id.startsWith('archer-')){
          const slot=m.party.findIndex(q=>id==='archer-'+q.id)
          if(slot>=0&&!v.used.includes(slot)){ui.archer=m.party[slot].id;refresh();tone('relay')}
          return
        }
        for(const d of [0,1]){
          if(v.track.size===6&&id==='wind78-'+attempt+'-'+actor+'-'+d)
            return send('shoot',{family:actor,key:d?'star':'paw',action,option:'fly78',attempt})
          if(v.track.size===3&&id==='wind77-'+actor+'-'+d)
            return send('shoot',{family:actor,key:d?'star':'paw',action,option:'ring77'})
        }
        return
      }
      if(id.startsWith('archer-')){
        if(!ui.fishing&&b.slots.some(slot=>id==='archer-'+slot.id)){ui.nocked=undefined;ui.archer=id.slice(7);refresh();tone('relay')}
        return
      }
      if(id==='unhook'){ui.fishing=undefined;return}
      const joined=b.slots.find(slot=>slot.id===family)?.together
      if(id==='shoot-pair'&&joined&&!ui.fishing)return send('shoot',{family,key:'star',action})
      const aim=ui.nocked
      const deciding=!!b.support&&(family===m.player.id||b.support==='flag'&&m.race?.current&&!m.race.gain)&&!joined
      const confirm=!!aim&&id==='fireBow-'+aim.actor+'-'+aim.turn+'-'+aim.choice
      if(confirm){
        if(!deciding||aim.actor!==family||aim.turn!==action||ui.fishing)return
        id='shoot-'+aim.choice;ui.nocked=undefined
      }
      if(id==='shoot-paw'||id==='shoot-star'){
        if(joined||ui.fishing)return
        const key=id==='shoot-paw'?'paw':'star'
        if(deciding&&!confirm){
          ui.nocked=aim?.choice===key?undefined:{actor:family,choice:key,turn:action}
          refresh();tone('relay');return
        }
        if(b.net&&key==='paw'){
          if(b.move?.safe)return send('shoot',{family,key,action,area:b.lane})
          ui.fishing=key;ui.popped=0;tone('bubble');return
        }
        if(key==='star'&&family===m.player.id&&b.support)
          return send('shoot',{family,key,action,option:'watch80',point:b.support})
        return send('shoot',{family,key,action})
      }
      if(id.startsWith('bubble-')&&ui.fishing){
        const area=Number(id.at(-1))
        if(area!==b.lane){ui.popped=(ui.popped??0)|(1<<area);tone('bubble');return}
        return send('shoot',{family,key:ui.fishing,action,area})
      }
    }
    if(id.startsWith('starArt-')&&ui.panel==='starEgg')
      return send('starArt',{area:+ui.focus,key:id.slice(8),action:m.glints[+ui.focus].level})
    if(id.startsWith('hatchAt-')&&ui.panel==='play'&&m.screen==='map'&&!m.locked){
      const k=pendingStar(m)
      if(k&&id==='hatchAt-'+k)return onScreen(true,()=>{
        if(ui.model.screen==='crew'&&pendingStar(ui.model)===k)go('starEgg',String(k),1)
      })
      return
    }
    if(ui.panel==='starEgg'&&ui.tab===1&&m.screen==='crew'&&['back','close','returnStars'].includes(id))
      return send('harbor')
    if(id==='returnStars'&&ui.panel==='starEgg')return close()
    if(ui.panel==='starNest'&&id==='nestView'){ui.tab=1-ui.tab;tone('bubble');refresh();return}
    if(id==='starNest'&&m.screen==='crew')return go('starNest',ui.focus,m.squad.length>1?1:0)
    if(ui.panel==='starNest'&&id.startsWith('starEggFocus-'))return go('starEgg',id.slice(-1))
    if(id.startsWith('starEgg-'))return go('starEgg',id.slice(8))
    if(ui.panel==='starEgg'&&id.startsWith('starOrb-'))return send('starPet',{area:+ui.focus,key:'touch',action:+id.slice(8)})
    if(ui.panel==='starEgg'&&id.startsWith('starTouch-'))return send('starPet',{area:+ui.focus,key:'touch',action:+id.slice(10)})
    if(ui.panel==='starEgg'&&id.startsWith('follow-'))return send('starPet',{area:+ui.focus,key:'follow',action:+id.slice(7)})
    if(ui.panel==='starNest'&&id.startsWith('bench-'))return go('starBench',id.slice(6))
    if(ui.panel==='starBench'&&id.startsWith('place-')&&m.squad.slice(1).some(v=>v.id===ui.focus)&&!m.squad.some(v=>v.id===id.slice(6)))
      return send('exchange',{family:id.slice(6),key:ui.focus})
    if(ui.panel==='starNest'&&id.startsWith('captain-'))return send('exchange',{family:id.slice(8),key:m.squad[0].id})
    if(id==='arcade')return openGames(ui.panel==='detail'?2:m.screen==='crew'||!m.total?1:0)
    if(id==='sky'&&ui.panel==='pennants')return playGame(id)
    if(id==='cupDoor'&&ui.panel==='fair'&&ui.cupMode)return playGame(id)
    if(ui.panel==='lampNight'){
      const book=m.lanterns,trip=book?.live
      if(!trip&&!ui.lampResult&&!ui.lampGhost&&ui.ringCard===undefined&&ui.lampPeek===undefined){
        if(ui.lampEdit){
          if(id==='foldLight'||id==='back')ui.lampEdit=undefined
          else if(ui.lampEdit==='oar'&&m.roster.some(a=>id==='oar-'+a.id)){
            ui.focus=id.slice(4);ui.lampEdit=undefined;tone('relay')
          }else if(ui.lampEdit==='pool'&&/^pool-[012]$/.test(id)){
            ui.tab=Number(id.slice(-1));ui.lampEdit=undefined;tone('bubble')
          }
          return refresh()
        }
        if(id==='editOar'||id==='editPool'){
          ui.lampEdit=id==='editOar'?'oar':'pool'
          return refresh()
        }
      }
      const stamp=trip&&{area:trip.water,option:trip.path,family:trip.pilot,...trip.card!==undefined?{attempt:trip.card}:{}}
      if(ui.lampGhost){
        const t=ui.lampGhost,b=drift(t)!
        ui.lampUndo=id==='newCrew'?b.at:undefined
        const prefix='ghost-'+t.water+'-'+t.path+'-'
        if(id==='back'||id==='closeGhost'||id==='moorBack-'+t.path)ui.lampGhost=undefined
        else if(id==='newCrew'&&t.path)t.path=t.path.slice(0,-1)
        else if(id.startsWith(prefix)){
          const n=+id.slice(prefix.length)
          if(b.open.includes(n))t.path+=n.toString(12)
        }
        ui.demoAt=Date.now();tone('bubble');return
      }
      const albumTarget=()=>{
        const next=nextAlbum(book!,m.roster,ui.focus)
        ui.ringCard=next.card;ui.focus=next.pilot;ui.lampTarget=undefined;ui.demoAt=undefined
      }
      const relayTarget=()=>{
        const next=studyLeg(book!)
        ui.ringCard=next.card;ui.focus=next.pilot;ui.relayReview=undefined;ui.demoAt=undefined
      }
      if(!trip&&book&&sixCrowns(book)&&ui.lampPeek===undefined&&!ui.lampResult){
        const viewStar=(k:number)=>{
          ui.relayReview=undefined
          if(ui.ringCard!==k){
            const next=studyLeg(book)
            ui.focus=book.relay?.rows[k%3]?.pilot??(next.card===k?next.pilot:starDuo(k)![0])
            ui.ringCard=k
          }
          ui.demoAt=undefined;tone('join')
        }
        if(ui.ringFinish){
          const relay=(ui.ringCard??0)>=6
          const last=relay?book.relay!.last!:book.night!.last
          const won=ui.ringFinish!=='miss'
          if(id==='finishRelay'&&relay&&won&&book.relay?.rows.length===3&&book.relay.rows.every(row=>!detour(row))){
            ui.ringFinish=undefined;ui.ringCard=undefined;ui.tab=book.last!.water;ui.focus=book.last!.pilot;return
          }
          if(id==='retryRing'&&!relay&&won&&detour(last)>0)
            return send('lantern',{key:'launch',family:last.pilot,area:last.water,attempt:last.card})
          if(id==='nightShelf'||id==='back'||id==='ringAgain'){
            ui.ringFinish=undefined
            if(relay&&won&&book.relay?.rows.length===3)return relayTarget()
            if(relay&&won)return viewStar(id==='ringAgain'&&last.card!%3<2?last.card!+1:last.card!)
            if(id==='ringAgain'&&won)return albumTarget()
            ui.ringCard=last.card
            if(id==='ringAgain'&&!won)return send('lantern',{key:'launch',family:last.pilot,area:last.water,attempt:last.card})
          }
          return
        }
        if(id==='ringBook'&&ui.ringCard===undefined){
          const last=book.night?.last
          if(last){
            ui.focus=last.pilot
            const best=book.night!.album[ringId(last.pilot,last.card!)]
            if(!best||best.length>ringCourse(last.pilot,last.card)!.par){
              ui.ringCard=last.card;ui.demoAt=undefined;ui.lampTarget=undefined
            }else albumTarget()
          }else albumTarget()
          tone('join');return
        }
        if(ui.ringCard!==undefined){
          if(ui.ringCard>=6){
            if(ui.relayReview!==undefined){
              if(id==='back'||id==='leaveAlbum'||id==='leaveTrace')ui.relayReview=undefined
              else if(id==='nextTrace')ui.relayReview=(ui.relayReview+1)%3
              if(/^trace-[012]$/.test(id))ui.relayReview=Number(id.at(-1))
              return
            }
            if(id==='bestTide'&&book.relay?.best){ui.relayReview=longestLeg(book.relay.best);tone('chime');return}
            if(id==='leaveAlbum'||id==='back'){ui.ringCard=nextRing(book,ui.focus);return}
            if(/^stage-[012]$/.test(id)){
              const k=firstChart(book)+Number(id.at(-1))
              if(k<=nextChart(book))viewStar(k)
            }
            if(id==='newTide'&&book.relay?.rows.length===3)return send('lantern',{key:'next',attempt:book.relay.page})
            if(/^order-[01]$/.test(id)){ui.focus=starDuo(ui.ringCard)![+id.at(-1)!];tone('relay')}
            if(id==='launchRing')return send('lantern',{key:'launch',family:ui.focus,area:ui.ringCard%3,attempt:ui.ringCard})
            return
          }
          if(id==='nightMate'||id==='nightChartEdit'){
            ui.nightEdit=id==='nightMate'?'mate':'chart';refresh();return
          }
          if(id==='nightFold'||(id==='back'||id==='leaveAlbum')&&ui.nightEdit){ui.nightEdit=undefined;refresh();return}
          if(id==='relayBook'&&mastered(book))return relayTarget()
          if(id==='leaveAlbum'||id==='back'){
            ui.ringCard=undefined;ui.tab=book.last!.water;return
          }
          if(id.startsWith('album-')&&m.roster.some(q=>q.id===id.slice(6))){
            ui.nightEdit=undefined;ui.focus=id.slice(6);ui.ringCard=nextRing(book,ui.focus);tone('relay')
          }
          if(/^ring-[0-5]$/.test(id)){ui.nightEdit=undefined;ui.ringCard=+id.at(-1)!;tone('bubble')}
          if(id==='launchRing')return send('lantern',{key:'launch',family:ui.focus,area:ui.ringCard%3,attempt:ui.ringCard})
          return
        }
      }
      if(ui.lampReset){
        if(id==='back'||id==='rowOn')ui.lampReset=false
        else if(trip?.path&&id==='dock-'+trip.water+'-'+trip.path)
          return send('lantern',{key:'dock',...stamp})
        return
      }
      if(ui.lampPeek!==undefined){
        if(id.startsWith('tryL-')&&litQuay(book).every(Boolean)){
          const record=book?.best?.[ui.tab*2+ui.lampPeek]
          if(record){
            ui.lampGhost=tryFork(record,Number(id.slice(5)))
            ui.lampUndo=undefined;ui.demoAt=undefined
          }
          return
        }
        if(id==='aimBank')ui.lampTarget=ui.lampPeek
        else if(id!=='back'&&id!=='closeTrail')return
        ui.lampPeek=undefined
        return
      }
      if(id==='back')return close()
      if(/^bank-[01]$/.test(id)&&!ui.lampResult&&trip?.card===undefined){
        const bank=Number(id.slice(-1))
        if(trip)ui.lampTarget=ui.lampTarget===bank?undefined:bank
        else ui.lampPeek=bank
        tone('bubble')
        return
      }
      if(trip){
        if(trip.path&&id==='newCrew'){ui.lampReset=true;return}
        if(id==='moorBack-'+trip.path)return send('lantern',{key:'back',...stamp})
        const prefix=(trip.card===undefined?'paddle-':'gate-'+trip.card+'-')+trip.water+'-'+trip.path+'-'
        if(id.startsWith(prefix))return send('lantern',{key:'row',...stamp,action:+id.slice(prefix.length)})
      }else if(ui.lampResult&&book?.last){
        if(id==='lightAgain'||id==='nextLight'){
          const forward=id==='nextLight',goal=forward?nextQuay(book,m.roster):undefined
          ui.focus=goal?.pilot??book.last.pilot
          ui.tab=goal?.water??(book.last.water+Number(forward))%3
          ui.lampResult=false;ui.lampPrevious=undefined;ui.lampStatus=undefined
          ui.lampTarget=goal?.side
          ui.lampUndo=undefined;ui.demoAt=undefined;tone('bubble')
          if(forward&&sixCrowns(book))return mastered(book)?relayTarget():albumTarget()
        }
      }else if(id==='readLights'&&book?.last){
        ui.lampResult=true;ui.lampStatus=undefined;ui.demoAt=undefined

      }else if(id==='lightLaunch')return send('lantern',{key:'launch',family:ui.focus,area:ui.tab})
      return
    }
    if(ui.panel==='arcade'){
      if(id==='lampNight'&&!m.locked&&m.total>=6){
        ui.nightEdit=undefined
        const {live,last}=m.lanterns??{}
        ui.ringCard=live?.card;ui.ringFinish=undefined;ui.lampGhost=undefined
        ui.lampReset=false;ui.lampEdit=undefined;ui.lampPeek=undefined;ui.lampTarget=undefined;ui.lampStatus=undefined;ui.lampPrevious=undefined
        ui.lampResult=false;ui.lampUndo=undefined;ui.demoAt=undefined
        return go('lampNight',live?.pilot??last?.pilot??m.squad[0].id,live?.water??last?.water??0)
      }
      if(id==='unlockList-'+ui.tab||id==='foldShelf-'+ui.tab){
        cancel();ui.lockedShelf=id.startsWith('unlockList-')?ui.tab:undefined
        dirty=true;gate=Date.now()+125
        return
      }
      if(id.startsWith('games-')){
        const next=Number(id.slice(6))
        if(shelves[next]){cancel();ui.lockedShelf=undefined;ui.tab=next;dirty=true;gate=Date.now()+125}
        return
      }
      if(id==='close'||id==='back')return onScreen(ui.focus==='crew',close)
      const entry=games(ui,ui.tab).find(a=>a.id===id)
      if(!entry||entry.lock||m.locked)return
      return onScreen(id==='findMoreCrew'||!!entry.pet,()=>playGame(id))
    }
    if(ui.panel==='cup')return cupAction(id)
    if(ui.panel==='fair'||ui.panel==='arena'||ui.panel==='paints'){
      const f=m.homeward.festival??freshFestival(),r=f.run
      if(id==='back'||id==='close'){
        ui.festivalAsk=false;ui.festivalAim=undefined
        return close()
      }
      if(id==='raceShop'){
        ui.festivalAsk=false
        return go('paints','',f.wear??0)
      }
      if(ui.panel==='paints'){
        if(id.startsWith('paint-')){ui.tab=Number(id.at(-1));tone('chime');return}
        if(id==='returnPaint'||id==='keepPaint'){ui.festivalAsk=id==='returnPaint';return}
        if(id==='earnPaint'){
          close()
          if(ui.stack.at(-1)?.panel==='fair')close()
          ui.tab=chartFor(m.day)
          return
        }
        const key=({paintBuy:'buy',paintWear:'wear',paintOff:'off',paintRefund:'refund'} as Record<string,string>)[id]
        if(key)return send('festival',{key,action:ui.tab})
        return
      }
      const start=(area:number,action:number)=>send('festival',{key:'start',area,action,option:m.day})
      if(ui.panel==='fair'){
        if(id==='fairToday'){ui.tab=chartFor(m.day);return}
        if(id==='fairNext'||id==='fairPrev'){
          ui.tab=(ui.tab+(id==='fairNext'?1:-1)+charts.length)%charts.length
          tone('bubble');return
        }
        if(id==='dropHeat'||id==='keepHeat'){ui.festivalAsk=id==='dropHeat';return}
        if(id==='confirmDrop'&&r&&ui.festivalAsk)return send('festival',{key:'abandon',area:r.id,action:r.line.length})
        if(id==='resumeHeat'&&r){
          ui.festivalAim=undefined;ui.festivalPrize=0;ui.demoAt=undefined
          return go('arena')
        }
        if(id==='race-0'||id==='race-1')return start(ui.tab,Number(id.at(-1)))
        return
      }
      if(!r)return
      if(id==='otherHeat'||id==='reHeat')return start(r.chart,id==='otherHeat'?1-r.weapon:r.weapon)
      const action=r.line.length
      if(id.startsWith('aimHeat-'+action+'-')){
        const lane=Number(id.at(-1))
        if(ui.festivalAim!==lane){ui.festivalAim=lane;ui.demoAt=undefined;tone('chime');return}
      }else if(id!=='fireHeat-'+action)return
      if(ui.festivalAim!==undefined)return send('festival',{key:'shoot',area:r.id,action,option:String(ui.festivalAim)})
      return
    }
    if(id==='pairReplay'&&ui.panel==='breakers'){
      const i=Number(ui.focus),run=m.homeward.ports[i]?.run
      const result=run&&board(i,run)
      if(run?.pair&&result?.won&&result.paired){
        ui.pairLab={pair:{...run.pair},record:{i,run},memory:true}
        ui.demoAt=Date.now()
        go('partners')
      }
      return
    }
    if((id==='pairDoor'||id==='pairTry')&&m.screen==='crew'&&available(ui)){
      ui.pairLab=openLab(ui,id==='pairTry'?ui.focus:undefined)
      return go('partners')
    }
    if(ui.panel==='partners'&&ui.pairLab){
      if(id==='back'||id==='close'){ui.pairLab=undefined;return close()}
      if(ui.pairLab.record)return
      if(id==='pairRest')return send('pairUp',{key:'rest'})
      if(id==='pairSave'){
        const a=ui.pairLab.pair,family=familyId(a.mate)
        return send('pairUp',{key:familyId(a.lead),family,option:a.mood+'-'+a.path,action:m.roster.find(k=>k.id===family)?.form})
      }
      editPair(ui,id);ui.demoAt=Date.now();refresh();tone(id.startsWith('tryPair-')?'relay':'chime')
      return
    }
    if(ui.panel==='wild'&&isVisitor(ui.tab)){
      const area=ui.tab,w=m.homeward.wild,path=w?.sites[area]?.path??''
      if(id.startsWith('wildTab-')){
        ui.tab=Number(id.slice(-1));ui.missed=undefined;ui.demoAt=undefined;ui.wildPhoto=false;return
      }
      if(id==='wildPhoto'){ui.wildPhoto=!ui.wildPhoto;tone('bubble');return}
      if(id==='wildStay'||id==='wildBoard')return send('explore',{area,key:id==='wildBoard'?'board':'stay',action:w?.active??0})
      if(id==='wildTouch')return send('explore',{area,key:'*',action:path.length})
      if(id.startsWith('wildStep-')){
        const key=id.slice(-1),h=habitat(area,m.lap,path)
        if(!h.options.includes(Number(key))){ui.missed=id;ui.lastMiss=Date.now();tone('bubble');return}
        return send('explore',{area,key,action:path.length})
      }
    }
    if(id==='compare'){
      const first=m.options.find(o=>o.skill===m.suggestion)??m.options[0]
      if(first){ui.demoAt=Date.now();return go('compare',first.skill)}
      return
    }
    if(ui.panel==='compare'&&id.startsWith('sample-')){
      const match=m.options.find(o=>id==='sample-'+o.skill)
      if(match){ui.focus=match.skill;ui.demoAt=Date.now();dirty=true}
      return
    }
    if(ui.panel==='field'){
      const family=ui.focus,v=m.field.find(a=>a.id===family)!
      if(id==='seekReady'&&!v.open&&!v.owned)return onScreen(false,close)
      if(id.startsWith('seek-')){
        const target=m.field.find(a=>a.id===id.slice(5))
        if(target){ui.destination=undefined;ui.focus=target.id;ui.missed=undefined;ui.demoAt=undefined}
        return
      }
      if(id.startsWith('print-')){
        const key=id.slice(-1),action=v.found.length
        if(id!=='print-'+family+'-'+action+'-'+key||action>=2||!v.open&&!v.owned)return
        if(key!==v.route[action]){ui.missed=id;ui.lastMiss=Date.now();tone('wrong');return}
        return send('followPrint',{family,key,action})
      }
      if(id==='touch-'+family||id==='pawMeet')return send('followPrint',{family,key:'*',action:2})
      if(id==='findRoute'&&v.next){ui.destination=family;gate=Date.now()+230;refresh();return}
      if((id==='findSail'||id==='findFirst')&&v.next&&ui.destination===family)return send('sail',{family,node:v.next})
    }
    if(id==='crewStories'&&m.moments.length&&ui.panel==='play'){
      ui.demoAt=Date.now()
      return go('crewStories','',m.moments.length-1)
    }
    if(ui.panel==='crewStories'&&m.moments.length&&(id==='earlierFeat'||id==='laterFeat')){
      ui.tab=(ui.tab+(id==='earlierFeat'?-1:1)+m.moments.length)%m.moments.length
      ui.demoAt=Date.now();tone('chime');dirty=true;return
    }
    if(id==='previewSkill'&&ui.panel==='transform')return go('trial',ui.focus,m.roster.find(a=>a.id===ui.focus)!.form+1)
    if(id==='path-guard'||id==='path-chase'){
      ui.branch=id==='path-guard'?'guard':'chase'
      const shot=ui.practiceShot
      if(ui.panel==='trial')ui.demoAt=Date.now()
      if(ui.panel==='trial'&&shot){
        ui.practiceShot=practiceAim(ui.branch,ui.tab,shot.j,shot.far)
        ui.demoAt=Date.now()
      }
      ui.bouncing=undefined;tone('relay');return
    }
    if(ui.panel==='trial'&&id==='choosePath'){
      return send('choosePath',{family:ui.focus,key:chosenPath(ui),action:m.roster.find(a=>a.id===ui.focus)?.form})
    }
    if(ui.panel==='trial'&&m.screen==='crew'&&m.total>=24&&ui.tab>1&&(id.startsWith('spark-')||id==='trialCast')){
      const tool=power(chosenPath(ui),ui.tab),j=Number(id.slice(-1)),from=ui.bouncing
      if(id==='trialCast'){
        if(from!==undefined){ui.bouncing=undefined;tone('chime');return}
        ui.practiceShot??=practiceAim(chosenPath(ui),ui.tab,1,true)
      }else if(tool===8&&from===undefined){
        ui.practiceShot=undefined;ui.bouncing=j;tone('chime');return
      }else{
        const side=from===undefined?0:rebounds(trainingSea(),from,tool).indexOf(j)
        if(side<0)return
        ui.practiceShot=practiceAim(chosenPath(ui),ui.tab,from??j,side===1)
      }
      ui.bouncing=undefined;ui.demoAt=Date.now();tone(tool>=7?'burst':'guard');return
    }
    if(id==='manifest'){
      const next=m.island.findIndex((d,j)=>j<m.cleared&&m.fleet[d.node]!==2)
      return go('freight','',next<0?0:next)
    }
    if(ui.panel==='freight'){
      if(id.startsWith('cargo-')){ui.tab=Number(id.slice(6));return}
      if(id.startsWith('courseView-')){ui.tab=ui.tab%6+6*Number(id.at(-1));return}
      if(id==='loadBoat'){
        const node=m.island[ui.tab%6].node,alt=ui.tab>=6
        await send('sail',{node})
        if(ui.model.screen==='story'&&ui.model.stage.node===node)ui.sailing={node,alt}
        return
      }
    }
    if(id==='logPort'&&ui.panel==='breakers')return go('toolTest',ui.focus)
    if(ui.panel==='toolTest'){
      if(id==='closeDemo')return close()
      if(id==='clearDemo'){ui.tab=0;return}
      if(id.startsWith('castDemo-')){
        ui.tab=1+Number(id.split('-')[1]);ui.demoAt=Date.now();tone('burst');return
      }
    }
    if(ui.panel==='shore'){
      if(id==='shoreDone')return close()
      if(id==='shoreAgain'){ui.tab=0;ui.missed=undefined;return}
      if(id.startsWith('shorePick-')){
        const family=ui.focus,n=(m.lap+(family==='F05'?1:2))%3
        if(id!=='shorePick-'+family+'-'+n){ui.missed=id;tone('bubble');return}
        ui.missed=undefined
        if(!helped(m,family))return send('rehearse',{family,key:shoreTasks[family]})
        ui.tab=1;ui.demoAt=Date.now();tone('join');return
      }
    }
    if(id==='seeTender'||id==='seeFerry')return go('recap','',m.area?0:1)
    if(id==='recap'||id==='seeRope'){
      const initial=m.screen!=='fight'||!m.reef?.current||!m.reef.done?0:
        m.reef.done===1&&!m.reef.current.route?1:Math.min(4,2+m.reef.done)
      return go('recap','',initial)
    }
    if(ui.panel==='recap'){
      if(id==='mainReel')return startChapter('retell',true)
      if(id==='finishTale')return close()
      if(id==='sayTale'){host.read?.(frames(m)[ui.tab].slice(0,3).join('。'));return}
      if(id==='taleNext'||id==='talePrev'){
        host.read?.('')
        ui.tab=Math.max(0,Math.min(frames(m).length-1,ui.tab+(id==='taleNext'?1:-1)))
        return
      }
    }
    if(id==='goldTides'&&m.goldFleet)return go('homeward','',1)
    if(id==='go-homeward'&&!m.suspended&&m.total>=6){
      if(m.screen==='finish')return send('harbor',{},chapterTwo)
      return chapterTwo()
    }
    if(id==='mainCourse'&&['homeward','breakers'].includes(ui.panel)&&!m.suspended&&m.total>=6&&m.total<24){
      return send('travel',{area:Math.floor(m.total/6)})
    }
    if(id==='ledger'&&ui.panel==='homeward'){ui.pastScores=false;return go('ledger','',ui.tab)}
    if(id==='pastScores'&&ui.panel==='ledger'){ui.pastScores=!ui.pastScores;refresh();return}
    if(id==='otherScores'&&ui.panel==='ledger'){ui.pastScores=false;ui.tab=1-ui.tab;return}
    if(ui.panel==='sky'||ui.panel==='wings'||ui.panel==='twins'||ui.panel==='twinBook'){
      const sky=m.homeward.sky??freshSky(),alt=ui.panel==='twins'||ui.panel==='twinBook'
      const s=alt?sky.twins??newTwins():sky,area=s.at,action=s.line.length
      const step=(key:string,option:string)=>send('soar',{area,action,key:alt?'twin-'+key:key,option})
      if(!alt&&id==='twinBook')return go('twinBook')
      if(alt&&(id==='twinList'||id==='pairList')){
        if(ui.stack.at(-1)?.panel==='twinBook')return close()
        ui.tab=0;ui.scout=undefined;return show('twinBook')
      }
      if(ui.panel==='twins'&&id==='twinGoal'){ui.tab=(ui.tab+1)%4;return}
      if(ui.panel==='twinBook'&&id.startsWith('pair-')){
        const to=id.slice(5)
        return to===String(area)?go('twins'):step('open',to)
      }
      if(ui.panel==='twins'){
        if(id.startsWith('twinStar-'+area+'-'+action+'-'))return step('land',id.slice(-1))
        if(id==='nextPair'&&area+1<pairs.length)return step('open',String(area+1))
      }
      if(!alt&&id.startsWith('goalStar-'))id='chart-'+id.slice(9)
      if(id.startsWith('look-scout-'))id=id.slice(5)
      if(id.startsWith('scout-')&&(ui.panel==='sky'||ui.panel==='twins')){
        ui.scout=ui.scout===id?undefined:id
        tone('bubble')
        return
      }
      if(id==='wings')return go('wings','',Math.floor(area/4))
      if(id==='previousPage'||id==='nextPage'){ui.tab+=id==='nextPage'?1:-1;return}
      if(id.startsWith('skin-'))return step('skin',id.slice(5))
      if(id.startsWith('chart-')){
        const picked=id.slice(6)
        if(picked===String(area)){
          if(s.line&&voyage(sky,area,s.line)?.end)return step('retry',s.line)
          return close()
        }
        return step('map',picked)
      }
      if(id.startsWith('landStar-'+area+'-'+action+'-'))return step('land',id.slice(-1))
      if(id==='reviseStar')return step('refork',s.line)
      if(id==='undoStar')return step('undo',s.line)
      if(id==='retryStar')return step('retry',s.line)
      if(id==='nextStar')return step('map',String(area+1))
    }
    if(ui.panel==='pennants'&&id.startsWith('flag-')&&m.tideCrown){
      const [,num,kind]=id.split('-'),i=Number(num),run=m.homeward.ports[i]?.run
      if(i>=5&&i<=10&&(kind==='solo'||kind==='bare')){
        const pending=run&&!board(i,run)?.end
        ui.challenge=pending&&run?.helm?undefined:kind
        go('breakers',num,10*(pending?lastCaptain(run):codeOf(m.squad[0].id)))
        if(run&&!pending)return send('expedition',{area:i,key:'retry',action:run.log.length/3})
      }
      return
    }
    if(ui.panel==='sandbox'&&ui.lab){
      const area=Number(ui.focus),slot=m.homeward.ports[area],lab=ui.lab
      const best=lab.seal?slot[lab.seal]!:lab.current?slot.run!:trialBest(slot,ui.challenge)!
      const b=board(area,{...best,log:best.log.slice(0,lab.turn*3)})!
      if(id==='back'||id==='close'){
        ui.lab=undefined
        close()
        if(lab.restore&&(ui.panel as string)==='breakers')ui.tideReview=lab.restore
        return
      }
      if(id==='resetProbe'||id.startsWith('step-')){
        ui.lab={...rehearsal(area,best,lab.turn+(id==='resetProbe'?0:id==='step-prev'?-1:1)),current:lab.current,seal:lab.seal,restore:lab.restore}
      }else if(id.startsWith('partner-')){
        if(lab.current&&ui.challenge==='solo')return
        const crew=m.roster.map(r=>codeOf(r.id)).filter(f=>!best.helm||!!board(area,{
          ...best,log:best.log.slice(0,b.step*3)+f+b.left.findIndex(n=>n>0)+'0'
        }))
        if(!crew.length)return
        lab.f=crew[(crew.indexOf(lab.f)+(id==='partner-prev'?-1:1)+crew.length)%crew.length]
        if(lab.tool>=10&&!canLink(b,lab.f))lab.tool=0
        tone('relay')
      }else if(id==='cycleLink'&&!ui.challenge&&canLink(b,lab.f)){
        const available=m.skills.filter(n=>n>=14||!m.skills.includes(n+4))
        lab.tool=available[available.indexOf(lab.tool)+1]??0
        tone('chime')
      }else if(id.startsWith('probeTool-')){
        const k=Number(id.slice(10))
        if(!(lab.current&&ui.challenge==='bare')&&!b.spent&&gearFor(area).includes(k)&&m.total>=6*k)lab.tool=lab.tool===k?0:k
      }else if(id.startsWith('probe-')){
        const j=Number(id.slice(6))
        if(b.left[j]){lab.j=j;ui.demoAt=Date.now();tone('guard')}
      }
      return
    }
    if(ui.panel==='bannerBook'&&id.startsWith('aimSail-')){
      const k=Number(id.slice(8))
      if(m.roster.some(x=>codeOf(x.id)===k)){
        ui.sailRoute=false;ui.sailWish=ui.sailWish===k?undefined:k
        tone('relay');close()
      }
      return
    }
    if(ui.panel==='homeward'){
      if(id==='convoy'){
        const g=convoyGoal(m.homeward,m.roster.length)
        if(!g)return
        ui.sailWish=g.f;ui.sailRoute=true;ui.tab=Number(g.i>=5)
        id='port-'+g.i
      }else if(id.startsWith('port-')&&ui.sailRoute){
        ui.sailRoute=false;ui.sailWish=undefined
      }
      if(id==='bannerBook')return go('bannerBook','',ui.tab)
      if(id==='tideMap'||id==='rescueMap'){ui.tab=Number(id==='tideMap');refresh();tone('bubble');return}
      if(id.startsWith('port-')){
        const area=Number(id.slice(5))
        if(!openPort(m.homeward,m.total,m.goldFleet,area))return
        const r=m.homeward.ports[area]?.run
        let f=r?lastCaptain(r):equipped(m.homeward)?.lead??codeOf(m.squad[0].id)
        if(!r&&ui.sailWish===f&&m.roster.length>1)f=codeOf(m.roster.find(a=>codeOf(a.id)!==f)!.id)
        ui.challenge=undefined
        go('breakers',String(area),10*f)
        if(ui.sailRoute&&r&&board(area,r)?.end)return send('expedition',{area,action:r.log.length/3,key:'retry'})
        if(!r?.log.length&&!m.homeward.ports[area]?.best)startChapter('sea-'+area)
        return
      }
    }
    if(ui.panel==='salvage'){
      const area=Number(ui.focus),k=area===1?0:1,net=netView(m.homeward,k,m.lap),action=net.n
      if(id==='traceNet'){
        ui.missed='traceNet';ui.lastMiss=Date.now();tone('bubble')
        return
      }
      if(id==='againNet')return send('expedition',{area,action,key:'dive',option:String(net.round)})
      const current=ui.aimLamp??2
      const prefix='tilt-'+action+'-'+current+'-'
      if(k&&id.startsWith(prefix)){
        const turn=id.endsWith('-r')?1:-1
        ui.aimLamp=Math.max(0,Math.min(4,current+turn))
        ui.lightFrom=current-ui.aimLamp;ui.demoAt=Date.now();ui.missed=undefined
        tone('bubble');return
      }
      const move=id.replace(/^(wind|lens)-/,'')
      if(move.startsWith('haul-')&&action<3){
        const option=move.slice(5)
        if(option===net.option&&(!k||current===net.lane))return send('expedition',{area,action,key:'haul',option})
        ui.missed=move;ui.lastMiss=Date.now();tone('wrong');return
      }
    }
    if(ui.panel==='breakers'){
      const area=Number(ui.focus),run=m.homeward.ports[area]?.run
      const action=run?run.log.length/3:0,gear=drag?.tool??ui.tab%10
      if(id==='tideKit'||id==='foldKit'){
        if(area>=5&&gearFor(area).length>1&&!ui.waveSwap&&!ui.duo&&!ui.sealLesson){
          ui.tideKit=id==='tideKit'
          ui.tideTeam=false
          refresh()
        }
        return
      }
      if(ui.tideKit){
        ui.tideKit=false
        if(id==='close'||id==='back'){refresh();return}
      }
      if(id==='helmTeam'){
        if(run?.helm&&!ui.duo&&!ui.helmRoster)ui.helmRoster={i:area,log:run.log}
        return
      }
      if(ui.helmRoster&&!ui.duo){
        const menu=ui.helmRoster
        if(menu.i!==area||menu.log!==run?.log||id==='back'||id==='close'){
          ui.helmRoster=undefined;return
        }
        if(id.startsWith('bring-'))ui.helmRoster=undefined
        else if(id!=='duo')return
      }
      if(ui.waveSwap){
        const trial=ui.waveSwap
        if(state.rev!==trial.rev||trial.before.i!==area||trial.log!==(run?.log??'')||id==='foldWave'||id==='close'||id==='back'){
          ui.waveSwap=undefined;refresh();return
        }
        if(id==='wavePick-0'||id==='wavePick-1'){
          trial.selected=id==='wavePick-0'?0:1
          refresh();return
        }
        {
          const k=trial.selected
          const {first,mate:available}=waveBranch(trial,k)
          if(id==='undoWave-'+k){trial.next[k]=undefined;refresh();return}
          if(/^testWave-[01]-[0-2]$/.test(id)&&id.startsWith('testWave-'+k+'-')&&available!==undefined){
            const j=Number(id.at(-1))
            if(first.left[j]){
              trial.next[k]=trial.next[k]===j?undefined:j
              tone('relay');refresh()
            }
            return
          }
          if(!trial.review&&id==='takeWave-'+k+'-'+action&&action===trial.before.step){
            const {f,j,tool,follow,mate}=waveBranch(trial,k)
            ui.waveHint=follow===undefined||mate===undefined?undefined:{rev:state.rev+1,i:area,log:trial.log+f+j+tool,f:mate,j:follow}
            ui.waveSwap=undefined
            return send('expedition',{area,key:'cast',action,family:familyId(f),option:''+j+tool})
          }
        }
        return
      }
      if(id.startsWith('guest-')&&run?.charter==='local'||id.startsWith('skipper-')&&run?.helm===1||id.startsWith('pilot-')&&run?.helm===3){
        const b=board(area,run)
        const choice=b&&wheelOptions(ui,b,run).find(v=>v.id===id)
        if(choice)return send('expedition',{area,key:'cast',action,family:familyId(choice.f),option:''+choice.j+(choice.tool===0?'0':markOf(choice.tool))})
        return
      }
      if(id.startsWith('continueWave-')){
        const hint=ui.waveHint
        if(!gear&&!ui.challenge&&!ui.tideTeam&&hint&&hint.rev===state.rev&&hint.i===area&&hint.log===run?.log&&
          id==='continueWave-'+action+'-'+hint.f+'-'+hint.j&&board(area,run)?.left[hint.j]&&m.roster.some(q=>q.id===familyId(hint.f))){
          return send('expedition',{area,key:'cast',action,family:familyId(hint.f),option:''+hint.j+'0'})
        }
        return
      }
      if(/^(bring-|relic-|petPower-|teamTide|retryPort)/.test(id))ui.waveHint=undefined
      if(id.startsWith('weigh-')||id==='compareTurn'){
        const trial=compareWave(ui,state.rev,id)
        if(trial){ui.waveSwap=trial;refresh();tone('chime');return}
        if(id!=='compareTurn')return
      }
      if(ui.retryLog!==undefined){
        const same=!!run&&ui.retryLog===run.log
        ui.retryLog=undefined
        if(id!=='resetCrossing'||!same){refresh();return}
        id='retryPort'
      }else if(id==='resetCrossing')return
      else if(id==='retryPort'&&run?.log&&!board(area,run)?.end){
        ui.retryLog=run.log;refresh();return
      }
      if(ui.sealLesson||id==='sealBook'||id.startsWith('learnSeal-')){
        const a=ui.sealLesson
        if(ui.challenge)return
        if(id==='back'){ui.sealLesson=undefined;return}
        if(a&&id.startsWith('sealHit-')){
          const j=Number(id.at(-1)),trial=tryHit(a,j)
          if(trial){a.j=j;tone(trial.effect?'join':'guard')}
          return
        }
        if(a&&id==='trackSeal'){
          ui.sealGoal=a.key;ui.sealLesson=undefined;ui.duo=undefined
          if(run&&board(area,run)?.end){
            ui.tideTeam=false;ui.tideReview=undefined
            return send('expedition',{area,key:'retry',action})
          }
          return
        }
        const b=board(area,run??emptyRun(m.homeward))
        const key=id==='sealBook'&&b?goalFor(ui,b):seals.find(k=>id===(a?'aimSeal-':'learnSeal-')+k)
        if(key&&b){
          ui.sealLesson=sealPractice(m,area,key,run)
          gate=Date.now()+125
        }
        return
      }
      if(id==='duo'||ui.duo){
        const b=board(area,previewRun(m.homeward,area,m.roster.map(x=>codeOf(x.id)),!!ui.challenge))!
        const d=ui.duo
        if(id==='duo'){
          if(b.step&&!b.link&&!b.end&&b.edition===33&&!ui.challenge&&m.roster.length>1&&partners(ui,b).length){
            ui.bouncing=undefined;ui.duo=openDuo(ui,b);tone('relay')
          }
          return
        }
        if(!d||id==='close'||id==='duoBack'){ui.duo=undefined;return}
        if(id==='duoNext'||id==='duoPrev'){
          const list=partners(ui,b)
          d.f=list[(list.indexOf(d.f)+(id==='duoNext'?1:-1)+list.length)%list.length]
          tone('relay')
        }else if(id.startsWith('duoMove-')){
          d.tool=Number(id.slice(8));tone('chime')
        }else if(id.startsWith('duoAim-')){
          d.j=Number(id.slice(7))
        }else if(id==='duoCast-'+action&&m.skills.includes(d.tool)&&b.left[d.j]&&canLink(b,d.f)){
          ui.duo=undefined
          return send('expedition',{area,key:'cast',action,family:familyId(d.f),option:''+d.j+markOf(d.tool)})
        }
        return
      }
      if(id.startsWith('studySeal-')&&run&&board(area,run)?.end){
        const seal=seals.find(k=>id==='studySeal-'+k)
        const witness=seal&&m.homeward.ports[area]?.[seal]
        if(seal&&witness){
          const n=Math.floor(witness.log.search(/[A-L]/)/3)
          ui.lab={...rehearsal(area,witness,n),seal}
          return go('sandbox',ui.focus)
        }
        return
      }
      if(id==='testBest'&&run&&board(area,run)?.end){
        const best=trialBest(m.homeward.ports[area],ui.challenge)
        if(best){ui.lab=rehearsal(area,best);return go('sandbox',ui.focus)}
        return
      }
      if(id==='compareTurn'&&run&&ui.tideTip?.alternative){
        const star=board(area,run)!.hearts<3?1:2
        ui.tideReview=example(area,run,m.total,star,m.roster.map(v=>codeOf(v.id)),ui.challenge,true)
        ui.fx={type:'recast',start:Date.now()}
        return
      }
      if(id==='recastOriginal'&&ui.tideReview?.routes){
        ui.tideReview.alternative=undefined
        ui.fx={type:'recast',start:Date.now()}
        tone('relay')
        return
      }
      if(/^recast-[012]$/.test(id)&&ui.tideReview?.routes){
        const trial=ui.tideReview.routes[Number(id.slice(7))]
        if(trial){ui.tideReview.alternative=trial;ui.fx={type:'recast',start:Date.now()};tone('relay')}
        return
      }
      if(id==='probeReview'&&run&&ui.tideReview){
        const {before,alternative}=ui.tideReview
        ui.lab={...rehearsal(area,run,before.step),current:true,restore:ui.tideReview.routes?ui.tideReview:undefined}
        if(alternative)Object.assign(ui.lab,{f:alternative.f,tool:alternative.tool,j:alternative.target})
        return go('sandbox',ui.focus)
      }
      if(id==='seeHeart'||id==='seePace'||id==='endReview'||id==='close'&&ui.tideReview){
        ui.tideReview=run&&(id==='seeHeart'||id==='seePace')?example(area,run,m.total,id==='seeHeart'?1:2,m.roster.map(v=>codeOf(v.id)),ui.challenge,true):undefined
        ui.fx=ui.tideReview?{type:'recast',start:Date.now()}:undefined
        return
      }
      if(id.startsWith('petPower-')){
        const family=id.slice(9),f=codeOf(family)
        const special=power(atSeaPath((run??emptyRun(m.homeward,!!ui.challenge)).pair,f,m.field.find(a=>a.id===family)?.path),m.roster.find(a=>a.id===family)!.form)
        ui.bouncing=undefined;ui.tab=f*10+(gear>=5?0:special)
        tone('chime');return
      }
      if(id==='teamTide'||id==='foldTide'){ui.tideTeam=id==='teamTide';refresh();return}
      if(id==='retryPort'&&ui.tideReview?.routes)return
      if(id==='retryPort'){ui.tideTeam=false;ui.tideReview=undefined;return send('expedition',{area,key:'retry',action})}
      if(id.startsWith('baton-')&&!ui.tideTeam&&!ui.challenge&&!gear&&run){
        const b=board(area,run)
        const move=b&&!trackingDuo(ui,b,gear)&&sailingChoices(b,Math.floor(ui.tab/10),m.roster.map(x=>codeOf(x.id)).filter(n=>pilotAllowed(b,run,n)),m.homeward,ui.sailWish).find(a=>a.id===id)
        if(move)return send('expedition',{area,key:'cast',action,family:familyId(move.f),option:''+move.j+markOf(move.tool)})
        return
      }
      if(id.startsWith('assist-')||id.startsWith('shadow-assist-')){
        const selected=id.replace(/^shadow-/,'')
        const b=board(area,previewRun(m.homeward,area,m.roster.map(x=>codeOf(x.id)),!!ui.challenge))
        const move=b&&!trackingDuo(ui,b,gear)&&relayOptions(b,Math.floor(ui.tab/10),gear,m.roster.map(x=>codeOf(x.id)).filter(n=>pilotAllowed(b,run,n)),!!ui.challenge).find(a=>a.id===selected)
        if(move)return send('expedition',{area,key:'cast',action,family:familyId(move.f),option:''+move.j+gear})
        return
      }
      if(!run&&!ui.challenge&&id.startsWith('helmFirst-'+area+'-')){
        const f=Number(id.split('-').at(-1)),team=m.roster.map(a=>codeOf(a.id))
        const first=board(area,previewRun(m.homeward,area,team))
        if(first&&isLead(first,f)&&team.includes(f)){
          ui.bouncing=undefined;ui.tideTeam=false;ui.tab=f*10;refresh();tone('relay')
        }
        return
      }
      if(id.startsWith('bring-')){
        const f=Number(id.slice(6))
        if(m.roster.some(a=>a.id===familyId(f))){
          const wheel=run?.helm&&run.log.at(-3)===String(f)
          if(wheel||area>=5)ui.tideTeam=false
          ui.bouncing=undefined;ui.tab=f*10+(gear>=5||wheel?0:gear);refresh();tone('relay')
        }
        return
      }
      if(id.startsWith('relic-')){
        const k=Number(id.slice(6))
        if(gearFor(area).includes(k)){ui.bouncing=undefined;ui.tab+=k===gear?-gear:k-gear;refresh();tone('chime')}
        return
      }
      if(id.startsWith('crystal-'+action+'-')){
        const family=familyId(Math.floor(ui.tab/10)),j=Number(id.slice(-1))
        if(gear>=7){
          const from=ui.bouncing
          if(from===undefined){ui.bouncing=j;tone('chime');return}
          const pos=rebounds(board(area,previewRun(m.homeward,area,m.roster.map(x=>codeOf(x.id)),!!ui.challenge))!,from,gear).indexOf(j)
          if(pos<0){ui.bouncing=undefined;return}
          return send('expedition',{area,key:'cast',action,family,option:''+from+(gear+pos)})
        }
        return send('expedition',{area,key:'cast',action,family,option:''+j+gear})
      }
    }
    if(id==='restoreCopies'&&ui.panel==='unavailable'&&ui.recovery)return go('permit','recover')
    if(id==='copy-menu'){
      pendingCopy=undefined;ui.copyPreview=undefined
      return go('copies')
    }
    if(ui.panel==='copies'&&host.portable&&store?.addCopy){
      if(id==='cancelCopy'||id==='back'||id==='close'){pendingCopy=undefined;ui.copyPreview=undefined}
      if(id.startsWith('useCopy-')){
        const target=Number(id.slice(8))
        if(target===ui.copy)return
        return open(mode,false,lastLap(mode,target),undefined,target)
      }
      if(id==='exportCopy'||id==='previewCopy'||id==='confirmCopy'){
        ui.busy=true
        try{
          if(id==='exportCopy'&&!ui.recovery)host.portable.download(archive(state),'灯塔队-'+mode+'-'+state.day+'-第'+m.lap+'轮.json')
          if(id==='previewCopy'){
            const data=await host.portable.choose()
            if(data!==undefined){
              const g=inspectArchive(data,mode)
              ui.copyPreview={id:0,day:g.day,lap:g.lap??1,clears:g.growth.clears.length}
              pendingCopy=g
            }
          }
          if(id==='confirmCopy'&&pendingCopy){
            const entry=await store.addCopy(pendingCopy)
            pendingCopy=undefined;ui.copyPreview=undefined
            return await open(mode,false,entry.lap,undefined,entry.id)
          }
        }catch(e){
          notice(id==='previewCopy'?(e instanceof Error&&e.message==='SIZE'?'文件太大':'请选本档的有效备份'):'保存失败，原档仍保留')
        }finally{refresh()}
        return
      }
    }
    if(ui.panel==='cove'&&id==='visitLeaf-'+m.cove.stories.findIndex((s,i)=>m.total>=(i+1)*6&&s.length<3))return go('postcard',id.slice(-1))
    if(id.startsWith('card-'))return go('postcard',id.slice(5))
    if(id==='relive'){ui.tab=1;ui.missed=undefined;ui.fx=undefined;return}
    if((id.startsWith('find-')||id.startsWith('scene-'))&&ui.panel==='postcard'){
      const area=Number(ui.focus),option=id.split('-')[1]
      if(chapters[area].icons[ui.tab?ui.tab-1:m.cove.stories[area].length]!==option){
        ui.missed=option;ui.lastMiss=Date.now();tone('wrong');return
      }
      if(ui.tab){
        ui.tab=(ui.tab+1)%4;ui.missed=undefined;gate=Date.now()+132
        if(!ui.reduced)ui.fx={type:'cove',start:Date.now()}
        tone(ui.tab?'bubble':'join');return
      }
      return send('cove',{area,key:'find',option})
    }
    if(id==='findR1'){go('dispatch');return go('casefile','R1')}
    if(id==='go-races'&&ui.panel==='postcard'&&ui.stack.at(-1)?.panel==='cove'){
      ui.tab=0
      return show('races')
    }
    if(id==='go-charms')return go('charms',ui.focus,m.cove.wear??Math.max(0,m.cove.runs.findIndex(r=>r.records.length)))
    if(ui.panel==='charms'){
      if(id.startsWith('charm-')){ui.tab=Number(id.slice(6));tone('bubble');return}
      if(id==='fasten')return send('cove',{area:ui.tab,key:'wear'})
    }
    if(id.startsWith('courses-'))return go('courses',id.slice(8))
    if(ui.panel==='courses'&&id.startsWith('course-'))return send('cove',{area:Number(ui.focus),key:'course',option:id.slice(7)})
    if(id.startsWith('river-'))return go('river',id.slice(6))
    if(ui.panel==='river'){
      const area=Number(ui.focus)
      if(id==='retryRiver'){ui.tab=1;return}
      if(id==='keepRiver'){ui.tab=0;return}
      if(id==='restartRiver'){ui.tab=0;return send('cove',{area,key:'again'})}
      if(id.startsWith('tile-')&&Number(id.split('-')[1])===m.cove.runs[area].path.length)
        return send('cove',{area,key:'sail',option:id.split('-')[2]})
      if(id.startsWith('lane-'))return send('cove',{area,key:'sail',option:id.slice(5)})
      const run=m.cove.runs[area]
      if(id==='nextCourse'||id==='resetRoute'&&run.records[run.lap%6])return send('cove',{area,key:'next'})
      if(id==='resetRoute'||id==='sameRoute')return send('cove',{area,key:'again'})
      if(id==='wearRoute')return send('cove',{area,key:'wear'})
    }
    if(id==='leavePet')return send('cancelInvite')
    if(id.startsWith('practice-F')){
      ui.missed=undefined
      return go('rehearsal',id.slice(9),ui.tab)
    }
    if(ui.panel==='discovery'){
      const sites=m.habitats,site=sites.find(a=>a.family===ui.focus)
      if(!site)return close()
      if(id==='nextTrail'){
        ui.focus=sites[(sites.indexOf(site)+1)%sites.length].family
        ui.fx=undefined;ui.missed=undefined;ui.demoAt=undefined;return
      }
      if(id.startsWith('trace-')){
        const key=id.slice(6)
        if(key===site.path[site.found.length])return send('trace',{family:site.family,key})
        ui.missed=key;ui.lastMiss=Date.now();tone('wrong');return
      }
    }
    if(id==='raceAgain'&&m.again74)return send('claim',{node:m.stage.node,key:'race74',option:state.activity.id})
    if(id==='firstMate'&&m.joined)return send('claim',{family:m.stage.family,node:m.stage.node})
    if(id==='crew'&&ui.grown&&m.screen==='crew'){ui.grown=undefined;ui.fx=undefined;return}
    if(id.startsWith('samplePath-'))id='sample-'+id.slice(11)
    if(id.startsWith('sample-')||id==='trySkill'){
      const pet=id==='trySkill'?(ui.grown??m.evolved?.id):id.slice(7)
      const member=m.roster.find(a=>a.id===pet)
      if(pet&&(member||m.screen==='starter'&&rules.starters.includes(pet))){
        ui.demoAt=Date.now()
        return go('trial',pet,member?.form??1)
      }
      return
    }
    if(ui.panel==='trial'&&id.startsWith('compare-')){
      const j=Number(id.slice(8))
      const shot=ui.practiceShot
      ui.practiceShot=shot&&j>=2?practiceAim(chosenPath(ui),j,shot.j,shot.far):undefined
      ui.bouncing=undefined
      if(m.screen==='starter')ui.focus=rules.starters[j-1]
      else ui.tab=j
      ui.demoAt=Date.now();tone('relay');return
    }
    if(id==='trialCast'&&ui.panel==='trial'){
      ui.demoAt=Date.now();tone('burst');dirty=true;return
    }
    if(id==='weave'&&ui.panel==='photo'&&m.allCleared){ui.woven=!ui.reduced||!ui.woven;ui.demoAt=Date.now();dirty=true;tone('chime');return}
    if(id.startsWith('reunion-')&&m.roster.some(a=>a.id===id.slice(8))){
      ui.reunionStep=0;ui.missed=undefined
      return go('reunion',id.slice(8),ui.tab)
    }
    if(id==='playMemory'){ui.reunionStep=0;ui.missed=undefined;return}
    if(id==='haulPet'&&m.meeting?.key==='cast')id='pet-cast'
    if(id.startsWith('pet-')&&ui.panel==='reunion'){
      const index=ui.reunionStep??0
      if(greetings[ui.focus][index]!==id.slice(4)){ui.missed=id.slice(4);tone('wrong');return}
      ui.reunionStep=index+1;ui.demoAt=Date.now();ui.missed=undefined;gate=Date.now()+200
      tone(greetings[ui.focus].length===index+1?'join':'bubble');return
    }
    if(id.startsWith('pet-')){
      const key=id.slice(4),family=m.meeting?.id??ui.focus
      const expected=m.meeting?m.meeting.key:drills[family][Number(m.pets.drill===family)]
      if(key!==expected){ui.missed=key;tone('wrong');return}
      return send(m.meeting?'befriend':'rehearse',{family,key})
    }
    if(id.startsWith('peek-')){
      if(id!=='peek-'+m.pets.at%3){ui.missed=id;tone('bubble');return}
      ui.demo=true;ui.missed=undefined;tone('join');gate=Date.now()+200;return
    }
    if(id==='offer'||id==='storeCrown'||id==='wearCrown')
      return send('garland',{family:'F04',key:id==='offer'?'give':id==='wearCrown'?'wear':'keep'})
    if(id==='waveCrab'||id==='waveCrabAgain'){
      ui.lastMiss=Date.now();tone('join');return
    }
    if(id==='pullHome'||id==='pullRoot'){
      ui.demo=true;ui.lastMiss=Date.now();gate=Date.now()+220;tone('win');return
    }
    if(id==='againRoot'){ui.demo=false;ui.demoAt=Date.now();return}
    if(id==='moor')return send('moor')
    if(id==='practiceDemo'){ui.demo=false;ui.marks=[];ui.missed=undefined;return go('practiceDemo')}
    if(id.startsWith('try-')){ui.missed=id.slice(4);ui.demo=id==='try-3';tone(ui.demo?'win':'wrong');return}
    if(id.startsWith('pair-')){
      const n=Number(id.slice(5)),marks=ui.marks??=[]
      if(marks.includes(n))marks.splice(marks.indexOf(n),1)
      else marks.push(n)
      savePaper();dirty=true;return
    }
    if(id.startsWith('mark-')){
      const n=Number(id.slice(5)),marks=ui.marks??=[]
      if(!marks.includes(n)){marks.push(n);ui.markAt=Date.now();savePaper()}
      return
    }
    if(id==='listen'){
      if(!host.read?.(countTitle(m.lesson?.title??m.task?.prompt??''))){ui.voice=false;notice('本机没有中文语音')}
      return
    }
    if(id==='lessonPause')return go('bookmark')
    if(id==='take'||id==='reset')return go('permit',id)
    if(id==='go-scope'){
      scopeBefore=ui.plan;dirtyBefore=!!ui.dirtyPlan
      ui.plan={...ui.plan!,points:[...ui.plan!.points],learned:[...ui.plan!.learned]}
      return go('scope')
    }
    if(id==='stageScope'){scopeBefore=undefined;return close()}
    if(id==='applyPlan')return send('settings',{key:'configure',preferences:ui.plan})
    if(id==='restoreRange'){
      if(ui.panel==='family')ui.tab=1
      ui.plan!.points=m.details.map(a=>a.id);ui.plan!.level=3
      return updatePlan()
    }
    if(id==='restoreBook'){
      ui.resetRange=!ui.resetRange;return reviewBook(ui.focus)
    }
    if(id==='unqueue')return send('settings',{key:'unqueue'})
    if(id==='go-family'){startPlan();return go('family')}
    if(ui.panel==='trail'&&/^review-[0-2]$/.test(id)){
      const row=Number(id.slice(7))
      ui.reviewRow=ui.reviewRow===row?undefined:row
      return
    }
    if(id.startsWith('page-')||id.startsWith('prev-')){ui.changeGoal=false;ui.crewFocus=undefined;ui.reviewRow=undefined;ui.grown=undefined;ui.dress=undefined;ui.refund=false;ui.tab=Number(id.slice(5));return}
    if(id==='stay-training'){host.pref('training-v07','1');return home()}
    if(id==='keep-book')return send('settings',{key:'enroll',point:m.boardingBook?.id??'demo',option:'keep'})
    if(id.startsWith('placement-'))return go('placement',id.slice(10))
    if(id.startsWith('startAt-')){ui.option=id.slice(8);reviewBook(ui.focus);return close()}
    if(id==='books'){
      ui.group=shelfFor(m.scheduled??m.library)
      ui.subject=(m.scheduled??m.library)?.subject??'M'
      if(ui.panel==='family'){
        if(ui.stack.at(-1)?.panel==='shelves')return close()
        return go('shelves')
      }
      return go('permit','library')
    }
    if(id.startsWith('unlock-')){
      const mission=m.quests.find(item=>item.id===id.slice(7))
      if(mission?.pet&&!m.roster.some(a=>a.id===mission.pet))return go('detail',mission.pet)
      if(mission?.elite&&m.allCleared&&!m.earned.includes('R'+mission.id[1]))return go('casefile','R'+mission.id[1])
      if(mission?.id[1]==='2'&&m.squad.length<2&&m.total>=12)return go('book')
      return home()
    }
    if(id==='go-permit'||id==='go-permit-empty')return go('permit','family')
    if(ui.panel==='shelves'&&id.startsWith('stage-')){
      ui.group=id.slice(6)
      ui.subject=shelf(ui.group,ui.subject).selected
      return
    }
    if(ui.panel==='shelves'&&id.startsWith('books-')){ui.subject=id.slice(6);return}
    if(id.startsWith('jobs-'))return go('jobs',id.slice(5))
    if(id.startsWith('inspect-')&&['jobs','regatta'].includes(ui.panel))return go('casefile',id.slice(8))
    if(id.startsWith('train-'))return send('train',{family:ui.focus,key:id.slice(6)})
    if(id.startsWith('embark-'))return send('mission',{key:id.slice(7)})
    if(id.startsWith('readcourse-')){
      const book=id.slice(11)
      if(ui.panel!=='shelves'||!shelf(ui.group??'M',ui.subject).books.some(b=>b.id===book))return
      ui.option='keep';ui.resetRange=false;reviewBook(book)
      return go('contents',book)
    }
    if(ui.panel==='contents'&&ui.bookSample&&ui.preview?.later&&(id==='example-now'||id==='example-next')){
      ui.laterExample=id==='example-next'
      return
    }
    if(ui.panel==='contents'&&id==='select-'+ui.focus)return send('settings',{key:'chooseBook',point:id.slice(7),option:ui.option,restore:!!ui.resetRange})
    if(id==='go-mistakes')return go('mistakes',m.mistakes[0]?.first??'wrong')
    if(ui.panel==='mistakes'&&(id==='review-help'||id==='review-wrong')){
      ui.focus=id.slice(7);ui.tab=0;return
    }
    if(id==='go-calendar')return go('calendar',m.day)
    if(id.startsWith('go-'))return go(id.slice(3) as Panel,ui.focus,id==='go-work'?Math.max(0,m.roster.findIndex(a=>a.id===ui.focus)):0)
    if(id==='lessonGuide'&&m.lesson?.level)return go('guide',m.lesson.point)
    if(id==='hub'||id==='photo'||id==='guide')return go(id)
    if(id==='home')return home()
    if(id==='closePhoto')return close()
    if(id.startsWith('adult-')){
      const protect=ui.focus==='reset'||ui.focus==='take'
      if(id!==(protect?'adult-73':'adult-94'))return notice('请再算一次')
      if(ui.focus==='take')return open(mode,true,requested)
      if(ui.focus==='reset')return show('reset')
      if(ui.focus==='recover'&&ui.recovery){
        close()
        return go('copies')
      }
      startPlan()
      ui.tab=0
      show(ui.focus==='library'?'shelves':'family')
      return
    }
    if(id.startsWith('letter-'))return go('letter',id.slice(7))
    if(id.startsWith('memory-')||id.startsWith('souvenir-'))return go('memoryPage',id.split('-')[1],Number(id.startsWith('souvenir')))
    if(id.startsWith('detail-'))return go('detail',id.slice(7))
    if(id.startsWith('study-')){
      if(['trends','report'].includes(ui.panel))home()
      return go('challenge',id.slice(6))
    }
    if(id.startsWith('tagFor-'))return go('tag',id.slice(7))
    if(id.startsWith('scope-')||id.startsWith('know-')){
      const [key,point]=id.split('-')
      const d=ui.plan!,arr=key==='scope'?d.points:d.learned
      if(arr.includes(point))arr.splice(arr.indexOf(point),1)
      else arr.push(point)
      d.learned=d.learned.filter(a=>d.points.includes(a))
      return updatePlan()
    }
    if(id==='set-target')return send('settings',{key:'target',point:ui.focus})
    if(id.startsWith('set-')){
      const d=ui.plan!
      if(id==='set-level')d.level=d.level%3+1
      if(id==='set-rest')d.minutes=d.minutes%15+5
      if(id==='set-check')d.check=!d.check
      if(id==='set-permits')d.permits=!d.permits
      return updatePlan()
    }
    if(id.startsWith('tag-'))return send('tag',{point:ui.focus,key:reasons[Number(id.slice(4))]})
    if(id.startsWith('pin-')){
      const [,key,point]=id.split('-')
      return send('pin',{family:m.roster[ui.tab].id,key,point})
    }
    if(id==='confirmDay'){
      if(ui.focus!==m.day){ui.focus=m.day;notice('设备日期有变化，请重新核对。');return}
      return send('settings',{key:'calendar',point:ui.focus})
    }
    if(id.startsWith('pace-')){ui.plan!.pace=Number(id.slice(5));updatePlan();return close()}
    if(id.startsWith('redo-')){
      if(ui.stack.some(a=>a.panel==='family'))home()
      return send('lesson',{key:'revisit',point:id.slice(5)})
    }
    if(id==='nextPractice'&&m.pickToday){
      const a=m.pickToday
      const key=a.tasks.includes('mail')?'mail':a.blocked&&a.tasks.includes('practice')?'practice':a.needs&&a.tasks.includes('remedy')?'remedy':a.tasks.includes('transfer')?'transfer':a.tasks.includes('practice')?'practice':a.tasks[0]
      return send('lesson',{point:a.id,key})
    }
    if(ui.panel==='trends'&&id==='reportPractice'){
      const point=m.trends.next?.point
      if(point&&!m.locked&&!m.hold&&m.screen==='map'&&m.details.some(t=>t.id===point&&t.allowed&&t.tasks.includes('practice')))
        return m.reportRedo?send('lesson',{point:m.reportRedo,key:'revisit'}):send('lesson',{point,key:'practice'})
      return
    }
    if(id.startsWith('trail-'))return go('trail',id.slice(6))
    if(id.startsWith('learn-'))return send('lesson',{point:id==='learn-retry'?m.follow:ui.focus,key:id.slice(6)})
    if(id==='leaveLesson'||id==='lessonHint')return send(id)
    if(id.startsWith('studyPick-'))return send('lessonPick',{option:id.slice(10)})
    if(id.startsWith('area-'))return send('travel',{area:Number(id.slice(5))})
    if(id.startsWith('equip-'))return send('equip',{key:id.slice(6)})
    if(id.startsWith('net-'))return requestWeek(id.slice(4) as Order['op'])
    if(id.startsWith('move-'))return requestWeek('move',id.slice(5))
    if(id.startsWith('adopt-'))return send('adopt',{family:id.slice(6)})
    if(id.startsWith('crewFocus-')&&ui.panel==='play'&&m.screen==='crew'){
      const target=id.slice(10)
      if(m.roster.some(a=>a.id===target)){ui.crewFocus=target;ui.grown=undefined;tone('bubble');refresh()}
      return
    }
    if(id.startsWith('seat-'))return go('lineup',id.slice(5))
    if(id.startsWith('lead-')){
      const family=id.slice(5)
      if(!m.squad.some(v=>v.id===family))return go('lineup',family)
      return send('exchange',{family,key:m.squad[0].id})
    }
    if(id.startsWith('replace-'))return send('exchange',{family:ui.focus,key:id.slice(8)})
    if(id.startsWith('conduct-')||id.startsWith('guide-')){
      const key=id.split('-')[1]
      if(m.guideBoat===key){ui.dress=undefined;return}
      return send('conduct',{key})
    }
    if(id==='night')return send('sail',{node:'1-6',option:'night'})
    if(m.skyPort&&m.screen==='story'&&ui.panel==='play'){
      if(id==='skyWind'&&m.skyPort.sail.laps>=6){
        ui.skyRing='now';ui.skyPage=undefined;ui.skyTrial=undefined;ui.skySwap=undefined;refresh();tone('chime');return
      }
      if(id==='skyHistory'&&ui.skyRing&&m.skyPort.sail.ring?.last){
        ui.skyRing=ui.skyRing==='now'?'last':'now';refresh();tone('tap');return
      }
      if(id==='skyBack'&&ui.skyRing){ui.skyRing=undefined;refresh();tone('tap');return}
      if(id==='skyTrial'||id==='skyUndo'||id==='skyOne'||id==='skyTwo'){
        const last=ui.skyTrial
        const path=id==='skyTrial'?'':last===undefined?undefined:id==='skyUndo'?last.slice(0,-1):last+(id==='skyOne'?1:2)
        if(path!==undefined&&chartCourse(m.skyPort.course,path)){
          ui.skySwap=undefined;ui.skyAtlas=false;ui.skyPage=undefined;ui.skyRing=undefined;ui.skyTrial=path;refresh();tone('tap')
        }
        return
      }
      if(id.startsWith('skyPage-')&&ui.skyAtlas){
        const page=Number(id.slice(8))
        if(Number.isInteger(page)&&page>=0&&page*3<(m.skyPort.sail.sky?.album.length??0)){
          ui.skyPage=page;refresh();tone('chime')
        }
        return
      }
      if(id==='skyBack'&&ui.skyPage!==undefined){ui.skyPage=undefined;refresh();tone('tap');return}
      if(id==='skyBack'||id==='skyBook'){
        ui.skySwap=undefined;ui.skyTrial=undefined;ui.skyPage=undefined;ui.skyAtlas=id==='skyBook';refresh();tone('tap');return
      }
      if(id.startsWith('skySeat-')||id.startsWith('skyJoin-')){
        const pet=id.slice(8),swap=ui.skySwap
        if(!m.roster.some(v=>v.id===pet))return
        const seat=m.party.some(v=>v.id===pet)
        if(seat!==id.startsWith('skySeat-'))return
        if(swap&&seat!==m.party.some(v=>v.id===swap))
          return send('exchange',{node:m.stage.node,option:'sky76',key:seat?pet:swap,family:seat?swap:pet})
        ui.skySwap=swap===pet?undefined:pet;refresh();tone('tap');return
      }
    }
    if(id==='bringGuest'&&m.guest){ui.bringGuest=!ui.bringGuest;return}
    if((id==='landGuest'||id==='land'&&m.stage.node==='1-2'&&m.guest?.pet==='F04')&&m.guest)return send('land',{family:m.guest.pet})
    if(id==='land-coast'||id==='land'&&ui.bringGuest)return send('land',{
      ...id==='land-coast'?{key:'coast'}:{},...m.guest&&ui.bringGuest?{family:m.guest.pet}:{}})
    if(id==='carry-letter')return send('signal',{key:'carry'})
    if(id==='signal')return send('signal')
    if(id.startsWith('race-')){
      const [,key,option]=id.split('-')
      return send('sail',{node:'1-6',key,option})
    }
    if(id.startsWith('evolve-')){
      if(ui.panel==='rehearsal')return show('transform')
      return go('transform',id.slice(7),ui.tab)
    }
    if(id.startsWith('grow-'))return send('evolve',{family:id.slice(5),key:'aboard',option:chosenPath(ui),action:m.roster.find(a=>a.id===id.slice(5))?.form})
    if(id.startsWith('tryOn-')){ui.dress=id.slice(6);ui.refund=false;tone('bubble');return}
    if(id==='takeOff'){ui.dress=undefined;ui.refund=false;return}
    if(id==='returnItem'){ui.refund=true;return}
    if(id==='keepItem'){ui.refund=false;return}
    if(id==='giveBack'&&ui.refund)return send('refund',{key:ui.dress})
    if(id.startsWith('buy-'))return send('buy',{key:id.slice(4)})
    if(id.startsWith('dest-'))return send('sail',{node:id.slice(5)})
    if(id.startsWith('sail-'))return send('sail',{node:id.slice(5)})
    if(id==='flagResume')return send('resume')
    if(id==='skipCheck')return send('stopCheck')
    if(id==='charge'||id==='wick'||id==='wick-rope'){if(!firstBurst(m))return send('charge');return}
    if(id==='light-rope'||id==='burst-rope')return send('attack',{skill:id==='light-rope'?'light':'burst'})
    if(id==='guideMove'&&ui.panel==='help'&&m.reef?.current){
      home();ui.compass=true;return
    }
    if(id==='compass'){ui.compass=!ui.compass;dirty=true;return}
    if(id==='land-B')return send('land',{key:'B'})
    if(id.startsWith('float-'))return send('secure',{key:id.slice(6),option:'float'})
    if(id==='brace')return send('attack',{skill:'guard'})
    if(id.startsWith('steady-'))return send('secure',{key:id.slice(7),option:'steady'})
    if(id.startsWith('lift-'))return send('secure',{key:id.slice(5)})
    if(id.startsWith('secure-')){
      if(hasMechanismChoice(m.reef))return
      ui.tension=pull
      try{await send('secure',{key:id.slice(7)})}finally{ui.tension=undefined}
      return
    }
    if(id==='friend'||id==='catchMeter')return send('invite')
    if((id==='drill-light'||id==='drill-guard')&&m.phase==='lost'&&m.missedCrest){
      ui.waveDrill=id==='drill-guard'?'guard':'light'
      tone(ui.waveDrill==='guard'?'guard':'wrong')
      return
    }
    if(id.startsWith('practice-')){
      await send('begin',{node:state.activity.node})
      if(ui.panel==='play'&&state.activity.phase==='choose')return send('attack',{skill:id.slice(9) as Skill})
      return
    }
    if(id==='startLap'){
      if(ui.panel==='lapCheck'&&ui.cloud&&host.account?.branch){
        ui.busy=true
        try{ui.branchError=await host.account.branch()}
        finally{ui.busy=false;refresh()}
        return
      }
      if(ui.panel==='lapCheck'&&ui.trial){
        const next=freshAdventure(state,today())
        ui.furthest=1;ui.chapter=undefined;store=memory()
        return open(mode,false,next.lap,next)
      }
      if(ui.panel==='lapCheck'&&m.canReplay&&m.lap>=(ui.furthest??1))
        return open(mode,false,m.lap+1,newLap(state,today()))
      return
    }
    if(id==='newLap'||id==='nextLap'||id==='prevLap'){
      const lap=m.lap+(id==='prevLap'?-1:1)
      if(lap<(ui.minLap??1))return
      if(lap>(ui.furthest??1)){
        if(id==='newLap'&&m.canReplay&&ui.panel!=='lapCheck')go('lapCheck')
        return
      }
      return open(mode,false,lap)
    }
    if(id==='showPath'){ui.demoAt=Date.now();ui.replay=!ui.replay;ui.missed=undefined;return}
    if(id.startsWith('knot-'))return send('knot',{key:id.slice(5)})
    if(['start','land','giveUp','claim','resume','harbor','crew','shop','ending'].includes(id))return send(id as Operation)
    if(id.startsWith('mode-'))return open(id.slice(5) as Profile)
    if(id.startsWith('option-'))return send('pick',{option:id.slice(7)})
    if(m.lines?.twin&&m.reply&&ui.panel==='play'&&id.startsWith('twin75-')){
      const aim=ui.twinAim
      const slot=m.lines.paths.find(x=>id==='twin75-'+m.player.id+'-'+(aim??'x')+'-'+x.start)
      if(!slot)return
      if(aim===undefined||aim===slot.start){
        ui.twinAim=aim===undefined?slot.start:undefined
        tone('relay')
        return
      }
      return send('attack',{key:'twin75',action:2,family:m.player.id,option:String(aim)+slot.start})
    }
    if(id.startsWith('prism73-')&&ui.panel==='play'&&m.reply&&m.lines&&!m.lines.twin){
      const lane=m.lines.paths.find(x=>id==='prism73-'+m.player.id+'-'+x.start)
      if(lane)return send('attack',{key:'prism73',action:2,family:m.player.id,option:String(lane.start)})
      return
    }
    if(id.startsWith('read71-')&&ui.panel==='play'&&m.reply){
      const pick=m.options.find(q=>id==='read71-'+(m.round-1)+'-'+m.player.id+'-'+q.skill)
      if(pick)return send('attack',{key:'read71',action:m.round-1,family:m.player.id,skill:pick.skill})
      return
    }
    if(id.startsWith('lead70-')&&ui.panel==='play'){
      const hand=m.openings.find(v=>v.id===id)
      if(hand)return send('attack',{key:'pair70',action:state.activity.roundsDone,family:hand.second?hand.mate:hand.lead,skill:hand.second?hand.reply:hand.skill})
      return
    }
    if(id.startsWith('entry74-')&&ui.panel==='play'&&m.race&&m.sea&&m.canSwap){
      const family=id.slice(8)
      if(m.formation&&family!==m.player.id&&m.party.some(q=>q.id===family)&&awaitingStroke(m,family))return send('switch',{family})
      return
    }
    if(ui.panel==='play'&&ui.standIn){
      const pick=ui.standIn
      if(id==='takeMate-'+pick+'-'+m.round&&duelPreview(ui)>=0)return send('switch',{family:pick})
      if(id==='cancelMate'||id==='cancelMateBack'||id==='back'){ui.standIn=undefined;refresh();return}
      if(['light','guard','burst','signal'].includes(id))return
    }
    if(ui.panel==='play'&&!m.reselect&&!m.reply&&(id.startsWith('swap-')||id.startsWith('quickCrew-'))){
      const at=duelPreview({...ui,standIn:undefined,pressed:id})
      if(at>=0){
        const f=m.party[at].id
        ui.standIn=ui.standIn===f?undefined:f
        tone('bubble');refresh();return
      }
    }
    if(id.startsWith('quickCrew-')&&ui.panel==='play'&&m.crew&&m.canSwap)return send('switch',{family:id.slice(10)})
    if(id.startsWith('swap-'))return send('switch',{family:id.slice(5)})
    if(['light','guard','burst'].includes(id))return send('attack',{skill:id as Skill})
    switch(id){
      case 'sound':
        ui.muted=!ui.muted;if(ui.muted){host.hush?.();host.read?.('')}host.pref('muted',ui.muted?'1':'0');tone('tap')
        if(ui.panel==='play')notice(ui.muted?'声音已关闭':'声音已开启')
        break
      case 'motion': ui.reduced=!ui.reduced;host.pref('reduced',ui.reduced?'1':'0');break
      case 'close':
      case 'back': if(ui.panel==='error')home();else close();break
      case 'summary':go('journal');break
      case 'pearl':ui.moved=Math.min(2,ui.moved+1);tone('bubble');break
      case 'invite':return send('invite')
      case 'cancel':return send('cancelInvite')
      case 'hint':return send('hint')
      case 'again':return send('begin',{node:state.activity.node})
      case 'doRestart':return send('restart')
      case 'doReset':{
        return commit(resetProfile(state,today()),'reset')
      }
      case 'reopen':return open(mode,false,requested)
      case 'backToLap':return open(mode,false,state.lap??1)
      case 'memory':ui.temporary=true;ui.furthest=1;store=memory();return open(mode)
      case 'retry':return retry?.()
    }
  }
  function draw(force=false){
    if(!visible||!ready)return
    const now=Date.now()
    const elapsed=Math.max(0,now-lastFrame)
    if(now<lastFrame){clock.reset();gate=0;ui.fx=undefined;ui.tails=undefined;ui.motion=null;dirty=true}
    // A forced fourth stroke has no selection. Continue only from the saved
    // position and the foreground frame, never from a delayed input callback.
    const m=ui.model
    if(ui.panel==='play'&&!ui.chapter&&!ui.busy&&!ui.rest&&!origin&&m.reply?.again&&
      !m.task&&!m.bow?.held&&m.round===4&&now>=gate&&now-ui.since>=(ui.reduced?120:520)){
      void send('attack',{key:'read71',action:3,family:m.player.id,skill:'light'})
      return
    }
    if(!clock.paint(now,force||dirty,animated(ui,now)))return
    if(ui.tails?.length)ui.tails=ui.tails.filter(v=>!ui.reduced&&now-v.at<370)
    view.lean=clock.lean||!!ui.model.task||ui.reduced
    const interactive=['lampNight','voyageReplay','crewStories','starBench','starNest','starEgg','cup','fair','arena','paints','partners','wild','compare','field','recap','shore','toolTest','freight','sky','wings','twinBook','twins','ledger','pennants','sandbox','homeward','bannerBook','coatRoom','tideRoom','breakers','salvage','cove','charms','courses','races','postcard','river','discovery','trial','rehearsal','reunion','flowers','roots','transform'].includes(ui.panel)||ui.panel==='photo'&&!!ui.woven&&now-(ui.demoAt??0)<2050
    const playing=interactive||['play','lesson','weekly','guide'].includes(ui.panel)
    if(playing&&!ui.busy)active+=Math.min(200,elapsed)
    if(!ui.busy&&!ui.rest&&active>=ui.model.minutes*60000&&playing){
      restUntil=now+rules.study.breakSeconds*1000
      active=0;afterRest=ui.panel;show('rest')
    }
    if(ui.panel==='rest'){
      ui.rest=Math.max(0,Math.ceil((restUntil-now)/1000))
      if(!ui.rest){show(afterRest);if(afterRest==='play')go('pause')}
    }
    if(ui.slide){
      dirty=true
      if(now-ui.slide.start>=175)ui.slide=undefined
    }
    if(ui.fx&&(ui.reduced||now-ui.fx.start>1700)){ui.fx=undefined;dirty=true}
    if(ui.motion&&(ui.reduced||now-ui.motion.start>1080)){ui.motion=null;dirty=true}
    if(ui.toast && now>=noticeUntil){ui.toast='';dirty=true}
    lastFrame=now
    // Publish paint, hit targets and the browser's keyboard controls from the same frame.
    const gated=now<gate
    if(ui.gated!==gated){ui.gated=gated;dirty=true}
    // One glint on opening a picture. Looking at a picture is not play time.
    if(ui.photoAt!==undefined&&(ui.panel!=='photo'||ui.reduced||now-ui.photoAt>=4260||now<ui.photoAt)){
      ui.photoAt=undefined;dirty=true
    }
    if(!dirty&&!force&&(ui.reduced||ui.panel!=='play'&&!interactive&&!ui.fx&&ui.photoAt===undefined)&&ui.panel!=='rest')return
    const area=host.fit?.(ui)
    if(area&&(area.w!==w||area.h!==h)){w=area.w;h=area.h;cancel()}
    render(view,ui,w,h,now)
    if(ui.gated||ui.busy)for(const b of view.buttons)b.disabled=true
    host.buttons?.(view,ui)
    clock.sample(Date.now()-now)
    dirty=false
  }
  let origin:{x:number;y:number;peak:number;key?:string;issue?:number}|null=null
  function down(x:number,y:number){
    if(!ready||!visible||ui.busy||Date.now()<gate||origin)return
    // The first frame after the deadline can arrive later than a fresh touch.
    // Repaint the current targets once. Never replay an earlier touch.
    if(ui.gated)draw(true)
    if(ui.gated||ui.busy||ui.rest)return
    ui.pressed=view.hit(x,y)?.id??'';origin={x,y,key:ui.pressed,peak:0,issue:(ui.model.lesson??ui.model.task)?.issue};dirty=true
    if(ui.panel==='breakers'&&/^relic-[1-4]$/.test(ui.pressed)){
      const area=Number(ui.focus),run=ui.model.homeward.ports[area]?.run
      ui.relicDrag={x,y,tool:Number(ui.pressed.at(-1)),rev:state.rev,area,action:run?run.log.length/3:0,moving:false}
    }
  }
  function pulling(key?:string){
    return (key==='secure-rope'||key==='secure-bubble'||key==='secure-anchor'||key==='secure-bridge')&&
      ui.panel==='play'&&!hasMechanismChoice(ui.model.reef)&&key==='secure-'+ui.model.reef?.ready
  }
  function move(x:number,y:number) {
    if(origin?.key?.startsWith('rail-')){
      const b=view.hit(x,y),desk=ui.model.lesson??ui.model.task
      const value=b?.id===origin.key&&desk?.work&&desk.issue===origin.issue?
        railValue(b.id,ui.draft??'',keyLimits(desk.ref?.book).signed,(x-b.x)/b.w):undefined
      ui.bead=desk&&value!==undefined?{issue:desk.issue,value}:undefined
      dirty=true
    }
    if(origin&&pulling(origin.key)){
      const peak=pullDistance(origin.peak,x-origin.x,y-origin.y,x>=0&&x<w&&y>=0&&y<h)
      if(peak===null){cancel();return}
      origin.peak=peak
      ui.tension=Math.max(0,Math.min(1,(y-origin.y)/46))
      dirty=true
    }
    if(origin?.key?.startsWith('pad-')&&boardKit()?.type==='blocks'&&Math.hypot(x-origin.x,y-origin.y)>9){
      const from=Number(origin.key.slice(9))
      if(origin.key==='pad-tray'||ui.sketch?.cells.includes(from)){
        ui.blockDrag={x,y,from:origin.key==='pad-tray'?undefined:from}
        ui.pressed='';dirty=true
      }
    }
    if(ui.relicDrag&&origin&&Math.hypot(x-origin.x,y-origin.y)>14){
      ui.relicDrag.x=x;ui.relicDrag.y=y;ui.relicDrag.moving=true
      ui.pressed='';dirty=true
    }
    if(origin?.key==='pullHome'&&ui.panel==='roots'){ui.dragX=x;dirty=true}
    const b=view.hit(x,y)?.id??''
    if(origin && (Math.abs(origin.x-x)>14 || Math.abs(origin.y-y)>14)){
      if(!ui.castingMate&&origin.key?.startsWith('quickCrew-')&&ui.model.reselect&&ui.model.sea&&
        ui.model.round<=2&&!ui.standIn&&duelPreview({...ui,pressed:origin.key})>=0){
        ui.castingMate={id:origin.key,rev:state.rev};dirty=true
      }
      ui.pressed=''
    }
    if(ui.hover!==b){ui.hover=b;dirty=true}
  }
  function cancel(){ui.castingMate=undefined;ui.bead=undefined;ui.relicDrag=undefined;ui.blockDrag=undefined;ui.tension=undefined;ui.dragX=undefined;origin=null;ui.pressed='';ui.hover='';dirty=true}
  function up(x:number,y:number){
    const id=ui.pressed,originKey=origin?.key,ox=origin?.x??x,oy=origin?.y??y
    const issue=origin?.issue,peak=origin?.peak??0,drag=ui.blockDrag,tool=ui.relicDrag
    const mate=ui.castingMate
    cancel()
    if(mate){
      const to=view.hit(x,y)
      if(to&&['light','guard','burst'].includes(to.id)&&y-oy>=42&&x>=to.x+3&&x<=to.x+to.w-3&&y>=to.y+3&&y<=to.y+to.h-3)
        void input(to.id,0,{mate})
    }else if(originKey?.startsWith('rail-')){
      const b=view.hit(x,y)
      if(b?.id===originKey)void input(originKey,0,{ratio:(x-b.x)/b.w,issue})
    }else if(tool&&(tool.moving||Math.hypot(x-ox,y-oy)>14)){
      const to=view.hit(x,y)?.id
      if(ui.panel==='breakers'&&tool.rev===state.rev&&tool.area===Number(ui.focus)&&
        to?.startsWith('crystal-'+tool.action+'-')&&view.buttons.some(b=>b.id===originKey&&!b.disabled))
        void input(to,0,{tool:tool.tool})
    }
    else if(drag||originKey?.startsWith('pad-')&&Math.hypot(x-ox,y-oy)>9){
      const to=view.hit(x,y)?.id
      if(drag&&to?.startsWith('pad-cell-'))void input(to,0,drag)
    }
    else if(originKey&&pulling(originKey)){
      const amount=releasePull(peak,x-ox,y-oy,x>=0&&x<w&&y>=0&&y<h,view.hit(x,y)?.id===originKey)
      if(amount!==null)void input(originKey,amount)
    }
    else if(id&&id===view.hit(x,y)?.id)void input(id)
    else if(originKey==='pullHome'&&x>w/2&&Math.abs(y-oy)<100)void input(originKey)
    else if((originKey?.startsWith('pet-')||originKey==='offer')&&oy-y>36&&Math.abs(x-w/2)<w*.38)void input(originKey)
    else if(originKey?.startsWith('place-')&&Math.hypot(x-ox,y-oy)>14){
      const b=view.buttons.find(b=>b.id===originKey)
      if(!b)return
      const draft=ui.draft??''
      const selected=draft.includes(originKey.at(-1)!)
      const cards=view.buttons.filter(v=>v.id.startsWith('place-'))
      const left=Math.min(...cards.map(v=>v.x))
      const unit=b.h/54
      if(x<left||x>left+3*b.w+12*unit)return
      const pitch=b.w+6*unit,index=Math.floor((x-left)/pitch)
      if(x-left-index*pitch>b.w||index>2)return
      const top=selected?b.y:b.y-60*unit
      if(y>=top&&y<top+b.h)void input(originKey,0,{slot:index})
      else if(selected&&y>=top+60*unit&&y<top+60*unit+b.h)void input(originKey)
    }
    draw(true)
  }
  async function start(){
    await open(mode)
    if((ui.cloud||ui.trial&&!ui.staticHome)&&ui.panel==='play'&&ui.model.screen==='title')await send('start')
  }
  return {start,draw,down,move,up,cancel,input,
    resize(width:number,height:number){w=width;h=height;cancel();draw(true)},
    key(key:string){
      const task=ui.panel==='lesson'?ui.model.lesson:ui.model.task
      if(task?.format==='number'&&/^[\d.-]$/.test(key)){
        if(task.work&&ui.keyDesk!==task.issue){ui.keyDesk=task.issue;draw(true)}
        void input(key==='-'?'negate':'digit-'+key)
      }
      else if(key==='Enter'&&task)void input('submitDraft')
      else if(key==='Enter'&&ui.panel==='play'){
        const primary=view.buttons.find(b=>!b.disabled&&(b.id==='charge'||b.id.startsWith('secure-')&&!hasMechanismChoice(ui.model.reef)))
        if(primary)void input(primary.id)
      }
      else if(key==='Backspace'&&task)void input('erase')
      else if(key==='Escape')void input(['endReview','foldBack','closePhoto','keepItem','takeOff','close','back','leavePet','lessonPause','pause'].find(id=>view.buttons.some(b=>b.id===id))??'')
      else if(/^[1234]$/.test(key)&&ui.panel==='lesson')void input('studyPick-'+'ABCD'[+key-1])
      else if(/^[123]$/.test(key)&&ui.panel==='weekly'&&ui.week?.match?.phase==='ask')void input('move-'+'ABC'[+key-1])
      else if(/^[1234]$/.test(key))void input(ui.model.task?'option-'+'ABCD'[+key-1]:['light','guard','burst','invite'][+key-1])
    },
    hide(){if(!visible)return;visible=false;ui.nocked=undefined;ui.standIn=undefined;ui.nightEdit=undefined;ui.selectTide=false;host.hush?.();cancel();ui.tails=undefined;clock.reset();if(ui.chapter||ui.model.task||ui.model.lesson||ui.panel==='original'||ui.panel==='recap')host.read?.('');pausedAt=Date.now()},
    resume(){
      if(visible)return
      visible=true;lastFrame=Date.now()
      if(pausedAt&&lastFrame-pausedAt>1200&&ui.panel==='play'&&ui.model.screen==='fight'&&
        !ui.model.task&&!ui.chapter&&!ui.busy)go('pause')
      pausedAt=0
      draw(true)
    }
  }
}
