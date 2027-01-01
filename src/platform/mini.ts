import "./compat.ts"
import {expand,type Compact} from '../domain/compact.ts'
declare const WX_LESSONS:boolean
declare const GameGlobal:{lessonData?:Compact}
import {installLibrary} from '../domain/content.ts'
import {createApp,viewport} from '../app.ts'
import {miniSaves} from './mini-save.ts'
import {art,packDir,landscape,type Images} from '../ui/paint.ts'
declare const wx:any
declare const WX_WEEK_URL:string
const canvas=wx.createCanvas()
const ctx=canvas.getContext('2d')
let left=0,offset=0,w=0,h=0,unit=1
function measure(){
  const info=wx.getWindowInfo?wx.getWindowInfo():wx.getSystemInfoSync()
  const safe=info.safeArea
  const top=Math.max(safe?.top||0,wx.getMenuButtonBoundingClientRect?.()?.bottom||0)+4
  const height=(safe?.bottom??info.windowHeight)-top
  const width=safe?.width||info.windowWidth,dpi=Math.min(info.pixelRatio||2,2)
  if(!(width>0&&height>0&&info.windowWidth>0&&info.windowHeight>0))return false
  canvas.width=Math.round(info.windowWidth*dpi);canvas.height=Math.round(info.windowHeight*dpi)
  ctx.fillStyle='#102d44';ctx.fillRect(0,0,canvas.width,canvas.height)
  const size=viewport(width,height)
  w=size.w;h=size.h;unit=Math.min(width/w,height/h)
  left=(safe?.left||0)+(width-unit*w)/2;offset=top+(height-h*unit)/2
  ctx.scale(dpi,dpi);ctx.translate(left,offset);ctx.scale(unit,unit)
  ctx.beginPath();ctx.rect(0,0,w,h);ctx.clip()
  return true
}
measure()
async function fetchPack(name:string){
  for(;;){
    try{
      await new Promise<void>((resolve,reject)=>{
        let ended=false
        const finish=(ok:boolean)=>{
          if(ended)return
          ended=true;clearTimeout(timer)
          if(ok)resolve()
          else reject(Error('SUBPACKAGE'))
        }
        const timer=setTimeout(()=>finish(false),90000)
        wx.loadSubpackage({name,success:()=>finish(true),fail:()=>finish(false)})
      })
      return true
    }catch{
      const again=await new Promise<boolean>(resolve=>wx.showModal({
        title:'没连上',content:name==='lessons'?'教材还没到港':'海图还没到港',confirmText:'重试',cancelText:'退出',
        success:(r:any)=>resolve(!!r.confirm),fail:()=>resolve(false)
      }))
      if(!again){wx.exitMiniProgram?.({});return false}
    }
  }
}
const images={} as Images
function load(name:keyof Images){
  return new Promise<void>((resolve,reject)=>{
    const img=wx.createImage()
    const timer=setTimeout(()=>{img.onload=img.onerror=null;reject(Error('IMAGE'))},30000)
    img.onload=()=>{clearTimeout(timer);images[name]=img;resolve()}
    img.onerror=()=>{clearTimeout(timer);reject(Error('IMAGE'))}
    img.src=packDir(name)+'assets/'+name+(landscape(name)?'.jpg':'.png')
  })
}
let stopSound:(()=>void)|undefined
const hush=()=>stopSound?.()
async function main(){
  if(WX_LESSONS){
    if(!await fetchPack('lessons'))return
    installLibrary(expand(GameGlobal.lessonData!))
    delete GameGlobal.lessonData
  }
  for(const pack of ['expansion','craft','gallery'])if(wx.loadSubpackage&&!await fetchPack(pack))return
  await Promise.all(art.map(load))
  const app=createApp({context:ctx,images,storage:async()=>miniSaves(wx),
    week:WX_WEEK_URL?body=>new Promise((resolve,reject)=>wx.request({
      url:WX_WEEK_URL,method:'POST',data:body,timeout:7500,
      success:(r:any)=>r.statusCode===200&&r.data?.view?resolve(r.data):reject(Error(r.statusCode===401?'IDENTITY':'WEEK')),fail:reject
    })):undefined,
    hush,
    tone(name){
      if(!wx.createInnerAudioContext||name==='tap'&&stopSound)return
      hush()
      try{
        const a=wx.createInnerAudioContext()
        const done=()=>{
          if(stopSound!==done)return
          stopSound=undefined
          try{a.destroy()}catch{}
        }
        stopSound=done
        a.onEnded(done);a.onError(done)
        a.src='assets/'+name+'.wav';a.play()
      }catch{hush()}
    },
    pref(key,value){try{if(value!==undefined)wx.setStorageSync('pref-'+key,value);return wx.getStorageSync('pref-'+key)||''}catch{return ''}}
  })
  let active:number|undefined,sleep=false,valid=false
  function resize(){
    active=undefined;app.cancel()
    valid=!sleep&&measure()
    if(valid)app.resize(w,h)
  }
  resize()
  wx.onWindowResize?.(resize)
  function coords(t:any):[number,number]{return [(t.clientX-left)/unit,(t.clientY-offset)/unit]}
  wx.onTouchStart((e:any)=>{
    if(sleep||active!==undefined||e.touches.length!==1)return
    if(!valid)resize()
    if(!valid)return
    const t=e.touches[0];active=t.identifier;app.down(...coords(t))
  })
  wx.onTouchMove((e:any)=>{if(sleep||active===undefined)return;const t=e.touches.find((v:any)=>v.identifier===active);if(t)app.move(...coords(t))})
  wx.onTouchEnd((e:any)=>{
    if(sleep||active===undefined)return
    const t=e.changedTouches.find((v:any)=>v.identifier===active)
    if(t){active=undefined;app.up(...coords(t))}
  })
  wx.onTouchCancel(()=>{active=undefined;app.cancel()})
  wx.onHide(()=>{sleep=true;active=undefined;app.hide()})
  wx.onShow(()=>{sleep=false;resize();app.resume()})
  await app.start()
  const loop=()=>{if(!sleep&&valid)app.draw();requestAnimationFrame(loop)}
  loop()
}
main().catch(()=>wx.showModal({title:'苔桥港还没准备好',content:'检查本地资源后重新进入。',showCancel:false}))
