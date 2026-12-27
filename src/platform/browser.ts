import {activation} from './activation.ts'
import {arrival} from '../ui/tale.ts'
import {notes as pitches} from './chimes.ts'
import {currentPage} from '../ui/plot.ts'
import {fullMist} from '../ui/mist.ts'
import {bridgeDone,stepName,costName} from '../ui/actionGuide.ts'
import {instruction} from '../ui/errands.ts'
import {labels} from '../domain/reef.ts'
import {createApp,viewport,type Tone} from '../app.ts'
import {files} from './archive.ts'
import {indexed} from './indexed.ts'
import {pageWeek,scopedWeek} from './pages-week.ts'
import {browserCup} from './cup.ts'
import {art,type Images} from '../ui/paint.ts'
declare const GITHUB_PAGES:boolean
declare const ONLINE_GAME:boolean
declare const BOARDING_ART:string[]
import {voyageTools} from './sailing.ts'
import type {Saves} from './save.ts'
import {createHonors,type Honors} from './honors.js'
interface CrewSession {space:string;name:string;honor:Honors;leave:()=>void;allowed:()=>boolean;cloud?:{store:Saves;mode:string;lap:number}}
declare global {interface Window {mistIdentity?:(images:Images,tools:typeof voyageTools&{createHonors:typeof createHonors;ready:Promise<boolean>})=>Promise<CrewSession>}}
declare const EMBED:Record<string,string>
const canvas=document.querySelector('canvas')!
const root=document.getElementById('play')!
const alt=document.getElementById('targets')!
const prompt=document.getElementById('status')!
const ctx=canvas.getContext('2d',{alpha:false})!
let sound:AudioContext|undefined
function unlock(){
  try {sound??=new AudioContext();if(sound.state==='suspended')void sound.resume()}catch{}
}

function tone(name:Tone){
  if(!sound)return
  const audio=sound
  pitches[name].forEach((f,j)=>{
    const t=audio.currentTime+j*(name==='win'||name==='join'?.111:.067),len=name==='tap'?.09:.31
    const osc=audio.createOscillator(),g=audio.createGain()
    osc.type=name==='haul'||j%2?'triangle':'sine'
    osc.frequency.setValueAtTime(f,t)
    if(name==='haul')osc.frequency.exponentialRampToValueAtTime(f*.7,t+.084)
    if(name==='bubble')osc.frequency.exponentialRampToValueAtTime(f*1.6,t+.102)
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.075,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+len)
    osc.connect(g).connect(audio.destination);osc.start(t);osc.stop(t+len+.01)
  })
}
async function play(){
  const images={} as Images
  const meter=document.querySelector<HTMLProgressElement>('#loading progress')
  if(meter)meter.max=art.length
  const decode=async (key:typeof art[number])=>{
    const image=new Image()
    image.src=EMBED[key]
    await image.decode()
    images[key]=image
    if(meter)meter.value++
  }
  // The account portal can paint and accept a login before the later islands load.
  const early=typeof ONLINE_GAME!=='undefined'&&ONLINE_GAME
  await Promise.all((early?art.filter(key=>BOARDING_ART.includes(key)):art).map(decode))
  const ready=early?Promise.all(art.filter(key=>!BOARDING_ART.includes(key)).map(decode)).then(()=>true,()=>false):Promise.resolve(true)
  let vw=390,vh=844,signature='',interaction='',waitingFocus=''
  let previousDepth=0
  const focusIds:string[]=[]
  const speech=window.speechSynthesis
  const voice=()=>speech?.getVoices().find(v=>v.localService&&/^zh[-_](CN|Hans)/i.test(v.lang))
  voice()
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
  const honor=identity?.honor??createHonors(images,space)
  const app=createApp({images,context:ctx,tone,account:identity,honor,storage:()=>cloud?Promise.resolve(cloud.store):indexed(space,identity?.allowed,honor),portable:cloud?undefined:files,reduced:matchMedia('(prefers-reduced-motion: reduce)').matches,
    cup:typeof GITHUB_PAGES!=='undefined'&&GITHUB_PAGES?undefined:room?browserCup(room):undefined,
    cupMode:room?onDevice?'home':'local':undefined,
    canRead:()=>!!voice(),
    read:speech?text=>{
      speech.cancel()
      if(!text)return true
      const local=voice()
      if(!local)return false
      const utterance=new SpeechSynthesisUtterance(text.replace(/[＋+]/g,'加').replace(/[−－]/g,'减').replace(/×/g,'乘').replace(/÷/g,'除以').replace(/[＝=]/g,'等于'))
      utterance.lang=local.lang;utterance.voice=local;utterance.rate=.86;speech.speak(utterance)
      return true
    }:undefined,
    localWeek:identity?scopedWeek(space,identity.allowed):pages||onDevice||location.protocol==='file:'?pageWeek:undefined,
    week:typeof GITHUB_PAGES!=='undefined'&&GITHUB_PAGES?undefined:location.protocol.startsWith('http')&&document.querySelector('meta[name="mist-week"][content="1"]')?async body=>{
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
      if(cloud){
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
        (m.lighting?m.land.puzzle+'。'+(m.area===1?'倒影亮起了'+['月','日','星'][m.knots]+'形灯':m.area===2?'有'+m.land.order[m.knots]+'个空炉格':m.area===3?'船停在'+m.land.order[m.knots]:m.land.order[m.knots]+'形绳扣'):m.task?m.task.prompt+' '+m.task.hint+' '+m.task.explanation:m.phase==='won'?(m.job?m.stage.onClear:arrival(m)):m.phase==='lost'?'体力用完了':m.reef?.ready?labels[m.reef.ready]:m.reef&&!m.reef.left?'点灯后答对一道题，可以用两招':costName(m)+'，请选择招式')
      const value=u.panel==='cup'||currentPage(u)||m.lighting&&m.area===1&&m.sea?.available?p.heading:(p.heading?p.heading+'。':'')+description+(u.draft?'。已选 '+u.draft:'')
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
        el.onclick=e=>{if(inputSource.allow(e)&&el.isConnected&&!el.disabled){unlock();void app.input(b.id)}}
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
  const resize=()=>{
    const {width,height}=document.getElementById('wrap')!.getBoundingClientRect()
    const v=viewport(width,height)
    vw=v.w;vh=v.h
    const unit=Math.min(width/vw,height/vh)
    root.style.width=vw*unit+'px';root.style.height=vh*unit+'px'
    const px=Math.min(2.5,devicePixelRatio*unit)
    canvas.width=Math.round(vw*px);canvas.height=Math.round(vh*px)
    ctx.setTransform(canvas.width/vw,0,0,canvas.height/vh,0,0)
    app.resize(vw,vh)
  }
  resize()
  window.addEventListener('resize',resize)
  let main=-1
  function coord(e:PointerEvent):[number,number] {
    const rect=canvas.getBoundingClientRect()
    return [(e.clientX-rect.left)/rect.width*vw,(e.clientY-rect.top)/rect.height*vh]
  }
  root.onpointerdown=e=>{
    if(main!==-1||!e.isPrimary||e.button!==0)return
    unlock();e.preventDefault()
    main=e.pointerId;root.setPointerCapture(main);app.down(...coord(e))
  }
  root.onpointermove=e=>{if(e.isPrimary)app.move(...coord(e))}
  root.onpointerup=e=>{
    inputSource.pointer(e)
    if(main===e.pointerId){main=-1;app.up(...coord(e))}
  }
  root.onpointercancel=root.onlostpointercapture=e=>{
    if(main===e.pointerId){inputSource.pointer(e);main=-1;app.cancel()}
  }
  window.addEventListener('blur',()=>{main=-1;app.cancel()})
  root.onpointerleave=()=>{if(main===-1)app.cancel()}
  document.onvisibilitychange=()=>{
    if(document.hidden){app.hide();main=-1;void sound?.suspend()}
    else app.resume()
  }
  window.addEventListener('keydown',e=>{if(document.querySelector("#honors[open]"))return;if(e.repeat&&(e.key==='Enter'||e.key===' '))e.preventDefault();if(!e.repeat && !e.altKey && !e.ctrlKey && !e.metaKey){unlock();if(e.key!=='Enter'||!(e.target instanceof HTMLButtonElement))app.key(e.key)}})
  await app.start()
  document.getElementById('loading')!.hidden=true
  function loop(){app.draw();requestAnimationFrame(loop)}
  loop()
}
play().catch(e=>{
  console.error(e)
  const load=document.getElementById('loading')!
  load.textContent='这次没能进入苔桥港。点这里重新加载。'
  load.onclick=()=>location.reload()
})
