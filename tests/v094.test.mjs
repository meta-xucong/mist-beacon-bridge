import assert from 'node:assert/strict'
import test from 'node:test'
import {pairs,twinRun,availableSeals,badges} from '../src/domain/twins.ts'
import {rescue} from './v079-fixtures.mjs'
import {play} from './seas-fixtures.mjs'
import {present} from '../src/ui/model.ts'
import {strain} from '../src/ui/actionGuide.ts'
import {firstBurst} from '../src/ui/rigging.ts'
import {inspectArchive,archive} from '../src/platform/archive.ts'
import {initial} from '../src/domain/model.ts'
import {today} from '../src/platform/save.ts'
test('V094 航印预报逐前缀等于所有合法终局的并集，撤步重新计算，允许普通通关',()=>{
 let total=0,wins=0,none=0
 for(const id of pairs.keys()){
   function visit(line){
     const r=twinRun(id,line)
     if(!r)return 0
     if(r.end){total++;wins+=Number(r.win)}
     const mask=r.end?(r.stamp?1<<badges.indexOf(r.stamp):0):[...'ABCDE'].reduce((m,k)=>m|visit(line+k),0)
     if(line.length===1&&!mask)none++
     assert.equal(availableSeals(id,line),mask)
     return mask
   }
   assert.equal(visit(''),7)
 }
 assert.deepEqual([total,wins,none],[42833,28853,27])
 assert.equal(availableSeals(0,'A'),0)
 assert.equal(availableSeals(0,'E'),0)
 assert.equal(availableSeals(0,'D')&1,1)
 assert.equal(availableSeals(-1,'A'),0)
 assert.equal(availableSeals(1,'xx'),0)
})
test('V094 仅新档第一次可直接收尾时撤回点灯邀请，三伙伴验证',()=>{
 for(const family of ['F01','F02','F03']){
   const g=play(initial('island',today()))
   g.act('start');g.act('adopt',{family});g.act('settings',{key:'chooseBook',point:'math_1a_rjb',option:'keep'})
   g.act('sail',{node:'1-1'});g.act('land',{option:'coast76'})
   const view=()=>present(g.state)
   assert.equal(firstBurst(view()),false)
   g.act('charge');g.pick()
   g.act('attack',{skill:'light'});g.act('attack',{skill:'guard'})
   assert.equal(firstBurst(view()),true)
   assert.equal(firstBurst({...view(),total:1}),false)
   g.act('attack',{skill:'burst'});g.reload()
   assert.equal(g.state.activity.phase,'won')
   assert.equal(g.state.study.history.length,1)
 }
})
test('V094 放桥失稳不误报客船，旧版档保留原有收益',()=>{
 assert.deepEqual(['anchor','ferry','bridge'].map(o=>strain(o)),['锚扣会松','船会偏航','绞盘会歪'])
 const {joined}=rescue()
 const raw=archive(joined).replace('"version":"0.99.13"','"version":"0.93.0"')
 assert.deepEqual(inspectArchive(raw,joined.mode).activity,joined.activity)
})

import {editSketch,blankSlate,cuboid} from '../src/domain/manipulatives.ts'
test('V094 四块积木旋转不多算、不补答案，四次回原位',()=>{
 const kit={type:'blocks'}
 let n=0
 for(let a=0;a<13;a++)for(let b=a+1;b<14;b++)for(let c=b+1;c<15;c++)for(let d=c+1;d<16;d++){
   const cells=[a,b,c,d],name=cuboid(cells)
   let s=cells.reduce((v,k)=>editSketch(kit,v,'pad-cell-'+k),blankSlate())
   for(let j=0;j<4;j++){
     s=editSketch(kit,s,'pad-turn')
     assert.equal(cuboid(s.cells),name)
     assert.deepEqual(s.album,name?[name]:[])
     assert.equal(s.again,!!name)
   }
   assert.deepEqual(s.cells,cells);n++
 }
 assert.equal(n,1820)
 const empty=blankSlate()
 assert.equal(editSketch(kit,empty,'pad-turn'),empty)
})
