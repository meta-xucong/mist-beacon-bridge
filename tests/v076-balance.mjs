import {plans,modelCrew,best,planFor} from './v076-plans.mjs'
import {emptySail} from '../src/domain/starSail.ts'
import {target,vivid} from '../src/domain/voyageStars.ts'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const nodes=['1-3','1-4','1-5',...['2','3','4'].flatMap(k=>[1,2,3,4,5].map(n=>k+'-'+n))]
const all='ABCDEFGHIJ',ids=[...all].map((_,i)=>'F'+String(i+1).padStart(2,'0'))
const team=['F02','F04','F01']
const stats=[]
function simulate(name,form,route='planned',paths={},bench=false){
 const forms=Object.fromEntries(ids.map(id=>[id,form])),rig=modelCrew(ids,forms,paths)
 const sum={name,form,plain:0,clean:0,teams:0,lights:0,figures:0,colours:0,kept:0,legs:0,bench:0,help2:0,help3:0}
 for(const node of nodes){
   let s=emptySail(),group=team
   for(let lap=0;lap<40;lap++){
     const wins=7+lap*3
     const goal=target(node,s,all)
     const choices=[group]
     if(bench&&goal&&!group.includes(goal)){
       if(bench==='left')choices.splice(0,1,[goal,...group.slice(1)])
       else for(const id of group)choices.push(group.map(v=>v===id?goal:v))
     }
     const options=choices.flatMap(party=>plans(node,s,wins,party,rig,all).map(k=>({...k,party})))
     const helped=b=>b.via.some(n=>n>1)
     if(route==='colour')options.sort((a,b)=>b.after.sky.lights-a.after.sky.lights||
       Number(helped(b))-Number(helped(a))||b.after.sky.teams-a.after.sky.teams||b.points-a.points)
     const selected=route==='planned'?best(options):options[0]
     if(selected.after.sky.lights>s.sky?.lights&&helped(selected))sum.colours++
     if(group!==selected.party)sum.bench++
     group=selected.party
     sum.legs+=selected.key.length
     sum.help2+=Number(selected.via.includes(2))
     sum.help3+=Number(selected.via.includes(3))
     s=selected.after
   }
   sum.plain+=s.laps
   sum.clean+=s.fine
   sum.teams+=s.sky.teams
   sum.lights+=s.sky.lights
   sum.figures+=Math.floor(s.sky.lights/3)
   sum.kept+=vivid(s.sky.album)
 }
 assert.equal(sum.plain,720)
 assert.equal(sum.clean,720)
 assert.equal(sum.legs,2160)
 stats.push(sum)
 return sum
}
const old=simulate('gold first',3,'classic')
const start=simulate('base',1)
const two=simulate('second',2)
const three=simulate('third',3)
const teamplay=simulate('rotate',3,'planned',{},true)
for(const id of team)simulate('flip '+id,3,'planned',{[id]:modelCrew(team,{}).crew[id]==='guard'?'chase':'guard'})
const goldLeft=simulate('gold seat 1',3,'classic',{},'left')
const planLeft=simulate('plan seat 1',3,'planned',{},'left')
const colour=simulate('colour',3,'colour',{},true)
console.table(stats)
assert.ok(planLeft.lights>goldLeft.lights)
assert.ok(colour.colours>teamplay.colours&&colour.kept>teamplay.kept)
assert.ok(stats.every(t=>t.kept<=324&&t.kept<=t.colours&&t.colours<=t.lights))
assert.ok(three.teams>old.teams&&three.teams>two.teams&&two.teams>start.teams&&teamplay.lights>three.lights)
mkdirSync('artifacts/v076',{recursive:true})
writeFileSync('artifacts/v076/balance.json',JSON.stringify(stats,null,2))

// Exercise all three hand-off positions through real level-ups and combat.
// All 18 concurrent records share the same legitimate save.
import {play} from './seas-fixtures.mjs'
import {album} from './v025-fixtures.mjs'
import {drills,needsPractice} from '../src/domain/companions.ts'
import {nativePath} from '../src/domain/relay.ts'
import {normal,race} from './v076-fixtures.mjs'

import {pack} from '../src/platform/save.ts'
import {scores} from '../src/domain/pennants.ts'
import {present} from '../src/ui/model.ts'
import {chartCourse} from '../src/domain/skyCourse.ts'
let g=play(album)
g.act('crew')
for(const family of g.state.growth.squad){
 if(needsPractice(g.state,family))for(const key of drills[family])g.act('rehearse',{family,key})
 for(let action=1;action<3;action++)g.act('evolve',{family,key:'aboard',action,option:nativePath(family)})
}
g.act('harbor')
let raced=0,quests=0
const hands=[0,0,0,0]
for(let k=0;k<10;k++){
 for(const node of k%2?nodes.slice().reverse():nodes){
   g.act('sail',{node})
   const old=g.state.voyage.rivals?.[node]?.race
   const port=present(g.state).skyPort
   const gold=k<7||best(planFor(g.state,node)).key[0]==='2'
   const preview=port&&chartCourse(port.course,gold?'2':'1')
   const count=g.state.study.history.length,pay=g.state.growth.shells
   g=race(normal(node,g.state),gold)
   const row=g.state.voyage.rivals[node].race
   if(k>0)assert.equal(g.state.growth.shells,pay)
   if(k>=7){
    assert.ok(old&&scores(old).best>=12&&preview)
    assert.deepEqual(row.sail,preview.sail)
    hands[preview.dots[0].lift.via]++
    raced++
   }
   assert.equal(g.state.study.history.length,count+1)
   quests++
   g.act('claim');g.reload()
 }
 console.log('PASS shared save x',k+1)
}
const real={hands,raced,quests,bytes:Buffer.byteLength(JSON.stringify(pack(g.state)))}
console.log('PASS same save',real)
writeFileSync('artifacts/v076/shared.json',JSON.stringify(real,null,2))
