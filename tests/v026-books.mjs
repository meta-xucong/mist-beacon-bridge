import {letterPending} from '../src/domain/seas.ts'
// Run from project root, with the installed local library. No browser or player data.
import assert from 'node:assert/strict'
import {mkdirSync,writeFileSync} from 'node:fs'
import {play} from './seas-fixtures.mjs'
import {greet} from './hello.ts'
import {campaign,courses,home,question} from '../src/domain/content.ts'
import {canInvite} from '../src/domain/game.ts'
import {initial,newLap} from '../src/domain/model.ts'
import {today} from '../src/platform/save.ts'
import {lamp,exposed,pathHint} from '../src/domain/reef.ts'
import {sequence,knotNeeded} from '../src/domain/voyage.ts'
function run(from,course,family){
  const byIsland=Array.from({length:4},()=>[]),g=play(from),a=g.act, cards=[],rank=[[],[],[],[]],bad=[]
  if(!from.lap)a('start')
  a('adopt',{family})
  if(!from.lap)a('settings',{key:'chooseBook',point:course.id,option:'keep'})
  assert.equal(g.state.voyage.school.library,course.id)
  for(const d of campaign){
    if(g.state.voyage.screen==='finish')a('travel',{area:home(d.node)})
    a('sail',{node:d.node});a('land')
    let opening=true
    for(let j=0;j<50&&g.state.activity.phase!=='won';j++){
      const t=g.state.activity
      if(t.phase==='lost'){a('begin',{node:d.node});continue}
      if(letterPending(t)){a('signal',{key:'carry'});continue}
      if(knotNeeded(t)){a('knot',{key:sequence(d.node)[t.knots]});continue}
      if(t.reef&&exposed(t)){a('secure',{key:exposed(t)});continue}
      if(t.reef&&lamp(t)){a('attack',{skill:pathHint(t)});continue}
      if(t.reef)a('charge')
      else a('attack',{skill:d.intent[t.roundsDone%3]>=8&&t.fog>15?'guard':t.energy===2?'burst':'light'})
      if(!g.state.activity.issued)continue
      const q=question(g.state.activity.issued.item)
      if(q.kind==='base'){
        assert.equal(q.ref.book,course.id)
        assert.ok(q.ref.rank<=campaign.indexOf(d)+1)
        if(opening&&d.type!=='守塔')assert.equal(q.ref.rank,campaign.indexOf(d)+1,course.id+' '+d.node)
        opening=false
        if(cards.at(-1)?.evidenceId===q.evidenceId)bad.push(d.node)
        byIsland[home(d.node)].push(q);cards.push(q);rank[home(d.node)].push(q.priority)
      }
      g.pick()
    }
    if(canInvite(g.state)){
      greet(()=>g.state,a)
      if(g.state.activity.issued)g.pick()
    }
    a('claim')
    if(d.type==='守塔')g.reload()
  }
  assert.equal(g.state.growth.clears.length,24)
  return {game:g.state,cards,bad,byIsland,levels:rank.map(a=>a.reduce((v,i)=>v+i,0)/a.length)}
}
const list=[]
assert.equal(courses.length,48)
for(const c of courses.filter(v=>['math_4a_rjb','math_5a_rjb','physics_8b_rjb','math_xzxbx2_rjb'].includes(v.id))){
  const first=run(initial('island',today()),c,'F02')
  const A=first.cards,ids=new Set(A.map(q=>q.id)),texts=new Set(A.map(q=>q.prompt))
  for(const family of ['F02','F03']){
    const lap=newLap(first.game,first.game.day)
    assert.equal(lap.study.history.length,0)
    const next=run(lap,c,family)
    const B=next.cards
    const stats=(run,prior=new Set())=>run.byIsland.map(qs=>[qs.length,new Set(qs.map(q=>q.evidenceId)).size,qs.filter(q=>prior.has(q.id)).length,qs.filter(q=>q.id.startsWith('H26_')).length])
    list.push({id:c.id,islands:stats(first),later:stats(next,ids),book:c.title,family,first:A.length,second:B.length,sameCard:B.filter(q=>ids.has(q.id)).length,sameText:B.filter(q=>texts.has(q.prompt)).length,sameOrder:B.filter((q,i)=>A[i]?.id===q.id).length,groups:new Set(B.map(q=>q.evidenceId)).size,combined:new Set(A.concat(B).map(q=>q.evidenceId)).size,repeat:B.length-new Set(B.map(q=>q.prompt)).size,bad:next.bad,levels:next.levels.map(v=>+v.toFixed(2))})
  }
}
mkdirSync('artifacts/v026',{recursive:true})
const tag=process.argv.includes('--before')?'before':'after'
writeFileSync('artifacts/v026/'+tag+'.json',JSON.stringify(list,null,2))
assert.equal(list.length,8)
for(const r of list){
  console.log(r.book,r.family,r.sameCard+'/'+r.second,r.combined,r.bad.length,r.repeat,r.levels,r.later.map(t=>t[3]))
  assert.ok(!r.bad.length&&!r.repeat,r.book)
  assert.ok(r.levels.every((q,i)=>!i||r.levels[i-1]<q),r.book)
}
