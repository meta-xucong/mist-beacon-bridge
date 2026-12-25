import test from 'node:test'
import assert from 'node:assert/strict'
import {initial,command,type Game,type Operation,type Args} from '../src/domain/model.ts'
import {island,question,rankOf,rules,stage,clone} from '../src/domain/content.ts'
import {apply,canInvite,valid} from '../src/domain/game.ts'
import {knots,knotNeeded} from '../src/domain/voyage.ts'
import {pack,unpack} from '../src/platform/save.ts'
import {version} from '../src/domain/records.ts'
import {rankedRun,type RankingPort,type Ticket} from '../src/platform/ranking.ts'

function step(s:Game,op:Operation,args:Args={}){
  const c=command(s,op,args),r=apply(s,c)
  if(!r.ok)throw Error([op,JSON.stringify(args),s.activity.node,s.voyage?.screen,r.reason].join(' '))
  assert.ok(valid(r.state))
  const disk=unpack(pack(r.state),s.mode)!
  assert.deepEqual(disk,r.state)
  assert.equal(apply(disk,c).ok,false)
  return disk
}
function block(s:Game,op:Operation,args:Args={}){
  const copy=clone(s)
  const r=apply(s,command(s,op,args))
  assert.equal(r.ok,false,op)
  assert.deepEqual(s,copy)
}
function launch(id='F02',mode:'island'|'pinyin'='island'){
  return step(step(initial(mode),'start'),'adopt',{family:id})
}
// Replay the V0.9 story snapshot and its three fixed knots. These historical
// contracts remain supported for unfinished saves. See reef.test.ts for new sails.
function enter(s:Game,node:string){
  const old=step(s,'sail',{node})
  delete old.activity.reef
  delete old.voyage!.pets
  old.activity.fog=stage(node).initialFog
  old.activity.id=old.activity.id.split('/pets12')[0]
  const restored=unpack(pack(old),old.mode)!
  assert.ok(restored && valid(restored))
  return step(restored,'land')
}
function answer(s:Game){
  return step(s,'pick',{option:question(s.activity.issued!.item).answer})
}
function win(s:Game,invite=true){
  const before=s.selection.slots[s.activity.subject],a=s.activity
  let k=0
  while(s.activity.phase!=='won'){
    assert.ok(k++<12)
    if(knotNeeded(s.activity)){
      block(s,'attack',{skill:'light'})
      const i=s.activity.knots!
      block(s,'knot',{key:knots[(i+1)%3]})
      s=step(s,'knot',{key:knots[i]})
      continue
    }
    if(invite&&canInvite(s)){s=answer(step(s,'invite'));break}
    const act=s.activity
    const heavy=act.node==='1-6'&&act.roundsDone%3===1
    const q=step(s,'attack',{skill:heavy?'guard':act.energy===2?'burst':'light'})
    if(a.node==='1-6'){
      assert.equal(q.activity.issued!.purpose,'tower')
      assert.equal(q.activity.issued!.slot,null)
      if(act.roundsDone===1)assert.equal(q.activity.health,act.limit-4)
    }
    s=answer(q)
  }
  if(invite&&canInvite(s))s=answer(step(s,'invite'))
  if(a.node==='1-6'){
    assert.equal(s.activity.knots,3)
    assert.equal(s.selection.slots[a.subject],before)
    assert.equal(s.voyage!.last!.turns[1].incoming,9)
    assert.equal(s.voyage!.last!.turns[1].health,a.limit-4) // V0.5 桥盾完全抵挡这次重击。
    assert.equal(s.voyage!.last!.turns.at(-1)!.incoming,0)
  }
  return s
}
function finish(s=launch(),invite=true){
  for(const [i,d] of island.entries()){
    s=win(enter(s,d.node),invite)
    assert.deepEqual([s.growth.xp,s.growth.shells,s.growth.awards.length,rankOf(s.growth.xp)],
      [i===5?70:(i+1)*10,i===5?45:(i+1)*6,i+1,i===5?3:i<2?1:2])
    assert.equal(s.activity.rank,d.referenceRank)
    block(s,'harbor');block(s,'restart');block(s,'begin',{node:d.node})
    s=step(s,'claim');block(s,'claim')
  }
  assert.equal(s.voyage!.screen,'finish')
  return s
}
for(const id of rules.starters)for(const mode of ['island','pinyin'] as const){
  test('A07 · 六站可通、满队、进化、船饰与结局 '+id+' '+mode,()=>{
    let s=finish(launch(id,mode))
    assert.equal(Object.keys(s.growth.families).length,4)
    assert.equal(s.growth.squad.length,3)
    s=step(s,'crew')
    const recruit=Object.keys(s.growth.families).find(k=>!s.growth.squad.includes(k))!
    s=step(s,'lead',{family:recruit})
    assert.equal(s.growth.squad[0],recruit)
    for(const family of Object.keys(s.growth.families)){
      s=step(s,'evolve',{family})
      assert.equal(s.voyage!.screen,'evolved')
      assert.equal(s.growth.families[family],2)
      s=step(s,'crew')
      block(s,'evolve',{family})
    }
    s=step(step(s,'harbor'),'shop')
    block(s,'buy',{key:'gold'})
    for(const key of ['star','flag']){
      s=step(s,'buy',{key})
      block(s,'buy',{key})
    }
    assert.equal(s.growth.shells,0)
    s=step(step(s,'harbor'),'ending')
    s=step(s,'harbor')
    const retry=win(enter(s,'1-6'))
    assert.equal(retry.activity.reward,false)
    assert.equal(retry.growth.shells,0)
    assert.equal(retry.growth.xp,70)
    assert.equal(step(retry,'claim').voyage!.screen,'map')
  })
}
test('不收伙伴也能首通，重访补收、进化，不重复加钱',()=>{
  let s=step(finish(launch(),false),'harbor')
  assert.equal(s.growth.squad.length,1)
  s=step(win(enter(s,'1-2')),'claim')
  assert.equal(s.growth.shells,45)
  assert.equal(s.growth.squad.length,2)
  assert.equal(step(step(s,'crew'),'evolve',{family:'F04'}).growth.families.F04,2)
})
test('危险入口、跨站换题、未答题回港、重开、改档和未解锁购买',()=>{
  const intro=step(initial('island'),'start')
  for(const id of ['F04','F05','constructor'])block(intro,'adopt',{family:id})
  let s=launch()
  for(const node of ['1-2','1-6','2-1','5-1',''])block(s,'sail',{node})
  for(const op of ['ending','buy','claim','shop','lead','knot','evolve'] as Operation[])block(s,op)
  const crew=step(s,'crew')
  block(crew,'evolve',{family:'F02'});block(crew,'lead',{family:'F04'})
  s=step(enter(s,'1-1'),'attack',{skill:'light'})
  s=step(s,'hint')
  const task=clone(s.activity.issued)
  s=step(s,'harbor')
  for(const op of ['sail','crew','buy','ending','pick','restart'] as Operation[])block(s,op,{node:'1-1'})
  s=step(s,'resume')
  assert.deepEqual(s.activity.issued,task)
  s=step(step(s,'restart'),'attack',{skill:'guard'})
  assert.equal(s.activity.issued!.issue,task!.issue)
  assert.equal(s.activity.issued!.first,'help')
  const tampered=clone(s)
  tampered.growth.clears=['1-6']
  assert.equal(valid(tampered),false)
  tampered.growth.clears=[]
  tampered.growth.shells=500
  assert.equal(valid(tampered),false)
  assert.equal(stage(s.activity.node).node,'1-1')
})
test('榜单协议仅接受签发局，忽略本地记录、重复调用和无校验回执',async()=>{
  const t:Ticket={source:'server',board:{stageId:'1-6',key:'tower-week',period:'week1'},runId:'r1',ruleVersion:version,expiresAt:99}
  const turns=finish().voyage!.last!.turns
  const ids=turns.map((_,i)=>String(i))
  let called=0
  const service:RankingPort={async identity(){throw Error()},async issue(){return t},async read(){return {entries:[]}},
    async submit(data){
      called++
      assert.equal(data.idempotencyKey,t.runId)
      assert.ok(!JSON.stringify(data).includes('secret'))
      return {runId:t.runId,rank:5,points:10}
    }}
  const post=rankedRun(service,t)
  assert.throws(()=>post(turns,ids,99))
  assert.throws(()=>post(turns,[],55))
  assert.throws(()=>rankedRun(service,{...t,source:'offline'} as unknown as Ticket)(turns,ids,55))
  await Promise.all([post(turns.map(q=>({...q,secret:'x'})),ids,10),post(turns,ids,10)])
  assert.equal(called,1)
})
test('恢复时复算每回合，拒绝伪造的伤害、阵容、绳扣、领奖或跨局战报',()=>{
  let s=launch()
  for(const d of island.slice(0,5))s=step(win(enter(s,d.node)),'claim')
  const battle=enter(s,'1-6')
  const once=answer(step(battle,'attack',{skill:'light'}))
  const edits:((s:Game)=>void)[]=[
    s=>s.activity.fog--,
    s=>s.activity.energy++,
    s=>s.activity.turns![0].health--,
    s=>s.activity.health++,
    s=>s.activity.party.reverse(),
    s=>s.activity.knots=3,
    s=>s.activity.rank=3,
    s=>s.growth.awards.push('苔桥守灯章'),
    s=>s.growth.purchased=['flag'],
    s=>s.growth.families.F02=3 // Second form is now legal from 1-3.
  ]
  for(const change of edits){
    const bad=clone(once);change(bad)
    assert.ok(!valid(bad))
    assert.throws(()=>pack(bad),/BAD_SAVE/)
  }
  const won=win(once)
  const price=clone(won)
  price.voyage!.last!.runId='earlier'
  assert.ok(!valid(price))
  block(price,'claim')
  const race=command(won,'claim')
  const next=step(won,'claim')
  assert.equal(apply(next,race).ok,false)
  const again=enter(step(next,'harbor'),'1-6')
  assert.notEqual(again.activity.id,won.activity.id)
  assert.equal(apply(again,race).ok,false)
})

test('半雾、锁绳、暂回港和重开守塔均不跳过绳扣',()=>{
  let s=launch()
  for(const d of island.slice(0,5))s=step(win(enter(s,d.node),false),'claim')
  s=enter(s,'1-6')
  assert.equal(knotNeeded({...s.activity,fog:26}),false)
  assert.equal(knotNeeded({...s.activity,fog:25}),true)
  assert.equal(knotNeeded({...s.activity,fog:0}),false)
  for(let i=0;i<3;i++)s=answer(step(s,'attack',{skill:'light'}))
  s=step(s,'knot',{key:'星'})
  block(s,'knot',{key:'日'})
  s=step(step(s,'harbor'),'resume')
  assert.equal(s.activity.knots,1)
  s=step(s,'restart')
  assert.equal(s.activity.knots,0)
  assert.equal(s.activity.fog,50)
  assert.equal(s.growth.xp,50)
  block(s,'knot',{key:'星'})
  block(s,'invite')
  assert.equal(win(s).growth.xp,70)
})

test('榜单提交传输失败时可按相同局号重试',async()=>{
  const ticket:Ticket={source:'server',board:{stageId:'1-6',key:'tower-week',period:'w2'},runId:'ticket-8',ruleVersion:version,expiresAt:8888}
  const keys:string[]=[]
  const svc:RankingPort={
    async issue(){return ticket},async identity(){return {publicAlias:'船长',accountId:'account'}},
    async read(){return {entries:[]}},async submit({idempotencyKey}){
      keys.push(idempotencyKey)
      if(keys.length===1)throw Error('network')
      return {runId:ticket.runId,points:18,rank:2}
    }
  }
  const send=rankedRun(svc,ticket)
  const list=finish().voyage!.last!.turns,refs=list.map((_,j)=>'proof-'+j)
  await assert.rejects(send(list,refs,10),/network/)
  assert.equal((await send(list,refs,12)).rank,2)
  assert.deepEqual(keys,['ticket-8','ticket-8'])
})
