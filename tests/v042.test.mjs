import assert from 'node:assert/strict'
import {Paint} from '../src/ui/paint.ts'
import {person} from '../src/ui/model.ts'
import {drills,needsPractice} from '../src/domain/companions.ts'
import {partnersView,editPair} from '../src/ui/bond.ts'
import {test} from 'node:test'
import {album,fleet,poses,again,port,stroke,get} from './v039-crew.mjs'
import {play} from './seas-fixtures.mjs'
import {command} from '../src/domain/model.ts'
import {valid,apply} from '../src/domain/game.ts'
import {archive,inspectArchive} from '../src/platform/archive.ts'
import {equipped,validPair} from '../src/domain/tandem.ts'
import {aim,fire,familyId,board,source,qualifies,surge,emptyRun} from '../src/domain/homeward.ts'
import {forecast,lastCast} from '../src/ui/portGuide.ts'
const v=g=>g.state.voyage.homeward
const brave={key:'F04',family:'F02',action:2,option:'brave-chase'}
const kind={...brave,key:'F01',option:'kind-guard'}
const pair={lead:3,mate:1,mood:'brave',path:'chase'}
const seed=fleet().state
function crew(s=seed){
  const g=play(s)
  g.act('crew')
  g.act('evolve',{family:'F02',key:'aboard',action:1,option:'guard'})
  return g
}
function finish(g,i){
  while(!get(g,i).end)stroke(g,i,0,undefined,1)
  assert.ok(get(g,i).won)
}
function reject(s,tamper){
  const copy=structuredClone(s)
  tamper(copy.voyage.homeward.training,copy.voyage.homeward.ports)
  assert.equal(valid(copy),false,String(tamper))
}

test('接力保存两套个性，旧版海域为空也可以启航，休息不抹去选择',()=>{
  const g=crew(album),old=g.state
  const request=command(old,'pairUp',brave)
  g.act('pairUp',brave)
  assert.equal(apply(g.state,request).ok,false)
  assert.deepEqual(equipped(v(g)),pair)
  assert.deepEqual(g.state.growth,old.growth)
  assert.deepEqual(g.state.study,old.study)
  assert.deepEqual(g.state.activity,old.activity)
  g.no('pairUp',brave)
  g.act('pairUp',kind);g.reload()
  assert.equal(g.state.voyage.fieldbook.paths.F02,'guard')
  g.act('pairUp',brave)
  assert.equal(g.state.voyage.fieldbook.paths.F02,'chase')
  assert.equal(v(g).training.pages['1-kind'].pair.lead,0)
  g.act('pairUp',{key:'rest'});g.reload()
  assert.equal(equipped(v(g)),undefined)
  g.no('pairUp',{key:'rest'})
  assert.equal(Object.keys(v(g).training.pages).length,2)
  assert.deepEqual(inspectArchive(archive(g.state),'island').voyage.homeward,v(g))
})

test('跨波只接一次，技能与错误顺序不扣机会，标准挑战不带入搭档',()=>{
  const g=crew()
  g.act('pairUp',brave);g.act('harbor')
  const trial=emptyRun(v(g),true)
  assert.equal(trial.pair,undefined)
  again(g,10)
  stroke(g,10,0,undefined,3)
  const b=get(g,10),hot=surge(b)
  assert.equal(aim(b,1,hot,7).tandem,undefined)
  assert.equal(aim(b,1,hot,10).tandem,undefined)
  assert.equal(aim(b,4,hot,0).tandem,undefined)
  assert.equal(aim(b,1,hot,0).tandem,true)
  stroke(g,10,0,hot,1)
  assert.equal(get(g,10).paired,2)
  while(!get(g,10).wave)stroke(g,10,0,undefined,3)
  stroke(g,10,0,undefined,3)
  assert.equal(aim(get(g,10),1,surge(get(g,10)),0).tandem,undefined)
  finish(g,10);g.reload()
  assert.equal(get(g,10).paired,2)
  const run=port(g,10).run
  assert.equal(qualifies('bare',run,{...get(g,10),hearts:3,pearls:2}),false)
  assert.deepEqual(v(g).training.pages['1-brave'].memory,{i:10,run})
  assert.equal(lastCast(10,{...run,log:run.log.slice(0,6)}).tandem,true)
  again(g,7)
  g.no('expedition',{area:7,key:'trialCast',action:0,family:'F04',option:'10'})
  assert.equal(board(7,trial).pair,undefined)
})

test('航行中重练，旧特技与首胜留影依旧按当时两只重算',()=>{
  const g=crew()
  g.act('pairUp',brave);g.act('harbor');again(g,7)
  stroke(g,7,0,0,3)
  g.act('crew');g.act('choosePath',{family:'F02',key:'guard',action:2})
  assert.equal(equipped(v(g)).path,'guard')
  g.act('harbor');g.reload()
  assert.equal(get(g,7).pair.path,'chase')
  g.no('expedition',{area:7,key:'cast',action:1,family:'F02',option:'15'})
  stroke(g,7,0,1,1)
  assert.equal(get(g,7).paired,2)
  g.act('expedition',{area:7,key:'cast',action:2,family:'F02',option:String(surge(get(g,7)))+'7'})
  finish(g,7)
  const memory=structuredClone(v(g).training.pages['1-brave'].memory)
  const {run}=memory
  assert.deepEqual(run.pair,pair)
  const frozen=board(7,run)
  g.act('crew');g.act('pairUp',{...brave,key:'F01',option:'brave-guard'})
  g.act('evolve',{key:'aboard',action:2,family:'F02',option:'chase'})
  g.act('harbor');g.reload()
  assert.deepEqual(get(g,7),frozen)
  assert.deepEqual(equipped(v(g)),{...pair,lead:0})
  again(g,7);stroke(g,7,0,0,0);stroke(g,7,0,1,1)
  finish(g,7);g.reload()
  assert.deepEqual(v(g).training.pages['1-brave'].memory,memory)
  const s=g.state
  reject(s,t=>{t.active='1-kind'})
  reject(s,t=>{t.pages['1-brave'].pair.path='guard'})
  reject(s,t=>{t.pages['1-brave'].memory.run.pair.path='guard'})
  reject(s,t=>{t.pages['1-brave'].memory.run.log='310'})
  reject(s,t=>{t.pages['1-brave'].memory.i=-1})
  reject(s,t=>{t.pages['1-brave'].memory.run.pair.extra=1})
  reject(s,t=>{delete t.pages['1-brave'].memory})
  reject(s,t=>{t.pages['1-brave'].pair.mate=9})
  reject(s,(t,p)=>{p[7].run.pair.mood='kind'})
  reject(s,(t,p)=>{p[7].run.edition=24})
})

test('不抢鲸的追击，保留鹿、护盾，已经回满不扣次数',()=>{
  const braveGuard={...pair,mate:0,path:'guard'}
  const x=fire(source(0,0,33,3,braveGuard),3,1,0)
  const a=fire(x,0,0,0)
  assert.equal(a.helped,2)
  assert.equal(a.paired,undefined)
  assert.deepEqual(a.left,[0,0,1])
  const kindGuard={...pair,mood:'kind',path:'guard'}
  for(const aid of [0,2]){
    const f=fire(source(7,aid,33,1,kindGuard),3,1,0)
    const j=f.left.findIndex((n,k)=>n&&k!==surge(f))
    const next=fire(f,1,j,0)
    assert.equal(next.paired,2)
    assert.equal(next.hearts,3)
    assert.equal(next.helped,undefined)
    assert.equal(next.ward,!!aid)
    assert.equal(fire(f,1,surge(f),0).paired,undefined)
  }
  const whale=fire(source(7,0,33,3,pair),3,0,0)
  const both=fire(whale,1,1,0)
  assert.equal(both.paired,2)
  assert.equal(both.helped,2)
  assert.equal(forecast(whale,1,1,0).help,3)
})
test('同样的碎冰雨起手，追浪缩短回合，护航能满心',()=>{
  for(const [mood,path,step,hearts] of [['brave','chase',6,2],['kind','guard',9,3]]){
    const start=source(7,0,33,undefined,{...pair,mood,path})
    let b=fire(fire(start,3,0,0),1,1,0)
    assert.equal(b.paired,2)
    while(!b.end)b=fire(b,1,surge(b),0)
    assert.deepEqual([b.won,b.step,b.hearts],[true,step,hearts])
  }
})

test('十个家族各有两套搭档和首次胜局，二十次重载和整档备份不丢页',()=>{
  const g=play(seed)
  g.act('crew')
  for(const family of Object.keys(g.state.growth.families)){
    if(needsPractice(g.state,family))for(const key of drills[family])g.act('rehearse',{key,family})
    g.act('evolve',{key:'aboard',action:1,family,option:'guard'})
  }
  for(let mate=0;mate<10;mate++)for(const option of ['brave-chase','kind-guard']){
    const lead=mate===3?1:3
    g.act('pairUp',{key:familyId(lead),family:familyId(mate),option,action:2})
    g.act('harbor')
    again(g,7)
    stroke(g,7,0,0,lead)
    stroke(g,7,0,1,mate)
    assert.equal(get(g,7).paired,2,option+mate)
    while(!get(g,7).end)stroke(g,7,0,undefined,mate)
    assert.ok(get(g,7).won)
    g.act('crew')
    g.reload()
  }
  const dump=archive(g.state),back=inspectArchive(dump,'island').voyage.homeward
  const p=Object.values(back.training.pages)
  assert.equal(p.length,20)
  assert.equal(p.filter(x=>x.memory?.i===7).length,20)
  assert.deepEqual(g.state.voyage.homeward,back)
})
test('旧命令、未解锁、畸形搭档和跨页伪造被拒绝',()=>{
  const early=play(poses.get('map-1-2'))
  early.act('crew');early.no('pairUp',brave)
  const g=play(seed)
  g.no('pairUp',brave);g.act('crew')
  g.no('pairUp',{...brave,action:1})
  g.act('evolve',{family:'F02',key:'aboard',action:1,option:'guard'})
  for(const patch of [{family:'F20'},{key:'F02'},{action:3},{option:'brave'},{option:'brave-guard-'},{option:'kind-fly'},{area:0},{key:'rest'},{key:'__proto__'},{family:2}])
    g.no('pairUp',{...brave,...patch})
  for(const patch of [{mate:0.5},{mate:3},{lead:-1},{lead:10},{path:'idle'},{mood:'winner'},{lead:'0'}]){
    const value={...pair,...patch}
    assert.equal(validPair(value),false)
    assert.equal(board(0,{log:'',aid:0,edition:33,pair:value}),undefined)
  }
  assert.equal(validPair(pair,{F02:2}),false)
  assert.equal(validPair(pair,{F02:1,F04:1}),false)
  g.act('pairUp',brave)
  for(const corrupt of [null,[],{},'__proto__',{pair:null}]){
    reject(g.state,t=>{t.pages['1-brave']=corrupt})
  }
  assert.ok(valid(g.state))
})

test('接力候选一至十只，窄屏和电脑每个头像都能点，底行和返回不重叠',()=>{
  const canvas=new Proxy({}, {get:()=>()=>({addColorStop(){}})})
  for(const [w,h] of [[320,568],[390,844],[1366,768]])for(let count=1;count<=10;count++){
    const roster=Array.from({length:10},(_,n)=>person('F'+String(n+1).padStart(2,'0'),n<count?3:1))
    const model={roster,homeward:{ports:{},nets:['','']},squad:roster.slice(0,3),field:[]}
    const u={model,pairLab:{pair:{mate:0,lead:1,mood:'brave',path:'guard'},picking:'mate'}}
    const p=new Paint(canvas,{})
    partnersView(p,u,w,h)
    assert.equal(p.buttons.length,count+1)
    for(const a of p.buttons){
      assert.ok(a.w>=44&&a.h>=44&&a.x>=0&&a.y>=0&&a.x+a.w<=w&&a.y+a.h<=h)
      for(const b of p.buttons)if(a!==b){
        assert.ok(a.x+a.w<=b.x||b.x+b.w<=a.x||a.y+a.h<=b.y||b.y+b.h<=a.y,a.id+' overlaps '+b.id)
      }
    }
    if(count===2){
      editPair(u,'sailor-1')
      assert.deepEqual([u.pairLab.pair.lead,u.pairLab.pair.mate],[0,1])
    }
  }
})
