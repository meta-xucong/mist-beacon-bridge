import assert from 'node:assert/strict'
import test from 'node:test'
import {createServer} from 'node:http'
import {chart,sail,skyVersion,emblemPage} from '../src/domain/starlight.ts'
import {allQuestions,courses} from '../src/domain/content.ts'
import {current,netView} from '../src/domain/shoals.ts'
import {archive,inspectArchive} from '../src/platform/archive.ts'
import {outbox,exportMark,testChannel} from '../src/platform/sky-sync.ts'
import {apply,valid} from '../src/domain/game.ts'
import {command} from '../src/domain/model.ts'
import {play} from './seas-fixtures.mjs'
import {champ} from './v025-fixtures.mjs'
import {twelve,lesson,solve,classic} from './v026-fixtures.mjs'
const base=twelve()
const flight=(g,path)=>{
  for(const option of path){
    const s=g.state.voyage.homeward.sky
    g.act('soar',{key:'land',area:s?.at??0,action:s?.line.length??0,option})
  }
}
test('前 1024 张星图独立穷举，无死路且张张可满收集',()=>{
  let jump=0,all=0
  const layouts=new Set()
  for(let i=0;i<1024;i++){
    const sim=solve(i)
    layouts.add(JSON.stringify(chart(i)))
    assert.equal(sim.blocked,0)
    assert.ok(sim.full.length>0&&sim.drift)
    assert.ok(sail(i,sim.drift.path).drift)
    if(i)assert.ok(sim.full.every(x=>x.jump))
    for(const {path} of sim.full)assert.ok(sail(i,path).full)
    jump+=Number(sim.full.every(t=>t.jump))
    all+=sim.count
  }
  assert.ok(jump>512)
  assert.equal(layouts.size,1024)
  console.log('enumerated',all,'routes, flight required',jump)
})
test('未集齐限制、旧回调、双飞、覆写、重载、低分和跨图',()=>{
  const seed=structuredClone(base)
  delete seed.voyage.homeward.ports[5].solo
  assert.ok(valid(seed))
  const first={area:0,key:'land',action:0,option:'0'}
  play(seed).no('soar',first)
  const g=play(classic(base)),sky=()=>g.state.voyage.homeward.sky
  const stale=command(g.state,'soar',first)
  for(const change of [{action:1},{area:1},{option:'0x'},{family:'F02'},{key:'map',option:'4'},{key:'skin',option:'2'}])g.no('soar',{...first,...change})
  flight(g,'0')
  assert.ok(!apply(g.state,stale).ok)
  g.no('soar',{...first,action:1,option:'2'})
  g.no('soar',{...first,action:1,key:'map',option:'0'})
  g.act('soar',{...first,action:1,key:'undo'})
  const p=solve(0)
  flight(g,p.zero.path)
  assert.equal(sky().log.length,0)
  g.no('soar',{...first,action:6,key:'map',option:'1'})
  g.act('soar',{...first,action:6,key:'retry',option:p.zero.path})
  flight(g,p.full[0].path);g.reload()
  const best=structuredClone(sky().log)
  g.act('soar',{...first,action:6,key:'retry',option:best[0]})
  flight(g,p.simple.path)
  assert.deepEqual(sky().log,best)
  const legacy=classic(g.state,13)
  legacy.voyage.homeward.sky.line=best[0]
  legacy.voyage.homeward.sky.log[0]=best[0]
  legacy.voyage.homeward.sky.drift[0]=best[0]
  const prior=play(legacy)
  for(let i=1;i<=12;i++){
    prior.act('soar',{key:'map',area:i-1,action:6,option:String(i)})
    flight(prior,solve(i).full[0].path)
  }
  prior.act('soar',{key:'skin',area:12,action:6,option:'4'})
  assert.equal(prior.state.voyage.homeward.sky.skin,4)
  assert.equal(emblemPage(prior.state.voyage.homeward.sky),-1)
  for(let i=0;i<8;i++){
    prior.act('soar',{key:'map',area:prior.state.voyage.homeward.sky.at,action:6,option:String(i)})
    flight(prior,solve(i).drift.path)
    assert.equal(emblemPage(prior.state.voyage.homeward.sky),Math.floor((i+1)/4)-1)
  }
  assert.deepEqual(inspectArchive(archive(prior.state),'island').voyage.homeward.sky,prior.state.voyage.homeward.sky)
  assert.deepEqual(base.study,prior.state.study)
  assert.deepEqual(base.growth,prior.state.growth)
  for(const corrupt of [s=>s.log[0]='000000',s=>s.log[1]='404040',s=>s.line='55555',s=>s.skin=5,s=>s.score=9,s=>s.at=45,s=>s.drift['-1']=best[0],s=>s.drift[2]=s.log[2],s=>s.log[0]='']){
    const copy=structuredClone(prior.state)
    corrupt(copy.voyage.homeward.sky)
    assert.ok(!valid(copy))
  }
})
test('旧网从第 1、2 段继续，满网可重捞，不能偷领助战或跳段',()=>{
  for(const k of [0,1]){
    const area=1+2*k,legacy=structuredClone(champ),v=legacy.voyage.homeward
    delete v.dives
    for(const key of Object.keys(v.ports))if(+key>area)delete v.ports[key]
    v.nets[k]='1'
    if(!k)v.nets[1]=''
    assert.ok(valid(legacy))
    const g=play(legacy),value=()=>g.state.voyage.homeward,now=()=>netView(value(),k)
    const cast=()=>{
      const r=now(),a={area,action:r.n,option:r.option,key:'haul'}
      g.no('expedition',{...a,option:r.move((r.lane+1)%r.width)})
      g.act('expedition',a);g.no('expedition',a);g.reload()
    }
    g.no('expedition',{key:'dive',area,action:1,option:'0'})
    cast();cast()
    assert.equal(value().nets[k],'123')
    for(let round=0;round<12;round++){
      const a={key:'dive',area,action:3,option:String(round)}
      g.act('expedition',a);g.no('expedition',a)
      assert.equal(now().round,round+1)
      cast();cast();cast()
      assert.equal(now().n,3)
      assert.equal(value().nets[k],'123')
    }
    assert.deepEqual(g.state.study,legacy.study)
    assert.deepEqual(g.state.growth,legacy.growth)
    const bad=structuredClone(g.state)
    bad.voyage.homeward.dives[k].path='999'
    assert.equal(valid(bad),false)
  }
})
test('潮汐图案可逆，连续再捞变道，灯光不原地命中',()=>{
  for(const k of [0,1])for(let seed=0;seed<2503;seed+=7){
    let prev=''
    const distinct=new Set()
    for(let round=1;round<=48;round++){
      const path=[0,1,2].map(n=>{
        const r=current(k,seed,round,n)
        const options=Array.from({length:r.width},(_,i)=>i)
        assert.equal(new Set(options.map(r.exit)).size,r.width)
        assert.equal(options.filter(i=>r.exit(i)===r.dest).length,1)
        if(k){assert.notEqual(r.lane,2);assert.notEqual(r.dest,r.decoy)}
        return r.lane
      }).join('')
      assert.notEqual(path,prev)
      prev=path;distinct.add(path)
    }
    assert.ok(distinct.size>=8,k+' '+seed+' '+distinct.size)
  }
})
test('四册八题，点图不构成作答，首次错误和订正各留一次，变式共用证据',{skip:!courses.length},()=>{
  const cards=allQuestions.filter(q=>q.id.startsWith('H26_'))
  assert.equal(cards.length,8)
  assert.equal(new Set(cards.map(q=>q.evidenceId)).size,4)
  const expected=[90/3,180/4,(16-4)/(3-1),(17-3)/(4-2),(3*4+2*2)/2,(4*4+2*2)/4,5-1,3-1]
  for(const [i,q] of cards.entries()){
    assert.equal(Number(q.answer),expected[i])
    const g=lesson(q)
    const n=g.state.study.history.length
    const stale=command(g.state,'lessonPick',{option:q.answer})
    g.act('lessonPick',{option:'9'});g.reload()
    assert.ok(!apply(g.state,stale).ok)
    g.no('lessonPick',{option:'9'})
    g.act('lessonPick',{option:q.answer})
    const h=g.state.study.history
    assert.equal(h.length,n+1);assert.equal(h[n].first,'wrong')
    assert.ok(h[n].done)
    assert.equal(h[n].repeat,!!(i%2))
  }
})
test('独立回环服务只接匿名正式路线，离线恢复、回执丢失、撤回、双端竞争、删除',async()=>{
  const channel=testChannel()
  const server=createServer(async(req,res)=>{
    let data=''
    for await(const chunk of req)data+=chunk
    res.end(JSON.stringify(channel.receive(JSON.parse(data))))
  })
  await new Promise(ok=>server.listen(0,'127.0.0.1',ok))
  try{
    const url='http://127.0.0.1:'+server.address().port+'/'
    const deliver=async job=>(await fetch(url,{method:'POST',body:JSON.stringify(job)})).json()
    const g=play(classic(base))
    flight(g,solve(0).full[0].path)
    const sky=g.state.voyage.homeward.sky
    for(const origin of ['copy','probe'])assert.equal(exportMark(sky,0,origin),undefined)
    const mark=exportMark(sky,0,'local')
    assert.deepEqual(Object.keys(mark).sort(),['chart','path'])
    const job={op:'save',...mark},raw={...job,base:0,rule:skyVersion}
    for(const bad of [{points:123},{name:'test'},{rule:'old'},{origin:'copy'},{path:'444444'},{study:{}},{op:'probe'}]){
      assert.equal((await deliver({...raw,...bad})).status,'invalid')
    }
    let offline=true,lost=true
    const client=outbox(async j=>{
      if(offline)throw Error('offline')
      const r=await deliver(j)
      if(lost){lost=false;throw Error('lost ack')}
      return r
    })
    client.push(job);client.cancel()
    assert.equal(client.waiting,0)
    client.push(job)
    await assert.rejects(client.flush(),/offline/)
    assert.equal(channel.read(),undefined)
    offline=false
    await assert.rejects(client.flush(),/lost ack/)
    assert.deepEqual(channel.read(),{...mark,points:15})
    assert.equal(await client.flush(),'ok')
    assert.equal(client.version,1)
    assert.equal(client.waiting,0)
    const two=await Promise.all([deliver({...raw,base:1,path:solve(0).simple.path}),deliver({op:'withdraw',base:1,rule:skyVersion})])
    assert.deepEqual(two.map(x=>x.status).sort(),['ok','stale'])
    const other=outbox(deliver,2)
    other.push({op:'withdraw'})
    assert.equal(await other.flush(),'ok')
    assert.equal(channel.read(),undefined)
    assert.equal((await deliver(raw)).status,'stale')
    other.push({op:'delete'})
    await other.flush()
    assert.equal((await deliver({...raw,base:4})).status,'gone')
    assert.equal(channel.read(),undefined)
    assert.equal(g.state.voyage.homeward.sky.log[0],mark.path)
  }finally{server.close()}
})
