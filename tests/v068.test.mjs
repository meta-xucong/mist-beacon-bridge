import test from 'node:test'
import assert from 'node:assert/strict'
import {apply,valid} from '../src/domain/game.ts'
import {command} from '../src/domain/model.ts'
import {drift,keepsake,landing,shortestCatch} from '../src/domain/lanterns.ts'
import {replay} from '../src/platform/sailing.ts'
import {archive,inspectArchive} from '../src/platform/archive.ts'
import {present} from '../src/ui/model.ts'
import {Paint} from '../src/ui/paint.ts'
import {render} from '../src/ui/render.ts'
import {play} from './seas-fixtures.mjs'
import {star} from './v067-fixtures.mjs'
import {champ} from './v025-fixtures.mjs'

const all=[],nextByPath=new Map()
// Independent enumeration. Do not consult drift or its own set of legal moves.
function walk(trail=[4],path=''){
  const at=trail.at(-1)
  if(at===3||at===11){all.push(path);return at===3?1:2}
  const next={}
  let reachable=0
  for(let n=0;n<12;n++){
    if(trail.includes(n)||Math.abs(n%4-at%4)+Math.abs((n>>2)-(at>>2))!==1)continue
    const mask=walk([...trail,n],path+n.toString(12))
    if(mask){next[n]=mask;reachable|=mask}
  }
  if(reachable)nextByPath.set(path,next)
  return reachable
}
walk()
const pilot='F02',water=0,bay='fast',outing={pilot,water,bay,star:1}
test('T146 只为本岸亲手最短航迹亮金冠，六项合计三十步',()=>{
  const minimum=[]
  for(const water of [0,1,2]){
    const cases=['F01','F02','F03'].flatMap(pilot=>all.map(path=>keepsake({...outing,pilot,water,path})))
    for(const bank of [0,1]){
      const group=cases.filter(b=>b.end===bank)
      const min=Math.min(...group.filter(b=>b.caught.length===3).map(b=>b.steps))
      minimum.push(min)
      for(const b of group)assert.equal(shortestCatch(water,b),b.caught.length===3&&b.steps===min)
    }
    for(const path of nextByPath.keys())assert.equal(shortestCatch(water,drift({...outing,water,path})),false)
  }
  assert.deepEqual(minimum,[4,6,6,6,4,4])
})
test('T145 三类网、三片水面对照所有合法前缀。岔口预告与实际可达岸一致',()=>{
  assert.equal(nextByPath.size,54);assert.equal(all.length,38)
  let changes=0
  for(const [path,options] of nextByPath){
    for(const water of [0,1,2])for(const pilot of ['F01','F02','F03']){
      const b=drift({...outing,path,pilot,water})
      assert.deepEqual(b.banks,options)
      assert.deepEqual(b.open,Object.keys(options).map(Number))
    }
    if(Object.values(options).reduce((a,v)=>a|v,0)===3)
      changes+=Object.entries(options).filter(([n,v])=>n!=='3'&&n!=='11'&&v!==3).length
  }
  assert.equal(changes,14)
  assert.deepEqual(drift({...outing,path:'56'}).banks,{2:1,7:3,10:2})
  assert.deepEqual(drift({...outing,path:'562'}).banks,{3:1})
})

const logs=g=>g.state.voyage.lanterns
const launch=(g,family,area)=>g.act('lantern',{key:'launch',family,area})
const stamp=g=>{const {pilot:family,water:area,path:option}=logs(g).live;return {family,area,option}}
function move(g,c){
  const before=structuredClone(logs(g))
  g.act('lantern',{key:'row',...stamp(g),action:parseInt(c,12)})
  return landing(before,logs(g))
}
function finish(g,path,id='F01',area=0){
  launch(g,id,area)
  return [...path].map(c=>move(g,c)).at(-1)
}
test('T146 送达、刷新、落后、同分不同路、同路追平、旧档读回和换水面',()=>{
  const s=star(champ),g=play(s)
  assert.equal(finish(g,'59ab'),'first')
  const one=keepsake(logs(g).last)
  assert.ok(one.assist&&one.steps===4)
  assert.equal(finish(g,'0159ab'),'better')
  assert.equal(finish(g,'59ab'),'behind')
  assert.equal(finish(g,'0126ab','F03'),'tie')
  assert.equal(finish(g,'0159ab'),'tie')
  const record=logs(g).best[1]
  assert.equal(record.path,'0159ab')
  assert.equal(keepsake(record).caught.length,3)
  assert.equal(landing(logs(g),logs(g)),undefined)
  assert.equal(finish(g,'59ab','F01',2),'first')
  assert.equal(finish(g,'5123','F03'),'first')
  const old=archive(g.state).replace('"version":"1.0.0-rc.1"','"version":"0.67.0"')
  assert.equal(JSON.parse(old).version,'0.67.0')
  assert.deepEqual(inspectArchive(old,g.state.mode).voyage.lanterns,logs(g))
  assert.deepEqual(g.state.study,s.study)
  assert.deepEqual(g.state.growth,s.growth)
})
test('T145 回港必须匹配完整未完路径，导入和重演均保留两岸，拒绝陈旧和重复回调',()=>{
  const g=play(champ)
  finish(g,'5123','F03');finish(g,'0126ab','F03')
  const keep=structuredClone(logs(g))
  launch(g,'F03',0)
  const stale={key:'dock',...stamp(g)}
  const blocked=args=>assert.equal(apply(g.state,command(g.state,'lantern',args),g.state.day).ok,false)
  blocked(stale)
  for(const c of '8951267')assert.equal(move(g,c),undefined)
  g.reload()
  const args={key:'dock',...stamp(g)}
  for(const patch of [stale,{area:1},{family:'F01'},{option:'895126'},{action:3},{node:'1-1'}])blocked({...args,...patch})
  const cmd=command(g.state,'lantern',args),task={kind:'turn',day:g.state.day,command:cmd}
  const restored=inspectArchive(archive(g.state),g.state.mode),remote=replay(restored,task)
  assert.throws(()=>replay(remote,task))
  g.act('lantern',args)
  assert.ok(valid(g.state))
  assert.deepEqual(logs(g),keep)
  assert.deepEqual(remote.voyage.lanterns,keep)
  blocked(args)
  launch(g,'F03',0)
  for(const c of '8951267')move(g,c)
  assert.equal(apply(g.state,cmd,g.state.day).ok,false)
})

function ui(s,extra,w,h){
  const p=new Paint(new Proxy({},{get:()=>()=>({addColorStop(){}})}),{})
  const u={model:present(s),panel:'lampNight',tab:0,focus:'F02',stack:[],motion:null,reduced:true,pressed:'',hover:'',...extra}
  render(p,u,w,h,550)
  return p.buttons
}
test('T145–146 三种选择页、查看旧路、确认返航与到岸结果，关动效也能用，热区至少 44',()=>{
  const g=play(star(champ)),start=g.state
  finish(g,'012673','F02')
  const end=g.state
  launch(g,'F02',0)
  move(g,'5');move(g,'6')
  const fork=g.state
  move(g,'2')
  const one=g.state
  for(const [w,h] of [[320,530],[320,568],[360,740],[390,844],[640,294],[844,390],[1366,768]]){
    for(const [state,opt] of [[start,{}],[start,{lampPeek:1}],[end,{lampPeek:0}],[end,{}],[end,{lampResult:true,lampStatus:'first'}],
       [fork,{lampTarget:1}],[one,{lampTarget:1}],[one,{lampReset:true}]]){
      const keys=ui(state,opt,w,h)
      assert.deepEqual(keys,ui(state,{...opt,reduced:false},w,h))
      for(const [i,a] of keys.entries()){
        const note=[a.id,w,h].join(' ')
        assert.ok(a.w>=44&&a.h>=44&&a.x>=0&&a.x+a.w<=w+.01&&a.y>=0&&a.y+a.h<=h+.01,note)
        for(const b of keys.slice(i+1))assert.ok(Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x)<.01||
            Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y)<.01,note+' '+b.id)
      }
      if(opt.lampPeek!==undefined)assert.deepEqual(keys.map(a=>a.id),['back','closeTrail','aimBank'])
      if(opt.lampReset)assert.deepEqual(keys.map(a=>a.id),['back','rowOn','dock-0-562'])
    }
  }
})
