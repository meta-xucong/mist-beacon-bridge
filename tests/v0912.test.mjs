import test from 'node:test'
import assert from 'node:assert/strict'
import {normal,paired,beats,use,next,purple,readArg,clearObject,nodes} from './v076-fixtures.mjs'
import {play,voyage14} from './seas-fixtures.mjs'
import {canInvite,apply,valid} from '../src/domain/game.ts'
import {command} from '../src/domain/model.ts'
import {hunt,nestLane,bowView} from '../src/domain/starBow.ts'
import {watchReward} from '../src/domain/mentoring.ts'
import {watch,scores} from '../src/domain/pennants.ts'
import {stage} from '../src/domain/content.ts'
import {present} from '../src/ui/model.ts'
import {gestures} from './hello.ts'
import {archive,inspectArchive} from '../src/platform/archive.ts'

function ready(g,team=false){
 const f=watch(g.state.activity)
 for(const b of beats(g.state.activity))use(g,...b)
 if(team)g.act('switch',{family:f.back})
 return finish(g)
}
function finish(g){
 g.act('attack',readArg(g.state.activity))
 if(g.state.activity.issued)g.pick()
 clearObject(g)
 assert.ok(g.state.activity.volley.held)
 return g.state
}
const protect=s=>({family:s.activity.active,key:'star',action:3,option:'watch80',point:watchReward(s).target})
const rescue=s=>({family:s.activity.active,key:'paw',action:s.activity.roundsDone,area:nestLane(s.activity)})
const stars=s=>scores(s.voyage.rivals[s.activity.node].race).current
const streak=()=>ready(next(purple('3-3')))
const bond=s=>s.study.bonds?.filter(r=>r.run===s.activity.id)??[]

test('Four islands: the offered rescue, training, shelter and plain shot have one settlement',()=>{
 const seen=new Set(),wild=new Set()
 let paths=0,netWins=0,passed=0,assists=0,unoffered=0
 for(const node of nodes)for(const path of ['pair','coach','flag']){
   if(path!=='pair'&&!watch(normal(node).state.activity))continue
   const s=path==='pair'?finish(paired(node)):ready(path==='coach'?normal(node):next(purple(node)))
   seen.add(node)
   const a=s.activity,plan=watchReward(s),offered=hunt(s),family=stage(node).family
   if(offered)wild.add(node)
   for(const q of bowView(s).slots)for(const key of ['star','paw',...plan?.mentor===q.id?['assist']:[]]){
     const g=play(s),take=key==='paw'&&offered
     const args=key==='assist'?protect(s):{family:q.id,key,action:a.roundsDone,...take?{area:nestLane(a)}:{}}
     const r=g.act('shoot',args),v=r.activity.volley
     paths++
     assert.equal(r.activity.id,a.id)
     assert.deepEqual(r.study.history,s.study.history)
     assert.equal(r.nextIssue,s.nextIssue)
     assert.equal(r.activity.phase,'won')
     assert.equal(v.released,offered&&!take?true:undefined)
     assert.equal(r.voyage.last.released,v.released)
     assert.equal(v.shot.support,key==='assist'?plan.target:undefined)
     assert.equal(v.shot.net,take?true:undefined)
     assert.equal(bond(r).length,Number(take))
     if(offered){
       assert.equal(!!r.activity.joined,take)
       assert.equal(!!r.growth.families[family],take)
       assert.equal(canInvite(r),false)
       if(take)netWins++
       else{
         passed++
         if(key==='assist')assists++
         g.no('invite')
         g.no('befriend',{family,key:gestures[family][0]})
       }
     }else unoffered++
   }
 }
 console.log({paths,netWins,passed,assists,unoffered,wild:[...wild]})
 assert.equal(seen.size,18)
 assert.deepEqual([...wild],['1-3','1-5','2-1','2-3','2-5','3-1','3-3','4-1'])
 assert.ok(netWins>0&&passed>0&&assists>0&&unoffered>0)
})

test('3-3: save 12 or rescue now, then catch on a fresh run. A perfect relay still earns both stamps',()=>{
 const s=streak(),g=play(s),args=protect(s),net=rescue(s)
 assert.equal(args.point,'flag')
 assert.equal(stars(s),12)
 const target=stage('3-3').family
 const saved=g.act('shoot',args)
 assert.deepEqual(saved.voyage.rivals['3-3'].race,s.voyage.rivals['3-3'].race)
 assert.deepEqual(saved.study,s.study)
 assert.equal(saved.growth.families[target],undefined)
 g.reload()
 assert.equal(present(g.state).canInvite,false)
 assert.equal(present(g.state).bow.released,true)
 g.no('invite')
 const catchNow=play(s).act('shoot',net)
 assert.equal(stars(catchNow),0)
 assert.equal(catchNow.growth.families[target],1)
 assert.equal(bond(catchNow).length,1)
 assert.equal(catchNow.activity.volley.shot.support,undefined)
 const retry=ready(next(g.state),true)
 assert.notEqual(retry.activity.id,s.activity.id)
 assert.ok(hunt(retry))
 assert.ok(bowView(retry).slots.find(x=>x.id===retry.activity.active).double)
 const caught=play(retry).act('shoot',rescue(retry))
 assert.equal(caught.activity.joined,true)
 assert.ok(stars(caught)>0)
 assert.equal(bond(caught).length,1)
 assert.equal(caught.voyage.last.released,undefined)
 const clean=ready(normal('3-3'),true)
 const choice=play(clean).act('shoot',rescue(clean))
 assert.deepEqual(choice.voyage.lights['3-3'],{star:clean.activity.id,paw:clean.activity.id})
 assert.equal(choice.activity.joined,true)
})

test('No mixed payload, duplicate arrow, stale callback, forged contact or reward after a release',()=>{
 const s=streak(),args=protect(s),net=rescue(s),g=play(s)
 for(const v of [{...args,area:net.area},{...args,key:'paw'},{...net,area:(net.area+1)%3},{...net,option:'watch80',point:'flag'}, {...net,option:'ring77'}])g.no('shoot',v)
 const stale=command(s,'shoot',net),won=g.act('shoot',args)
 assert.equal(apply(won,stale).ok,false)
 for(const op of ['restart','invite','cancelInvite'])g.no(op)
 g.no('shoot',net)
 g.no('shoot',args)
 assert.deepEqual(g.state,won)
 const caught=play(s).act('shoot',net)
 const target=stage('3-3').family
 for(const change of [
   b=>{delete b.activity.volley.released},
   b=>{delete b.voyage.last.released},
   b=>{b.activity.volley.released=b.voyage.last.released=false},
   b=>{b.activity.contact=[]},
   b=>{b.activity.contact=gestures[target];b.activity.joined=true;b.growth=caught.growth;b.study=caught.study},
   b=>{b.activity.volley.shot=b.voyage.last.shot=caught.activity.volley.shot},
 ]){
   const b=structuredClone(won)
   change(b)
   assert.equal(valid(b),false)
 }
 const again=next(won)
 assert.equal(apply(again.state,stale).ok,false)
})

test('Previous saves: honour completed and in-progress invitations, close untouched post-shot offers',()=>{
 const s=streak(),won=structuredClone(play(s).act('shoot',protect(s)))
 delete won.activity.volley.released
 delete won.voyage.last.released
 assert.ok(valid(won))
 const old=archive(won).replace('"version":"1.0.0-rc.1"','"version":"0.91.1"')
 assert.ok(inspectArchive(old,won.mode))
 play(won).no('invite')
 const g=play({...won,activity:{...won.activity,contact:[]}})
 g.reload()
 const family=stage('3-3').family
 for(const key of gestures[family])g.act('befriend',{family,key})
 g.reload()
 assert.ok(g.state.activity.joined)
 assert.equal(stars(g.state),12)
 assert.equal(bond(g.state).length,1)
 assert.deepEqual(g.state.study.history,s.study.history)
 g.no('invite')
 g.act('claim')
 g.reload()
})

test('Both starters skip prior invitations. Exercise both choices and re-open at every ordinary stage',()=>{
 const found=new Set()
 for(const starter of ['F01','F02']){
  const reached=new Map()
  voyage14(starter,true,(id,s)=>reached.set(id,s),false)
  for(const node of nodes){
    const g=normal(node,reached.get('story-'+node))
    const a=g.state.activity
    use(g,a.active,'light')
    use(g,a.active,'guard')
    g.act('attack',readArg(g.state.activity));clearObject(g)
    const s=g.state,u=s.activity
    assert.equal(hunt(s),!!stage(node).invite&&!s.growth.families[stage(node).family])
    if(!hunt(s))continue
    found.add(node)
    const before=play(s),args={family:u.active,action:u.roundsDone}
    before.act('shoot',{...args,key:'star'})
    before.reload()
    assert.ok(!canInvite(before.state))
    before.no('invite')
    const net=play(s)
    net.act('shoot',{...args,key:'paw',area:nestLane(u)})
    net.reload()
    assert.ok(net.state.activity.joined)
  }
 }
 assert.deepEqual([...found].sort(),nodes)
})
