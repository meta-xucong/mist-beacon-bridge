import test from 'node:test'
import assert from 'node:assert/strict'
import {waters,backup,reach} from '../src/domain/straits.ts'
import {glide,voyage,frontier,layout,emblemPage,freshSky,validSky,memories} from '../src/domain/starlight.ts'
import {Paint} from '../src/ui/paint.ts'
import {skyScreen} from '../src/ui/starSea.ts'
import {exportMark} from '../src/platform/sky-sync.ts'
import {archive,inspectArchive} from '../src/platform/archive.ts'
import {valid,apply} from '../src/domain/game.ts'
import {command} from '../src/domain/model.ts'
import {play} from './seas-fixtures.mjs'
import {twelve,solve,classic} from './v026-fixtures.mjs'
import {explore,series} from './v027-fixtures.mjs'

const seed=twelve()
const sea=g=>g.state.voyage.homeward.sky??freshSky()
function args(g,key,option){
  const s=sea(g)
  return {key,option,area:s.at,action:s.line.length}
}
const go=(g,key,option)=>g.act('soar',args(g,key,option))
const step=(g,line)=>{
  for(const digit of line)go(g,'land',/\d/.test(digit)?digit:String('ABCDE'.indexOf(digit)))
}
const to=(g,i)=>go(g,'map',String(i))
const solved=i=>explore(i).full
const run=g=>voyage(sea(g),sea(g).at,sea(g).line)
function at(id){
  const g=play(seed)
  for(let j=0;j<id;j++){step(g,solved(j));to(g,j+1)}
  return g
}

test('两版各千图独立遍历，奖励节奏变化、机关必要性、全分和留翼各有解',()=>{
  const {stats,fresh}=series(1024)
  console.log('two editions',JSON.stringify(stats))
  const [old,now]=stats
  assert.deepEqual(now.wrong,[])
  assert.equal(old.direct,1024)
  assert.equal(old.trade,0)
  assert.ok(now.trade>=400)
  assert.equal(old.patterns,1)
  assert.ok(now.direct<32&&now.patterns>200&&now.sizes.every(n=>n>=60))
  assert.ok(now.required.every(n=>n>300))
  assert.equal(now.both,1)
  const s={...freshSky(),from:0}
  assert.equal(new Set(fresh.map(p=>JSON.stringify(waters(p.id)))).size,1024)
  for(const r of fresh){
    assert.ok(voyage(s,r.id,r.full).full)
    assert.ok(voyage(s,r.id,r.drift).drift)
    assert.ok(voyage(s,r.id,r.one).win)
    assert.ok(!r.zero||!voyage(s,r.id,r.zero).win)
  }
  for(let i=0;i<12;i++){
    const r=explore(i,backup(i))
    assert.ok(r.full&&r.drift&&!r.both&&!r.blocked)
  }
  for(const id of [4095,4096,4097,4098,5001,10000]){
    const trial=explore(id)
    assert.ok(trial.full&&trial.drift&&!trial.both&&!trial.blocked)
    assert.ok(voyage(s,id,trial.full).full)
    assert.deepEqual(waters(id),waters(id))
  }
  const empty=freshSky()
  assert.equal(glide(empty,{key:'land',option:'5',area:0,action:0}),false)
  assert.deepEqual(empty,freshSky())
  const long={...s,log:fresh.map(v=>v.full),drift:Object.fromEntries(fresh.map(r=>[r.id,r.drift]))}
  assert.ok(validSky(long,20000))
  assert.equal(emblemPage(long),255)
  assert.equal(memories(long).perfect,1024)
})

test('海流只记入口，双珠只拿一次，撤回、读档和失败都可恢复',()=>{
  const g=play(seed)
  step(g,'CC')
  assert.deepEqual([run(g).pos,run(g).wing,run(g).pearls],[4,true,2])
  assert.equal(sea(g).line,'CC')
  g.reload()
  go(g,'undo','CC')
  assert.deepEqual([run(g).pos,run(g).wing,run(g).pearls],[2,true,0])
  step(g,'E')
  assert.equal(run(g).wing,false)
  assert.equal(run(g).pearls,2)
  go(g,'retry','CE')
  step(g,explore(0).zero)
  assert.ok(run(g).end&&!run(g).win)
  assert.equal(sea(g).log.length,0)
  const missed=sea(g).line
  go(g,'undo',missed)
  assert.equal(sea(g).line,missed.slice(0,-1))
  step(g,missed.at(-1))
  go(g,'retry',sea(g).line)
  step(g,solved(0))
  assert.ok(run(g).drift&&run(g).full)
  g.no('soar',args(g,'undo',sea(g).line))
  assert.equal(exportMark(sea(g),0,'local'),undefined)
})

test('金钥匙开同图星门，漏拿可绕开，风仅一排，退一步复原',()=>{
  const g=at(1),path=solved(1)
  step(g,path.slice(0,4))
  assert.ok(run(g).key)
  g.reload()
  go(g,'undo',sea(g).line);assert.equal(run(g).key,false)
  step(g,path.slice(3))
  assert.ok(run(g).full)
  go(g,'retry',path)
  const other=explore(1).drift
  step(g,other.slice(0,5))
  assert.equal(run(g).key,false)
  assert.equal(reach(run(g),1,layout(sea(g))[5]),undefined)
  g.no('soar',args(g,'land','1'))
  step(g,other.slice(5))
  assert.ok(run(g).drift)
  assert.equal(sea(g).log[1],path)
  to(g,2)
  assert.equal(run(g).key,false)
  const air=solved(2)
  step(g,air.slice(0,2))
  assert.ok(run(g).wind&&run(g).wing)
  step(g,air[2])
  assert.equal(run(g).pos,0)
  assert.ok(!run(g).wind&&run(g).wing)
  g.no('soar',args(g,'land','4'))
  g.reload();go(g,'undo',sea(g).line)
  assert.ok(run(g).wind&&run(g).wing)
  step(g,air.slice(2))
  assert.ok(run(g).full&&!run(g).wing)
  assert.deepEqual(g.state.study,seed.study)
  assert.deepEqual(g.state.growth,seed.growth)
})

test('旧六步图继续、零星重来、首张新图分界、旧页补章与备份',()=>{
  const x=classic(seed,3)
  const s=x.voyage.homeward.sky
  s.at=3;s.line=solve(3).zero.path
  assert.ok(valid(x))
  const g=play(x)
  go(g,'retry',s.line)
  g.reload()
  assert.equal(frontier(sea(g)),4)
  step(g,solve(3).full[0].path)
  to(g,4);step(g,solved(0))
  assert.equal(sea(g).log.length,5)
  to(g,0);assert.equal(layout(sea(g)).length,6)
  step(g,solve(0).full[0].path)
  assert.ok(exportMark(sea(g),0,'local'))
  for(let j=1;j<4;j++){
    to(g,j)
    step(g,solve(j).full[0].path)
    go(g,'retry',sea(g).line);step(g,solve(j).drift.path)
  }
  assert.equal(emblemPage(sea(g)),0)
  assert.deepEqual(inspectArchive(archive(g.state),'island').voyage.homeward.sky,sea(g))
  assert.deepEqual(g.state.voyage.homeward.ports,seed.voyage.homeward.ports)
})

test('旧回调、伪造风、改起点、跨图、非法航路、重复领印',()=>{
  const g=at(3)
  const payload=command(g.state,'soar',args(g,'land','1'))
  g.no('soar',{...args(g,'land','1'),wind:true})
  for(const input of ['-1','+1','01','5','C','',1,null])g.no('soar',args(g,'land',input))
  step(g,'B')
  g.no('soar',args(g,'map','0'))
  go(g,'undo','B')
  assert.equal(apply(g.state,payload).ok,false)
  step(g,solved(3))
  g.no('soar',args(g,'land','1'))
  for(const damage of [s=>s.from=1,s=>s.from=-1,s=>s.from=6,s=>s.from=0.1,s=>s.line='ABZ',s=>delete s.from,s=>s.wind=true,s=>s.log[1]='222222',s=>s.log[0]+='A',s=>s.drift[1]=s.log[1],s=>s.drift[4]='A',s=>s.at=5]){
    const copy=structuredClone(g.state)
    damage(copy.voyage.homeward.sky)
    assert.equal(valid(copy),false)
  }
  const old=structuredClone(sea(g).log)
  go(g,'retry',sea(g).line)
  step(g,explore(3).one)
  assert.deepEqual(sea(g).log,old)
})

test('窄屏触区按每步复核，两类目标、机关预览、减动和错一步',()=>{
  const ctx=new Proxy({}, {get:()=>()=>({addColorStop(){}})})
  const p=new Paint(ctx,{})
  const scene={panel:'sky',reduced:true,model:{homeward:{}}}
  const s={...freshSky(),from:0}
  let screens=0
  for(let i=0;i<48;i++){
    const a=explore(i),board=waters(i)
    s.at=i
    for(const path of [a.full,a.drift,a.zero].filter(Boolean)){
      for(let n=0;n<=path.length;n++){
        const sky={...s,line:path.slice(0,n)}
        scene.model.homeward.sky=sky
        p.buttons=[]
        skyScreen(p,scene,320,530)
        screens++
        const live=p.buttons.filter(b=>!b.disabled)
        for(let j=0;j<live.length;j++){
          const b=live[j]
          assert.ok(b.w>=43&&b.h>=43&&b.x>=0&&b.y>=0&&b.x+b.w<=320&&b.y+b.h<=530)
          assert.equal(p.hit(b.x+b.w/2,b.y+b.h/2)?.id,b.id)
          for(const v of live.slice(0,j)){
            const overlap=Math.min(b.x+b.w,v.x+v.w)-Math.max(b.x,v.x)>0.1&&Math.min(b.y+b.h,v.y+v.h)-Math.max(b.y,v.y)>0.1
            assert.ok(!overlap,[i,path,n,b.id,v.id].join(' '))
          }
        }
        if(n===path.length)continue
        const choices=live.filter(b=>b.id.startsWith('landStar'))
        const state=voyage(sky,i,sky.line)
        const expect=board[n].flatMap((_,j)=>reach(state,j,board[n])?[j]:[])
        assert.deepEqual(choices.map(b=>+b.id.at(-1)),expect)
        assert.ok(expect.includes('ABCDE'.indexOf(path[n])))
      }
    }
    s.log.push(a.full);s.drift[i]=a.drift
  }
  console.log('short screens',screens)
})
