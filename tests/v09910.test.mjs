import test from 'node:test'
import assert from 'node:assert/strict'
import sharp from 'sharp'
import {laneSlots} from '../src/ui/changeWatch.ts'
import {story} from '../src/ui/story.ts'
import {lands} from '../src/domain/content.ts'
import {sequenceFor} from '../src/ui/plot.ts'
import {bridgeLoad} from '../src/ui/transfer.ts'
import {drawPicture} from '../src/ui/pictures.ts'
import {gold} from '../src/ui/paint.ts'
import {rescueParts} from '../src/ui/rescueArt.ts'
import {dockPreview} from '../src/ui/lampNight.ts'
import {drift} from '../src/domain/lanterns.ts'
import {archive,inspectArchive} from '../src/platform/archive.ts'
import {allPaths,pathText,pilots} from './v069-fixtures.mjs'
import {album} from './v025-fixtures.mjs'

test('四幅透明原图的十六个取样区均有内容，保留边界与透明像素',async()=>{
 const parts=Object.values(rescueParts)
 assert.equal(parts.length,16)
 const names=new Set(parts.map(p=>p[0]))
 assert.equal(names.size,4)
 for(const name of names){
  const img=sharp('assets/'+name+'.png')
  const m=await img.metadata()
  assert.equal(m.hasAlpha,true)
  assert.equal(m.height,1254);assert.equal(m.width,1254)
  const raw=await img.raw().toBuffer()
  for(const [,x,y,w,h] of parts.filter(p=>p[0]===name)){
    assert.ok(x>=0&&y>=0&&x+w<=m.width&&y+h<=m.height)
    let filled=0,total=0
    for(let i=x;i<x+w;i+=5)for(let j=y;j<y+h;j+=5){
      if(raw[(j*m.width+i)*4+3]>=128)filled++
      total++
    }
    assert.ok(filled/total>.2&&filled/total<.98)
  }
 }
})

test('没有扣锚时永不卸力，绳子绷紧才松手，动画两端钳制',()=>{
 const idle=bridgeLoad(false,0)
 for(let i=-10;i<=110;i++){
    assert.deepEqual(bridgeLoad(false,i/100),idle)
    const {release,tight,hook,roots,slack}=bridgeLoad(true,i/100)
    assert.ok(hook>=tight&&tight>=release)
    assert.ok(slack>=0&&roots>=0)
    if(release>0){assert.equal(tight,1);assert.equal(slack,0)}
 }
 assert.equal(bridgeLoad(true,2).release,1)
 assert.deepEqual(bridgeLoad(true,-1),idle)
})

test('任意三张单击、组合、同靶和空伤害卡都不叠位，单击优先落在靶位',()=>{
 const cards=Array.from({length:24},(_,i)=>({j:i%3,hit:{damage:[1,2,4].map(bit=>Number(!!(Math.floor(i/3)&bit)))}}))
 for(const a of cards)for(const b of cards)for(const c of cards){
   const hand=[a,b,c],slots=laneSlots(hand)
   assert.deepEqual([...slots].sort(),[0,1,2])
   for(let j=0;j<3;j++){
     const k=hand.findIndex(v=>v.hit.damage[j]&&v.hit.damage.filter(Boolean).length===1)
     const earlier=hand.findIndex(v=>!v.hit.damage.some(Boolean)&&v.j===j)
     if(k>=0&&(earlier<0||earlier>k))assert.equal(slots[k],j)
   }
 }
 assert.deepEqual(laneSlots([]),[])
 assert.deepEqual(laneSlots([{j:2,hit:{damage:[0,0,2]}}]),[2])
})

test('0 到 9 的百组比较题镜像排列，配对不会重复绘制计数物或越界',()=>{
 for(const h of [44,77,136])for(let a=0;a<10;a++)for(let b=0;b<10;b++){
   const left=[],right=[],targets=[],zeros=[]
   const p={line(){},circle(x,y,r,fill){
     if(fill===gold)left.push([x,y])
     else if(fill==='#56cfff')right.push([x,y])
     assert.ok(x-r>=0&&x+r<=260&&y-r>=0&&y+r<=h)
   },text(s,x){zeros.push([s,x])},button(id,label,x,y,w,height){targets.push(id);assert.ok(height>=44&&y+height<=h)}}
   drawPicture(p,{marks:[0,1,2]},{kind:'equal',a,b},0,0,260,h)
   assert.equal(left.length,a);assert.equal(right.length,b)
   assert.equal(zeros.length,Number(!a)+Number(!b))
   for(const [x,y] of left)assert.ok(x<130)
   for(const [x,y] of right)assert.ok(x>130)
   for(let j=0;j<Math.min(a,b);j++){
     assert.equal(left[j][1],right[j][1])
     assert.equal(left[j][0]+right[j][0],260)
   }
   assert.equal(new Set(targets).size,targets.length)
   assert.equal(targets.length>0,a*b>0)
 }
})

test('提前靠岸、星伴补灯和金环未达标按真实终点判定，试算不改路径',()=>{
 let full=0,miss=0,assisted=0,noring=0
 for(const pilot of pilots)for(const version of [0,1,2])for(const path of allPaths){
   const r={pilot,path:pathText(path.slice(0,-1)),water:0,star:version===1?1:0,...version===2?{card:0}:{}}
   const n=path.at(-1),real=drift({...r,path:pathText(path)})
   const view=dockPreview(Object.freeze(r),n)
   if(!real){assert.equal(view,undefined);continue}
   assert.equal(view.count,real.caught.length)
   const ok=real.course?real.hoop&&real.end===real.course.side&&real.caught.length===3:real.total===3
   assert.equal(view.full,ok)
   if(ok)full++;else miss++
   if(view.assisted)assisted++
   if(real.course&&!real.hoop)noring++
 }
 assert.ok(full&&miss&&assisted&&noring)
 const pair={water:0,pilot:'F03',star:0,card:0}
 assert.equal(dockPreview({...pair,path:'012'},3).full,false)
 assert.equal(dockPreview({...pair,path:'512'},3).full,true)
 assert.equal(dockPreview({...pair,path:'5123'},3),undefined)
 console.log({full,miss,assisted,noring})
})

test('上一版家庭导出仍可恢复，外来版本不接受',()=>{
 const file=archive(album)
 assert.equal(JSON.parse(file).version,'0.99.13')
 const previous=file.replace('"version":"0.99.13"','"version":"0.99.9"')
 assert.ok(inspectArchive(previous,album.mode))
 assert.throws(()=>inspectArchive(previous.replace('"version":"0.99.9"','"version":"0.99.10000"'),album.mode),/FORMAT/)
})

test('锚先接力，过船再过人，塔的存油和油艇的灯油各有去处',()=>{
 for(const route of ['fast','escort']){
   for(const energy of [0,1,2]){
     const m={area:0,index:5,energy,docking:{route},reef:{current:{route}}}
     const [load,choice]=sequenceFor(m,'fork')
     assert.match(load[2],/锚撑住了，巨蟹松手/)
     assert.equal(choice[2].includes('两种'),energy===2)
     const [sail]=sequenceFor(m,'road')
     assert.equal(sail[0],'sail')
     assert.match(sail[4],/放下桥/)
     const [lit]=sequenceFor(m,'harbor-lights')
     assert.match(lit[3],/存油/)
     assert.equal(lit[4].includes('照亮了浅滩'),route==='escort')
     for(const line of [story[5].event,lands[0].done,lit[3]])assert.doesNotMatch(line,/松开|松手/)
   }
 }
})
