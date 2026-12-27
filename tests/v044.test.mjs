import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {openCup} from '../server/cup.ts'
import {hostFor} from '../server/cup-http.mjs'
import {cupClient} from '../src/platform/cup.ts'
import {round,rankings,advance,emptyCard,cupRule,cupDay} from '../src/domain/cup.ts'
import {chartFor,replay,targets,strike,rating} from '../src/domain/festival.ts'
import {perfect} from './v043-route.mjs'
const start=Date.parse('2026-12-31T15:59:58Z'),date=cupDay(start)
const channel=(cup,when=start)=>(order,t=when)=>cup.request({rule:cupRule,room:cup.room,...order},t)
function enter(send){
  const {token,board}=send({op:'join'})
  const call=(o,t)=>send({token,...o},t)
  const get=()=>call({op:'read'}).board
  const begin=weapon=>call({op:'start',day:board.day,rev:get().rev,weapon}).board
  const shot=(b,j)=>({op:'shot',day:b.day,rev:b.rev,id:b.run.id,step:b.run.line.length,lane:Number(j)})
  const win=(w,log=perfect(chartFor(board.day),w))=>{
    let b=begin(w)
    for(const j of log)b=call(shot(b,j)).board
    return b
  }
  return {token,board,begin,shot,win,get,call}
}
function withCup(fn){
  const db=openCup(':memory:')
  try{return fn(channel(db),db)}finally{db.close()}
}

test('双潮联赛 · 12 张图每一步都从裁判战报重演，最终两把武器共六星',()=>{
  for(let i=0;i<12;i++)withCup((_,db)=>{
    const t=start+86400000*i,send=channel(db,t)
    const a=enter(send),day=cupDay(t),chart=chartFor(day)
    for(const w of [0,1]){
      let b=a.begin(w)
      const line=perfect(chart,w)
      for(const j of line){
        const next=strike(round(day,b.run),Number(j))
        b=a.call(a.shot(b,j)).board
        assert.deepEqual(round(day,b.run),next)
      }
      assert.equal(b.me.stars[w],3)
    }
    assert.deepEqual(a.get().me.stars,[3,3])
    assert.equal(a.get().me.steps,12)
    assert.equal(a.get().rev,14)
  })
})

test('两人并列、换武器领先、慢赢和弃局保留最好成绩、主动撤榜不影响另一人',()=>withCup(send=>{
  const a=enter(send),b=enter(send)
  assert.equal(a.get().rows.length,0)
  a.win(0);b.win(1)
  assert.deepEqual(b.get().rows.map(r=>r.rank),[1,1])
  a.win(1)
  const best=a.get().me
  assert.equal(b.get().me.rank,2)
  let slow='',r=replay(chartFor(date),0,'')
  while(!r.end){const j=targets(r).hot;slow+=j;r=strike(r,j)}
  assert.ok(rating(r)<3)
  assert.deepEqual(a.win(0,slow).me,best)
  const v=a.begin(1)
  const end=a.call({op:'drop',id:v.run.id,day:date,step:0,rev:v.rev}).board
  assert.equal(end.run,undefined)
  assert.deepEqual(end.me,best)
  for(const row of b.get().rows)assert.deepEqual(Object.keys(row).sort(),['alias','rank','stars','steps'])
  assert.ok(a.call({op:'forget'}).erased)
  assert.ok(a.call({op:'forget'}).erased)
  assert.throws(a.get,/IDENTITY/)
  assert.throws(()=>a.call(a.shot(v,0)),/IDENTITY/)
  assert.equal(b.get().me.rank,1)
  assert.equal(b.get().rows.length,1)
  assert.deepEqual(b.get().me.stars,[0,3])
  assert.notEqual(enter(send).board.me.alias,b.board.me.alias)
}))

test('同星先看双胜再看手数，同成绩同名次，保留前 30 和本人独立名次',()=>withCup(send=>{
  const pack=[[3,3,12],[3,0,6],[2,1,13],[2,1,12],[1,2,12],[0,0,0]]
  assert.deepEqual(rankings(pack.map(([a,b,steps],i)=>({stars:[a,b],steps,alias:i}))).map(r=>[r.alias,r.rank]),
    [[0,1],[3,2],[4,2],[2,4],[1,5]])
  const a=enter(send);a.win(0)
  for(let i=0;i<30;i++){const b=enter(send);b.win(0);b.win(1)}
  assert.equal(a.get().rows.length,30)
  assert.equal(a.get().me.rank,31)
  assert.ok(a.get().rows.every(x=>x.rank===1))
}))

test('跨年清榜，旧指令不能续写，不接受时钟回拨，过期删除',()=>withCup(send=>{
  const a=enter(send),run=a.begin(0),next=start+2000
  assert.equal(date,'2026-12-31')
  const fresh=a.call({op:'read'},next).board
  assert.equal(fresh.day,'2027-01-01')
  assert.ok(!fresh.run&&!fresh.me.rank&&!fresh.rows.length)
  assert.throws(()=>a.call(a.shot(run,1),next),/STALE/)
  assert.throws(a.get,/CLOCK/)
  assert.throws(()=>a.call({op:'read'},next+30*86400000),/IDENTITY/)
}))

test('跨连接重复末击、旧回调和并发分叉只能推进一次，重启可继续',()=>{
  const path=join(mkdtempSync(join(tmpdir(),'mist-cup-test-')),'db.sqlite')
  const one=openCup(path),two=openCup(path)
  try{
    assert.equal(one.room,two.room)
    const a=enter(channel(one)),other=channel(two)
    const startOrder={op:'start',weapon:0,rev:0,day:date}
    let v=a.call(startOrder).board
    assert.deepEqual(other({...startOrder,token:a.token}).board,v)
    const first=a.shot(v,0)
    for(const j of perfect(chartFor(date),0)){
      const command=a.shot(v,j)
      v=a.call(command).board
      assert.deepEqual(other({...command,token:a.token}).board,v)
      assert.throws(()=>other({...command,lane:(command.lane+1)%3,token:a.token}),/STALE/)
    }
    assert.throws(()=>a.call(first),/STALE/)
    assert.equal(v.rev,7)
    assert.deepEqual(v.me.stars,[3,0])
    const resumed=openCup(path)
    try{assert.deepEqual(channel(resumed)({op:'read',token:a.token}).board,v)}finally{resumed.close()}
  }finally{one.close();two.close()}
})

test('拒绝自报成绩、学习数据、跨服凭据、旧规则和他人局号',()=>withCup(send=>{
  const a=enter(send),b=enter(send)
  const v=a.begin(0),cmd=a.shot(v,1),w=b.begin(1)
  assert.throws(()=>b.call(cmd),/STALE/)
  assert.throws(()=>a.call({op:'start',day:date,weapon:1,rev:1}),/BUSY/)
  for(const extra of [{score:9},{line:'012102'},{step:1},{step:1.5},{rev:-1},{lane:-1},{lane:3},
      {lane:'1'},{profile:'P1'},{day:'2026-02-31'},{answer:1},{id:w.run.id},{op:'drop'},{token:'a'},
      {rule:'v42'},{room:'other'},{op:'read'},{weapon:0},{lane:null},{day:1},{op:'erase'}])
    assert.throws(()=>a.call({...cmd,...extra}))
  assert.deepEqual(a.get(),v)
  assert.deepEqual(b.get(),w)
  const x=advance(date,emptyCard(),{op:'start',rev:0,day:date,weapon:0},()=>v.run.id)
  assert.throws(()=>advance(date,x,{...cmd,step:2},()=>v.run.id))
}))

function mock(){
  const map=new Map()
  const storage={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)}
  return {map,storage}
}
test('待删除跨页仍阻止参赛，回执丢失可重试，旧页不能删新船',async()=>{
  const db=openCup(':memory:')
  try{
    const {storage,map}=mock(),send=channel(db)
    let broken=false
    const link=()=>cupClient(db.room,async o=>{
      const result=send(o)
      if(broken)throw Error('lost')
      return result
    },()=>storage)
    const a=link(),b=link()
    assert.equal(a.entry(),'invite')
    const joined=await a.request({op:'join'})
    assert.equal(b.entry(),'return')
    broken=true
    assert.equal(await a.request({op:'forget'}),'pending')
    broken=false
    assert.equal(await b.request({op:'read'}),'expired')
    const c=link()
    assert.equal(c.entry(),'pending')
    assert.equal(await c.request({op:'read'}),'pending')
    assert.equal(await c.request({op:'join'}),'pending')
    assert.equal(await c.request({op:'forget'}),'gone')
    assert.equal(map.size,0)
    const again=await c.request({op:'join'})
    assert.notEqual(joined.me.alias,again.me.alias)
    assert.equal(await b.request({op:'forget'}),'expired')
    assert.equal((await c.request({op:'read'})).me.alias,again.me.alias)
  }finally{db.close()}
})
test('不同标签页切换时丢弃迟到回包，不可写浏览器不发加入包',async()=>{
  let calls=0
  const blocked=cupClient('test',async()=>{calls++},()=>{throw Error('blocked')})
  assert.equal(blocked.entry(),'blocked')
  assert.equal(await blocked.request({op:'join'}),'blocked')
  assert.equal(calls,0)
  const db=openCup(':memory:')
  try{
    const {storage}=mock(),send=channel(db),next=()=>storage
    const other=cupClient(db.room,async o=>send(o),next)
    const a=cupClient(db.room,async o=>{
      const result=send(o)
      if(o.op==='read'){
        other.entry()
        assert.equal(await other.request({op:'forget'}),'gone')
      }
      return result
    },next)
    await a.request({op:'join'})
    assert.equal(await a.request({op:'read'}),'expired')
    assert.equal(a.entry(),'invite')
  }finally{db.close()}
})
test('家庭模式只选用本机私网接口，预览默认回环',()=>{
  const fake={demo:['10.0.0.8','192.168.0.15','203.0.113.4','0.0.0.0'].map(address=>({address,internal:false}))}
  assert.equal(hostFor(undefined,fake),'127.0.0.1')
  assert.equal(hostFor('--lan',fake),'192.168.0.15')
  assert.equal(hostFor('--lan=10.0.0.8',fake),'10.0.0.8')
  for(const pick of ['203.0.113.4','0.0.0.0','192.168.0.2','localhost'])assert.throws(()=>hostFor('--lan='+pick,fake))
  assert.throws(()=>hostFor('--lan',{}))
})
