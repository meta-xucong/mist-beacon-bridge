import test from 'node:test'
import assert from 'node:assert/strict'
import {play} from './seas-fixtures.mjs'
import {initial,command,resetProfile} from '../src/domain/model.ts'
import {apply} from '../src/domain/game.ts'
import {courses,allQuestions,question} from '../src/domain/content.ts'
import {taskFor,inspectBook} from '../src/domain/school.ts'
import {apparatus,blankSlate,cuboid,placeBlock,perGroup,editSketch} from '../src/domain/manipulatives.ts'
import {miniSaves} from '../src/platform/mini-save.ts'
import {pack,unpack,today} from '../src/platform/save.ts'
import {dropInOrder,editDraft} from '../src/ui/draft.ts'
import {shelf,shelfFor} from '../src/ui/family.ts'
import {present} from '../src/ui/model.ts'
import {render} from '../src/ui/render.ts'
import {Paint} from '../src/ui/paint.ts'
import {viewport} from '../src/app.ts'
const personal={skip:!courses.length}
const tools=allQuestions.filter(apparatus)
function begin(book='math_1a_rjb'){
  const g=play(initial('island',today()))
  g.act('start');g.act('adopt',{family:'F02'})
  g.act('settings',{key:'chooseBook',point:book,option:'keep'})
  return g
}
test('判断可点回，排序可交换、插队和落到末尾',()=>{
  assert.equal(editDraft('BC','concept-B'),'')
  assert.equal(editDraft('BC','concept-A'),'A')
  assert.equal(editDraft('','reason-C'),undefined)
  assert.equal(dropInOrder('CA','B',1),'CBA')
  assert.equal(dropInOrder('ABC','C',0),'CBA')
  assert.equal(dropInOrder('A','C',2),'AC')
  for(const i of [-1,3,NaN,.1])assert.equal(dropInOrder('CA','B',i),'CA')
  assert.equal(dropInOrder('AB','D',0),'AB')
})
test('四块 · 所有格局与平移旋转，误放、搬动、清空不重复收图',()=>{
  const counts={bar:0,square:0,other:0}
  for(let a=0;a<13;a++)for(let b=a+1;b<14;b++)for(let c=b+1;c<15;c++)for(let d=c+1;d<16;d++){
    const points=[a,b,c,d]
    const expected=b===a+1&&c===a+2&&d===a+3&&a%4===0||b===a+4&&c===a+8&&d===a+12?'bar':
      a%4<3&&b===a+1&&c===a+4&&d===a+5?'square':undefined
    assert.equal(cuboid(points.reverse()),expected)
    counts[expected??'other']++
  }
  assert.deepEqual(counts,{bar:8,square:9,other:1803})
  for(const a of [[0,1,2,2],[1,2,3,4],[4,5,9,10],[-1,0,1,2],[13,14,15,16],[1,null,3,4]])assert.equal(cuboid(a),undefined)
  const kit={type:'blocks'},fill=(s,a)=>a.reduce((v,n)=>placeBlock(v,n),s)
  let s=fill(blankSlate(),[0,1,2,7])
  for(const bad of [-1,16,1.1,NaN])assert.equal(placeBlock(s,bad),s)
  assert.equal(placeBlock(s,0,7),s)
  s=placeBlock(s,3,7)
  s=fill(editSketch(kit,s,'pad-clear'),[2,6,10,14])
  assert.equal(s.again,true)
  assert.deepEqual(s.album,['bar'])
  assert.deepEqual(fill(editSketch(kit,s,'pad-clear'),[9,10,13,14]).album,['bar','square'])
})
test('跨册分物 · 一圈和十圈守恒，整十不足不透支，能撤到空白',personal,()=>{
  const specs=tools.filter(q=>apparatus(q).type==='share')
  assert.equal(specs.length,2)
  for(const q of specs){
    let s=blankSlate()
    const kit=apparatus(q),amount=Math.floor(kit.total/kit.groups)
    const label=q.choices.find(v=>v.id===q.answer).label
    assert.equal(label,amount+'个余'+kit.total%kit.groups+'个')
    for(const k of ['pad-ten','pad-unit']){
      while(true){
        const next=editSketch(kit,s,k)
        if(next===s)break
        assert.ok(perGroup(next)>perGroup(s)&&perGroup(next)*kit.groups<=kit.total)
        s=next
      }
    }
    assert.equal(perGroup(s),amount)
    assert.equal(editSketch(kit,s,'pad-cell-1'),s)
    while(s.bundles.length)s=editSketch(kit,s,'pad-undo')
    assert.deepEqual(s,blankSlate())
  }
})
test('新动手题 · 仅本册、范围与难度内可见，先求助或首错再答均只留一次',personal,()=>{
  assert.equal(tools.length,3)
  for(const q of tools)for(const first of ['wrong','help','right']){
    assert.equal(apparatus({...q,revision:q.revision+1}),undefined)
    const g=begin(q.ref.book),before=g.state
    const low=structuredClone(before)
    low.selection.difficultyCap=1
    assert.equal(taskFor(low,q.point,'hands'),undefined)
    for(const other of tools.filter(v=>v!==q))g.no('lesson',{key:'hands',point:other.point})
    g.act('lesson',{key:'hands',point:q.point})
    assert.equal(g.state.voyage.school.card.item,q.id)
    const old=command(g.state,'lessonPick',{option:q.answer})
    if(first==='help')g.act('lessonHint')
    if(first==='wrong'){
      const option=q.choices.find(v=>v.id!==q.answer).id
      g.act('lessonPick',{option});g.no('lessonPick',{option})
    }
    g.reload()
    if(first!=='right')assert.equal(apply(g.state,old).ok,false)
    g.act('lessonPick',{option:q.answer});g.reload()
    assert.equal(apply(g.state,old).ok,false)
    const h=g.state.study.history
    assert.equal(h.length,1)
    assert.equal(h[0].first,first);assert.ok(h[0].done)
    const report=present(g.state).trends.now
    assert.equal(report.corrected,+(first==='wrong'))
    assert.equal(report.right,+(first==='right'))
    assert.equal(report.help,+(first==='help'))
  }
})
const screen=(state,panel,width,height,over={})=>{
  const c=new Proxy({},{get:()=>()=>({addColorStop(){},width:0})})
  const p=new Paint(c,{}),{w,h}=viewport(width,height)
  render(p,{model:present(state),panel,motion:null,tab:0,pressed:'',hover:'',reduced:true,...over},w,h,100)
  const buttons=p.buttons.filter(x=>!x.disabled)
  for(const [i,b] of buttons.entries()){
    assert.ok(b.x>=-.1&&b.y>=-.1&&b.x+b.w<=w+.1&&b.y+b.h<=h+.1,'bounds '+b.id)
    assert.equal(p.hit(b.x+b.w/2,b.y+b.h/2)?.id,b.id)
    for(const a of buttons.slice(0,i))assert.ok(Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x)<=.1||
      Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y)<=.1,[width,height,a.id,b.id].join(' '))
  }
  return buttons.map(b=>b.id)
}
const screens=[[320,530],[390,844],[844,390],[1366,768]]
test('题板 · 战斗、短练、三级提示、横竖屏下控件不重叠',personal,()=>{
  for(const q of tools){
    const g=begin(q.ref.book)
    g.act('sail',{node:'1-1'});g.act('land');g.act('charge')
    const base=present(g.state)
    const a=begin(q.ref.book);a.act('lesson',{key:'hands',point:q.point})
    for(let n=0;n<4;n++){
      if(n)a.act('lessonHint')
      const lesson=present(a.state).lesson
      const task={...base.task,id:q.id,kit:apparatus(q),prompt:q.prompt,ref:q.ref,hintLevel:n,hint:lesson.hint,
        choices:q.choices.map(v=>({key:v.id,label:v.label,removed:false}))}
      for(const [w,h] of screens){
        const battle=screen(g.state,'play',w,h,{model:{...base,task}})
        const practice=screen(a.state,'lesson',w,h)
        for(const ids of [practice,battle]){
          assert.equal(ids.filter(id=>/^(option-|studyPick-)/.test(id)).length,3)
          assert.ok(ids.includes(task.kit.type==='blocks'?'pad-cell-15':'pad-unit'))
        }
      }
    }
  }
})
test('书架 · 48 册唯一归类，所有册预览不改档，空学科回数学',personal,()=>{
  const g=begin(),found=[],before=pack(g.state)
  for(const group of ['M','J','H']){
    const {choices}=shelf(group)
    for(const [subject] of choices){
      const list=shelf(group,subject).books
      assert.ok(list.length>0)
      for(const q of list){
        assert.equal(shelfFor(q),group)
        assert.equal(q.subject,subject)
        found.push(q.id)
        assert.ok(inspectBook(g.state,q.id).count>0)
      }
      for(const [w,h] of screens){
        const ids=screen(g.state,'shelves',w,h,{group,subject})
        assert.deepEqual(ids.filter(k=>k.startsWith('readcourse-')),list.map(v=>'readcourse-'+v.id))
      }
    }
  }
  assert.equal(shelf('M','P').selected,'M')
  assert.equal(found.length,48)
  assert.deepEqual(found.sort(),courses.map(q=>q.id).sort())
  assert.deepEqual(pack(g.state),before)
  g.no('settings',{key:'chooseBook',point:'bogus',option:'keep'})
})
test('预约换书 · 不换已出题，撤回、覆盖与返回原册，旧命令拒绝',personal,()=>{
  const g=begin(),next='physics_8b_rjb'
  g.act('sail',{node:'1-1'});g.act('land');g.act('charge')
  const pending=structuredClone(g.state.activity.issued)
  const book=(point,option='keep')=>g.act('settings',{key:'chooseBook',point,option})
  book(next);g.reload()
  assert.deepEqual(g.state.activity.issued,pending)
  g.act('settings',{key:'unqueue'});g.no('settings',{key:'unqueue'})
  book('math_2a_rjb');book(next,'13')
  const wrong=command(g.state,'settings',{key:'unqueue'})
  g.pick();g.fight();g.act('claim');g.reload()
  assert.equal(apply(g.state,wrong).ok,false)
  assert.equal(g.state.voyage.school.library,next)
  assert.equal(g.state.voyage.school.pending,undefined)
  const old=g.state.study.history
  book('math_1a_rjb')
  assert.deepEqual(g.state.study.history,old)
  assert.equal(g.state.growth.clears.length,1)
})
function disk(){
  const rows=new Map()
  const api={getStorageSync:k=>structuredClone(rows.get(k)),setStorageSync(k,v){rows.set(k,structuredClone(v))}}
  const key=(courses.length?'mist-personal-1-':'mist-bridge-1-')+'island'
  return {rows,api,key,open:()=>miniSaves(api).open('island',today())}
}
test('微信 · 建档中断、标记静默失败、修复后再中断，不凭未提交的新槽结算',async()=>{
  const {rows,api,key,open}=disk(),store=miniSaves(api),put=api.setStorageSync
  api.setStorageSync=(k,v)=>{if(k!==key||v.creating)put(k,v)}
  await assert.rejects(open(),/SAVE_FAILED/)
  assert.ok(rows.get(key).creating)
  api.setStorageSync=put
  const zero=await open()
  const g=play(zero.game)
  const one=g.act('start');await store.write(one)
  const two=g.act('adopt',{family:'F02'});await store.write(two)
  rows.set(key+rows.get(key).slot,{sum:6})
  const fallback=await open()
  assert.deepEqual([fallback.game.rev,fallback.recovered],[one.rev,true])
  api.setStorageSync=(k,v)=>{if(k!==key)put(k,v)}
  await assert.rejects(store.write(two),/SAVE_FAILED/)
  assert.deepEqual((await open()).game,one)
  await assert.rejects(store.write(resetProfile(one,one.day)),/SAVE_FAILED/)
  assert.deepEqual((await open()).game,one)
  api.setStorageSync=put
  await store.write(two)
  assert.deepEqual((await open()).game,two)
  rows.delete(key)
  const originals=structuredClone(rows)
  await assert.rejects(open(),/BAD_SAVE/)
  assert.deepEqual(rows,originals)
})
test('旧式微信标记没有前一槽时只读指定版本，拒绝伪造的上一版本',async()=>{
  const {rows,key,open}=disk()
  await open()
  rows.set(key,{slot:0,rev:0})
  assert.equal((await open()).game.rev,0)
  rows.set(key,{slot:1,rev:1})
  await assert.rejects(open(),/BAD_SAVE/)
  rows.set(key,{slot:1,rev:1,previous:'0'})
  await assert.rejects(open(),/BAD_SAVE/)
})
test('损坏快照和伪造的微信槽号均不可读',async()=>{
  for(const row of [null,{},false,{body:[]},{body:42,sum:1},{body:null,sum:0}])assert.equal(unpack(row,'island'),null)
  const {rows,key,open}=disk()
  await open()
  rows.set(key,{slot:2,rev:0,previous:null})
  await assert.rejects(open(),/BAD_SAVE/)
})
