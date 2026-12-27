import test from 'node:test'
import assert from 'node:assert/strict'
import {fixture,rid} from './v047-fixture.mjs'
import {marks as runs} from './v025-fixtures.mjs'
import {twelve} from './v026-fixtures.mjs'
import {play} from './seas-fixtures.mjs'
import {habitat} from '../src/domain/wild.ts'
import {pairs,twinRun} from '../src/domain/twins.ts'
import {source,fire,board,stars} from '../src/domain/homeward.ts'
import {milestones,calendar,grace,awards,tier,thresholds,limits,total,combine,marks} from '../src/domain/achievements.ts'
import {judge} from '../server/adventure-proof.mjs'
import {grant,wrap,circuit} from './v0491-fixture.mjs'
const zero=Date.UTC(2026,9,1)-28800000
const data=JSON.parse(JSON.stringify([...runs].filter(([name])=>name!=='friend'&&!name.startsWith('net-')).map(([,s])=>s)))
const row=(proof,pass='',past=0)=>[rid(),pass,past,proof]
const ps=data.flatMap((s,i)=>milestones(data[i-1]||{},s)).map(e=>JSON.parse(JSON.stringify(e.proof)))
const {until}=calendar(zero)[0]
const setup=(t,now=zero)=>{
  const h=fixture(':memory:',now)
  t.after(()=>h.close())
  return h
}
function charts(i){
  const found={}
  function walk(path){
    if(Object.keys(found).length===3)return
    const r=twinRun(i,path)
    if(!r)return
    if(r.stamp)found[r.stamp] ||=path
    if(path.length<pairs[i].rows.length)for(const c of 'ABCDE')walk(path+c)
  }
  walk('')
  return Object.values(found)
}
function find(i,friend,aid){
  const seen=new Set()
  function search(b,path){
    if(b.end)return b.won&&b.helped&&stars(b)>=2?path:null
    if(b.step>=13)return
    const key=[b.left,b.wave,b.turn,b.step,b.hearts,b.pearls,b.ward,b.previous,b.last,b.freed,!!b.helped].join('/')
    if(seen.has(key))return
    seen.add(key)
    const paths=[]
    for(let j=0;j<3;j++)if(b.left[j])for(let f=0;f<3;f++){
      const v=fire(b,f,j,0)
      if(v.hearts)paths.push({v,path:path+f+j+'0',cost:(v.helped?20:0)+v.hearts*2+v.pearls*3-v.left.reduce((a,b)=>a+b,0)})
    }
    for(const x of paths.sort((a,b)=>b.cost-a.cost)){
      const ok=search(x.v,x.path)
      if(ok)return ok
    }
  }
  const log=search(source(i,aid,33,friend),'')
  if(!log)return false
  const v=board(i,{log,aid,friend,edition:33},{F01:1,F02:1,F03:1})
  return v?.won&&!!v.helped&&stars(v)>=2?{log,aid,friend,edition:33}:null
}

function complete(){
  const all=[...ps],s=twelve(),v=s.voyage.homeward
  for(let i=0;i<10;i++){
    const first=ps.find(p=>p[0]==='pet'&&p[1]===i)
    all.push(['pet',i,3,first[3]])
  }
  for(const p of [['coat',0,1,1,1],['coat',1,'月星月'],['coat',2,'火日星'],['coat',3,'星月火星']])all.push(p)
  for(let i=0;i<11;i++){
    all.push(['port',i,v.ports[i].best,0])
    if(i===1||i===3){
      const k=i===1?0:1,{seed,round,path}=v.dives[k]
      all.push(['net',k,seed,round,path])
    }
  }
  for(let i=5;i<11;i++)for(const kind of ['solo','bare'])all.push(['port',i,v.ports[i][kind],1])
  for(let i=0;i<12;i++)for(const path of charts(i))all.push(['chart',i,path])
  for(let i=1;i<=3;i++){
    let path=''
    while(!habitat(i,1,path).ready)path+=habitat(i,1,path).options[0]
    all.push(['bond',i-1,1,path+'*'])
    for(const j of [5,6])all.push(['port',j,find(j,i,3),1])
  }
  return JSON.parse(JSON.stringify(all))
}
test('真实四岛、归航 33 星、12 旗、3 位伙伴各两港、12 图 36 印可达 1000，跨设备重复上传不累加',async t=>{
  const h=setup(t),a=await h.family()
  await grant(a)
  const u=wrap(await a.join()),v=wrap(await a.join())
  const all=complete(),known={}
  for(const p of all){
    const m=judge(p,false,known)
    assert(m,JSON.stringify(p))
    combine(known,m)
  }
  assert.deepEqual(total(known),{points:1000,items:limits,kept:400})
  const rows=all.map(p=>row(p))
  for(const c of [u,v])for(let i=0;i<rows.length;i+=20){
    const b=rows.slice(i,i+20).reverse(),r=c.send(b)
    assert(r.ack.every(x=>x[1]==='ok'),JSON.stringify(b.filter((p,i)=>r.ack[i][1]!=='ok')).slice(0,400))
  }
  for(const w of u.desk().windows)assert.deepEqual(w.items,limits)
  assert.equal(u.call('wear',{wear:5}).wear,5)
  assert.equal(v.desk().wear,5)
  assert.throws(()=>u.call('wear',{wear:6}),/LOCKED/)
  assert.equal(u.desk().badge,5)
})
test('每岛第一关开放三张星图，真实落点、读档、门槛和远航互不干扰',()=>{
  const s=runs.get('map-1-2'),g=play(s)
  const input=(key,option,action=0)=>({key:'twin-'+key,option,area:0,action})
  g.no('soar',input('open','3'))
  const path=charts(0)[0]
  let prev
  for(const [i,c] of [...path].entries()){
    prev=g.state
    g.act('soar',input('land',String('ABCDE'.indexOf(c)),i))
    g.reload()
  }
  const entry=milestones(prev,g.state).find(e=>e.proof[0]==='chart')
  assert.equal(total(marks(entry.proof)).points,9)
  g.no('soar',{key:'land',option:'1',area:0,action:0})
  assert.deepEqual(s.growth,g.state.growth)
  assert.deepEqual(s.study,g.state.study)
})
test('旧档永久补录不激活、周月去重、季末补传 48 小时、旧凭据与过期',async t=>{
  const h=setup(t)
  h.at(until-1000)
  const a=await h.family()
  await grant(a)
  const u=wrap(await a.join()),p=u.desk().pass
  const legacy=u.send(ps.slice(0,3).map(x=>row(x,p,1)))
  assert(legacy.windows[0].points>0&&!legacy.windows[0].active)
  assert.equal(legacy.windows[1].points,0)
  const e=row(['chart',0,charts(0)[0]],p)
  h.at(until)
  const r=u.send([e])
  assert.equal(r.windows[0].points,legacy.windows[0].points)
  assert.equal(r.windows[0].active,false)
  assert.equal(r.windows[1].points,0)
  assert.equal(r.windows[2].points,0)
  assert.equal(r.archive.find(x=>!x.k).points,r.windows[0].points+9)
  assert.equal(r.archive.find(x=>!x.k).closed,0)
  const back=u.send([e,row(e[3],r.pass)])
  assert.equal(back.windows[1].points,9)
  assert.equal(back.windows[2].points,9)
  assert.equal(back.windows[0].points,r.windows[0].points+9)
  h.at(until+grace)
  const late=u.send([row(['chart',0,charts(0)[1]],p)])
  assert.equal(late.ack[0][1],'expired')
  assert.equal(late.archive.find(x=>!x.k).closed,1)
  assert.equal(late.windows[1].points,9)
  assert.throws(()=>u.send([row(e[3],rid())]),/STALE/)
})
test('第十人开榜、并列同奖、五个分榜、隐藏、奖品更正与重复结算',async t=>{
  const h=setup(t)
  h.at(until-60000)
  const list=await circuit(h,9),u=list[0]
  assert.equal(u.board().rows.length,0)
  const [v]=await circuit(h,1)
  assert(u.board().rows.some(r=>r.me)&&u.board().rows.length<=5)
  assert.equal(u.board(0,0,0).rows.length,10)
  assert.equal(u.board(2,1).pos,1)
  for(const i of [1,3,4,5])assert.equal(u.board(i).rows.length,0)
  assert(!JSON.stringify(u.board()).includes(u.id))
  const event=row(['pet',1,1,-1])
  u.send([event])
  assert.equal(v.board().pos,2)
  assert.equal(v.board().gap,6)
  await grant(v.a,v.id,true,false)
  assert.equal(u.board().rows.length,0)
  assert.equal(v.desk().badge,0)
  await grant(v.a,v.id)
  assert.equal(u.board().pos,1)
  assert.equal(v.board().pos,2)
  h.at(until+grace)
  h.tick();h.tick()
  assert.equal(u.desk().prize,4)
  assert.equal(v.desk().prize,2)
  assert.equal(u.call('wear',{wear:9}).wear,9)
  assert.equal(u.desk().archive.find(r=>!r.k).final.points[0],1)
  u.call('appeal',{event:event[0]})
  assert.equal(h.review(u.id,event[0],'Alice','void'),'pending')
  assert.throws(()=>h.review(u.id,event[0],'Alice','void'),/DENIED/)
  assert.equal(h.review(u.id,event[0],'Bob','void'),'void')
  assert.equal(v.desk().prize,4)
  assert.throws(()=>h.review(u.id,event[0],'Bob','void'),/EXPIRED/)
})
test('授权代次、伪造、同号换内容、恶意载荷、撤权与隐私',async t=>{
  const h=setup(t,zero+1),a=await h.family()
  const guest=await a.join()
  assert.throws(()=>guest.adventure('desk',{gen:''}),/DENIED/)
  await grant(a)
  const u=wrap(await a.join()),e=row(ps[0])
  const record=u.send([e])
  assert(record.windows[0].trial)
  assert.equal(u.send([e]).windows[0].points,6)
  assert.throws(()=>u.send([[e[0],'',0,['pet',2,1,-1]]]),/CONFLICT/)
  assert.throws(()=>u.call('sync',{batch:[e],points:1000}),/INVALID/)
  assert.throws(()=>u.call('board',{kind:0,item:6,page:0}),/INVALID/)
  const bad=[['points',999],['pet',7,3,-1],['chart',99,'B'],['net',0,4,1,'1'],['bond',1,1,'000*'],['port',4,{log:'',aid:0},1]]
  const proof=structuredClone(ps.find(p=>p[0]==='shore'&&p[1]===5))
  proof[11].pop()
  bad.push(proof)
  const report=u.send(bad.map(p=>row(p)))
  assert(report.ack.every(x=>x[1]==='invalid'))
  assert.equal(report.windows[0].points,6)
  await grant(a,a.first,false)
  assert.throws(()=>u.send([e]),/DENIED/)
  await grant(a)
  assert.throws(()=>u.desk(),/DENIED/)
  assert.equal(wrap(await a.join()).desk().windows[0].points,6)
})
test('阈值与上限',()=>{
  thresholds.forEach((n,i)=>{assert.equal(tier(n-1),i-1);assert.equal(tier(n),i)})
  assert.equal(awards(1,9),0)
  assert.equal(awards(10,100),3)
  assert.equal(awards(11,100),2)
  assert.equal(awards(50,100),1)
  assert.equal(awards(51,100),0)
})

test('31 艘船跨页同分不重不漏，前列和附近一致，移出公开集合立即生效',async t=>{
  const h=setup(t),list=await circuit(h,31),u=list[0]
  const first=u.board(0,0,0),second=u.board(0,0,1)
  assert.equal(first.rows.length,30)
  assert.equal(second.rows.length,1)
  assert.equal(new Set([...first.rows,...second.rows].map(r=>r.alias)).size,31)
  assert(first.tie&&first.rows.every(r=>r.pos===1))
  for(const x of list)assert(x.board().rows.some(r=>r.me&&r.pos===1))
  const a=list[1],b=list[2]
  for(const x of [a,b])x.send([row(['pet',0,1,-1])])
  u.send([row(['pet',1,1,-1]),row(['pet',2,1,-1])])
  assert.deepEqual(u.board(0,0,0).rows.slice(0,4).map(r=>r.pos),[1,2,2,4])
  await grant(a.a,a.id,true,false)
  assert.equal(u.board().n,30)
  assert.equal(a.board().pos,undefined)
  assert.equal(a.desk().windows[0].points,12)
})
test('未满整季只发个人奖、周月从零计算，跨周重做解谜只改善当前窗口',async t=>{
  const h=setup(t,zero+1)
  h.at(until-9*86400000)
  const [u]=await circuit(h)
  const p=charts(0),win=row(['chart',0,p[0]])
  u.send([row(ps.find(x=>x[0]==='shore'&&x[1]===0)),row(['pet',1,1,-1]),win])
  const q=u.desk().windows[0]
  assert(q.trial&&q.active)
  assert.equal(u.board().rows.length,0)
  const w=calendar(h.now())[2]
  h.at(w.until)
  const after=u.send([row(['pet',1,1,-1]),row(win[3])])
  assert.equal(after.windows[0].points,q.points)
  assert.equal(after.windows[2].points,9)
  h.at(until+grace)
  h.tick()
  const end=u.desk()
  assert.equal(end.prize,0)
  assert.equal(end.badge,0)
  assert.equal(end.windows[0].points,q.kept)
  assert.equal(end.windows[0].active,false)
})
test('缺失前置稍后补齐。截断机关、假战报、改星级和越界路径不计入',async t=>{
  const h=setup(t),a=await h.family()
  await grant(a)
  const u=wrap(await a.join()),path=charts(0)[0]
  const delayed=row(['chart',0,path])
  assert.equal(u.send([delayed]).ack[0][1],'waiting')
  u.send(ps.slice(0,2).map(p=>row(p)))
  const now=u.send([delayed])
  assert.equal(now.ack[0][1],'ok')
  assert.equal(now.windows[0].items[3],9)
  const fake=structuredClone(ps.find(p=>p[0]==='shore'&&p[1]===11))
  fake[9]=fake[9].slice(1)
  for(const p of [fake,['port',5,{log:'',aid:3,stars:3},1],['chart',0,path+'A'],['coat',1,'星星月']])
    assert.equal(judge(p,false,{}),false)
  const e=row(['pet',0,1,-1])
  assert.throws(()=>u.send([e,[e[0],'',0,['pet',2,1,-1]]]),/CONFLICT/)
  assert.equal(u.desk().windows[0].items[1],6)
})
