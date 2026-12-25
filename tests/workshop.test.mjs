import test from 'node:test'
import assert from 'node:assert/strict'
import {initial,command} from '../src/domain/model.ts'
import {apply} from '../src/domain/game.ts'
import {play} from './seas-fixtures.mjs'
import {allQuestions,courses,question} from '../src/domain/content.ts'
import {archive,inspectArchive} from '../src/platform/archive.ts'
import {today} from '../src/platform/save.ts'
const start=book=>{
  const g=play(initial('island',today()))
  g.act('start');g.act('adopt',{family:'F02'})
  g.act('settings',{key:'chooseBook',point:book,option:'keep'})
  return g
}
const source=courses.length?test:test.skip
source('四册各两次诊断，首答不升星，跳过不替换已选技能',()=>{
  for(const book of ['math_1a_rjb','math_1b_rjb','math_2a_rjb','math_2b_rjb'])for(const skip of [true,false]){
    const g=start(book)
    g.act('settings',{key:'check'})
    const queue=g.state.voyage.school.check
    assert.equal(queue.length,2)
    g.act('sail',{node:'1-1'});g.act('land')
    const stars=g.state.study.stars
    for(const [j,id] of queue.entries()){
      g.act('charge')
      const a=g.state.activity.issued
      assert.equal(a.item,id)
      assert.equal(question(id).ref.book,book)
      const old=command(g.state,'pick',{option:question(id).answer})
      if(skip){
        g.act('stopCheck')
        assert.notEqual(g.state.activity.issued.purpose,'diagnostic')
        assert.equal(g.state.activity.issued.skill,a.skill)
        assert.equal(apply(g.state,old).ok,false)
        g.no('stopCheck');g.reload();g.pick()
        assert.equal(g.state.study.history.filter(h=>h.kind==='diagnostic').length,0)
        break
      }
      g.reload();g.pick()
      assert.deepEqual(g.state.study.stars,stars)
      if(!j){g.act('attack',{skill:'light'});g.act('attack',{skill:'light'})}
    }
    if(!skip)assert.deepEqual(g.state.study.history.map(h=>h.id),queue)
  }
})
source('新操作题可重入，一次作答，证据归位',()=>{
  const cards=allQuestions.filter(q=>q.id.startsWith('H20_')&&q.kind==='base')
  assert.equal(cards.length,6)
  for(const q of cards){
    const g=start(q.ref.book)
    g.act('lesson',{point:q.point,key:'hands'})
    g.no('lessonPick',{option:'?'})
    g.reload()
    assert.equal(g.state.voyage.school.card.item,q.id)
    const prev=command(g.state,'lessonPick',{option:q.answer})
    g.act('lessonPick',{option:q.answer})
    assert.deepEqual(g.state.study.history.map(h=>[h.id,h.first]),[[q.id,'right']])
    assert.equal(apply(g.state,prev).ok,false)
    g.reload()
    assert.deepEqual(inspectArchive(archive(g.state),'island'),JSON.parse(JSON.stringify(g.state)))
  }
})
test('备份拒绝错档、损坏、伪版本、错误来源、混入身份和超长输入',()=>{
  const s=initial('island',today()),body=archive(s),a=JSON.parse(body)
  assert.throws(()=>inspectArchive(body,'pinyin'))
  for(const value of [{...a,version:'0'},{...a,source:'other'},{...a,token:'x'},{...a,save:{...a.save,sum:-1}}])
    assert.throws(()=>inspectArchive(JSON.stringify(value),'island'))
  assert.throws(()=>inspectArchive('x'.repeat(12582913),'island'),/SIZE/)
  assert.throws(()=>archive(initial('math',today())))
})
import {prerequisiteFor,taskFor} from '../src/domain/school.ts'
source('二下质量摸底不能把单点练习带出家长范围，误答后跳过保留首错',()=>{
  const g=start('math_2b_rjb'),p='Kmath_2b_rjb_2',before='Kmath_2b_rjb_1'
  assert.equal(prerequisiteFor(g.state,p),before)
  g.act('settings',{key:'target',point:p})
  assert.equal(prerequisiteFor(g.state,p),undefined)
  assert.equal(taskFor(g.state,p,'remedy').point,p)
  g.act('settings',{key:'target',point:p})
  g.act('settings',{key:'scope',point:before})
  assert.equal(prerequisiteFor(g.state,p),undefined)
  g.act('settings',{key:'check'})
  g.act('sail',{node:'1-1'});g.act('land');g.act('charge')
  const q=question(g.state.activity.issued.item)
  const wrong=q.choices.find(c=>c.id!==q.answer).id
  g.act('pick',{option:wrong})
  g.act('stopCheck');g.reload()
  assert.deepEqual(g.state.study.history.map(h=>[h.id,h.first]),[[q.id,'wrong']])
  assert.notEqual(g.state.activity.issued.item,q.id)
  g.pick()
})
