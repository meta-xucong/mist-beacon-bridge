import test from 'node:test'
import assert from 'node:assert/strict'
import sharp from 'sharp'
import {Paint,packDir,landscape} from '../src/ui/paint.ts'
import {art,voyageSheets,voyageWidth} from '../src/ui/sheets.ts'
import {voyageParts,speakerBadge} from '../src/ui/voyageArt.ts'
import {islandScene} from '../src/ui/islandLight.ts'
import {routeWater} from '../src/ui/courseRibbon.ts'
import {welcome} from '../src/ui/reunion.ts'
import {tidePath} from '../src/domain/currents.ts'
import {openingMoves} from '../src/ui/lesson.ts'
import {archive,inspectArchive} from '../src/platform/archive.ts'
import {album} from './v025-fixtures.mjs'

test('六套透明原画的 23 个独立取景框保留内容、透明边和分包类型',async()=>{
 assert.equal(new Set(art).size,40)
 assert.equal(Object.keys(voyageParts).length,23)
 for(const key of voyageSheets){
   assert.equal(packDir(key),'expansion/')
   assert.equal(landscape(key),false)
   const image=sharp('assets/'+key+'.png')
   const {width,height,hasAlpha}=await image.metadata()
   assert.deepEqual([width,height,hasAlpha],[1254,1254,true])
   const rgba=await image.raw().toBuffer()
   const rects=Object.values(voyageParts).filter(([name])=>name===key)
   for(const [index,[,x,y,w,h]] of rects.entries()){
     assert.ok(x>=0&&y>=0&&x+w<=width&&y+h<=height)
     for(const [,l,t,r,d] of rects.slice(0,index))assert.ok(x>=l+r||l>=x+w||y>=t+d||t>=y+h)
     let opaque=0
     for(let i=x;i<x+w;i++)for(let j=y;j<y+h;j++)opaque+=Number(rgba[(j*width+i)*4+3]>112)
     assert.ok(opaque>w*h*.17&&opaque<w*h*.99,key+' '+opaque/(w*h))
   }
 }
})

// Observe the real drawing code without mocking the route calculation.
function drawing(){
 const ids=[],angles=[],strokes=[],calls=[]
 const stack=[];let balance=0,flip=false
 const grad={addColorStop(){}}
 const ctx=new Proxy({globalAlpha:1,save(){balance++;stack.push(flip)},restore(){balance--;flip=stack.pop()},
   scale(x,y){angles.push([x,y]);if(y<0)flip=!flip},measureText(){return {width:20}},
   createLinearGradient(){return grad},createRadialGradient(){return grad},
   drawImage(sheet,x,y,w,h,...coords){
     calls.push([x,y,w,h,...coords])
     for(const [id,[name,a,b]] of Object.entries(voyageParts)){
       if(!flip&&sheet===name&&Math.abs(x-a*voyageWidth/1254)<.01&&Math.abs(y-b*voyageWidth/1254)<.01)ids.push(id)
     }
   }},{get:(o,k)=>o[k]??(()=>{})})
 const p=new Paint(ctx,Object.fromEntries(art.map(k=>[k,k])))
 const line=p.line.bind(p)
 p.line=(pts,col,...args)=>{strokes.push([pts,col]);line(pts,col,...args)}
 return {p,ids,angles,strokes,finish(){
   assert.equal(balance,0);assert.ok(calls.every(a=>a.every(Number.isFinite)))
 }}
}
const run=(node,keys='',sea={})=>({node,id:'check/wake24/ok',sea,turns:[...keys].map(k=>({skill:{l:'light',g:'guard',b:'burst'}[k],active:'F02'}))})
function show(a,width=320,reply=false){
 const {p,ids,angles,strokes,finish}=drawing(),route=tidePath(a)
 const u={model:{player:{id:'F02'},route,area:route.area,index:route.level-1,sea:a.sea,reply,phase:'choose',fog:12},reduced:true}
 const before=JSON.stringify(u)
 if(a.node==='3-2')islandScene(p,u,width,500,0)
 routeWater(p,u,width,0,54,100)
 assert.equal(JSON.stringify(u),before)
 assert.equal(p.buttons.some(b=>b.id==='compass'),!route.saved)
 assert.ok(p.buttons.every(b=>b.w>=44&&b.h>=44&&b.x>=0&&b.x+b.w<=width))
 assert.equal(ids.filter(k=>k.endsWith('Boat')).length,1)
 finish()
 return {route,ids,angles,cracks:strokes.filter(([,color])=>color==='#9d3426').length}
}

test('厚冰留痕不提前开航，换挡、留火、薄冰和断连均读取真实动作',()=>{
 for(const [moves,heat,saved] of [['',0,false],['l',1,false],['ll',2,false],['lg',0,false],['llb',0,true],['lgl',1,false]]){
   const {ids,route,cracks}=show(run('3-2',moves),320,moves.length>=2)
   assert.equal(!!route.saved,saved,moves)
   assert.equal(ids.filter(x=>x==='ice').length,saved?0:2)
   assert.equal(cracks,heat);assert.ok(ids.includes('coalBoat'))
 }
 for(const [level,signal] of [['3-1',{}],['3-2',{signal:0}]]){
   for(const prefix of ['','l','lg'])assert.equal(show(run(level,prefix,signal)).ids.filter(x=>x==='ice').length,prefix==='lg'?0:1)
   assert.equal(show(run(level,'l',signal)).route.guide,'guard')
   assert.equal(show(run(level,'lg',signal)).route.saved,true)
 }
})
test('镜面偏转不篡改已接住的光，换人可接船。靠岸点灯、同向和逆向风一致',()=>{
 for(let i=1;i<=5;i++){
   for(const coast of [true,false]){
     const a=run('4-'+i,'',{coast}),s=show(a,680)
     assert.ok(s.ids.includes('sailBoat'))
     const path=openingMoves({area:3,index:i-1,route:s.route})
     const [one,two]=path.map(x=>x[0])
     const middle=show(run(a.node,one,a.sea))
     assert.equal(middle.route.span,1)
     assert.equal(middle.route.guide,path[1])
     for(const view of [s,middle])assert.ok(view.angles.some(([x,y])=>Math.sign(x)===(view.route.guide==='guard'?-1:1)&&Math.abs(x)===y))
     assert.ok(show(run(a.node,one+two,a.sea)).route.saved)
   }
   const node='2-'+i,r=show(run(node)),first=r.route.lane[0]
   assert.ok(r.ids.includes('postBoat')&&r.ids.includes('reflector'))
   const turn=show(run(node,first,{signal:1})).route
   assert.equal(turn.rays,1);assert.equal(turn.lane,r.route.lane)
   assert.ok(show(run(node,first+first,{signal:1})).route.saved)
   const relay=run(node,'bb')
   relay.turns[1].active='F03'
   assert.equal(show(relay).route.saved,true)
 }
 assert.ok(show(run('4-1','l',{signal:0,coast:true})).route.saved)
})
test('四张人物头像和团聚动画两端取样，绘图状态平衡',()=>{
 const d=drawing()
 for(const name of ['风岚','陶伯','澄澄','妈妈'])assert.equal(speakerBadge(d.p,name,50,50,24),true)
 assert.equal(speakerBadge(d.p,'小星',20,20,15),false)
 welcome(d.p,0,10,75,0,0);welcome(d.p,31,10,60,1,2)
 assert.deepEqual(d.ids,['windPost','smith','scout','mother','kneel','runner','embrace'])
 d.finish()
})
test('上一版导出可以继续使用，缺少题库标识和伪造将来版本拒收',()=>{
 const v=JSON.parse(archive(album))
 assert.equal(v.version,'0.99.13')
 const old={...v,version:'0.99.10'}
 assert.ok(inspectArchive(JSON.stringify(old),album.mode))
 for(const f of [{...old,catalog:undefined},{...old,version:'0.99.110'}])assert.throws(()=>inspectArchive(JSON.stringify(f),album.mode))
})
