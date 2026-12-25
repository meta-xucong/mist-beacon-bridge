import {greetings,drills} from './domain/companions.ts'
import {editDraft} from './ui/draft.ts'
import {checkContent,courses,profiles,rules,type Profile,type Skill} from './domain/content.ts'
import {command,initial,resetProfile,newLap,type Game,type Operation,type Args} from './domain/model.ts'
import {apply} from './domain/game.ts'
import {memory,today,type Saves} from './platform/save.ts'
import {type Frame,present,type Panel} from './ui/model.ts'
import {Paint,type Images} from './ui/paint.ts'
import {render} from './ui/render.ts'
import {weekClient,type Order,type Transport,type WeeklyClient} from './platform/week.ts'
import {reconcile} from './domain/updates.ts'
import {recordDay} from './domain/study.ts'
import {shelfFor} from './ui/family.ts'
import {preferences,inspectPreferences,inspectBook,reasons} from './domain/school.ts'
import type {Tone} from './platform/chimes.ts'
export type {Tone}
export interface Host {
  context:CanvasRenderingContext2D
  images:Images
  tone:(name:Tone)=>void
  storage:()=>Promise<Saves>
  pref:(key:string,value?:string)=>string
  buttons?:(p:Paint,u:Frame)=>void
  read?:(text:string)=>boolean
  canRead?:()=>boolean
  reduced?:boolean
  week?:Transport
  localWeek?:WeeklyClient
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
  const view=new Paint(host.context,host.images)
  let store:Saves|undefined
  let mode:Profile='island',state:Game=initial(mode,today()),w=390,h=844
  let noticeUntil=0,gate=0,ready=false,visible=true,dirty=true,lastFrame=0,active=0,restUntil=0,pausedAt=0
  let retry:(()=>Promise<void>)|null=null, afterRest:Panel='play'
  const saved=host.pref('voyage-mode')
  if(Object.prototype.hasOwnProperty.call(profiles,saved))mode=saved as Profile
  const ui:Frame={model:present(state),panel:'play',tab:0,focus:'T',stack:[],weekMsg:'',online:!!weekly,pressed:'',hover:'',temporary:false,moved:0,
    muted:host.pref('muted')==='1',reduced:host.pref('reduced')?host.pref('reduced')==='1':!!host.reduced,
    motion:null,toast:'',busy:false,rest:0,since:Date.now()}
  ui.voice=!!host.read
  ui.localWeek=!!host.localWeek
  let scopeBefore:typeof ui.plan,dirtyBefore=false
  function startPlan(){
    ui.plan=preferences(state)
    ui.dirtyPlan=false
    ui.checked=inspectPreferences(state,ui.plan)
  }
  function updatePlan(){
    ui.checked=inspectPreferences(state,ui.plan!)
    if(!ui.checked.check)ui.plan!.check=false
    ui.dirtyPlan=true
  }
  function reviewBook(id:string){
    ui.preview=inspectBook(state,id,ui.option,ui.resetRange)
  }
  function refresh(){dirty=true;ui.pressed='';ui.hover='';ui.busy=false}
  function show(panel:Panel){
    if(ui.panel!==panel){cancel();ui.fx=undefined}
    if(ui.panel==='original'&&panel!=='original')host.read?.('')
    if(panel==='original')ui.voice=!!host.canRead?.()
    if(panel!=='photo')ui.woven=false
    ui.panel=panel;refresh()
  }
  function go(panel:Panel,focus=ui.focus,tab=0){
    ui.stack.push({panel:ui.panel,tab:ui.tab,focus:ui.focus})
    ui.tab=tab;ui.focus=focus;show(panel)
  }
  function home(){
    ui.stack=[];ui.tab=0;ui.plan=undefined;ui.dirtyPlan=false;ui.dress=undefined;ui.missed=undefined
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
  function tone(id:Tone){if(!ui.muted)host.tone(id)}
  function setState(next:Game){
    cancel();ui.fx=undefined
    if(state.activity.issued?.issue!==next.activity.issued?.issue)ui.moved=0
    if(state.activity.issued?.issue!==next.activity.issued?.issue||state.voyage?.school?.card?.issue!==next.voyage?.school?.card?.issue||next.rev===0)ui.marks=[]
    const last=ui.model
    state=next;ui.model=present(state)
    if(last.screen!==ui.model.screen||last.lighting!==ui.model.lighting||next.rev===0)ui.since=Date.now()
    ui.toast='';ui.motion=null;refresh()
  }
  const lapKey=(profile:Profile)=>(courses.length?'course-':'demo-')+profile+'-lap'
  function lastLap(profile:Profile){
    const n=Number(host.pref(lapKey(profile)))
    return !ui.temporary&&Number.isSafeInteger(n)&&n>0?n:1
  }
  let requested=1
  async function open(profile:Profile,force=false,lap=lastLap(profile),seed?:Game){
    ui.lapFailed=ready&&mode===profile&&lap!==(state.lap??1)
    requested=lap
    ui.marks=[];ui.earnedGem=undefined;ui.draft='';mode=profile;ui.week=undefined;ui.weekMsg='';ui.stack=[];ui.tab=0;ui.busy=true;dirty=true
    try{
      store??=await host.storage()
      const result=await store.open(mode,today(),force,lap,seed)
      ui.moved=0
      const current=result.readonly?result.game:reconcile(result.game)
      if(current!==result.game)await store.write(current)
      recordDay(current,today())
      ui.lapFailed=false;ui.compass=false;ui.demoAt=undefined;ui.missed=undefined;ui.replay=false
      setState(current);ui.since=Date.now()
      const slot=lapKey(profile)
      ui.furthest=ui.temporary?Math.max(ui.furthest??1,lap):Math.max(Number(host.pref(slot+'-max'))||1,lap)
      if(!result.readonly&&!ui.temporary){
        host.pref(slot,String(lap))
        host.pref(slot+'-max',String(ui.furthest))
      }
      if(result.readonly)show('blocked')
      else {
        host.pref('voyage-mode',mode)
        home()
        if(ui.model.hasLibrary&&!ui.model.isVoyage&&!host.pref('training-v07'))show('trainingChoice')
        if(current!==result.game)notice('已按最新内容复核学习记录')
        else if(result.recovered)notice('已找回前一次保存的进度')
      }
    }catch{
      retry=()=>open(profile,force,lap,seed)
      show('unavailable')
    }finally{ready=true;dirty=true}
  }
  async function commit(next:Game,type:Operation|'reset',panel=ui.panel,race=false){
    // A touch pointer may leave the canvas while the save is in flight.
    const pulled=type==='secure'?ui.tension:undefined
    ui.busy=true;dirty=true
    try{
      await store!.write(next)
    }catch(e){
      if(e instanceof Error && e.message==='STALE_WRITER')show('blocked')
      else {retry=()=>commit(next,type,panel,race);show('error')}
      return
    }
    const old=ui.model,was=old.task
    if(old.task?.issue!==next.activity.issued?.issue||old.lesson?.issue!==next.voyage?.school?.card?.issue||type==='reset'||type==='restart')ui.draft=''
    if(['buy','equip','conduct','harbor','shop'].includes(type))ui.dress=undefined
    if(type==='claim'&&old.reward&&!old.boss)ui.earnedGem=old.cleared
    else ui.earnedGem=undefined
    if(type!=='switch'&&type!=='charge'&&type!=='pick'&&type!=='hint')ui.compass=false
    ui.missed=undefined;ui.replay=false;ui.demoAt=undefined
    setState(next)
    const m=ui.model,now=Date.now()
    if(type==='settings'&&['shelves','contents','family'].includes(panel)){
      home()
      if(m.scheduled)notice('下场使用 '+m.scheduled.title)
    }else if(m.enroll){
      home()
    }else if(type==='train'){
      show('casefile');tone('join');notice('已保存培养路线')
    }else if(type==='claim'&&old.job){
      home()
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
      else if(!['buy','equip','conduct','lead','evolve','rehearse','garland'].includes(type)&&!(type==='crew'&&old.screen==='evolved'))ui.tab=0
    }
    if(race&&ui.panel==='play'&&m.screen==='map'&&!m.area&&m.all)go('regatta')
    gate=now+190
    if(!ui.reduced){
      const key=type==='secure'?old.reef?.ready:type==='knot'?old.land.order[old.knots]:undefined
      const hit=type==='pick'&&was?.skill&&m.reef&&!m.task
      ui.fx={type:hit?'lit':type,start:now,target:key,pulled,safe:m.lastMoves.at(-1)?.secured==='steady',
        energy:type==='secure'&&m.energy>old.energy,miss:type==='pick'&&!!m.task,win:m.phase==='won'&&old.phase!=='won',
        amount:type==='secure'?old.fog-m.fog:undefined}
    }
    if(type==='adopt'||type==='sail'||type==='mission')tone('bubble')
    if(type==='claim'||type==='buy')tone(m.screen==='finish'?'join':'win')
    if(type==='giveUp')notice('已回到海图，保留本次学习记录')
    if(type==='lead')notice(m.squad[0].name+'成为领队')
    if(type==='evolve')tone('grow')
    if(type==='exchange'||type==='conduct')tone('relay')
    if(type==='knot'){
      ui.demoAt=now
      tone(m.lighting?'guard':'win')
    }
    if(type==='reset'){
      ui.week=undefined;host.pref('week-'+old.profile,'');ui.moved=0;notice('已回到本档起点')
    }
    if(type==='garland'){
      ui.demo=true;ui.lastMiss=now;tone('join');go('flowers',ui.focus,ui.tab)
    }
    if(type==='rehearse'){
      tone(m.pets.drill===ui.focus?'bubble':'join')
      go('rehearsal',ui.focus,ui.tab)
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
      if(m.task){tone('wrong');gate=now+280;return}
      if(m.reef&&was.skill){tone('ignite');ui.demoAt=now;gate=now+285;return}
      const kind=was.skill??'join'
      ui.motion={kind,start:now,damage:old.fog-m.fog,taken:old.hp-m.hp,heal:Math.max(0,m.hp-old.hp)}
      tone(kind==='light'?'bubble':kind)
      if(m.phase==='won'&&kind!=='join')setTimeout(()=>{if(state===next&&visible)tone('win')},390)
      gate=now+(kind==='join'?220:ui.reduced?260:810)
    }
    if(type==='attack'&&(m.reef||old.echo&&!m.task)){
      const kind=m.lastMoves.at(-1)!.skill
      ui.motion={kind,start:now,damage:old.fog-m.fog,taken:Math.max(0,old.hp-m.hp),heal:Math.max(0,m.hp-old.hp)}
      tone(m.phase==='won'?'win':m.reef?.current?.relay?'relay':m.reef?.heavy&&!m.reef.ready?'crest':kind==='light'?'bubble':kind)
      gate=now+(ui.reduced?220:495)
    }
    if(type==='secure'){tone(m.phase==='won'?'win':old.reef?.ready==='bell'?'chime':m.lastMoves.at(-1)?.secured==='steady'?'steady':'haul');ui.demoAt=now;gate=now+350}
    if((type==='charge'||type==='attack')&&ui.model.task?.purpose==='mail')notice('这是一封伙伴来信')
  }
  async function send(type:Operation,args:Args={},race=false){
    const result=apply(state,command(state,type,args),today())
    if(!result.ok&&type==='knot'){ui.missed=args.key;ui.lastMiss=Date.now();tone('wrong');refresh();return}
    if(!result.ok){notice(result.reason==='NO_ELIGIBLE_CONTENT'?'请先在港口家庭区开放练习范围。':'当前不能这样操作');return}
    await commit(result.state,type,ui.panel,race)
  }
  async function requestWeek(op:Order['op'],key?:string){
    if(!weekly)return
    const run=ui.week?.match
    const move=op==='move'||op==='exit'
    if(op==='open'&&ui.panel==='weekInfo')go('week')
    ui.busy=true;dirty=true;ui.weekMsg=''
    try{
      ui.week=await weekly(state.profile,move?{op,id:run?.id,step:run?.step,key}:{op})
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
  async function input(id:string,pull=0){
    if(!ready||ui.busy||ui.rest||Date.now()<gate)return
    if(!view.buttons.some(b=>b.id===id&&!b.disabled))return
    ui.toast='';refresh()
    if(today()!==state.day){recordDay(state,today());ui.model=present(state)}
    if(!id.startsWith('option-')&&id!=='sound')tone('tap')
    const edited=editDraft(ui.draft??'',id)
    if(edited!==undefined){
      if(id.startsWith('place-')&&!ui.reduced){
        const card=view.buttons.find(v=>v.id===id)!
        ui.slide={id,x:card.x,y:card.y,start:Date.now()}
      }
      ui.draft=edited
      return
    }
    if(id==='submitDraft')return send(ui.panel==='lesson'?'lessonPick':'pick',{option:ui.draft})
    if(['pause','help','switch','journal','records','profiles','restart','manage','collection','original'].includes(id)){
      go(id as Panel);return
    }
    const m=ui.model
    if(id==='leavePet')return send('cancelInvite')
    if(id.startsWith('practice-F')){
      ui.missed=undefined
      return go('rehearsal',id.slice(9),ui.tab)
    }
    if(id==='weave'&&m.allCleared){ui.woven=true;ui.demoAt=Date.now();dirty=true;tone('chime');return}
    if(id.startsWith('reunion-')&&m.roster.some(a=>a.id===id.slice(8))){
      ui.reunionStep=0;ui.missed=undefined
      return go('reunion',id.slice(8),ui.tab)
    }
    if(id==='playMemory'){ui.reunionStep=0;ui.missed=undefined;return}
    if(id.startsWith('pet-')&&ui.panel==='reunion'){
      const index=ui.reunionStep??0
      if(greetings[ui.focus][index]!==id.slice(4)){ui.missed=id.slice(4);tone('wrong');return}
      ui.reunionStep=index+1;ui.demoAt=Date.now();ui.missed=undefined;gate=Date.now()+200
      tone(greetings[ui.focus].length===index+1?'join':'bubble');return
    }
    if(id.startsWith('pet-')){
      const key=id.slice(4),family=m.meeting?.id??ui.focus
      const expected=m.meeting?greetings[family][m.meeting.step]:drills[family][Number(m.pets.drill===family)]
      if(key!==expected){ui.missed=key;tone('wrong');return}
      return send(m.meeting?'befriend':'rehearse',{family,key})
    }
    if(id==='flowers'||id==='roots'){
      ui.demo=false;ui.missed=undefined;ui.lastMiss=undefined;ui.demoAt=Date.now()
      return go(id,ui.focus,ui.tab)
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
      dirty=true;return
    }
    if(id.startsWith('mark-')){
      const n=Number(id.slice(5)),marks=ui.marks??=[]
      if(!marks.includes(n))marks.push(n)
      return
    }
    if(id==='listen'){
      if(!host.read?.(m.lesson?.title??m.task?.prompt??'')){ui.voice=false;notice('本机没有中文语音')}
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
      ui.plan!.points=m.details.map(a=>a.id);ui.plan!.level=3
      return updatePlan()
    }
    if(id==='restoreBook'){
      ui.resetRange=!ui.resetRange;return reviewBook(ui.focus)
    }
    if(id==='unqueue')return send('settings',{key:'unqueue'})
    if(id==='go-family'){startPlan();return go('family')}
    if(id.startsWith('page-')||id.startsWith('prev-')){ui.dress=undefined;ui.tab=Number(id.slice(5));return}
    if(id==='stay-training'){host.pref('training-v07','1');return home()}
    if(id==='keep-book')return send('settings',{key:'enroll',point:m.library?.id??'demo',option:'keep'})
    if(id.startsWith('placement-'))return go('placement',id.slice(10))
    if(id.startsWith('startAt-')){ui.option=id.slice(8);reviewBook(ui.focus);return close()}
    if(id==='books'){
      ui.group=shelfFor(m.scheduled??m.library)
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
    if(id.startsWith('books-')){ui.group=id.slice(6);return}
    if(id.startsWith('jobs-'))return go('jobs',id.slice(5))
    if(id.startsWith('inspect-'))return go('casefile',id.slice(8))
    if(id.startsWith('train-'))return send('train',{family:ui.focus,key:id.slice(6)})
    if(id.startsWith('embark-'))return send('mission',{key:id.slice(7)})
    if(id.startsWith('readcourse-')){
      const book=id.slice(11)
      ui.option='keep';ui.resetRange=false;reviewBook(book)
      return go('contents',book)
    }
    if(id.startsWith('select-'))return send('settings',{key:'chooseBook',point:id.slice(7),option:ui.option,restore:!!ui.resetRange})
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
      startPlan()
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
    if(id.startsWith('trail-'))return go('trail',id.slice(6))
    if(id.startsWith('learn-'))return send('lesson',{point:id==='learn-retry'?m.follow:ui.focus,key:id.slice(6)})
    if(id==='leaveLesson'||id==='lessonHint')return send(id)
    if(id.startsWith('studyPick-'))return send('lessonPick',{option:id.slice(10)})
    if(id.startsWith('area-'))return send('travel',{area:Number(id.slice(5))})
    if(id.startsWith('equip-'))return send('equip',{key:id.slice(6)})
    if(id.startsWith('net-'))return requestWeek(id.slice(4) as Order['op'])
    if(id.startsWith('move-'))return requestWeek('move',id.slice(5))
    if(id.startsWith('adopt-'))return send('adopt',{family:id.slice(6)})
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
    if(id==='land-coast')return send('land',{key:'coast'})
    if(id==='signal')return send('signal')
    if(id==='raceAgain')return send(m.screen==='finish'?'harbor':'claim',{},true)
    if(id.startsWith('race-')){
      const [,key,option]=id.split('-')
      return send('sail',{node:'1-6',key,option})
    }
    if(id.startsWith('evolve-')){
      if(ui.panel==='rehearsal')return show('transform')
      return go('transform',id.slice(7),ui.tab)
    }
    if(id.startsWith('grow-'))return send('evolve',{family:id.slice(5)})
    if(id.startsWith('tryOn-')){ui.dress=id.slice(6);return}
    if(id.startsWith('buy-'))return send('buy',{key:id.slice(4)})
    if(id.startsWith('dest-'))return send('sail',{node:id.slice(5)})
    if(id.startsWith('sail-'))return send('sail',{node:id.slice(5)})
    if(id==='flagResume')return send('resume')
    if(id==='charge'||id==='wick')return send('charge')
    if(id==='compass'){ui.compass=!ui.compass;dirty=true;return}
    if(id==='land-B')return send('land',{key:'B'})
    if(id.startsWith('float-'))return send('secure',{key:id.slice(6),option:'float'})
    if(id==='brace')return send('attack',{skill:'guard'})
    if(id.startsWith('steady-'))return send('secure',{key:id.slice(7),option:'steady'})
    if(id.startsWith('lift-'))return send('secure',{key:id.slice(5)})
    if(id.startsWith('secure-')){
      ui.tension=pull
      try{await send('secure',{key:id.slice(7)})}finally{ui.tension=undefined}
      return
    }
    if(id==='friend')return send('invite')
    if(id.startsWith('practice-')){
      await send('begin',{node:state.activity.node})
      if(ui.panel==='play'&&state.activity.phase==='choose')return send('attack',{skill:id.slice(9) as Skill})
      return
    }
    if(id==='newLap'||id==='nextLap'||id==='prevLap'){
      const lap=m.lap+(id==='prevLap'?-1:1)
      if(lap<1||lap>(ui.furthest??1)&&id!=='newLap')return
      return open(mode,false,lap,id==='newLap'?newLap(state,today()):undefined)
    }
    if(id==='showPath'){ui.demoAt=Date.now();ui.replay=!ui.replay;ui.missed=undefined;return}
    if(id.startsWith('knot-'))return send('knot',{key:id.slice(5)})
    if(['start','land','giveUp','claim','resume','harbor','crew','shop','ending'].includes(id))return send(id as Operation)
    if(id.startsWith('mode-'))return open(id.slice(5) as Profile)
    if(id.startsWith('option-'))return send('pick',{option:id.slice(7)})
    if(id.startsWith('swap-'))return send('switch',{family:id.slice(5)})
    if(['light','guard','burst'].includes(id))return send('attack',{skill:id as Skill})
    switch(id){
      case 'sound':
        ui.muted=!ui.muted;host.pref('muted',ui.muted?'1':'0');tone('tap')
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
      case 'backToLap':return open(mode,false,state.lap??1)
      case 'memory':ui.temporary=true;ui.furthest=1;store=memory();return open(mode)
      case 'retry':return retry?.()
    }
  }
  function draw(force=false){
    if(!visible||!ready)return
    const now=Date.now()
    const elapsed=Math.max(0,now-lastFrame)
    if(!force&&!dirty&&elapsed<32)return
    const interactive=['rehearsal','reunion','flowers','roots','transform'].includes(ui.panel)||ui.panel==='photo'&&!!ui.woven&&now-(ui.demoAt??0)<2050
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
    if(!dirty&&!force&&(ui.reduced||ui.panel!=='play'&&!interactive&&!ui.fx)&&ui.panel!=='rest')return
    render(view,ui,w,h,now)
    host.buttons?.(view,ui)
    dirty=false
  }
  let origin:{x:number;y:number;key?:string}|null=null
  function down(x:number,y:number){
    if(!ready||ui.busy||Date.now()<gate||origin)return
    ui.pressed=view.hit(x,y)?.id??'';origin={x,y,key:ui.pressed};dirty=true
  }
  function pulling(key?:string){
    return (key==='secure-rope'||key==='secure-bubble'||key==='secure-anchor'||key==='secure-bridge')&&
      ui.panel==='play'&&key==='secure-'+ui.model.reef?.ready
  }
  function move(x:number,y:number) {
    if(origin&&pulling(origin.key)){
      ui.tension=Math.abs(x-origin.x)<68?Math.max(0,Math.min(1,(y-origin.y)/46)):0
      dirty=true
    }
    if(origin?.key==='pullHome'&&ui.panel==='roots'){ui.dragX=x;dirty=true}
    const b=view.hit(x,y)?.id??''
    if(origin && (Math.abs(origin.x-x)>14 || Math.abs(origin.y-y)>14))ui.pressed=''
    if(ui.hover!==b){ui.hover=b;dirty=true}
  }
  function cancel(){ui.tension=undefined;ui.dragX=undefined;origin=null;ui.pressed='';ui.hover='';dirty=true}
  function up(x:number,y:number){
    const id=ui.pressed,originKey=origin?.key,ox=origin?.x??x,oy=origin?.y??y
    cancel()
    if(id&&id===view.hit(x,y)?.id&&(!pulling(id)||Math.hypot(x-ox,y-oy)<=14))void input(id)
    else if(pulling(originKey)&&originKey&&Math.abs(x-ox)<68&&y-oy>=36&&y-oy<=158&&x>=0&&x<w&&y<h)void input(originKey,Math.min(1,(y-oy)/46))
    else if(originKey==='pullHome'&&x>w/2&&Math.abs(y-oy)<100)void input(originKey)
    else if((originKey?.startsWith('pet-')||originKey==='offer')&&oy-y>36&&Math.abs(x-w/2)<w*.38)void input(originKey)
    else if(originKey?.startsWith('place-')&&Math.hypot(x-ox,y-oy)>14){
      const b=view.buttons.find(b=>b.id===originKey)
      if(!b)return
      const draft=ui.draft??''
      const selected=draft.includes(originKey.at(-1)!)
      const cards=view.buttons.filter(v=>v.id.startsWith('place-'))
      const left=Math.min(...cards.map(v=>v.x))
      if(x<left||x>left+3*b.w+12)return
      if(selected?y>b.y+b.h&&y<b.y+b.h+65:y<b.y&&y>b.y-65)void input(originKey)
    }
    draw(true)
  }
  return {start:()=>open(mode),draw,down,move,up,cancel,input,
    resize(width:number,height:number){w=width;h=height;cancel();draw(true)},
    key(key:string){
      const task=ui.panel==='lesson'?ui.model.lesson:ui.model.task
      if(task?.format==='number'&&/^[\d.-]$/.test(key))void input(key==='-'?'negate':'digit-'+key)
      else if(key==='Enter'&&task)void input('submitDraft')
      else if(key==='Enter'&&ui.panel==='play'){
        const primary=view.buttons.find(b=>!b.disabled&&(b.id==='charge'||b.id.startsWith('secure-')))
        if(primary)void input(primary.id)
      }
      else if(key==='Backspace'&&task)void input('erase')
      else if(key==='Escape')void input(['close','back','leavePet','lessonPause','pause'].find(id=>view.buttons.some(b=>b.id===id))??'')
      else if(/^[1234]$/.test(key)&&ui.panel==='lesson')void input('studyPick-'+'ABCD'[+key-1])
      else if(/^[123]$/.test(key)&&ui.panel==='weekly'&&ui.week?.match?.phase==='ask')void input('move-'+'ABC'[+key-1])
      else if(/^[1234]$/.test(key))void input(ui.model.task?'option-'+'ABCD'[+key-1]:['light','guard','burst','invite'][+key-1])
    },
    hide(){visible=false;cancel();if(ui.panel==='original')host.read?.('');pausedAt=Date.now()},
    resume(){visible=true;lastFrame=Date.now();if(pausedAt&&Date.now()-pausedAt>1200&&ui.panel==='play'&&!ui.busy)go('pause');draw(true)}
  }
}
