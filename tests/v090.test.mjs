import {test} from 'node:test'
import assert from 'node:assert/strict'
import {synth,voices,sampleRate} from '../src/platform/chimes.ts'
import {oceanCue,arrowCue,shoreCue,storyCue,mechanismCue} from '../src/ui/cues.ts'
import {archive,inspectArchive} from '../src/platform/archive.ts'
import {mirrors,reflected} from '../src/ui/locks.ts'
import {present} from '../src/ui/model.ts'
import {arrival,ending} from '../src/ui/tale.ts'
import {offshore,sequenceFor} from '../src/ui/plot.ts'
import {board,goal,pearlGoal,source} from '../src/domain/homeward.ts'
import {rescue} from './v079-fixtures.mjs'

test('V090 sound palette has deterministic, unique, bounded attacks and tails',()=>{
 const fingerprints=new Set()
 assert.equal(sampleRate,16000)
 for(const k of voices){
  const pcm=synth(k)
  assert.ok(pcm.length>.05*sampleRate&&pcm.length<1.2*sampleRate,k)
  assert.ok(pcm.every(Number.isFinite))
  assert.equal(pcm[0],0)
  assert.ok(Math.abs(pcm.at(-1))<.00001,k)
  const peak=pcm.reduce((v,s)=>Math.max(v,Math.abs(s)),0)
  assert.ok(peak<.6&&peak>.035,k)
  assert.deepEqual(pcm,synth(k))
  fingerprints.add([pcm.length,pcm[303],pcm[700]].join())
 }
 assert.equal(fingerprints.size,voices.length)
 assert.ok(voices.length>=26)
})

test('V090 active crossing and previous delivery are independent',()=>{
 const old={area:1,boss:true,sea:{boats:1},fleet:{'2-6':2},homeward:{ports:{}}}
 assert.equal(shoreCue(old),'haven')
 assert.match(arrival(old),/已经收到/)
 assert.match(ending(old),/收到/)
 const first={...old,fleet:{'2-6':1}}
 assert.match(arrival(first),/带着信/)
 assert.match(ending(first),/避风/)
 assert.equal(shoreCue({...first,sea:{boats:2}}),'convoy')
 for(const [route,sound,part,road] of [['escort','convoy','送来的油','拉着'],['fast','haven','还得等等','左岸']]){
  const scene={area:0,docking:{route},reef:{current:{route}}}
  assert.equal(shoreCue(scene),sound)
  assert.equal(mechanismCue(scene,{reef:{ready:'ferry'}}),sound)
  assert.match(sequenceFor(scene,'harbor-lights')[0][4],new RegExp(part))
  assert.match(sequenceFor(scene,'road')[0][3],new RegExp(road))
 }
 assert.deepEqual(sequenceFor({area:0},'harbor-lights'),[])
 for(const boats of [1,2]){
  const m={...old,area:3,total:24,fleet:{'2-6':boats}}
  const pages=sequenceFor(m,'homecoming')
  assert.equal(pages.length,2)
  assert.match(pages[0][3],boats===1?/自己送来/:/收到/)
  assert.equal(storyCue(pages[0][0]),'home')
  assert.match(pages[1][4],/救命/)
  assert.match(sequenceFor({...m,homeward:{ports:{10:{best:{}}}}},'homecoming')[1][4],/平静/)
 }
})

test('V090 valid moves, beneficiary and completed route override generic cues',()=>{
 const {rope}=rescue()
 assert.equal(mechanismCue({},present(rope)),'latch')
 for(const [key,name] of [['bell','bell'],['anchor','latch'],['bridge','latch']])
  assert.equal(mechanismCue({}, {reef:{ready:key}}),name)
 assert.equal(mechanismCue({lastMoves:[{secured:'steady'}]},{reef:{}}),'steady')
 for(const [support,name] of [['flag','shelter'],['F02','coach'],[undefined,'twin']]){
  const bow={shot:{support},result:{both:true}}
  assert.equal(arrowCue({bow}),name)
  assert.equal(arrowCue({bow,joined:true}),'join')
 }
 assert.equal(arrowCue({bow:{},sea:{boats:1}}),'haven')
 assert.equal(arrowCue({bow:{}}),'chime')
})

test('V090 show the two letter routes before the mirror order becomes final',()=>{
 const lock=sea=>sequenceFor({area:1,sea},'lock')[0]
 assert.equal(lock({available:true,boats:1})[5],'给妈妈送信')
 assert.match(lock({available:false,boats:1,carried:true})[3],/抱紧/)
 assert.match(lock({available:false,boats:2})[3],/邮船/)
 assert.deepEqual(mirrors,['月','日','星'])
 for(let i=0;i<3;i++){
  const lanes=mirrors.map((_,j)=>reflected(j,i))
  assert.deepEqual(lanes,[i,(i+1)%3,(i+2)%3])
 }
})

test('V090 eleven ports use their own step and pearl goals, including zero',()=>{
 const seen=new Set()
 for(let i=0;i<11;i++){
  const p=pearlGoal(source(i,0,33))
  const pages=offshore({total:24,homeward:{ports:{}}},i)
  const condition=pages.at(-1)[4]
  assert.equal(pages.length,3)
  assert.equal(condition.startsWith(goal(i)+' 招内'),true)
  assert.equal(condition.includes('珍珠'),p>0)
  if(p)assert.ok(condition.includes(p+' 颗珍珠'))
  if(i===4||i===10)assert.match(pages[1][4],i===4?/断.*绳/:/风眼/)
  assert.equal(offshore({total:24,homeward:{ports:{0:{best:{}}}}},i).length,1)
  seen.add(p)
 }
 assert.deepEqual([...seen].sort(),[0,1,2])
 for(const [log,cue] of [['000','bubble'],['010','crest'],['021','pearl']]){
  const run={aid:0,edition:33,log}
  const b=board(0,run)
  assert.ok(b)
  assert.equal(oceanCue(0,b,run,false),cue)
  assert.equal(oceanCue(0,{...b,end:true,won:true},run,false),'win')
  assert.equal(oceanCue(0,{...b,end:true,won:true},run,true),'convoy')
  assert.equal(oceanCue(0,{...b,end:true,won:false},run,true),'wrong')
 }
 assert.equal(oceanCue(0,undefined,undefined,true),'bubble')
})

test('V090 V0.80 save at the rope retains its action, ledger and question history',()=>{
 const {rope}=rescue()
 const body=JSON.parse(archive(rope))
 assert.equal(body.version,'1.0.0-rc.1')
 body.version='0.80.0'
 const restored=inspectArchive(JSON.stringify(body),rope.mode)
 assert.equal(present(restored).reef.ready,'rope')
 assert.deepEqual(restored,JSON.parse(JSON.stringify(rope)))
 body.version='0.90.1'
 assert.throws(()=>inspectArchive(JSON.stringify(body),rope.mode))
})
