import test from 'node:test'
import assert from 'node:assert/strict'
import {apply,valid} from '../src/domain/game.ts'
import {command} from '../src/domain/model.ts'
import {badges,pairs,newTwins,twinRun,validTwins} from '../src/domain/twins.ts'
import {freshSky,glide,layout,validSky} from '../src/domain/starlight.ts'
import {Paint} from '../src/ui/paint.ts'
import {stagePlan,horizon} from '../src/ui/oceanStage.ts'
import {adrift} from '../src/ui/shoal.ts'
import {source} from '../src/domain/homeward.ts'
import {nextGoal,skyScreen} from '../src/ui/starSea.ts'
import {personalResult} from '../src/platform/week.ts'
import {updateBoard} from '../src/platform/pages-week.ts'
import {question,lands} from '../src/domain/content.ts'
import {archive,inspectArchive} from '../src/platform/archive.ts'
import {play} from './seas-fixtures.mjs'
import {twelve,classic} from './v026-fixtures.mjs'
import {champ} from './v025-fixtures.mjs'
import {explore} from './v027-fixtures.mjs'
import {countWays} from './v030-fixtures.mjs'
test('逐个绘制十一海口、火光、冰缘、倒影，减动与横竖屏都能进入',()=>{
  const c=new Proxy({},{get:()=>()=>({addColorStop(){}})})
  for(const [w,h] of [[320,530],[390,844],[1366,768]])for(const lean of [true,false]){
    const p=new Paint(c,{}),stage=stagePlan(w,h,false)
    p.lean=lean;p.time=lean?0:2.7
    for(let i=0;i<11;i++){
      horizon(p,stage,source(i,0),h)
      for(let n=1;n<=3;n++)adrift(p,stage.c,stage.sail,stage.size*86,n,i===2||i===7)
    }
  }
})
const seed=twelve()
const survey=pairs.map(b=>countWays(b.rows))
const s=g=>g.state.voyage.homeward.sky?.twins??newTwins()
const input=(g,op,option=s(g).line)=>({key:'twin-'+op,area:s(g).at,action:s(g).line.length,option})
const go=(g,...args)=>g.act('soar',input(g,...args))
const follow=(g,path)=>{for(const k of path)go(g,'land',String('ABCDE'.indexOf(k)))}

test('双航线逐格穷举，满收早晚飞与留翼三星。分路和合流按真实落点计',()=>{
  assert.equal(survey.length,12)
  assert.equal(new Set(pairs.map(p=>JSON.stringify(p.rows))).size,12)
  let paths=0
  for(const [id,x] of survey.entries()){
    assert.equal(x.blocked,0)
    paths+=x.paths
    assert.equal(x.full.length,2)
    assert.ok(x.split>=1&&x.split<=2&&x.join>x.split&&x.drift&&x.zero&&x.one)
    assert.ok(x.full[0].fly+2<=x.full[1].fly)
    for(const [i,r] of x.full.entries()){
      assert.equal(twinRun(id,r.path).fly,r.fly)
      assert.equal(twinRun(id,r.path).stamp,badges[i])
      assert.match(r.events,/[WKC]/)
    }
    assert.equal(twinRun(id,x.drift).stamp,'drift')
    assert.equal(twinRun(id,x.zero).win,false)
    assert.equal(twinRun(id,x.one).stamp,undefined)
  }
  assert.equal(paths,42833)
})
test('按正式存档走完 36 枚印记，旧航程共存，备份可读，不能用新图刷旧成绩',()=>{
  const old=classic(seed,3),g=play(old)
  const main=old.voyage.homeward.sky
  for(const [id,x] of survey.entries()){
    if(id)go(g,'open',String(id))
    const paths=[x.full[0].path,x.full[1].path,x.drift]
    for(const [i,line] of paths.entries()){
      if(i)go(g,'retry')
      follow(g,line)
      assert.equal(s(g).log[id][badges[i]],line)
    }
    g.reload()
    assert.equal(s(g).log[id].last,x.drift)
  }
  const {twins,...rest}=g.state.voyage.homeward.sky
  assert.equal(Object.keys(twins.log).length,12)
  assert.ok(inspectArchive(archive(g.state),'island'))
  assert.deepEqual(rest,main)
  assert.deepEqual(g.state.study,old.study)
  assert.deepEqual(g.state.growth,old.growth)
  assert.deepEqual(g.state.voyage.homeward.ports,old.voyage.homeward.ports)
})
test('拒绝未解锁、跨图、伪造航印和旧点击。零星和改末步可恢复',()=>{
  const g=play(seed)
  // V0.49.1 opens twin charts island by island. The main sky route still requires 12 flags.
  play(champ).act('soar',input(g,'land','1'))
  play(champ).no('soar',{key:'land',option:'1',area:0,action:0})
  for(const id of ['-1','12','1.0','00',null,1])g.no('soar',input(g,'open',id))
  const old=command(g.state,'soar',input(g,'land','1'))
  follow(g,'B')
  g.no('soar',input(g,'open','1'))
  g.no('soar',{...input(g,'land','0'),area:1})
  go(g,'undo')
  assert.ok(!apply(g.state,old).ok)
  follow(g,survey[0].zero)
  g.no('soar',input(g,'refork'))
  go(g,'undo');go(g,'retry')
  const path=survey[0].full[0].path
  follow(g,path);g.no('soar',input(g,'undo'));go(g,'refork')
  g.reload();follow(g,path.at(-1))
  assert.deepEqual(s(g).log[0],{early:path,last:path})
  for(const damage of [t=>t.at=-1,t=>t.at=12,t=>t.log[0].late=path,t=>t.log[0].drift=path,t=>t.line+='C',
    t=>t.line=survey[0].full[1].path,t=>t.score=3,t=>t.log['01']=t.log[0],t=>t.log[0].last=null,
    t=>t.log[0].early='AAAAAA',t=>delete t.log[0].early,t=>t.log[10]=t.log[0]]){
    const copy=structuredClone(g.state)
    damage(copy.voyage.homeward.sky.twins)
    assert.equal(valid(copy),false)
  }
  assert.equal(validTwins(s(g),1),false)
})
test('个人路线只取已记录目标，旧版无上次字段可以继续，改走不掉最佳',()=>{
  const sky=freshSky()
  assert.equal(nextGoal(sky),undefined)
  const step=(key,option)=>assert.ok(glide(sky,{key,option,area:sky.at,action:sky.line.length}))
  const route=p=>{for(const k of p)step('land',String('ABCDE'.indexOf(k)))}
  route(explore(0).full)
  step('map','1');route(explore(1).full)
  // UI caches only immutable, committed snapshots.
  assert.equal(nextGoal(structuredClone(sky)).id,1)
  const log=sky.log.slice(),rows=layout(sky)
  step('retry',sky.line);route(explore(1).one)
  assert.deepEqual(sky.log,log)
  assert.equal(sky.last.path,explore(1).one)
  assert.equal(validSky({...sky,last:{id:20,path:'B'}},150),false)
  assert.equal(validSky({...sky,last:{id:1,path:'0'}},150),false)
  delete sky.last
  assert.ok(validSky(sky,150))
  assert.deepEqual(layout(sky),rows)
  step('retry',sky.line);route(explore(1).drift)
  assert.equal(nextGoal(structuredClone(sky)),undefined)
})
test('周榜以该船开局前的同周纪录为准。首胜、平分、进退、换船与跨周',()=>{
  let board,v,id=0,day=Date.UTC(2026,11,22),player='one'
  function op(op,key){
    const out=updateBoard(structuredClone(board),player,{op,key,id:v?.match?.id,step:v?.match?.step},day,()=>String(++id),()=>0)
    board=out.board;v=out.view;return v
  }
  function win(){
    op('start')
    for(let i=0;i<36&&v.match.phase!=='win';i++){
      const r=v.match,run=board.players[0].run
      op('move',r.phase==='rope'?lands[0].order[r.rope]:r.phase==='ask'?question(run.quiz[run.roundsDone]).answer:
        r.incoming>=8&&r.fog>15?'guard':r.energy===2?'burst':'light')
    }
    assert.equal(v.match.phase,'win')
  }
  assert.equal(op('open').rows.length,0)
  win()
  assert.equal(personalResult(v.match),'本周首胜')
  const best=v.best
  assert.match(personalResult({...v.match,prior:best-5}),/新纪录/)
  assert.match(personalResult({...v.match,prior:best+10}),/差 10/)
  assert.equal(personalResult({...v.match,prior:undefined}),undefined)
  win()
  assert.equal(personalResult(v.match),'追平纪录')
  assert.equal(op('open').match.prior,best)
  player='other'
  assert.equal(op('open').best,0)
  assert.equal(op('start').match.prior,0)
  player='one';day+=7*86400000
  assert.equal(op('open').rows.length,0)
  assert.equal(op('start').match.prior,0)
})
test('双航线逐步检查小屏、横屏和桌面触控，出入口不被旁观热点盖住',()=>{
  const c=new Proxy({},{get:()=>()=>({addColorStop(){}})})
  for(const [w,h] of [[320,530],[390,844],[844,530],[1366,768]])for(const [id,x] of survey.entries()){
    for(const line of [x.full[0].path,x.full[1].path,x.drift,x.zero])for(let i=0;i<=line.length;i++){
      const p=new Paint(c,{}),sky=freshSky()
      sky.twins={line:line.slice(0,i),at:id,log:{}}
      const viaBook=(id+i)%2===1
      const stack=[{panel:'arcade',tab:0,focus:''}]
      if(viaBook)stack.push({panel:'twinBook',tab:0,focus:''})
      skyScreen(p,{panel:'twins',tab:0,stack,reduced:true,model:{homeward:{sky}}},w,h)
      const active=p.buttons.filter(b=>!b.disabled)
      assert.equal(active.find(a=>a.id==='back')?.label,viaBook?'返回双航线':'返回小游戏')
      for(const a of active){
        assert.ok(a.x>=0&&a.y>=0&&a.x+a.w<=w&&a.y+a.h<=h&&a.w>=43&&a.h>=43,a.id)
        for(const b of active)if(a!==b)assert.ok(Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x)<.01||
          Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y)<.01,[w,id,i,a.id,b.id].join(' '))
      }
      if(i<line.length)assert.ok(active.some(a=>a.id==='twinStar-'+id+'-'+i+'-'+'ABCDE'.indexOf(line[i])))
    }
  }
})
