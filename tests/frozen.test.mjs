import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import test from 'node:test'
import {valid} from '../src/domain/game.ts'
import {pack,unpack} from '../src/platform/save.ts'
const {shots,routes,logs}=JSON.parse(readFileSync('tests/fixtures/v010.json'))
test('V0.10 五个断面和两场巨蟹旧回算',()=>{
 assert.equal(Object.keys(shots).length,5)
 assert.equal(routes.length,9)
 for(const s of [...Object.values(shots),...logs])assert.deepEqual(unpack(pack(s),s.mode),s)
 assert.deepEqual(logs.map(s=>[s.activity.roundsDone,s.activity.health,s.activity.reef.bulbs.length]),[[7,25,4],[7,32,4]])
 const bad=structuredClone(shots.boat)
 bad.activity.turns.at(-1).health--
 assert.equal(valid(bad),false)
})

import {effect} from '../src/domain/reef.ts'
import {picture,drawPicture} from '../src/ui/pictures.ts'
import {coach} from '../src/domain/coaching.ts'
test('V0.10.1 余火破浪不报虚假雾伤，17 点边界可回算',()=>{
 const a=structuredClone(shots.boat.activity)
 const prev=a.turns.at(-2)
 a.turns.pop();a.roundsDone--;a.energy=0
 a.health=prev.health;a.fog=prev.fog
 for(let n=0;n<2;n++){
   const e=effect(a,'light')
   assert.deepEqual([e.damage,e.target,e.fog],[0,'ferry',17])
   assert.match(e.tech,/余火/)
 }
})

import {apply} from '../src/domain/game.ts'
import {command} from '../src/domain/model.ts'
import {question} from '../src/domain/content.ts'
test('V0.10 挂起局原协议收尾，保留历史巨蟹成绩，新开一局才换潮',()=>{
 let s=shots.boat
 function step(type,args={}){
   const r=apply(s,command(s,type,args))
   assert.ok(r.ok,type);s=unpack(pack(r.state),s.mode)
 }
 step('switch',{family:'F01'})
 step('attack',{skill:'light'});step('charge');step('pick',{option:question(s.activity.issued.item).answer})
 step('attack',{skill:'light'});step('secure',{key:'bridge'})
 assert.equal(s.activity.health,32)
 assert.match(s.voyage.last.ruleVersion,/0\.10\.0/)
 assert.equal(s.growth.shells,45)
 step('claim');step('sail',{node:'1-6'});step('land',{key:'B'})
 assert.equal(s.activity.reef.pattern,'B')
 for(const skill of ['light','guard','light','burst','light','guard','light']){
   if(s.activity.roundsDone%2===0){step('charge');step('pick',{option:question(s.activity.issued.item).answer})}
   step('attack',{skill})
   const key=s.activity.turns.at(-1).exposed
   if(key)step('secure',{key})
 }
 assert.equal(s.voyage.oldBridgeBest,7)
 assert.equal(s.growth.shells,45)
 const current=apply(shots.wrong,command(shots.wrong,'pick',{option:question(shots.wrong.activity.issued.item).answer}))
 assert.ok(current.ok)
 assert.equal(current.state.study.history.at(-1).first,'wrong')
})
test('V0.10.1 等量、凑十、缺项图与首步提示不改作答',()=>{
 for(const [prompt,kind,b] of [['3＝3。等号告诉我们两边怎样？','equal',3],['3＜4。比较两边','equal',4],
 ['9加一个一位数后，个位是5。这个数是几？','missing',15],['2加一个一位数后，个位是7','missing',7],
 ['3加4等于多少','frame',4],['9加5等于多少','frame',5]]){
   const a=picture(prompt)
   assert.equal(a.kind,kind);assert.equal(a.b,b)
   assert.ok(!a.label.includes('□')&&a.label.split('?').length<=2)
   assert.match(coach({ref:{},prompt},1),/圆片|问号/)
   for(const marks of [[],[0],[0,1],[]]){
     const controls=[]
     const p={button:(id,title,x,y,w,h)=>controls.push([id,w,h]),circle(){},line(){},text(){},box(){},icon(){}}
     drawPicture(p,{marks},a,0,0,288,60,1)
     assert.ok(controls.length&&controls.every(([id,w,h])=>id.startsWith('pair-')&&w>=48&&h>=48))
   }
 }
})
