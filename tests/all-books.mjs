import {letterPending} from '../src/domain/seas.ts'
import {greet} from './hello.ts'
import {lamp,pathHint,exposed,secured} from '../src/domain/reef.ts'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {campaign,installLibrary,courses,question,home} from '../src/domain/content.ts'
import {initial,command} from '../src/domain/model.ts'
import {apply,canInvite,valid} from '../src/domain/game.ts'
import {sequence,knotNeeded} from '../src/domain/voyage.ts'
import {unpack,pack} from '../src/platform/save.ts'
installLibrary(JSON.parse(fs.readFileSync('.local-bank/bank.json','utf8')))
const slow=process.argv.includes('--slow')
const report41=process.argv.includes('--v041')
const records=[]
const invites={card:0,receipt:0,adjacent:0,sameGroup:0}
for(const course of courses){
  let s=initial('island')
  function step(op,args={}){
    const r=apply(s,command(s,op,args),s.day)
    assert.ok(r.ok,[course.id,s.activity.node,op,r.reason].join(' '))
    s=r.state
  }
  step('start');step('adopt',{family:'F02'})
  if(s.voyage.school.library!==course.id)step('settings',{key:'library',point:course.id})
  let reviews=0
  const cards=[],visits=new Set(),ranks=[],counts=[],scores=[[],[],[],[]]
  for(const [i,d] of campaign.entries()){
    if(s.voyage.screen==='finish')step('travel',{area:home(d.node)})
    step('sail',{node:d.node});step('land')
    const all=[]
    for(let n=0;n<30&&s.activity.phase!=='won';n++){
      const a=s.activity
      if(a.phase==='lost'){step('begin',{node:d.node});continue}
      if(letterPending(a)){step('signal',{key:'carry'});continue}
      if(knotNeeded(a)){step('knot',{key:sequence(d.node)[a.knots]});continue}
      if(a.reef&&exposed(a)){step('secure',{key:exposed(a)});continue}
      if(a.reef&&lamp(a)){step('attack',{skill:slow&&!a.roundsDone&&d.node!=='1-2'?'guard':pathHint(a)});continue}
      if(a.reef)step('charge')
      else step('attack',{skill:d.intent[a.roundsDone%3]>=8&&a.fog>15?'guard':!slow&&a.energy===2?'burst':'light'})
      if(!s.activity.issued){assert.equal(s.activity.turns.at(-1)?.echo,true);continue}
      const q=question(s.activity.issued.item)
      assert.equal(q.ref.book,course.id)
      if(q.kind==='base'){
        if(cards.at(-1)?.evidenceId===q.evidenceId&&process.env.CHECK_NEAR)console.log('相邻',course.title,d.node,a.roundsDone,q.ref.recipe,all.map(q=>q.ref.recipe).join('/'),s.study.history.at(-1)?.kind)
        // Priority also controls catalogue ordering. Only ref.score is on the 1–24 scale.
        assert.ok(q.ref.score>=1&&q.ref.score<=24)
        scores[home(d.node)].push(q.ref.score)
        cards.push(q)
        all.push(q)
        visits.add(q.ref.rank)
        assert.ok(q.ref.rank<=i+1)
      }
      step('pick',{option:q.answer})
    }
    if(d.type==='守塔'&&s.activity.review){
      const pair=all.slice(0,2).map(q=>q.point)
      assert.equal(new Set(pair).size,2,course.title+d.node)
      assert.ok(pair.every(k=>s.activity.towerPoints.includes(k)),course.title+d.node)
      assert.ok(all.some(q=>q.ref.rank===i+1),course.title+d.node)
      reviews++
    }else assert.equal(all[0].ref.rank,i+1,course.title+d.node)
    counts.push(all.length)
    ranks.push(all[0]?.ref.rank)
    if(canInvite(s)){
      const prev=question(s.study.history.at(-1).id)
      greet(()=>s,step)
      if(s.activity.issued){
        const q=question(s.activity.issued.item)
        assert.equal(q.ref.book,course.id)
        if(q.prompt===prev.prompt)invites.adjacent++
        if(q.evidenceId===prev.evidenceId)invites.sameGroup++
        step('pick',{option:q.answer})
      }
      assert.ok(s.activity.joined)
      invites[s.study.bonds.at(-1).method]++
    }
    step('claim')
    if(d.type==='守塔'){
      assert.ok(valid(s))
      s=unpack(pack(s),s.mode)
      assert.ok(s)
    }
  }
  assert.equal(s.growth.clears.length,24)
  const diff=Array.from({length:4},(_,i)=>{
    const a=scores[i]
    return +(a.reduce((v,q)=>v+q,0)/a.length).toFixed(2)
  })
  const unique=new Set(cards.map(q=>q.prompt)).size
  const same=cards.filter((q,i)=>cards[i-1]?.evidenceId===q.evidenceId).length
  const groups=new Set(cards.map(q=>q.evidenceId)).size
  const seen=new Set(cards.map(q=>q.prompt))
  let again=0,used=0
  for(const d of campaign){
    if(s.voyage.screen==='finish')step('travel',{area:home(d.node)})
    step('sail',{node:d.node});step('land')
    for(let n=0;n<25&&s.activity.phase!=='won';n++){
      const a=s.activity
      if(letterPending(a)){step('signal',{key:'carry'});continue}
      if(knotNeeded(a)){step('knot',{key:sequence(d.node)[a.knots]});continue}
      if(a.reef&&exposed(a)){step('secure',{key:exposed(a)});continue}
      if(a.reef&&lamp(a)){step('attack',{skill:pathHint(a)});continue}
      if(a.reef)step('charge')
      else step('attack',{skill:d.intent[a.roundsDone%3]>=8&&a.fog>15?'guard':a.energy===2?'burst':'light'})
      if(!s.activity.issued){assert.equal(s.activity.turns.at(-1)?.echo,true);continue}
      const q=question(s.activity.issued.item)
      assert.equal(q.ref.book,course.id)
      again++;if(seen.has(q.prompt))used++
      step('pick',{option:q.answer})
    }
    assert.ok(!s.activity.reward)
    step('claim')
  }
  assert.equal(s.growth.xp,280)
  records.push({book:course.title,reviews,again,used,draws:cards.length,unique,repeat:cards.length-unique,groups,same,diff,counts,ranks})
  console.log(course.title,cards.length,unique,groups,same,diff.join('/'),visits.size)
}
if(slow){
  assert.equal(records.length,48)
  fs.writeFileSync('.local-bank/slow-015.json',JSON.stringify(records))
  console.log('慢打法 48 册首通及重访',records.reduce((v,r)=>v+r.draws,0))
  process.exit(0)
}
fs.writeFileSync(report41?'artifacts/v041/legacy.json':'.local-bank/route.json',JSON.stringify(records))
const lines=['# 48 册四岛首通实测','新档、同一天、全册开放、默认三档，答题首答正确，实际执行上岛、出招、操作场景、邀伴、领奖和跨岛，守塔后保存并读回。只统计常规战斗及守塔基础卡，邀伴、来信、订正、摸底、迁移不计入。独立组按掌握记录统计，相邻同组指连续两次抽中同一组的不同练习。难度为 1 到 24 的设计复杂度均值。','|教材|抽取|不同题干|重题|独立组|相邻同组|岛一|岛二|岛三|岛四|小结场数|重访遇旧 / 总题|','|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|']
fs.writeFileSync(report41?'artifacts/v041/legacy.md':'docs/全册题库-通关实测.md',lines.slice(0,2).join('\n\n')+'\n\n'+[...lines.slice(2),...records.map(r=>'|'+[r.book,r.draws,r.unique,r.repeat,r.groups,r.same,...r.diff,r.reviews,r.used+' / '+r.again].join('|')+'|')].join('\n')+'\n')
assert.equal(records.length,48)
console.log('结伴',invites)
assert.equal(invites.card+invites.receipt,432)
assert.equal(invites.sameGroup+invites.adjacent,0)
const sum=k=>records.reduce((n,r)=>n+r[k],0)
console.log('首通',sum('draws'),'计分组',sum('groups'),'小结',sum('reviews'),'重访遇旧',sum('used'),'/',sum('again'))
// v0.14 used 4363 cards / 1850 groups. Compare coverage per card now that a
// correct answer buys two moves. Keep absolute floors too, so missing turns fail.
assert.ok(sum('draws')>=48*48&&sum('groups')>=1500&&sum('groups')/sum('draws')>=.59)
assert.ok(sum('reviews')>=138&&sum('used')<=16&&sum('used')/sum('again')<.0065)
for(const r of records){
  assert.ok(r.ranks.every((n,i)=>n===i+1||(i%6===5&&n>0&&n<=i+1)),r.book)
  assert.equal(r.repeat,0,r.book)
  assert.equal(r.same,0,r.book+' 连续同组')
  assert.ok(r.diff.every((v,i)=>!i||v>r.diff[i-1]),r.book)
}
