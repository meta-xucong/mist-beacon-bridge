import {greet} from './hello.ts'
import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync,readFileSync} from 'node:fs'
import {initial,command} from '../src/domain/model.ts'
import {apply,valid} from '../src/domain/game.ts'
import {installLibrary,courses,rules,question} from '../src/domain/content.ts'
import {preferences,inspectBook,inspectPreferences} from '../src/domain/school.ts'
import {present} from '../src/ui/model.ts'
import {hasDockSketch} from '../src/ui/dockPuzzle.ts'
import {picture} from '../src/ui/pictures.ts'
import {numberTools} from '../src/ui/quiz.ts'

import {boardCue,studySketch} from '../src/ui/studySketch.ts'
import {lessonCue} from '../src/domain/lessonCue.ts'
import {Paint} from '../src/ui/paint.ts'

// The quiz tries the dedicated board, the approved subject sketch, then the legacy picture.
function illustrated(q){
  const cue=boardCue(q.id,q.prompt)
  if(!cue)return !!picture(q.prompt)||hasDockSketch(q.id)
  if(cue.art==='aid')return !!q.ref.aid
  if(!cue.art)return false
  const art=cue.art==='known'?'known '+q.ref.recipe+' '+cue.focus:cue.art
  const p=new Paint({},{})
  let shapes=0
  const point=(x,y)=>assert.ok(x>=0&&x<=248&&y>=0&&y<=64,q.id+' '+x+','+y)
  p.pane=(x,y,k,w,h,fn)=>fn()
  p.line=a=>{shapes++;for(let i=0;i<a.length;i+=2)point(a[i],a[i+1])}
  p.circle=(x,y,r)=>{shapes++;point(x-r,y-r);point(x+r,y+r)}
  p.box=(x,y,w,h)=>{shapes++;point(x,y);point(x+w,y+h)}
  p.text=(v,x,y)=>{point(x,y);assert.doesNotMatch(String(v),/NaN|undefined/)}
  for(const step of [0,1,2,3]){
    shapes=0
    if(!studySketch(p,q.prompt,art,step,0,0,175,43)||!shapes)return false
    assert.equal(p.buttons.length,0)
  }
  return true
}

const file='.local-bank/bank.json'
const bank=existsSync(file)&&JSON.parse(readFileSync(file,'utf8'))
if(bank)installLibrary(bank)
const check=(title,f)=>test('0.8 · '+title,{skip:!bank},f)
const second='math_2a_rjb'
const original='math_1a_rjb'
function run(family='F02',book=original){
  let current=initial('island')
  const step=(type,args={})=>{
    const r=apply(current,command(current,type,args))
    assert.ok(r.ok,type+' '+JSON.stringify(args)+' '+r.reason)
    current=r.state
    return current
  }
  const reject=(type,args={})=>{
    const r=apply(current,command(current,type,args))
    assert.equal(r.ok,false);assert.equal(r.state,current)
  }
  const select=(id,option='keep')=>step('settings',{key:'chooseBook',point:id,option})
  const answer=()=>step('pick',{option:question(current.activity.issued.item).answer})
  const open=node=>{step('sail',{node});return step('land')}
  step('start');step('adopt',{family});select(book)
  return {step,reject,open,answer,select,read:()=>current}
}
check('所有出发伙伴按第一岛亮起的招式走完六关，低年级四册逐题有图',()=>{
  let n=0
  for(const book of courses.slice(0,4))for(const starter of rules.starters){
    const {step,open,read,answer}=run(starter,book.id)
    for(let i=1;i<=6;i++){
      open('1-'+i)
      for(let j=0;j<24;j++){
        const m=present(read())
        if(m.phase==='won'){
          if(m.canInvite){greet(read,step);if(read().activity.issued)answer();assert.ok(read().activity.joined)}
          break
        }
        assert.notEqual(m.phase,'lost',book.id+starter+' 1-'+i+' '+JSON.stringify(m.lastMoves))
        if(m.reef?.ready){step('secure',{key:m.reef.ready});continue}
        if(m.reef?.left){step('attack',{skill:m.reef.hint});continue}
        if(m.lighting){step('knot',{key:m.land.order[m.knots]});continue}
        if(m.reef)step('charge')
        else if(m.suggestion==='invite')greet(read,step)
        else step('attack',{skill:m.suggestion})
        const q=question(read().activity.issued.item)
        assert.equal(q.ref.book,book.id)
        if(q.kind==='base'&&q.ref.rank<=6)assert.ok(illustrated(q),q.prompt)
        answer();n++
      }
      assert.equal(read().activity.phase,'won')
      step('claim')
      assert.equal(read().growth.clears.length,i)
    }
    assert.equal(read().voyage.screen,'finish')
    assert.equal(read().growth.shells,45)
  }
  console.log('按可见出招走通',n,'次答题')
})
check('图形来源和输入工具覆盖，不根据答案开关键盘',()=>{
  for(const q of bank.items){
    const b=courses.find(a=>a.id===q.ref.book)
    if(courses.indexOf(b)<4&&q.kind==='base'&&q.ref.rank>=1&&q.ref.rank<=6)assert.ok(illustrated(q),q.prompt)
    if(q.format!=='number')continue
    const tools=numberTools(b.id)
    if(!tools.signed)assert.doesNotMatch(q.answer,/-/)
    if(!tools.decimal)assert.doesNotMatch(q.answer,/\./)
  }
  assert.equal(picture('★★★ 一共有几颗星？').a,3)
  const fish=picture('左边3条鱼，右边2条，合起来几条？')
  assert.deepEqual([fish.a,fish.b],[3,2])
  assert.equal(picture('左边3条鱼，右边2条，哪一组少？'),undefined)
})
check('预览 48 册、单独进度、空范围旧档、可撤销设置',()=>{
  const {read,select,step,reject}=run()
  const copy=structuredClone(read())
  for(const b of courses){
    const preview=inspectBook(read(),b.id)
    assert.ok(preview.count>0&&preview.prompt&&preview.source,b.id)
    assert.ok(bank.items.some(q=>q.ref.book===b.id&&q.prompt===preview.prompt))
  }
  assert.deepEqual(read(),copy)
  const d=preferences(read())
  const submit=v=>({key:'configure',preferences:v})
  for(const v of [{points:[]},{points:['Y']},{points:[d.points[0],d.points[0]]},{minutes:6},{level:0},{pace:24},{permits:1},{learned:['Y']}]){
    reject('settings',submit({...d,...v}))
  }
  const v={...d,points:[d.points[0]],minutes:5,level:2,pace:7}
  assert.ok(inspectPreferences(read(),v).count>0)
  step('settings',submit(v))
  assert.deepEqual(read().selection.points,v.points)
  select(second);select(original)
  assert.equal(present(read()).pace,7)
  assert.equal(present(read()).minutes,5)
  const legacy=read().selection
  legacy.points=[];legacy.subjects=[];legacy.units=[];legacy.learned=[]
  assert.ok(valid(read()))
  assert.equal(present(read()).eligible,false)
  reject('sail',{node:'1-1'})
  select(second)
  assert.equal(inspectBook(read(),original).count,0)
  reject('settings',{key:'chooseBook',point:original,option:'keep'})
  step('settings',{key:'chooseBook',point:original,option:'keep',restore:true})
  assert.ok(present(read()).eligible)
})
check('原题订正、暂回港、待切换、撤销和旧回调不改分',()=>{
  const {step,open,answer,select,read,reject}=run()
  open('1-1')
  step('charge')
  step('hint')
  const originalCard=read().activity.issued
  const old=command(read(),'pick',{option:question(originalCard.item).answer})
  step('harbor')
  reject('settings',{key:'chooseBook',point:'invalid',option:'keep'})
  reject('settings',{key:'chooseBook',point:second,option:'48'})
  reject('settings',{key:'configure',preferences:preferences(read())})
  select(second)
  assert.ok(valid(JSON.parse(JSON.stringify(read()))))
  const broken=structuredClone(read())
  broken.voyage.school.pending.option='0'
  assert.equal(valid(broken),false)
  assert.deepEqual(read().activity.issued,originalCard)
  step('settings',{key:'unqueue'})
  reject('settings',{key:'unqueue'})
  select(second,'13')
  step('resume');step('restart');step('charge')
  assert.equal(read().activity.issued.item,originalCard.item)
  assert.equal(read().activity.issued.first,'help')
  assert.equal(apply(read(),old).ok,false)
  answer()
  while(read().activity.phase==='choose'){if(present(read()).reef.left)step('attack',{skill:'light'});else {step('charge');answer()}}
  assert.equal(read().voyage.school.library,original)
  const score=read().growth
  step('claim')
  assert.equal(read().voyage.school.library,second)
  assert.equal(read().voyage.school.pending,undefined)
  assert.equal(present(read()).pace,13)
  assert.equal(read().voyage.school.steps[original],2)
  assert.deepEqual(read().growth,score)
  reject('claim')
  open('1-2');step('charge')
  assert.equal(question(read().activity.issued.item).ref.book,second)
})
check('锁定短练期间换书保留帮助，结束后切换',()=>{
  const {read,step,select}=run()
  step('lesson',{key:'practice',point:read().selection.points[0]})
  step('lessonHint')
  const card=read().voyage.school.card
  select(second)
  assert.deepEqual(read().voyage.school.card,card)
  step('lessonPick',{option:question(card.item).answer})
  assert.equal(read().voyage.school.library,original)
  step('leaveLesson')
  assert.equal(read().voyage.school.library,second)
  assert.equal(read().study.history.at(-1).first,'help')
})

check('V2.6 补练的条件图按原题匹配，换题干或高度不足不画',()=>{
  let count=0
  for(const q of bank.items){
    if(!boardCue(q.id,q.prompt)?.art||lessonCue(q.id,q.prompt)?.art)continue
    assert.ok(illustrated(q),q.id)
    assert.equal(boardCue(q.id,q.prompt+'？'),undefined)
    assert.equal(studySketch(new Paint({},{}),q.prompt,boardCue(q.id,q.prompt).art,0,0,0,300,42),false)
    count++
  }
  assert.equal(count,24)
})
