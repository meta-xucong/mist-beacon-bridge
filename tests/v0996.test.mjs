import test from 'node:test'
import assert from 'node:assert/strict'
import {completeAlbum,routes} from './v070-fixtures.mjs'
import {travel} from './v069-fixtures.mjs'
import {play} from './seas-fixtures.mjs'
import {starDuo} from '../src/domain/currentCharts.ts'
import {studyLeg} from '../src/domain/lanternTargets.ts'
import {detour} from '../src/domain/lanterns.ts'
import {normal,use} from './v076-fixtures.mjs'
import {present} from '../src/ui/model.ts'
import {album} from './v025-fixtures.mjs'

test('全金后按最近成功的先手换序，追平和两种最短步数不改变自己的最佳',()=>{
 const g=play(completeAlbum())
 for(const card of [6,7,8]){
   const pilot=starDuo(card)[0]
   assert.equal(studyLeg(g.state.voyage.lanterns).card,card)
   travel(g,card%3,pilot,routes(pilot,card)[0],card)
 }
 for(const card of [8,7,6]){
   const order=starDuo(card)
   for(const k of [1,0,1]){
     const pilot=order[k]
     const prev=structuredClone(g.state.voyage.lanterns.relay)
     const book=travel(g,card%3,pilot,routes(pilot,card)[0],card)
     if(prev.rows[card%3].path.length<=book.relay.last.path.length)assert.deepEqual(book.relay.rows,prev.rows)
     assert.ok(book.relay.rows.every(r=>!detour(r)))
     const copy=structuredClone(book)
     assert.deepEqual(studyLeg(book),{card,pilot:order[1-k]})
     assert.deepEqual(copy,book)
     g.reload()
     assert.deepEqual(studyLeg(g.state.voyage.lanterns),{card,pilot:order[1-k]})
     assert.deepEqual(g.state.voyage.lanterns.relay.best,copy.relay.best)
   }
 }
})
test('四岛普通战及首领，同一招在试换、实际换人和落招前一致，不写成长和学习记录',()=>{
 let previews=0
 for(const node of ['1-3','1-6','2-2','2-6','3-2','3-6','4-2','4-6']){
   const v=play(album)
   if(v.state.voyage.screen==='finish')v.act('harbor')
   const s=normal(node,v.act('sail',{node}),'coast993').state,old=structuredClone(s)
   const m=present(s)
   for(const [j,a] of m.party.entries())for(const move of m.swaps[j]){
     const g=play(s)
     if(s.activity.active!==a.id)g.act('switch',{family:a.id})
     const p=present(g.state).options.find(o=>o.skill===move.skill)
     assert.deepEqual(p,move)
     assert.deepEqual(g.state.study,old.study)
     assert.deepEqual(g.state.growth,old.growth)
     use(g,a.id,move.skill)
     const after=present(g.state)
     assert.equal(after.energy,move.energy)
     assert.equal(after.hp,move.health)
     previews++
   }
   assert.deepEqual(s,old)
 }
 assert.ok(previews>=32)
})
