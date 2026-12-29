import assert from 'node:assert/strict'
import test from 'node:test'
import {marks,champ} from './v025-fixtures.mjs'
import {arrival,star} from './v067-fixtures.mjs'
import {play} from './seas-fixtures.mjs'
import {apply,valid} from '../src/domain/game.ts'
import {command} from '../src/domain/model.ts'
import {courses,family} from '../src/domain/content.ts'
import {drift,drifts,keepsake,litQuay} from '../src/domain/lanterns.ts'
import {archive,inspectArchive} from '../src/platform/archive.ts'
import {inspectVoyage,replay} from '../src/platform/sailing.ts'
import {present} from '../src/ui/model.ts'
import {Paint} from '../src/ui/paint.ts'
import {render} from '../src/ui/render.ts'

const log=g=>g.state.voyage.lanterns
const launch=(g,family='F03',area=0)=>g.act('lantern',{key:'launch',family,area})
function order(g,c){
  const {water:area,path:option,pilot:family}=log(g).live
  return c==='-'?{key:'back',area,option,family}:{key:'row',area,option,family,action:parseInt(c,12)}
}
function row(g,path){
  for(const c of path)g.act('lantern',order(g,c))
}
const recover=s=>inspectArchive(archive(s),s.mode)

test('T143 抢渡和护送各自留景，双岸、三池各记一次。主线、学习和其他航程不变',()=>{
  for(const route of ['fast','escort']){
    const s=arrival(route),g=play(s)
    for(const [water,paths] of [['5123','0126ab'],['59a623','012659ab'],['512673','51267b']].entries()){
      for(const [end,path] of paths.entries()){
        launch(g,'F03',water)
        row(g,path[0]);g.reload()
        assert.deepEqual(log(g).live,{bay:route,water,pilot:'F03',star:0,path:path[0]})
        row(g,path.slice(1))
        const l=log(g)
        assert.deepEqual(litQuay(l),[true,!!water||!!end])
        assert.equal(keepsake(l.last).total,3)
        assert.deepEqual(l.last,l.best[water*2+end])
        assert.equal(l.live,undefined)
        assert.deepEqual(recover(g.state).voyage.lanterns,l)
      }
    }
    const book=log(g).best
    assert.equal(Object.keys(book).length,6)
    launch(g,'F01',0);row(g,'0159a623')
    assert.deepEqual(log(g).best,book)
    launch(g,'F03',0);row(g,'0123')
    assert.equal(keepsake(log(g).last).total,2)
    assert.deepEqual(log(g).best,book)
    assert.deepEqual(g.state.study,s.study)
    assert.deepEqual(g.state.growth,s.growth)
    assert.deepEqual({...g.state.voyage,lanterns:undefined},{...s.voyage,lanterns:undefined})
  }
})

test('T143 三块水面、十种搭档、两岸都可全收。独立穷举全部完整路径和合法前缀',()=>{
  // Generate the finite board from geometry, independently of drift and reach.
  const routes=[],prefix=new Map()
  function walk(t){
    const i=t.at(-1)
    if(i===3||i===11){
      const path=t.slice(1).map(n=>n.toString(12)).join('')
      routes.push(path)
      for(let j=0;j<=path.length;j++){
        const s=path.slice(0,j)
        if(!prefix.has(s))prefix.set(s,new Set())
        if(path[j])prefix.get(s).add(parseInt(path[j],12))
      }
      return
    }
    for(let j=0;j<12;j++){
      if(!t.includes(j)&&Math.abs(j%4-i%4)+Math.abs((j>>2)-(i>>2))===1)walk([...t,j])
    }
  }
  walk([4])
  assert.equal(routes.length,38)
  const opt=[[8,6,6,8,4,6],[6,6,6,8,6,8],[6,4,4,6,6,6]]
  assert.deepEqual(drifts,[[0,2,9],[2,8,10],[2,7,9]])
  for(const pilot of Object.keys(champ.growth.families)){
    const element=family(pilot).element,offset=['芽','潮','焰'].indexOf(element)*2
    for(const [water,lights] of drifts.entries()){
      const best=[Infinity,Infinity]
      for(const [path,next] of prefix){
        const t={pilot,water,star:0,bay:'fast',path},b=drift(t)
        assert.deepEqual(new Set(b.open),next)
        assert.equal(b.end<0,next.size>0)
        const seen=lights.filter(l=>b.trail.slice(1).some(k=>{
          if(k===3||k===11)return false
          const x=l%4-k%4,y=(l>>2)-(k>>2)
          if(!x&&!y)return true
          if(element==='焰')return x===-1&&!y||!x&&y===1
          return (x===0||x===1)&&y===(element==='芽'?-1:1)
        }))
        assert.deepEqual(b.caught.slice().sort((a,b)=>a-b),seen)
        assert.equal(b.total,seen.length)
        const withStar=drift({...t,star:1})
        assert.equal(withStar.assist,b.end>=0&&seen.length===2)
        if(!next.size){
          assert.ok(b.total>=1)
          if(b.total===3)best[b.end]=Math.min(best[b.end],b.steps)
        }
      }
      assert.deepEqual(best,opt[water].slice(offset,offset+2),pilot+' '+water)
    }
  }
})

test('T143 星伴只补最后一盏，手捞优先。换同行星伴、切出或撤步不改变已经保存的出发阵容',()=>{
  const g=play(star(champ))
  launch(g,'F03')
  row(g,'0123')
  const saved=keepsake(log(g).last)
  assert.equal(saved.assist,true)
  assert.equal(saved.total,3)
  launch(g,'F01')
  row(g,'0159')
  g.act('crew')
  for(const action of [0,1])g.act('starPet',{key:'touch',area:2,action})
  g.act('starPet',{key:'follow',area:2,action:1})
  g.act('harbor')
  g.reload()
  assert.equal(log(g).live.star,1)
  row(g,'a623')
  assert.equal(log(g).best[0].pilot,'F01')
  assert.ok(keepsake(log(g).best[0]).rank>saved.rank)
  const prev=log(g)
  launch(g,'F03')
  assert.equal(log(g).live.star,2)
  row(g,'5-')
  assert.equal(drift(log(g).live).total,0)
  row(g,'-')
  assert.deepEqual(log(g),prev)
  launch(g,'F03');row(g,'5123')
  assert.equal(log(g).best[0].path,'5123')
  assert.equal(log(g).best[0].star,2)
})

test('T143 旧档没有渡桥记录时不编故事，打过下一关仍能继续。无权限或战斗中拒绝开启',()=>{
  // Finish one more battle. A save paused immediately on a recorded
  // bridge crossing must still carry the matching end-of-battle proof.
  const historic=structuredClone(marks.get('map-2-2'))
  for(const k of ['crossings','docking','beforeDock','oldBridgeBest'])delete historic.voyage[k]
  assert.ok(valid(historic))
  const s=inspectArchive(archive(historic).replace('"version":"1.0.0-rc.1"','"version":"0.66.0"'),historic.mode)
  const g=play(s)
  launch(g);row(g,'5')
  assert.equal(log(g).live.bay,'old')
  const remembered=log(g).live
  g.act('sail',{node:'2-2'})
  g.no('lantern',order(g,'1'))
  g.act('land')
  g.no('lantern',order(g,'1'))
  g.act('harbor')
  g.no('lantern',order(g,'1'))
  g.act('resume')
  g.fight();g.act('claim');g.reload()
  assert.deepEqual(log(g).live,remembered)
  row(g,'123')
  assert.equal(log(g).last.bay,'old')
  assert.deepEqual(recover(g.state).voyage.lanterns,log(g))
  for(const id of ['map-1-6','story-1-6','story-2-1']){
    play(marks.get(id)).no('lantern',{key:'launch',family:'F03',area:0})
  }
})

test('T143 防跳格、死路、自绕、过期回调、跨写入者、重复抵岸和借用未入队的伙伴',()=>{
  const s=marks.get('map-2-1'),g=play(s)
  const request={key:'launch',family:'F03',area:0}
  for(const extra of [{area:-1},{area:3},{area:1.2},{area:'0'},{star:1},{family:'F10'},{family:'toString'},{key:'row'},{option:''}]){
    g.no('lantern',{...request,...extra})
  }
  launch(g);g.no('lantern',request)
  const start=order(g,'5')
  for(const patch of [{action:11},{action:4},{action:6},{action:'5'},{area:1},{family:'F02'},{option:'0'},{score:3}]){
    g.no('lantern',{...start,...patch})
  }
  const cmd=command(g.state,'lantern',start)
  for(const patch of [{profile:'other'},{writerEpoch:cmd.writerEpoch+1},{expectedRev:cmd.expectedRev-1}]){
    assert.ok(!apply(g.state,{...cmd,...patch}).ok)
  }
  row(g,'5')
  g.no('lantern',start)
  g.no('lantern',order(g,'4'))
  row(g,'1')
  g.no('lantern',order(g,'0')) // surrounded by the start and the visiting boat
  row(g,'--')
  assert.ok(!apply(g.state,cmd).ok)
  row(g,'512')
  const land=command(g.state,'lantern',order(g,'3'))
  row(g,'3')
  assert.ok(!apply(g.state,land).ok)
  g.no('lantern',land.args)
  const one=log(g)
  launch(g)
  row(g,'5123')
  assert.deepEqual(one,log(g))
  assert.deepEqual(g.state.study,s.study)
  assert.deepEqual(g.state.growth,s.growth)
})

test('T143 重演拒绝篡改和串榜，含旧档、伪造伙伴、星伴、路径与水面',()=>{
  const g=play(marks.get('map-2-1'))
  launch(g);row(g,'5123')
  launch(g,'F02',2);row(g,'51')
  const corrupt=[
    l=>l.live.path='52',l=>l.live.path='515',l=>l.live.path='510',l=>l.live.path='5123',
    l=>l.live.path='0123456789a',l=>l.live.path='5aB',l=>l.live.path=null,
    l=>l.live.pilot='F10',l=>l.live.star=1,l=>l.live.star=-1,l=>l.live.water=3,
    l=>l.live.water='2',l=>l.live.bay='escort',l=>l.live.score=3,l=>l.reward=200,
    l=>l.last.path='5',l=>l.last.pilot='__proto__',l=>l.best[0].path='0123',
    l=>l.best[0].water=2,l=>l.best[0].path='0126ab',l=>l.best[1]=l.best[0],
    l=>l.best['01']=l.best[0],l=>l.best[9]=l.best[0],l=>l.best[0]=null,
    l=>delete l.best,l=>delete l.last,l=>l.live=0,l=>l.live=null
  ]
  for(const change of corrupt){
    const s=structuredClone(g.state)
    change(s.voyage.lanterns)
    assert.equal(valid(s),false,String(change))
  }
  assert.ok(valid(g.state))
})

function scene(s,w,h,panel='lampNight',extra={}){
  const p=new Paint(new Proxy({},{get:()=>()=>({addColorStop(){}})}),{})
  const u={model:present(s),panel,tab:0,focus:'F03',stack:[],motion:null,reduced:true,pressed:'',hover:'',...extra}
  render(p,u,w,h,550)
  return p.buttons
}
test('T143 灯会入口只在小游戏。最小画布按钮不重叠，航行和减弱动态只展示合法步进，港景不加操作',()=>{
  const g=play(star(champ)),s=g.state
  launch(g,'F03',0);row(g,'5')
  const during=g.state
  row(g,'123')
  const end=g.state
  const home=arrival('fast'),isle=play(home)
  launch(isle);row(isle,'5123')
  launch(isle);row(isle,'0126ab')
  for(const [w,h] of [[320,530],[320,568],[390,844],[640,294],[844,390],[1366,768]]){
    const map=scene(home,w,h,'play')
    assert.deepEqual(scene(isle.state,w,h,'play'),map)
    assert.ok(!map.some(a=>a.id==='lampNight'))
    assert.ok(scene(s,w,h,'arcade').some(a=>a.id==='lampNight'))
    for(const [state,opt] of [[s,{}],[during,{}],[end,{}],[end,{lampResult:true}]]){
      const buttons=scene(state,w,h,'lampNight',opt)
      const moving=scene(state,w,h,'lampNight',{...opt,reduced:false,demoAt:447})
      assert.deepEqual(buttons,moving)
      if(state===during)assert.deepEqual(buttons.filter(a=>a.id.startsWith('paddle')).map(a=>a.id),['paddle-0-5-1','paddle-0-5-6','paddle-0-5-9'])
      for(const [i,a] of buttons.entries()){
        const note=[a.id,w,h].join(' ')
        assert.ok(a.w>=44&&a.h>=44&&a.x>=0&&a.x+a.w<=w+.01&&a.y>=0&&a.y+a.h<=h+.01,note)
        for(const b of buttons.slice(i+1))assert.ok(Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x)<.01||
          Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y)<.01,note+' '+b.id)
      }
    }
  }
})

test('T143 本地服务端按同一批消息重演，导入途中档，重开一轮拒绝原档划船指令',()=>{
  const g=play(champ)
  function restore(s){
    const raw=archive(s)
    if(courses.length)return inspectVoyage(raw)
    assert.throws(()=>inspectVoyage(raw),/FORMAT/)
    return inspectArchive(raw,s.mode)
  }
  let remote=restore(g.state)
  function push(args){
    const move={kind:'turn',day:g.state.day,command:command(g.state,'lantern',args)}
    remote=replay(remote,move)
    g.act('lantern',args)
    assert.deepEqual(remote.voyage.lanterns,log(g))
    assert.throws(()=>replay(remote,move))
  }
  push({key:'launch',area:0,family:'F03'})
  for(const c of '5-5')push(order(g,c))
  remote=restore(remote)
  for(const c of '123')push(order(g,c))
  push({key:'launch',area:2,family:'F01'})
  push(order(g,'5'))
  const prior=command(g.state,'lantern',order(g,'9'))
  const fresh=replay(remote,{kind:'lap',day:g.state.day})
  assert.equal(fresh.voyage.lanterns,undefined)
  assert.throws(()=>replay(fresh,{kind:'turn',day:fresh.day,command:prior}))
  assert.equal(remote.voyage.lanterns.live.path,'5')
  assert.equal(remote.voyage.lanterns.best[0].path,'5123')
})
