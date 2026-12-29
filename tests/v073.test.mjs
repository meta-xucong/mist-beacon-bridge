import assert from 'node:assert/strict'
import test from 'node:test'
import {valid} from '../src/domain/game.ts'
import {tell,finishers} from '../src/domain/duel.ts'
import {circuit,spare,freePair,teamBlock,crossOn,lifted,sweep} from '../src/domain/prism.ts'
import {intercept} from '../src/domain/relay.ts'
import {memoryOf} from '../src/domain/feint.ts'
import {doubleShot} from '../src/domain/starBow.ts'
import {stage} from '../src/domain/content.ts'
import {optionsFor} from '../src/domain/actionPreview.ts'
import {scaleBook} from '../src/domain/scales.ts'
import {passage} from '../src/domain/seas.ts'
import {play} from './seas-fixtures.mjs'
import {normal,paired,nodes,readArg,clearObject} from './v073-fixtures.mjs'
import {paired as old} from './v072-fixtures.mjs'

function switchTo(g,actor){
 if(g.state.activity.active!==actor)g.act('switch',{family:actor})
}
function fire(g){
 const a=g.state.activity
 assert.ok(a.volley.held)
 const arrow={key:'star',action:a.roundsDone,family:a.active}
 g.act('shoot',arrow)
 g.no('shoot',arrow)
 assert.ok(valid(g.state))
 return scaleBook(g.state)
}
function respond(g,actor,skill=tell(g.state.activity)){
 switchTo(g,actor)
 const input=readArg(g.state.activity,skill)
 g.act('attack',input)
 g.no('attack',input)
 clearObject(g)
 assert.equal(g.state.activity.turns[2].skill,skill)
 return g.state.activity
}
function follow(g){
 const a=g.state.activity
 assert.equal(a.roundsDone,3)
 assert.ok(a.fog&&!a.volley.held)
 g.no('attack',readArg(a,'guard'))
 g.act('attack',readArg(a,'light'))
 clearObject(g)
}
function checkPaths(a,hero){
 const board=circuit(a,hero)
 const moves=optionsFor({...a,active:hero}).map(t=>t.skill)
 assert.deepEqual(board.exits,moves)
 assert.ok(moves.includes(tell(a)))
 assert.equal(new Set(board.paths.map(x=>x.skill)).size,moves.length)
 for(const {start,via,skill} of board.paths){
   assert.equal(start,via[0])
   assert.equal(via.length,board.crossings.length+1)
   for(const [i,k] of board.crossings.entries()){
     assert.equal(via[i+1],via[i]===k?k+1:via[i]===k+1?k:via[i])
   }
   assert.equal(board.exits[via.at(-1)],skill)
 }
 return board
}
test('T159-160 36 组配对，真接力得双箭，换回原伙伴只能直挡，未满员保留原出口',()=>{
 let triples=0,two=0,sameColumn=0
 for(const node of nodes)for(const k of [0,1]){
   const g=paired(node,k),a=g.state.activity,hero=finishers(a)[0],study=g.state.study
   assert.equal(crossOn(a),true)
   assert.equal(circuit(a,a.active),undefined)
   assert.equal(a.roundsDone,2)
   assert.equal(a.issued,null)
   if(spare(a)){
     assert.equal(spare(a),hero)
     assert.deepEqual(finishers(a),[hero])
     triples++
     const b=checkPaths(a,hero)
     assert.equal(b.free,false)
     if(b.paths.length===2)two++
     if(b.paths[b.exits.indexOf(tell(a))].skill===tell(a))sameColumn++
     switchTo(g,hero)
     const stale=readArg(g.state.activity)
     g.reload()
     assert.deepEqual(circuit(g.state.activity,hero),b)
     switchTo(g,a.active)
     g.no('attack',stale)
     assert.deepEqual(g.state.activity,a)
     const direct=play(g.state)
     respond(direct,a.active)
     assert.ok(!doubleShot(direct.state.activity,a.active))
     assert.ok(!fire(direct).painted)
     assert.deepEqual(direct.state.study,study)
   }else assert.equal(a.party.length,2)
   const result=respond(g,hero)
   assert.ok(doubleShot(result,hero))
   if(a.sea)assert.equal(passage(result).boats,2)
   assert.equal(teamBlock(result),!!spare(a))
   const b=fire(g)
   assert.ok(b.painted&&!b.treasure)
   assert.deepEqual(g.state.study,study)
   g.reload()
 }
 assert.equal(triples,34)
 assert.ok(two>0&&sameColumn<10)
})
test('T161 两条出口分开结算，28 次捞贝均须实际追击、射箭、存盘，不占新题或重算折扣',()=>{
 let paid=0
 for(const node of nodes)for(const k of [0,1]){
   const g=paired(node,k),a=g.state.activity,hero=spare(a),b=hero&&circuit(a,hero)
   if(!b?.pearl)continue
   assert.notEqual(b.pearl,tell(a))
   const before=g.state
   respond(g,hero,b.pearl)
   assert.equal(g.state.growth.shells,before.growth.shells)
   assert.equal(scaleBook(g.state).treasure,false)
   g.no('shoot',{key:'star',family:hero,action:3})
   g.reload()
   follow(g)
   assert.ok(!doubleShot(g.state.activity,hero))
   assert.equal(g.state.growth.shells,before.growth.shells)
   const now=fire(g)
   assert.equal(g.state.growth.shells-before.growth.shells,stage(node).shells+3)
   assert.ok(now.treasure&&!now.painted&&now.taken)
   assert.equal(now.count-scaleBook(before).count,now.gain)
   assert.deepEqual(g.state.study,before.study)
   g.reload()
   assert.equal(scaleBook(g.state).treasure,true)
   paid++
 }
 assert.equal(paid,28)
})
function use(g,id,skill){
 switchTo(g,id)
 g.act('attack',{skill})
 if(g.state.activity.issued)g.pick()
 clearObject(g)
}
function freestyle(from){
 const g=normal('2-1',from)
 use(g,'F02','light')
 use(g,'F04','guard')
 return g
}
test('T161b 逐条构造 17 个满员关的自选搭配，三人精准救回双船、双箭与两笔首奖',()=>{
 let total=0
 for(const node of nodes){
   const s=normal(node).state
   let here=0
   for(const x of s.activity.party)for(const skill of ['light','guard']){
     const g=play(s)
     switchTo(g,x)
     if(!optionsFor(g.state.activity).some(t=>t.skill===skill))continue
     use(g,x,skill)
     for(const y of s.activity.party)if(y!==x){
       const h=play(g.state)
       switchTo(h,y)
       const next=skill==='light'?'guard':'light'
       if(!optionsFor(h.state.activity).some(t=>t.skill===next&&t.health))continue
       use(h,y,next)
       const a=h.state.activity,z=spare(a)
       if(!z||intercept(a))continue
       assert.ok(freePair(a))
       const b=checkPaths(a,z)
       assert.equal(b.free,true)
       assert.equal(b.pearl,undefined)
       assert.equal(b.crossings.length,node[0]==='1'?1:2)
       const ready=h.state
       const result=respond(h,z)
       assert.ok(doubleShot(result,z)&&sweep(result)&&lifted(result))
       if(a.sea)assert.equal(passage(result).boats,2)
       const ledger=fire(h)
       assert.ok(ledger.treasure&&ledger.painted)
       assert.equal(h.state.growth.shells-s.growth.shells,stage(node).shells+5)
       assert.deepEqual(h.state.study,ready.study)
       h.reload()
       total++;here++
     }
   }
   if(node!=='1-3')assert.ok(here>0)
 }
 assert.equal(total,78)
})
test('T161b 先彩鳞、先捞贝和首战拿齐共享同一账本，精确补差，误击不计自选',()=>{
 for(const first of ['star','pearl','both']){
   let g=first==='both'?freestyle():paired('2-1')
   const a=g.state.activity,z=spare(a)
   const miss=play(g.state)
   if(first==='both'){
    respond(miss,z,circuit(a,z).exits.find(k=>k!==tell(a)));follow(miss)
    assert.equal(fire(miss).treasure,false)
   }
   respond(g,z,first==='pearl'?circuit(a,z).pearl:tell(a))
   if(first==='pearl')follow(g)
   fire(g)
   const initial=g.state.growth.shells
   for(let i=0;i<2;i++){
     g.act('claim');g.no('claim');g.act('sail',{node:'2-1'})
     g=freestyle(g.state)
     const a=g.state.activity
     assert.ok(circuit(a,a.active))
     respond(g,spare(a))
     const book=fire(g)
     g.reload()
     assert.ok(book.taken&&book.rainbow.includes('2-1'))
     assert.equal(book.painted,!i&&first==='pearl')
     assert.equal(book.treasure,!i&&first==='star')
     assert.equal(g.state.growth.shells-initial,first==='star'?3:first==='pearl'?2:0)
   }
 }
})
test('T162 拒绝越界、旧按钮、伪造同名奖励、重复领取、伪造战斗世代和重开换线',()=>{
 for(const node of ['1-4','2-1','3-2','4-2']){
   const g=paired(node),a=g.state.activity,hero=spare(a)
   switchTo(g,hero)
   const shot=readArg(g.state.activity)
   for(const option of [-1,0,NaN,null,undefined,'','00','+1','-1','3','0 ','1\n','__proto__'])g.no('attack',{...shot,option})
   if(node==='3-2')g.no('attack',{...shot,option:'2'})
   g.no('attack',{...shot,action:3})
   g.no('attack',{...shot,skill:tell(a)})
   g.no('attack',{...shot,family:a.active})
   g.no('attack',{key:'read71',skill:tell(a),family:hero,action:2})
   g.no('shoot',{key:'star',family:hero,action:2})
   g.act('restart');g.no('attack',shot)
   assert.deepEqual(memoryOf(g.state.activity),memoryOf(a))
   g.reload()
 }
 const g=freestyle()
 respond(g,spare(g.state.activity));fire(g)
 for(const change of [
   s=>{s.growth.shells+=3},
   s=>{delete s.voyage.scales['2-1~'];s.growth.shells-=3},
   s=>{s.voyage.scales['2-1~'].turns[1].active='F02'},
   s=>{s.voyage.scales['2-1~'].turns[2].skill='burst'},
   s=>{s.voyage.scales['2-1~'].health--},
   s=>{delete memoryOf(s.activity).prism},
   s=>{delete s.voyage.cross73},
   s=>{s.voyage.scales['2-1~~']=s.voyage.scales['2-1~'];s.growth.shells+=3}
 ]){
   const fake=structuredClone(g.state);change(fake);assert.equal(valid(fake),false)
 }
})
test('T162 V0.72 在途保存沿用原规则，新出航才切换，复战每个入口仍有且只有一个对应兵器',()=>{
 for(const node of nodes){
   let g=old(node)
   g.reload()
   assert.equal(crossOn(g.state.activity),false)
   respond(g,finishers(g.state.activity)[0]);fire(g)
   g.act('claim')
   for(let i=1;i<=4;i++){
     g.act('sail',{node})
     g=paired(node,0,g.state)
     const a=g.state.activity
     assert.equal(memoryOf(a).wins,i)
     for(const hero of a.party)checkPaths(a,hero)
     respond(g,finishers(a)[0])
     fire(g)
     g.act('claim')
     g.reload()
   }
 }
})
