import {normal,nodes,use,readArg} from './v076-fixtures.mjs'
import {watch} from '../src/domain/pennants.ts'
import {valid} from '../src/domain/game.ts'
import {shoreStroke} from '../src/domain/relay.ts'
import {freePair,sweep} from '../src/domain/prism.ts'
import {needsChase} from '../src/domain/duel.ts'
import {passage} from '../src/domain/seas.ts'
import {duelMoves} from '../src/ui/duelMoves.ts'
import {Paint} from '../src/ui/paint.ts'
import {present} from '../src/ui/model.ts'
import {marks} from './v025-fixtures.mjs'
import {guest} from '../src/domain/debut.ts'
import test from 'node:test'
import assert from 'node:assert/strict'
import {play} from './seas-fixtures.mjs'
import {archive,inspectArchive} from '../src/platform/archive.ts'
import {apply} from '../src/domain/game.ts'
import {command} from '../src/domain/model.ts'
import {watchReward} from '../src/domain/mentoring.ts'
import {linedUp} from '../src/domain/pennants.ts'
import {inCurrent} from '../src/domain/relay.ts'
import {tidePath} from '../src/domain/currents.ts'

const stages=nodes.filter(n=>n[0]!=='1')
const fresh=n=>normal(n,undefined,'coast993')
// The visual script in the travelogue, deliberately independent of shoreStroke.
const scores=['lg','gl','lg','gl','lg','lg','ll','lg','ll','lg','gl','ll','lg','gl','ll']
const planFor=(a,pattern)=>{
 const f=watch(a),lit=pattern[0]==='l'
 return [[lit?f.light:f.guard,lit?'light':'guard'],[lit?f.guard:f.light,pattern[1]==='l'?'light':'guard']]
}
function pair(s,pattern){
 const g=play(s)
 for(const [who,key] of planFor(s.activity,pattern))use(g,who,key)
 return g
}
function shoot(g,actor){
 if(actor!==g.state.activity.active)g.act('switch',{family:actor})
 const before=g.state,cmd=command(before,'attack',readArg(before.activity))
 const forecast=present(before),expected=!forecast.chasing.includes(actor)
 g.act('attack',cmd.args)
 assert.ok(!apply(g.state,cmd).ok)
 assert.equal(!!g.state.activity.volley.held,expected)
 if(!expected){
   assert.equal(watchReward(g.state),undefined)
   g.reload()
   g.act('attack',readArg(g.state.activity,'light'))
   assert.equal(g.state.activity.roundsDone,4)
 }
 assert.ok(g.state.activity.volley.held)
 assert.equal(g.state.study.history.length,before.study.history.length)
 g.reload()
 return expected
}

test('三岛逐关实走两套旧阵位顺序及顺势路线，对照前版同档，免费补救与正反制预告一致',()=>{
 assert.equal(stages.length,15)
 const rows=[]
 for(const [i,n] of stages.entries()){
   const old=normal(n,undefined,'coast992').state,start=fresh(n).state
   const a=start.activity,f=watch(a)
   assert.equal(a.sea.rival.shore,true)
   assert.equal(a.fog,old.activity.fog)
   assert.deepEqual(f,watch(old.activity))
   const result={node:n}
   for(const route of ['old','lg','gl','scene']){
     const pattern=route==='scene'?scores[i]:route==='gl'?'gl':'lg'
     const g=pair(route==='old'?old:start,pattern)
     const b=g.state.activity,m=present(g.state)
     assert.equal(m.chasing.includes(f.guard)&&m.chasing.includes(f.light),!m.watchReward)
     if(route==='scene'){
       assert.ok(inCurrent(b))
       assert.deepEqual(m.finishers,[f.back])
       assert.ok(m.freePair&&m.watchReward)
       assert.ok(m.onTrack)
       const stay=play(g.state)
       assert.ok(shoot(stay,b.active))
       assert.ok(watchReward(stay.state))
       assert.ok(!sweep(stay.state.activity))
     }
     const quick=shoot(g,f.back)
     assert.equal(sweep(g.state.activity),!!m.freePair&&quick)
     assert.equal(watchReward(g.state),undefined)
     if(route==='scene'){
       assert.ok(quick&&sweep(g.state.activity))
       assert.equal(passage(g.state.activity).boats,2)
     }
     if(route==='old')assert.ok(quick&&sweep(g.state.activity))
     result[route]=[g.state.activity.roundsDone,Number(sweep(g.state.activity)),g.state.activity.turns.at(-1).health]
   }
   rows.push(result)
 }
 for(const pattern of ['lg','gl'])assert.ok(rows.filter(a=>a[pattern][1]).length<10)
 console.log('SHORE_DATA',JSON.stringify(rows))
})

test('没有一种只认阵形的固定开局能全收，场景截击和留场带练仍可自选',()=>{
 const full=new Map(),fast=new Map()
 let alternatives=0
 for(const n of stages){
   const a=fresh(n).state.activity,f=watch(a)
   for(const i of ['light','guard','back'])for(const j of ['light','guard','back'])
   for(const x of ['light','guard'])for(const y of ['light','guard','burst']){
     const pair=[{active:f[i],skill:x},{active:f[j],skill:y}],tag=[i,j,x,y].join('/')
     const bonus=freePair(a,pair),quick=a.party.some(id=>!needsChase(a,id,pair))
     full.set(tag,(full.get(tag)??0)+Number(bonus))
     fast.set(tag,(fast.get(tag)??0)+Number(quick))
     if(!bonus&&!linedUp(f,pair)&&quick)alternatives++
     if(bonus)assert.ok(quick)
     if(i===j)assert.ok(!quick&&!bonus)
   }
 }
 assert.equal(fast.size,54)
 assert.ok(Math.max(...full.values())<=7)
 assert.ok(Math.max(...fast.values())<stages.length)
 assert.ok(alternatives>0)
 console.log('SHORE_FIXED',fast.size,Math.max(...full.values()),Math.max(...fast.values()),alternatives)
})

test('接船信号只改变未出手的拍子，换头像、重读和重复号令不追改已领收益',()=>{
 for(const n of ['2-2','3-2','4-1']){
   const g=n==='4-1'?play(marks.get('story-4-1')):fresh(n)
   if(n==='4-1'){
     const offshore=fresh(n)
     offshore.no('signal')
     const pick=guest(g.state)
     g.act('land',{key:'coast',option:'coast993',...pick?{family:pick.pet}:{}})
   }
   const a=g.state.activity,f=watch(a),first=shoreStroke(a,0)
   use(g,f[first],first)
   const before=g.state
   g.act('signal');g.no('signal')
   assert.equal(shoreStroke(g.state.activity,0),first)
   const next=shoreStroke(g.state.activity,1)
   assert.equal(tidePath(g.state.activity).guide,next)
   use(g,first==='guard'?f.light:f.guard,next)
   assert.ok(freePair(g.state.activity))
   g.reload()
   const late=play(before)
   use(late,first==='guard'?f.light:f.guard,shoreStroke(before.activity,1))
   const m=present(late.state)
   late.act('signal')
   late.act('switch',{family:f.back});late.act('switch',{family:first==='guard'?f.light:f.guard})
   late.reload()
   assert.equal(freePair(late.state.activity),true)
   assert.deepEqual(present(late.state).chasing,m.chasing)
 }
})

test('旧航程原样回读，独立伪造、删改航程或战斗标记不能改变三手判定',()=>{
 for(const n of ['2-2','3-4','4-5']){
   const old=pair(normal(n,undefined,'coast992').state,'lg')
   const restored=inspectArchive(archive(old.state).replace('"version":"0.99.13"','"version":"0.99.2"'),old.state.mode)
   assert.ok(valid(restored)&&freePair(restored.activity))
   assert.equal(restored.activity.sea.rival.shore,undefined)
   for(const original of [restored,pair(fresh(n).state,'lg').state]){
     for(const k of ['shore993','shore']){
       const s=structuredClone(original),obj=k==='shore'?s.activity.sea.rival:s.voyage
       if(obj[k])delete obj[k];else obj[k]=true
       assert.equal(valid(s),false)
     }
   }
 }
 for(const n of ['1-3','1-4','1-5'])assert.equal(fresh(n).state.activity.reef.rival?.shore,undefined)
})

test('镜面、薄冰、厚冰和同风使用同一接手角标，第二位的名字和角标不替玩家选招',()=>{
 const ctx=new Proxy({},{get:(c,k)=>c[k]??(()=>({addColorStop(){}}))})
 for(const node of stages){
   const start=fresh(node).state,f=watch(start.activity)
   for(const lead of ['light','guard']){
     const g=play(start),mate=lead==='light'?f.guard:f.light
     use(g,f[lead],lead)
     const m=present(g.state)
     for(const w of [320,390,670]){
       const p=new Paint(ctx,{}),stamps=[]
       p.icon=(name,x,y)=>stamps.push({name,x,y})
       duelMoves(p,{model:m,hover:'',pressed:'',reduced:true,panel:'play'},w,0,224)
       const key=p.buttons.find(q=>q.id==='quickCrew-'+mate&&!q.disabled)
       assert.match(key.label,/，接手$/)
       assert.doesNotMatch(key.label,/轻击|守击|大招/)
       assert.ok(stamps.some(q=>q.name==='swap'&&q.y<60&&q.x>key.x&&q.x<key.x+key.w))
       assert.ok(['light','guard'].every(k=>p.buttons.some(q=>q.id===k&&!q.disabled)))
     }
   }
 }
})
