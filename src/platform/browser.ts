import "./compat.ts"
import {firstBurst} from '../ui/rigging.ts'
import {board} from '../domain/homeward.ts'
import {activation} from './activation.ts'
import {arrival} from '../ui/tale.ts'
import {synth,sampleRate} from './chimes.ts'
import {currentPage} from '../ui/plot.ts'
import type {Frame} from '../ui/model.ts'
import {fullMist} from '../ui/mist.ts'
import {bridgeDone,stepName,costName} from '../ui/actionGuide.ts'
import {instruction} from '../ui/errands.ts'
import {labels} from '../domain/reef.ts'
import {createApp,viewport,type Tone} from '../app.ts'
import {files} from './archive.ts'
import {hasLegacy,exportLegacy} from './legacy.ts'
declare const STANDALONE_TRIAL:boolean
import {indexed} from './indexed.ts'
import {pageWeek,scopedWeek} from './pages-week.ts'
import {browserCup} from './cup.ts'
import {art,type Images} from '../ui/paint.ts'
declare const GITHUB_PAGES:boolean
declare const ONLINE_GAME:boolean
import {boarding,picture,thumbnails,type Sketch} from './sketch.ts'
declare const SCENE_SKETCH:Sketch
import {installLibrary,allQuestions} from '../domain/content.ts'
import {expand} from '../domain/compact.ts'
declare const SMALL_ART:Record<string,[string,number]>
declare const COURSE_FILE:string
declare const COURSE_DIGEST:string
import {voyageTools} from './sailing.ts'
import {memory,type Saves} from './save.ts'
import {createHonors,type Honors} from './honors.js'
interface CrewSession {trial?:boolean;branch?:()=>Promise<string>;space:string;name:string;honor?:Honors;leave:(destination?:string)=>void;allowed:()=>boolean;cloud?:{slot:string;store:Saves;mode:string;lap:number}}
declare global {interface Window {mistIdentity?:(images:Images,tools:typeof voyageTools&{createHonors:typeof createHonors;ready:Promise<boolean>})=>Promise<CrewSession>}}
declare const EMBED:Record<string,string>
const canvas=document.querySelector('canvas')!
const root=document.getElementById('play')!
const alt=document.getElementById('targets')!
const prompt=document.getElementById('status')!
const ctx=canvas.getContext('2d',{alpha:false})!
let sound:AudioContext|undefined
function unlock(){
  try {
    if(!sound||sound.state==='closed'){
      const Context=window.AudioContext||(window as any).webkitAudioContext
      sound=new Context() as AudioContext
    }
    if(sound.state!=='running')void sound.resume().catch(()=>{})
  }catch{}
}

const wav=new Map<Tone,AudioBuffer>()
let playing:{node:AudioBufferSourceNode;volume:GainNode;name:Tone}|undefined
function hush(){
  const prior=playing
  playing=undefined
  if(!prior||!sound)return
  const t=sound.currentTime
  try{
    prior.volume.gain.cancelScheduledValues(t)
    prior.volume.gain.setValueAtTime(prior.volume.gain.value,t)
    prior.volume.gain.linearRampToValueAtTime(0,t+.009)
    prior.node.stop(t+.011)
  }catch{prior.node.disconnect()}
}
function tone(name:Tone){
  const a=sound
  if(!a||document.hidden||a.state==='closed'||name==='tap'&&playing)return
  try{
    hush()
    let buffer=wav.get(name)
    if(!buffer){
      const pcm=synth(name)
      buffer=a.createBuffer(1,pcm.length,sampleRate)
      buffer.getChannelData(0).set(pcm)
      wav.set(name,buffer)
    }
    const node=a.createBufferSource(),volume=a.createGain()
    node.buffer=buffer
    node.connect(volume).connect(a.destination)
    node.onended=()=>{
      if(playing?.node===node)playing=undefined
      node.disconnect();volume.disconnect()
    }
    node.start()
    playing={node,volume,name}
  }catch{/* The visual cue is sufficient when Web Audio is unavailable. */}
}
async function play(){
  const images={} as Images
  const meter=document.querySelector<HTMLProgressElement>('#loading progress')
  const splitBundle=typeof COURSE_FILE!=='undefined'&&!!COURSE_FILE
  const compact=splitBundle&&matchMedia('(pointer:coarse)').matches
  const progress=(step:number,label:string)=>{
    if(!meter)return
    meter.value=step
    const phase=document.getElementById('phase')
    if(phase)phase.textContent=label
  }
  progress(1,'展开海图…')
  document.getElementById('retryPort')?.addEventListener('click',event=>{event.preventDefault();location.reload()})
  const slow=splitBundle&&performance.now()>8000
  // Only immutable assets can be retried. Never replay an account or a gameplay command.
  const twice=async <T>(read:()=>Promise<T>)=>{
    try{return await read()}catch{return read()}
  }
  type Atlas=typeof art[number]
  let refresh=()=>{}
  // The scene is immediately drawable. Only textures actually used by the scene
  // compete for bandwidth, after the verified course has finished downloading.
  const stream=(base:Record<string,HTMLImageElement>)=>{
    const queue:Atlas[]=[],requested=new Set<Atlas>(),missing=new Set<Atlas>()
    let active=0,frame=0
    const hints=navigator as Navigator&{deviceMemory?:number;connection?:{saveData?:boolean}}
    const parallel=hints.connection?.saveData||(hints.deviceMemory??8)<=2?1:2
    function redraw(){
      if(frame)return
      frame=requestAnimationFrame(()=>{
        frame=0
        document.body.style.setProperty('--sea','url("'+base.cove.src+'")')
        window.dispatchEvent(new Event('mist-paint'))
        refresh()
      })
    }
    async function pump(){
      if(active>=parallel||!queue.length||document.hidden)return
      const key=queue.shift()!
      active++
      const [path,scale]=compact?SMALL_ART[key]:[EMBED[key],1] as const
      try{
        const image=await twice(()=>picture(path,slow?45000:18000)).catch(()=>picture(path,60000))
        base[key]=Object.assign(image,{atlasScale:1/scale})
        redraw()
      }catch{missing.add(key)}
      finally{active--;void pump()}
    }
    function refill(){
      if(document.hidden)return
      for(const key of missing)queue.push(key)
      missing.clear()
      for(let i=0;i<parallel;i++)void pump()
    }
    window.addEventListener('online',refill)
    document.addEventListener('visibilitychange',refill)
    for(const key of art){
      if(!base[key])throw Error('PREVIEW')
      Object.defineProperty(images,key,{enumerable:true,get(){
        if(!requested.has(key)){
          requested.add(key)
          queue.push(key)
          void pump()
        }
        return base[key]
      }})
    }
    document.body.style.setProperty('--sea','url("'+base.cove.src+'")')
    document.documentElement.dataset.art=compact?'small':'full'
  }
  const library=async()=>{
    const integrity='sha256-'+btoa(String.fromCharCode(...COURSE_DIGEST.match(/../g)!.map(s=>parseInt(s,16))))
    const handoff=window as Window & {mistCourse?:Promise<Uint8Array<ArrayBuffer>|null>}
    const prepared=handoff.mistCourse
    if(prepared)delete handoff.mistCourse
    const verified=async()=>{
      const bytes=await prepared
      if(!bytes)throw Error('COURSE_DATA')
      const digest=await crypto.subtle.digest('SHA-256',bytes)
      if('sha256-'+btoa(String.fromCharCode(...new Uint8Array(digest)))!==integrity)throw Error('COURSE_HASH')
      return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes))
    }
    const rows=prepared?await verified():await twice(async()=>{
      const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),slow?120000:65000)
      try{
        const response=await fetch(COURSE_FILE,{integrity,signal:controller.signal})
        if(!response.ok)throw Error('COURSE_DATA')
        return await response.json()
      }finally{clearTimeout(timer)}
    })
    const data=expand(rows)
    if(data.items.length!==12596||data.courses.length!==48)throw Error('COURSE_COUNT')
    installLibrary(data)
    if(allQuestions.filter(q=>q.ref).length!==12650)throw Error('COURSE_EXTRA')
    progress(2,'点亮灯塔…')
  }
  const prepare=async()=>{
    const first=splitBundle?await boarding():null
    if(first){
      const [,scenes]=await Promise.all([library(),thumbnails(SCENE_SKETCH)])
      stream({...first,...scenes})
    }else{
      // Original embedded format and browsers without WebP support.
      const queue=art.slice()
      async function loadAtlas(){
        for(let key=queue.shift();key;key=queue.shift()){
          const path=EMBED[key]
          images[key]=splitBundle?await twice(()=>picture(path,90000)):await picture(path,90000)
        }
      }
      await Promise.all([...(splitBundle?[library()]:[]),...Array.from({length:compact?2:4},loadAtlas)])
      if(splitBundle)document.documentElement.dataset.art='full'
    }
    progress(3,'靠岸了')
  }
  const ready=prepare().then(()=>true,()=>false)
  let vw=390,vh=844,signature='',interaction='',waitingFocus=''
  let previousDepth=0
  const focusIds:string[]=[]
  const speech=window.speechSynthesis
  const voice=()=>{
    try{return speech?.getVoices().find(v=>v.localService&&/^zh[-_](CN|Hans)/i.test(v.lang))}catch{return undefined}
  }
  const inputSource=activation()
  const pages=typeof GITHUB_PAGES!=='undefined'&&GITHUB_PAGES
  const gated=(!pages||typeof ONLINE_GAME!=='undefined'&&ONLINE_GAME)&&location.protocol.startsWith('http')&&document.querySelector('meta[name="mist-identity"]')
  if(gated&&!window.mistIdentity)throw Error('ACCOUNT_UI')
  const identity=gated?await window.mistIdentity!(images,{...voyageTools,createHonors,ready}):undefined
  if(!await ready)throw Error('GAME_ART')
  const space=identity?.space??''
  const prefs=space?'harbor'+space+'/':'harbor-'
  const room=!pages&&location.protocol.startsWith('http')?document.querySelector<HTMLMetaElement>('meta[name="mist-cup"]')?.content:undefined
  const onDevice=!!room&&!document.querySelector('meta[name="mist-week"]')
  const cloud=identity?.cloud
  const preview=!gated&&(pages||typeof STANDALONE_TRIAL!=='undefined'&&STANDALONE_TRIAL)
  const trial=!!identity?.trial||preview
  const honor=trial?undefined:identity?.honor??createHonors(images,space)
  const wrap=document.getElementById('wrap')!
  let bounds=wrap.getBoundingClientRect(),density=devicePixelRatio||1,shape='',lastPage='',main=-1
  let lastRun:object|undefined,seaEnded=false
  function fit(u:Frame){
    const width=bounds.width||390,height=bounds.height||844
    const phone=height<530&&width>=500&&width>=height*1.17
    const m=u.model
    const i=Number(u.focus)
    const run=phone&&u.panel==='breakers'?m.homeward.ports[i]?.run:undefined
    if(lastRun!==run){
      const sea=run&&board(i,run)
      lastRun=run;seaEnded=!!sea?.end
    }
    const sailing=phone&&u.panel==='breakers'&&!seaEnded&&!u.sealLesson&&!u.duo&&!u.tideReview&&!currentPage(u)
    const split=sailing||u.panel==='field'||u.panel==='breakers'&&(u.sealLesson||u.duo||seaEnded&&(!u.tideReview||!!u.tideReview.routes))
    const chart=phone&&['roots','twins','sky','twinBook','ledger'].includes(u.panel)
    const crew=phone&&u.panel==='play'&&['crew','finish','evolved','shop'].includes(m.screen)
    const compactPanel=phone&&['photo','collection','lampNight','lapCheck','original','voyageReplay','crewStories','trial','homeward','bannerBook','coatRoom','tideRoom'].includes(u.panel)
    const family=phone&&(['hub','transform','permit','shelves','contents','family','scope','placement','pace','trends','trail','bookmark','confirmEnd','mistakes','report','tag'].includes(u.panel)||
      u.panel==='lesson'&&(!!m.summary||!!m.lesson&&!m.lesson.expired))
    const side=phone&&(chart||crew||family||compactPanel||split||!!currentPage(u)||['pause','settingsMenu','leaveTrial','enroll','switch','arcade','starNest','starEgg','starBench'].includes(u.panel)||u.panel==='play'&&(
      ['map','title','starter','story'].includes(m.screen)||m.screen==='fight'))
    const sheet=phone&&!side&&['pennants','cove','discovery','wild','salvage','dispatch','regatta','fair','journal','shore','flowers','recap'].includes(u.panel)
    const tall=!side&&!sheet&&height<530
    const boardLesson=side&&u.panel==='play'&&!!(m.task?.kit||m.task?.id.startsWith('H26_'))
    const key=sheet?'sheet':boardLesson?'methods':chart?'chart':crew?'crew':family?'family':sailing?'sail':compactPanel?'panel':side?'side':tall?'long':'classic'
    const page=tall?[u.panel,m.screen,u.tab,m.stage.node].join('/'):''
    if(lastPage!==page){wrap.scrollTop=0;lastPage=page}
    const view=currentPage(u)?'plot':m.meeting?'pet':u.panel==='play'?m.screen:u.panel
    if(wrap.dataset.view!==view)wrap.dataset.view=view
    if(shape!==key){
      shape=key
      const k=Math.min(1,width/640,height/(boardLesson?320:chart?378:crew?320:sailing?340:compactPanel?294:221))
      const sheetScale=Math.min(1,width/762,height/360)
      const v=sheet?{w:Math.round(width/sheetScale),h:Math.min(529,Math.round(height/sheetScale))}:family?{w:Math.max(640,Math.round(400*width/height)),h:400}:side?{w:Math.round(width/k),h:Math.min(529,Math.round(height/k))}
        :tall?{w:Math.max(320,Math.min(444,Math.round(width))),h:570}
        :viewport(width,height)
      vw=v.w;vh=v.h
      const unit=tall?Math.min(1,width/vw):Math.min(width/vw,height/vh)
      wrap.dataset.layout=sheet||chart||crew||family||sailing||compactPanel?'side':key
      root.style.width=vw*unit+'px';root.style.height=vh*unit+'px'
      const px=Math.min(compact?2:2.5,density*unit,Math.sqrt(2400000/(vw*vh)))
      canvas.width=Math.round(vw*px);canvas.height=Math.round(vh*px)
      ctx.setTransform(canvas.width/vw,0,0,canvas.height/vh,0,0)
      syncScroll()
    }
    return {w:vw,h:vh}
  }
  const step=()=>{
    if(shape!=='long')return
    wrap.scrollBy({top:Math.max(100,wrap.clientHeight-60)*(wrap.scrollTop+wrap.clientHeight>=wrap.scrollHeight-2?-1:1),
      behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
  }
  const more=document.createElement('button')
  function syncScroll(){
    const bottom=wrap.scrollTop+wrap.clientHeight>=wrap.scrollHeight-2
    more.hidden=shape!=='long'||wrap.clientWidth-vw<108
    more.setAttribute('aria-label',bottom?'回顶部':'向下看')
    more.textContent=bottom?'↑':'↓'
  }
  more.id='moreDeck';more.hidden=true;more.onclick=step
  wrap.appendChild(more)
  wrap.addEventListener('scroll',syncScroll,{passive:true})
  const app=createApp({fit,images,context:ctx,tone,hush,trial,legacy:preview&&await hasLegacy()?exportLegacy:undefined,preview:preview?()=>location.assign('https://case.aiself.vip/game/#login'):undefined,
    account:identity??(trial?{name:'试玩',leave:()=>location.reload()}:undefined),honor,
    storage:()=>trial?Promise.resolve(memory()):cloud?Promise.resolve(cloud.store):indexed(space,identity?.allowed,honor),portable:trial||cloud?undefined:files,reduced:matchMedia('(prefers-reduced-motion: reduce)').matches,
    cup:typeof GITHUB_PAGES!=='undefined'&&GITHUB_PAGES?undefined:room?browserCup(room):undefined,
    cupMode:room?onDevice?'home':'local':undefined,
    canRead:()=>!!voice(),
    read:speech?text=>{
      try{speech.cancel()}catch{return false}
      if(!text)return true
      hush()
      const local=voice()
      if(!local)return false
      try{
        const utterance=new SpeechSynthesisUtterance(text.replace(/[＋+]/g,'加').replace(/[−－]/g,'减').replace(/×/g,'乘').replace(/÷/g,'除以').replace(/[＝=]/g,'等于'))
        utterance.lang=local.lang;utterance.voice=local;utterance.rate=.86;speech.speak(utterance)
        return true
      }catch{return false}
    }:undefined,
    localWeek:trial?undefined:identity?scopedWeek(space,identity.allowed):pages||onDevice||location.protocol==='file:'?pageWeek:undefined,
    week:trial?undefined:typeof GITHUB_PAGES!=='undefined'&&GITHUB_PAGES?undefined:location.protocol.startsWith('http')&&document.querySelector('meta[name="mist-week"][content="1"]')?async body=>{
      const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),7500)
      try{
        const r=await fetch('/api/week',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:controller.signal})
        if(!r.ok)throw Error(r.status===401?'IDENTITY':'WEEK')
        const data=await r.json()
        if(!data.view?.alias)throw Error('WEEK')
        return data
      }finally{clearTimeout(timer)}
    }:undefined,
    pref(key,value){
      if(trial)return ''
      if(cloud){
        // Two cloud saves for this player can be on the same lap and question.
        if(key.startsWith('scratch/'))key='scratch/'+cloud.slot+'/'+key.slice(8)
        if(key==='voyage-mode')return cloud.mode
        if(key.startsWith('course-')||key.startsWith('demo-'))return String(cloud.lap)
      }
      try{if(value!==undefined&&(!identity||identity.allowed()))localStorage.setItem(prefs+key,value);return localStorage.getItem(prefs+key)||''}catch{return ''}},
    buttons(p,u){
      const sig=u.panel+p.heading+(u.draft??'')+p.buttons.map(b=>[b.id,b.label,b.x,b.y,b.w,b.h,+b.disabled].join('/')).join(',')+vw+','+vh+u.model.screen+u.model.stage.node+u.model.round+u.model.hp+u.model.energy+u.model.player.id
      if(signature===sig)return
      signature=sig
      const m=u.model
      const old=(document.activeElement as HTMLElement)?.dataset.action
      const depth=u.stack.length
      if(depth>previousDepth&&old)focusIds[previousDepth]=old
      const restore=depth<previousDepth?focusIds[depth]:old
      previousDepth=depth
      const goal=m.work?instruction(m.job!.id):m.reef?.current?'修桥 '+bridgeDone(m)+' / '+fullMist+(m.phase==='choose'?'，'+stepName(m):''):'剩雾 '+m.fog
      const description=m.lesson?m.lesson.title+' '+m.lesson.hint:u.panel==='weekly'&&u.week?.match?.prompt?u.week.match.prompt:m.screen!=='fight'?m.caption:m.stage.name+'。体力 '+m.hp+'，'+goal+'，蓄力 '+m.energy+(m.reef||m.work?'，风浪 ':'，预告反击 ')+m.revenge+'。'+
        (m.lighting?m.land.puzzle+'。'+(m.area===1?'倒影亮起了'+['月','日','星'][m.knots]+'形灯':m.area===2?'有'+m.land.order[m.knots]+'个空炉格':m.area===3?'船停在'+m.land.order[m.knots]:m.land.order[m.knots]+'形绳扣'):m.task?m.task.prompt+' '+m.task.hint+' '+m.task.explanation:m.phase==='won'?(m.job?m.stage.onClear:arrival(m)):m.phase==='lost'?'体力用完了':m.reef?.ready?labels[m.reef.ready]:firstBurst(m)?m.player.burst+'，一击破雾':m.reef&&!m.reef.left?'点灯后答对一道题，可以用两招':costName(m)+'，请选择招式')
      const value=['pause','hub','settingsMenu','leaveTrial','lapCheck'].includes(u.panel)||u.panel==='cup'||(u.panel==='play'&&m.screen==='fight'&&m.bow?.held)||currentPage(u)||m.lighting&&m.area===1&&m.sea?.available?p.heading:(p.heading?p.heading+'。':'')+description+(u.draft?'。已选 '+u.draft:'')
      if(prompt.textContent!==value)prompt.textContent=value
      alt.setAttribute('aria-label',p.heading||'雾海灯塔队')
      // A moving target (e.g. invitation) must not detach every other control.
      const scene=[u.panel,m.screen,m.stage.node,m.round,m.phase,m.task?.id].join('/')
      const keep=new Map<string,HTMLButtonElement>()
      if(scene===interaction)for(const el of Array.from(alt.children) as HTMLButtonElement[])keep.set(el.dataset.action!,el)
      interaction=scene
      const controls=p.buttons.map(b=>{
        const el=keep.get(b.id)??document.createElement('button')
        el.setAttribute('aria-label',b.label);el.disabled=b.disabled
        el.dataset.action=b.id
        Object.assign(el.style,{left:b.x/vw*100+'%',top:b.y/vh*100+'%',width:b.w/vw*100+'%',height:b.h/vh*100+'%'})
        // Pointer input is checked by the shared hit tester. Retain keyboard activation.
        el.onclick=e=>{if(!asleep&&wrap.style.visibility!=='hidden'&&inputSource.allow(e)&&el.isConnected&&!el.disabled){unlock();void app.input(b.id)}}
        return el
      })
      const wanted=new Set<HTMLElement>(controls)
      for(const el of Array.from(alt.children))if(!wanted.has(el as HTMLElement))el.remove()
      controls.forEach((el,i)=>{if(alt.children[i]!==el)alt.insertBefore(el,alt.children[i]??null)})
      if(old||waitingFocus){
        const buttons=controls.filter(b=>!b.disabled)
        const candidate=restore??waitingFocus
        waitingFocus=buttons.length?'':candidate
        ;(buttons.find(b=>b.dataset.action===candidate)??buttons[0])?.focus({preventScroll:true})
      }
    }})
  let layoutFrame=0,asleep=false,paintFrame=0,contextLost=false
  function release(){
    const pointer=main
    main=-1
    if(pointer!==-1&&root.hasPointerCapture(pointer))root.releasePointerCapture(pointer)
    app.cancel()
  }
  function measure(){
    if(layoutFrame)cancelAnimationFrame(layoutFrame)
    layoutFrame=0
    const next=wrap.getBoundingClientRect()
    if(!next.width||!next.height||document.hidden||asleep||contextLost){release();return false}
    const ratio=devicePixelRatio||1
    if(shape&&next.width===bounds.width&&next.height===bounds.height&&density===ratio)return true
    release()
    bounds=next;density=ratio;shape=''
    app.resize(vw,vh)
    return true
  }
  function resize(){
    if(main!==-1)release()
    if(!layoutFrame&&!asleep)layoutFrame=requestAnimationFrame(measure)
  }
  measure()
  window.addEventListener('orientationchange',resize)
  window.addEventListener('resize',resize)
  window.visualViewport?.addEventListener('resize',resize)
  if(typeof ResizeObserver!=='undefined')new ResizeObserver(resize).observe(wrap)
  canvas.addEventListener('contextlost',()=>{contextLost=true;release()})
  canvas.addEventListener('contextrestored',()=>{
    contextLost=false;shape='';measure();app.draw(true)
  })
  function coord(e:PointerEvent):[number,number] {
    const rect=canvas.getBoundingClientRect()
    return [(e.clientX-rect.left)/rect.width*vw,(e.clientY-rect.top)/rect.height*vh]
  }
  root.onpointerdown=e=>{
    if(main!==-1||!e.isPrimary||e.button!==0||wrap.style.visibility==='hidden'||!measure())return
    unlock();if(shape!=='long')e.preventDefault()
    main=e.pointerId;root.setPointerCapture(main);app.down(...coord(e))
  }
  root.onpointermove=e=>{if(!asleep&&e.isPrimary&&main===e.pointerId)app.move(...coord(e))}
  root.onpointerup=e=>{
    inputSource.pointer(e)
    if(main===e.pointerId&&measure()&&main!==-1){main=-1;app.up(...coord(e))}
  }
  root.onpointercancel=root.onlostpointercapture=e=>{
    if(main===e.pointerId){inputSource.pointer(e);main=-1;app.cancel()}
  }
  window.addEventListener('blur',release)
  root.onpointerleave=()=>{if(main===-1)app.cancel()}
  function sleeping(){
    if(asleep)return
    asleep=true
    release()
    app.hide()
    cancelAnimationFrame(layoutFrame);layoutFrame=0
    cancelAnimationFrame(paintFrame);paintFrame=0
    try{void sound?.suspend().catch(()=>{})}catch{}
  }
  function wake(){
    if(document.hidden)return
    const was=asleep
    asleep=false
    measure()
    if(was){
      app.resume()
      if(sound)unlock()
      if(!paintFrame)paintFrame=requestAnimationFrame(loop)
    }
  }
  document.addEventListener('visibilitychange',()=>document.hidden?sleeping():wake())
  window.addEventListener('pagehide',sleeping)
  window.addEventListener('pageshow',wake)
  document.addEventListener('freeze',sleeping)
  document.addEventListener('resume',wake)
  window.addEventListener('keydown',e=>{if(asleep||document.hidden||wrap.style.visibility==='hidden'||document.querySelector("#honors[open]"))return;if(e.repeat&&(e.key==='Enter'||e.key===' '))e.preventDefault();if(!e.repeat && !e.altKey && !e.ctrlKey && !e.metaKey){unlock();if(e.key!=='Enter'||!(e.target instanceof HTMLButtonElement))app.key(e.key)}})
  await app.start()
  document.getElementById('loading')!.hidden=true
  refresh=()=>app.draw(true)
  function loop(){
    paintFrame=0
    if(asleep)return
    if(!contextLost)app.draw()
    paintFrame=requestAnimationFrame(loop)
  }
  if(document.hidden)sleeping()
  else if(!paintFrame)loop()
}
play().catch(e=>{
  window.dispatchEvent(new Event('mist-incomplete'))
  console.error(e)
  const load=document.getElementById('loading')!
  load.textContent='这次没能进入苔桥港。点这里重新加载。'
  load.onclick=()=>location.reload()
})
