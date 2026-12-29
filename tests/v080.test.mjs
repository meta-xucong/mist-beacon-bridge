import {test} from 'node:test'
import assert from 'node:assert/strict'
import {normal,beats,use,readArg,clearObject,next,purple} from './v076-fixtures.mjs'
import {play} from './seas-fixtures.mjs'
import {watchReward,validShelter} from '../src/domain/mentoring.ts'
import {watch,scores} from '../src/domain/pennants.ts'
import {valid,apply} from '../src/domain/game.ts'
import {command} from '../src/domain/model.ts'
import {present} from '../src/ui/model.ts'
import {tell} from '../src/domain/duel.ts'
import {circuit} from '../src/domain/prism.ts'

function opening(g,gold=true){
 for(const step of beats(g.state.activity,gold))use(g,...step)
 return g
}
function counter(state,relay=false,miss=false){
 const g=play(state)
 if(relay)g.act('switch',{family:watch(state.activity).back})
 const a=g.state.activity
 const skill=miss?circuit(a,a.active).exits.find(s=>s!==tell(a)):tell(a)
 g.act('attack',readArg(a,skill));clearObject(g)
 return g
}
function shot(g){
 const a=g.state.activity
 const reward=watchReward(g.state)
 return {family:a.active,key:'star',action:3,...reward&&{option:'watch80',point:reward.target}}
}
function runBoth(g){
 const base=g.state,q=base.study.history.length
 const stay=counter(base),tag=counter(base,true)
 const plan=watchReward(base,true)
 assert.ok(plan)
 assert.deepEqual(plan,watchReward(stay.state))
 assert.equal(watchReward(tag.state),undefined)
 assert.equal(present(stay.state).bow.support,plan.target)
 for(const branch of [stay,tag]){
  const fire=shot(branch)
  branch.act('shoot',fire)
  branch.no('shoot',fire)
  branch.reload()
  assert.equal(branch.state.activity.outcome,'clear')
  assert.equal(branch.state.activity.roundsDone,3)
  assert.equal(branch.state.study.history.length,q)
  assert.deepEqual(branch.state.study,base.study)
 }
 return {stay:stay.state,tag:tag.state,plan}
}
test('First win and rematch, one correct counter can train a reserve or claim the double shot',()=>{
 const g=opening(normal('4-4'))
 const {stay,tag,plan}=runBoth(g)
 assert.equal(stay.voyage.pets.wins[plan.target]['4-4'],stay.activity.id)
 assert.ok(!tag.voyage.pets.wins[plan.target]?.['4-4'])
 assert.equal(tag.growth.shells-stay.growth.shells,5)
 assert.equal(present(stay).bow.result.both,false)
 assert.equal(present(tag).bow.result.both,true)
 const r=runBoth(opening(next(tag),false))
 assert.equal(r.stay.growth.shells,r.tag.growth.shells)
 assert.equal(r.stay.voyage.pets.wins[r.plan.target]['4-4'],r.stay.activity.id)
 assert.equal(scores(r.tag.voyage.rivals['4-4'].race).current,1)
 assert.equal(watchReward(opening(next(r.stay)).state,true)?.target===r.plan.target,false)
})
test('Positive streak only, shelter cannot mint points or move a voyage',()=>{
 const prev=purple('3-3'),g=opening(next(prev)),old=prev.voyage.rivals['3-3'].race
 const {stay,tag,plan}=runBoth(g)
 assert.equal(plan.target,'flag')
 assert.deepEqual(stay.voyage.rivals['3-3'].race,old)
 assert.equal(scores(tag.voyage.rivals['3-3'].race).current,scores(old).current+2)
 const h=opening(next(stay),false)
 assert.equal(watchReward(h.state,true).target,'flag')
 const miss=counter(h.state,false,true)
 assert.equal(watchReward(miss.state),undefined)
 const bad=structuredClone(stay)
 delete bad.voyage.pennants['3-3'].volley
 assert.equal(valid(bad),false)
})
test('Reject wrong pupil, changed archer, net, fake support and old command',()=>{
 const g=opening(normal('4-3')),h=counter(g.state),s=h.state,args=shot(h)
 assert.ok(args.point)
 const other=s.activity.party.find(id=>id!==args.family)
 for(const change of [{point:other},{point:'flag'},{action:4},{key:'paw'},{family:other},{option:'fly78'},{option:'watch81'},{area:1}])h.no('shoot',{...args,...change})
 const old=command(s,'shoot',args)
 h.act('shoot',args)
 assert.equal(apply(h.state,old).ok,false)
 const bad=structuredClone(h.state)
 bad.activity.volley.shot.support=other
 assert.equal(valid(bad),false)
 const erased=structuredClone(h.state)
 delete erased.voyage.pets.wins[args.point]['4-3']
 assert.equal(valid(erased),false)
 const legacy=play(s)
 legacy.act('shoot',{key:'star',family:args.family,action:3})
 legacy.reload()
 assert.equal(legacy.state.activity.volley.shot.support,undefined)
})

test('Preview qualification, short teams, repeat leads, no pupil, cap and stable nearest milestone',()=>{
 // Synthetic book limits test only the read-only forecast, never a playable save.
 const base=opening(normal('4-4')).state,a=base.activity
 const free=Object.keys(base.growth.families).sort().filter(id=>!a.party.includes(id)&&!a.id.includes(id))
 assert.ok(free.length>=2)
 const test=structuredClone(base),field=test.activity.reef??test.activity.sea
 delete field.crew[a.party[2]]
 assert.equal(watchReward(test,true),undefined)
 const same=structuredClone(base)
 same.activity.turns[0].active=same.activity.turns[1].active
 assert.equal(watchReward(same,true),undefined)
 const w=structuredClone(base),book=w.voyage.pets.wins={}
 const stamps=n=>Object.fromEntries(Array.from({length:n},(_,i)=>['old-'+i,'previous']))
 for(const id of Object.keys(w.growth.families))book[id]=stamps(10)
 assert.equal(watchReward(w,true),undefined)
 const [near,next]=free
 book[near]=stamps(7);book[next]=stamps(9)
 assert.equal(watchReward(w,true).target,next)
 book[near]=stamps(9)
 assert.equal(watchReward(w,true).target,near)
 book[near]={[a.node]:'previous'}
 assert.equal(watchReward(w,true).target,next)
 book[next]={[a.node]:'previous'}
 assert.equal(watchReward(w,true),undefined)
})
test('A held flag is bound to the winning pilot and shot, including after the next challenge',()=>{
 const g=opening(next(purple('3-3')))
 const {stay}=runBoth(g)
 const a=stay.voyage.pennants['3-3']
 assert.equal(validShelter(a),true)
 const nextState=next(stay).state
 assert.equal(valid(nextState),true)
 for(const change of [{ring:true},{key:'paw'},{family:a.turns[0].active},{support:'F01'},{net:true}]){
  const bad=structuredClone(nextState),receipt=bad.voyage.pennants['3-3']
  Object.assign(receipt.volley.shot,change)
  assert.equal(validShelter(receipt),false)
  assert.equal(valid(bad),false)
 }
})
test('A coach arrow survives reload and uses this encounter’s offer without adding a recruit',()=>{
 const g=opening(normal('3-3')),h=counter(g.state),args=shot(h)
 assert.ok(args.point&&args.point!=='flag')
 h.act('shoot',args)
 const before=h.state.voyage.pets.wins
 assert.equal(present(h.state).canInvite,false)
 const study=h.state.study.history
 h.no('invite')
 h.reload()
 h.no('invite')
 assert.ok(!h.state.activity.joined)
 assert.deepEqual(h.state.study.history,study)
 assert.deepEqual(h.state.voyage.pets.wins,before)
 h.act('claim')
 h.reload()
 assert.equal(h.state.voyage.pets.wins[args.point]['3-3'],h.state.activity.id)
})
