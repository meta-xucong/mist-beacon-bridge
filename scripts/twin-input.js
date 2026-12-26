import {Paint} from '../src/ui/paint.ts'
import {skyScreen} from '../src/ui/starSea.ts'
import {newTwins,twinMove} from '../src/domain/twins.ts'
import {freshSky} from '../src/domain/starlight.ts'

const wrap=document.querySelector('#stage'),canvas=document.querySelector('canvas')
const enamel=document.querySelector('img')
const sky={...freshSky(),twins:newTwins()}
const u={panel:'twins',tab:0,model:{homeward:{sky}},reduced:matchMedia('(prefers-reduced-motion: reduce)').matches}
const p=new Paint(canvas.getContext('2d'),{enamel})
let w,h=536,ready=false,nodes='',last=-Infinity
function turn(id){
  const {at,line}=sky.twins
  if(!p.buttons.some(b=>b.id===id&&!b.disabled))return
  u.fx=undefined
  if(id.startsWith('look-scout-'))id=id.slice(5)
  if(id.startsWith('scout-'))u.scout=u.scout===id?undefined:id
  else if(id==='twinGoal')u.tab=(u.tab+1)%3
  else{
    u.scout=undefined
    if(['back','pairList','twinList'].includes(id))u.panel=u.panel==='twins'?'twinBook':'twins'
    else{
      const move=(op,option=line)=>twinMove(sky,{area:at,action:line.length,key:'twin-'+op,option})
      if(id.startsWith('pair-')||id==='nextPair'){
        const next=id==='nextPair'?String(at+1):id.slice(5)
        if(next!==String(at)&&!move('open',next))return
        u.panel='twins';u.tab=0
      }else if(id.startsWith('twinStar-'+at+'-'+line.length+'-')){
        if(!move('land',id.at(-1)))return
        u.fx={type:'soar',start:Date.now()}
      }else if(id==='retryStar'){move('retry');u.tab=0}
      else if(id==='undoStar')move('undo')
      else if(id==='reviseStar')move('refork')
    }
  }
  p.hover='';p.pressed='';draw()
}
function draw(){
  if(!ready)return
  p.time=u.reduced?0:performance.now()/1000
  p.buttons=[]
  p.c.clearRect(0,0,w,h)
  skyScreen(p,u,w,h)
  const key=p.buttons.filter(b=>!b.disabled).map(b=>b.id+'-'+b.label).join('/')
  if(key===nodes)return
  nodes=key
  for(const el of wrap.querySelectorAll('button'))el.remove()
  canvas.setAttribute('aria-label',p.heading)
  for(const b of p.buttons){
    if(b.disabled)continue
    const button=document.createElement('button')
    button.setAttribute('aria-label',b.label)
    button.dataset.action=b.id
    Object.assign(button.style,{left:b.x/w*100+'%',top:b.y/h*100+'%',width:b.w/w*100+'%',height:b.h/h*100+'%'})
    button.onclick=()=>turn(b.id)
    button.onpointerenter=()=>{p.hover=b.id}
    button.onpointerleave=()=>{p.hover=p.pressed=''}
    button.onpointerdown=()=>{p.pressed=b.id}
    button.onpointerup=button.onpointercancel=()=>{p.pressed=''}
    wrap.append(button)
  }
}
function fit(){
  w=Math.max(320,Math.round(wrap.clientWidth))
  const px=Math.min(devicePixelRatio||1,2)
  wrap.style.height=(wrap.clientWidth*h/w)+'px'
  canvas.width=Math.round(w*px);canvas.height=Math.round(h*px)
  p.c.setTransform(px,0,0,px,0,0)
  nodes=''
  draw()
}
function animate(t){
  if(t-last>30){draw();last=t}
  if(!u.reduced)requestAnimationFrame(animate)
}
addEventListener('keydown',e=>{
  if(e.repeat||e.ctrlKey||e.altKey||e.metaKey)return
  const t=sky.twins
  if(/^[1-5]$/.test(e.key))turn('twinStar-'+t.at+'-'+t.line.length+'-'+(Number(e.key)-1))
  if(e.key==='Escape')turn('back')
})
enamel.decode().then(()=>{
  ready=true
  addEventListener('resize',fit)
  fit()
  requestAnimationFrame(animate)
})
