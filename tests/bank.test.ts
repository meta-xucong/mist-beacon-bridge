import {letterPending} from '../src/domain/seas.ts'
import {hello} from './hello.ts'
import {lamp,pathHint,exposed,secured} from '../src/domain/reef.ts'
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {createHash} from 'node:crypto'
import {initial,command,type Operation,type Game,type Args} from '../src/domain/model.ts'
import {campaign,installLibrary,courses,allQuestions,question,clone,home,type Library} from '../src/domain/content.ts'
import {apply,canInvite,valid} from '../src/domain/game.ts'
import {sequence,knotNeeded} from '../src/domain/voyage.ts'
import {taskFor,assignSubject} from '../src/domain/school.ts'
import {next,after,stagePool,pool,allowed,station} from '../src/domain/study.ts'
import {pack,unpack} from '../src/platform/save.ts'
import {miniSaves} from '../src/platform/mini-save.ts'
import {present} from '../src/ui/model.ts'
import {quizHeight} from '../src/ui/quiz.ts'
import {render} from '../src/ui/render.ts'
import {Paint} from '../src/ui/paint.ts'
import type {Frame} from '../src/ui/model.ts'
const file='.local-bank/bank.json'
if(fs.existsSync(file)){
const lib:Library=JSON.parse(fs.readFileSync(file,'utf8'))
const bad=clone(lib)
bad.items[0].choices[1].label=bad.items[0].choices[0].label
assert.throws(()=>installLibrary(bad))
const foreign=clone(lib)
foreign.items[0].evidenceId='E-M01'
assert.throws(()=>installLibrary(foreign))
const drift=clone(lib),practice=drift.items.find(q=>q.ref?.variant)!
practice.evidenceId='E-'+practice.ref!.raw
assert.throws(()=>installLibrary(drift))
const invalid=clone(lib)
invalid.items.find(q=>q.ref?.variant)!.ref!.variant=0
assert.throws(()=>installLibrary(invalid))
const mixed=clone(lib)
mixed.items[0].ref!.book=mixed.courses[2].id
assert.throws(()=>installLibrary(mixed))
assert.equal(courses.length,0)
installLibrary(lib)
const step=(s:Game,op:Operation,args:Args={},day=s.day)=>{
  const c=command(s,op,args),r=apply(s,c,day)
  if(!r.ok)throw Error([s.activity.node,s.voyage?.screen,op,JSON.stringify(args),r.reason].join(' '))
  assert.equal(apply(r.state,c).ok,false)
  return unpack(pack(r.state),s.mode)!
}
const refuse=(s:Game,op:Operation,args:Args={})=>assert.equal(apply(s,command(s,op,args)).ok,false)
const start=()=>step(step(initial('island'),'start'),'adopt',{family:'F02'})
const use=(s:Game,point:string)=>step(s,'settings',{key:'library',point})
const go=(s:Game,node='1-1')=>step(step(s,'sail',{node}),'land')
const q=(s:Game)=>question((s.voyage!.school?.card??s.activity.issued)!.item)
const ans=(s:Game)=>step(s,s.voyage!.school?.card?'lessonPick':'pick',{option:q(s).answer})
const hit=(s:Game,skill:Args['skill']='light')=>s.activity.reef?step(s,'charge'):step(s,'attack',{skill})
const first=courses[0].points[0].id
const lesson=(s:Game,key='practice',point=first,day=s.day)=>step(s,'lesson',{key,point},day)
const finish=(s:Game)=>step(ans(s),'leaveLesson')
test('题库 · 六个来源、答键、证据、题量、缺陷修订和文件隔离',()=>{
  const rows=JSON.parse(fs.readFileSync('.local-bank/ledger.json','utf8'))
  assert.equal(rows.length,3200)
  assert.equal(new Set(rows.map((r:any)=>r.id)).size,3200)
  assert.equal(rows.filter((q:any)=>q.card).length,3196)
  assert.deepEqual(new Set(lib.items.filter(q=>q.format==='single').map(q=>q.choices.length)),new Set([2,3,4]))
  for(const item of lib.items){
    if(item.ref?.variant){assert.ok(item.ref.recipe);continue}
    const row=rows.find((r:any)=>r.id===item.ref?.raw)
    assert.ok(row&&row.card.key.startsWith(item.answer))
    assert.ok(item.ref?.rank||item.kind!=='base')
    assert.equal(row.bookId,item.ref?.book)
  }
  for(const [id,v] of [['math_3b_rjb_exe22','9'],['math_6b_rjb_exe10','4'],['chemistry_xzxbx2_rjb_exe2','B'],['biology_7a_rjb_exe3','B']]){
    assert.ok(rows.find((r:any)=>r.id===id).card.key.includes(v),id)
  }
  assert.equal(question('Q_math_1a_rjb_exe32').evidenceId,question('M02').evidenceId)
  assert.throws(()=>installLibrary(lib))
  for(const c of courses)for(const p of c.points){
    const base=lib.items.filter(q=>q.point===p.id&&q.kind==='base')
    assert.equal(p.capacity!.base,new Set(base.map(q=>q.evidenceId)).size)
    assert.ok(base.filter(q=>!q.mailOrder).length>=Math.min(4,base.length))
  }
  const workshop=allQuestions.filter(q=>q.id.startsWith('H20_'))
  assert.deepEqual(['diagnostic','base'].map(kind=>workshop.filter(q=>q.kind===kind).length),[6,6])
  assert.deepEqual(allQuestions.filter(q=>q.id.startsWith('H41_')).map(q=>q.id).sort(),['H41_distance','H41_enzyme'])
  assert.equal(allQuestions.length,56+lib.items.length+54)
})
test('题库 · 逐册逐站各档上限、回访、固定主题和空池',()=>{
  let s=start()
  for(const c of courses){
    if(s.voyage!.school!.library!==c.id)s=use(s,c.id)
    const battle=hit(go(s))
    assert.equal(q(battle).ref!.book,c.id)
    assert.equal(q(battle).ref!.rank,1)
    assert.equal(lamp(ans(battle).activity),2)
    assert.equal(step(ans(battle),'attack',{skill:'light'}).activity.roundsDone,1)
    for(const cap of [1,2,3]){
      s.selection.difficultyCap=cap
      const scope=assignSubject(s)
      if(!scope){refuse(s,'sail',{node:'1-1'});continue}
      Object.assign(s.activity,scope)
      const base=pool(s)
      let prev=0
      for(const [j,d] of campaign.entries()){
        s.activity.node=d.node
        assert.equal(station(d.node),j+1)
        const band=stagePool(s,base)
        assert.ok(band.length&&band.every(q=>q.ref!.book===c.id&&q.difficulty<=cap))
        const rank=Math.max(...band.map(q=>q.ref!.rank!))
        assert.ok(rank>=prev)
        prev=rank
      }
      s.activity.node='1-1'
      assert.ok(next(s)!.q.ref!.book===c.id)
      for(const p of c.points.filter(p=>base.some(q=>q.point===p.id))){
        s.selection.mode='fixed';s.selection.target=p.id
        assert.ok(stagePool(s,base).every(q=>q.point===p.id))
      }
      s.selection.mode='rotate'
    }
  }
  const replay=use(s,courses[0].id)
  assert.equal(replay.selection.difficultyCap,3)
  assert.equal(q(hit(go(replay))).ref!.rank,1)
})
test('题库 · 真四岛战斗、结伴、领过不重领、各岛由浅入深与回访',()=>{
  let s=start()
  const ranks:number[][]=[[],[],[],[]],log:string[]=[]
  for(const d of campaign){
    if(s.voyage!.screen==='finish')s=step(s,'travel',{area:home(d.node)})
    s=go(s,d.node)
    const draws:number[]=[],ids:string[]=[]
    for(let n=0;n<30&&s.activity.phase!=='won';n++){
      const a=s.activity
      if(a.phase==='lost'){s=step(s,'begin',{node:d.node});continue}
      if(letterPending(a)){s=step(s,'signal',{key:'carry'});continue}
      if(knotNeeded(a)){s=step(s,'knot',{key:sequence(d.node)[a.knots!]});continue}
      if(a.reef&&exposed(a)){s=step(s,'secure',{key:exposed(a)});continue}
      if(a.reef&&lamp(a)){s=step(s,'attack',{skill:pathHint(a)});continue}
      s=hit(s,d.intent[a.roundsDone%3]>=8&&a.fog>15?'guard':a.energy===2?'burst':'light')
      if(!s.activity.issued){assert.equal(s.activity.turns!.at(-1)?.echo,true);continue}
      const r=q(s).ref!
      assert.equal(r.book,courses[0].id)
      if(r.rank){ranks[home(d.node)].push(r.rank);draws.push(r.rank);ids.push(q(s).id)}
      s=ans(s)
    }
    if(d.type==='守塔')assert.ok(new Set(ids).size>=Math.min(4,Math.ceil(s.activity.roundsDone/2)),d.node+' '+draws)
    log.push(d.node+' '+draws.join('/'))
    if(canInvite(s)){
      const n=s.study.history.length
      s=hello(s,step)
      assert.equal(s.activity.joined,true)
      assert.equal(s.activity.issued,null)
      assert.equal(s.study.history.length,n)
      assert.equal(s.study.bonds?.at(-1)?.method,'receipt')
    }
    s=step(s,'claim');refuse(s,'claim')
  }
  const avg=ranks.map(a=>a.reduce((a,b)=>a+b)/a.length)
  console.log(log.join('  '),avg)
  assert.ok(avg.every((v,i)=>!i||avg[i-1]<v))
  assert.equal(s.growth.clears.length,24)
  assert.equal(s.study.bonds?.length,9)
  assert.equal(Object.keys(s.growth.families).length,10)
  assert.equal(s.growth.xp,280)
  s=hit(go(step(s,'travel',{area:0})))
  assert.ok(q(s).ref!.rank!<=3)
})
test('题库 · 不跨范围换题、退港与短练锁定、档案和重开保护',()=>{
  let s=start()
  const o=s.selection
  refuse(s,'settings',{key:'scope',point:'A'})
  refuse(s,'settings',{key:'library',point:'__proto__'})
  const c=courses.find(c=>c.subject==='C')!
  s=use(s,c.id)
  assert.deepEqual(s.selection.subjects,['C'])
  s=use(s,courses[0].id)
  assert.deepEqual(s.selection,o)
  const t=lesson(s)
  for(const v of [t,ans(t),go(s),step(go(s),'harbor'),step(hit(go(s)),'harbor')])refuse(v,'settings',{key:'library',point:c.id})
  const tamper=clone(s);tamper.selection.points.push(c.points[0].id);assert.equal(valid(tamper),false)
  const orig=hit(go(s)),stale=command(orig,'pick',{option:q(orig).answer})
  const forged=clone(orig)
  forged.activity.issued!.evidenceId='E-mismatch'
  assert.equal(valid(forged),false)
  const fresh=hit(step(step(orig,'hint'),'restart'))
  assert.equal(q(orig).id,q(fresh).id)
  assert.equal(apply(fresh,stale).ok,false)
  assert.equal(ans(fresh).study.history[0].first,'help')
  const demo=use(s,'demo')
  assert.ok(!q(hit(go(demo))).ref)
  assert.ok(!allowed(demo,q(orig)))
  assert.ok(!allowed(s,question('M02')))
  assert.equal(initial('pinyin').selection.points[0],'Y')
})
test('题库 · 预留来信、二星、跨日两族三星、摸底与工作章',()=>{
  let s=start()
  s=step(s,'settings',{key:'know',point:first})
  s=step(s,'settings',{key:'check'})
  assert.equal(s.voyage!.school!.check!.length,2)
  assert.equal(q(hit(go(s))).kind,'diagnostic')
  s=step(s,'stopCheck')
  s=finish(step(lesson(s),'lessonHint'))
  assert.equal(s.study.mail[first].step,0)
  for(let j=0;j<4;j++)s=finish(lesson(s))
  assert.equal(s.study.stars[first],2)
  s=step(s,'pin',{key:'work',point:first,family:'F02'})
  refuse(s,'pin',{key:'work',point:first,family:'F02'})
  const m=lesson(s,'mail',first,after(s.day,1))
  assert.ok(q(m).mailOrder)
  s=finish(m)
  assert.equal(s.study.mail[first].step,1)
  const a=lesson(s,'transfer')
  s=finish(a)
  assert.ok(!taskFor(s,first,'transfer'))
  const b=lesson(s,'transfer',first,after(s.day,1))
  assert.notEqual(q(a).family,q(b).family)
  s=finish(b)
  assert.equal(s.study.stars[first],3)
  s=step(s,'pin',{key:'shine',point:first,family:'F02'})
  assert.equal(s.voyage!.school!.pins!['shine-'+first],'F02')
})
test('题库 · 原单题册补练，同一组只积累一次掌握，收窄范围仍有出口',()=>{
  let s=use(start(),'biology_7b_rjb')
  const [point,second]=s.selection.points
  const ids=new Set<string>()
  for(let j=0;j<8;j++){
    const study=lesson(s,'practice',point)
    ids.add(q(study).id)
    s=finish(study)
  }
  assert.equal(ids.size,8)
  assert.equal(new Set(s.study.history.map(h=>h.evidenceId)).size,6)
  assert.equal(s.study.stars[point],2)
  assert.equal(s.study.masteryWindows[point].length,4)
  assert.equal(taskFor(s,point,'transfer')?.kind,'transfer')
  s=step(s,'settings',{key:'scope',point:second})
  refuse(s,'settings',{key:'scope',point})
  // V0.7 saves could contain an empty range. They still need a way back.
  s.selection.points=[];s.selection.learned=[];s.selection.units=[];s.selection.subjects=[]
  assert.equal(assignSubject(s),undefined)
  refuse(s,'sail',{node:'1-1'})
  s=step(s,'settings',{key:'scope',point})
  assert.ok(assignSubject(s))
})
test('题库 · 八张不同数字的同组练习只计一次首答，不能靠变式刷二星',()=>{
  let s=use(start(),'biology_7b_rjb')
  const point=s.selection.points[0]
  const rows=lib.items.filter(q=>q.point===point)
  const target=rows.find(q=>q.ref?.recipe==='balanceWater')!
  s.withdrawn=Object.fromEntries(rows.filter(q=>q.evidenceId!==target.evidenceId).map(q=>[q.id,q.revision]))
  for(let j=0;j<8;j++){
    const t=lesson(s,'practice',point)
    assert.equal(q(t).evidenceId,target.evidenceId)
    s=finish(t)
  }
  assert.equal(new Set(s.study.history.map(h=>h.id)).size,8)
  assert.equal(s.study.stars[point],1)
  assert.deepEqual(s.study.masteryWindows[point],[1])
})
test('题库 · 首批旧档绑定不变，跨题号同解法不重复计分，数字答案位置分散',()=>{
  const old=lib.items.slice(0,412).map(q=>[q.id,q.revision,q.kind,q.evidenceId,q.point,q.family,q.priority,q.difficulty,q.choices.map(c=>c.id),q.answer])
  assert.equal(createHash('sha256').update(JSON.stringify(old)).digest('hex'),'0d9ba83a8bfa43a02eaa2fab69a3b04d65a95ac5281225cf9b1d1e591a091c4f')
  const groups=new Map<string,string>(),places=[0,0,0]
  for(const q of lib.items){
    const ref=q.ref!
    if(!ref.recipe)continue
    const key=q.point+'/'+ref.recipe
    if(!groups.has(key))groups.set(key,q.evidenceId)
    assert.equal(groups.get(key),q.evidenceId)
    const nums=q.choices.map(c=>Number(c.label))
    if(q.format==='single'&&nums.length===3&&nums.every(Number.isFinite)){
      const value=nums['ABC'.indexOf(q.answer)]
      assert.equal(new Set(nums).size,3)
      places[nums.sort((a,b)=>a-b).indexOf(value)]++
    }
  }
  assert.ok(places.every(n=>n>500),places.join(','))
  assert.equal(new Set(groups.values()).size,groups.size)
})
test('题库 · 四舍五入、已纠错的力学及数学条件',()=>{
  for(const q of lib.items.filter(q=>q.ref?.recipe==='trimmed')){
    const numbers=q.prompt.match(/\d+/g)!.map(Number).sort((a,b)=>a-b)
    const mean=numbers.slice(1,-1).reduce((n,v)=>n+v)/3
    assert.equal(Number(q.choices.find(c=>c.id===q.answer)!.label),Number(mean.toFixed(2)))
  }
  for(const [id,value] of [['math_xzxbx2_rjb_exe8','4.8'],['physics_xzxbx1_rjb_exe8','0'],['physics_bx1_rjb_exe6','675']]){
    const q=question('Q_'+id)
    assert.ok(q.choices.find(c=>c.id===q.answer)!.label.includes(value),id)
  }
})
test('题库 · 微信双槽读旧档只复制一次',async()=>{
  const kv=new Map<string,unknown>()
  const api={getStorageSync:(k:string)=>kv.get(k),setStorageSync:(k:string,v:unknown)=>{kv.set(k,v)}}
  const old=use(start(),'demo')
  delete old.voyage!.school
  kv.set('mist-bridge-1-island',{slot:0,rev:old.rev})
  kv.set('mist-bridge-1-island0',pack(old))
  const saves=miniSaves(api),copy=await saves.open('island',old.day)
  assert.deepEqual(copy.game,old)
  const fresh=use(old,courses[0].id)
  await saves.write(fresh)
  assert.deepEqual((await saves.open('island',old.day)).game,fresh)
  assert.deepEqual(kv.get('mist-bridge-1-island0'),pack(old))
})
test('题库 · 全卡最窄屏、提示及四个答项全部可点击',()=>{
  const paint=new Paint(new Proxy({},{get:()=>()=>({addColorStop(){}})}) as CanvasRenderingContext2D,{} as any)
  const m=present(hit(go(start())))
  for(const item of lib.items.filter(q=>q.format==='single'))for(const level of [0,2,3]){
    const task={...m.task!,prompt:item.prompt,id:item.id,ref:item.ref,hintLevel:level,explanation:level?item.explanation:'',
      choices:item.choices.map(c=>({key:c.id,label:c.label,removed:false}))}
    const frame={panel:'play',model:{...m,task},reduced:true,pressed:'',hover:'',motion:null} as Frame
    const h=530,w=320
    assert.ok(quizHeight(frame,w,h)<=h-174)
    render(paint,frame,w,h,0)
    const opts=paint.buttons.filter(b=>b.id.startsWith('option-'))
    assert.equal(opts.length,task.choices.length)
    for(const b of opts){
      assert.ok(b.x>=0&&b.y>=0&&b.x+b.w<=w&&b.y+b.h<=h&&b.h>=48)
      assert.equal(paint.hit(b.x+b.w/2,b.y+b.h/2)?.id,b.id)
    }
  }
})
}
