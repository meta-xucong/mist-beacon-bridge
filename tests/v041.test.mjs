import test from 'node:test'
import assert from 'node:assert/strict'
import {play,voyage14} from './seas-fixtures.mjs'
import {practiced} from '../src/domain/study.ts'
import {allQuestions,courses,question,campaign} from '../src/domain/content.ts'
import {command,initial} from '../src/domain/model.ts'
import {apply,valid} from '../src/domain/game.ts'
import {deskFor,deskValue,canWrite,playCard,keyLimits} from '../src/domain/desks.ts'
import {relation} from '../src/domain/relations.ts'
import {apparatus} from '../src/domain/manipulatives.ts'
import {paperTool} from '../src/ui/paperLab.ts'
import {response,answerCode} from '../src/domain/response.ts'
import {guidance,coach} from '../src/domain/coaching.ts'
import {present} from '../src/ui/model.ts'
import {editDraft,railValue} from '../src/ui/draft.ts'
const personal={skip:!courses.length}

test('V0.41 数线端点、负数、空白与十进位，草稿不接受无效落点',()=>{
  const val=(k,ratio,signed=true,d='')=>railValue('rail-'+k,d,signed,ratio)
  assert.equal(val('axis',0),'-12')
  assert.equal(val('axis',1),'12')
  assert.equal(val('axis',0,false),'0')
  assert.equal(val('axis',.5,false),'6')
  assert.equal(val('axis',.5),'0')
  for(const x of [NaN,Infinity,1.01,-1,undefined,null,'0'])assert.equal(val('axis',x),undefined)
  for(let i=0;i<=99;i++){
    const t=val('tens',(Math.floor(i/10)+.5)/10)
    const u=val('units',(i%10+.5)/10,false,t)
    assert.equal(u,String(i))
    assert.equal(railValue('sea-up',u,false),String(Math.min(99,i+1)))
    assert.equal(railValue('sea-down',u,false),String(Math.max(0,i-1)))
  }
  assert.equal(railValue('sea-zero','',false),'0')
  assert.equal(railValue('sea-minus','',true),'-1')
  assert.equal(railValue('sea-minus','',false),'0')
  assert.equal(railValue('sea-plus','12',false),'12')
  assert.equal(editDraft('1234567','digit-0'),'1234567')
  assert.equal(editDraft('-0.125','digit-2'),'-0.1252')
  assert.equal(editDraft('-0.1252','digit-3'),'-0.1252')
})
test('V0.41 全量原题，去掉选项后答案仍可完整输入，不要求孩子去看备选项',personal,()=>{
  const bank=allQuestions.filter(q=>q.ref)
  const books=new Set(),groups=new Set()
  let converted=0
  for(const q of bank){
    const diagram=relation(q.prompt)
    if(diagram)assert.doesNotMatch(JSON.stringify(diagram),/undefined|NaN|\$\d/)
    const work=deskFor(q)
    if(!work)continue
    converted++;groups.add(work);books.add(q.ref.book)
    assert.ok(!apparatus(q)&&!paperTool(q.prompt),q.id)
    for(const kind of ['invite','verify','diagnostic','mail','transfer'])assert.equal(canWrite(q,kind),undefined)
    const card=playCard(q,{work})
    assert.equal(card.choices.length,0)
    assert.equal(answerCode(card,card.answer),card.answer)
    assert.doesNotMatch(coach(q,1)+coach(q,2),/选项|备选/,q.id)
    const limits=keyLimits(q.ref.book)
    for(const choice of q.choices){
      const changed={...q,answer:choice.id}
      assert.equal(deskFor(changed),work)
      assert.deepEqual(guidance(changed),guidance(q))
      const n=Number(choice.label)
      assert.ok(limits.signed||n>=0)
      if(work!=='write')assert.ok(Number.isInteger(n)&&n>=(work==='axis'?-12:0)&&n<=(work==='axis'?12:99))
      const built=Array.from(choice.label).reduce((v,d)=>editDraft(v,d==='-'?'negate':'digit-'+d),'')
      assert.equal(built,choice.label)
      assert.equal(deskValue(q,{work},choice.id),choice.label)
    }
  }
  assert.deepEqual([bank.length,converted,books.size,groups.size],[12326+324,9252+82,48,3])
  const q=question('Q_math_1a_rjb_exe26')
  for(const prompt of ['下面哪一个数更大？','选出可能的结果。','大约有几只？','估算结果。','下列选项中正确的是？','四舍五入到十分位。'])
    assert.equal(deskFor({...q,prompt}),undefined)
  for(const label of ['2厘米','3.00','1/2','A','-.1','23.12345','1e2','0x1','01','-2'])
    assert.equal(deskFor({...q,choices:[{id:'A',label},{id:'B',label:'3'}]}),undefined)
})
function practice(){
  const g=play(initial('island'))
  g.act('start');g.act('adopt',{family:'F02'})
  g.act('settings',{key:'chooseBook',point:'math_1a_rjb',option:'keep'})
  g.act('lesson',{key:'practice',point:'Kmath_1a_rjb_1'})
  return g
}
test('V0.41 家庭短练共用数线，错答刷新后改对，只有一个首错，不能重复记分',personal,()=>{
  const g=practice(),s=g.state,i=s.voyage.school.card,q=question(i.item),m=present(s).lesson
  assert.deepEqual([i.work,i.optionOrder,m.format,m.choices],['axis',[],'number',[]])
  const issue=i.issue,a=playCard(q,i).answer,wrong=a==='0'?'1':'0'
  const c=command(s,'lessonPick',{option:wrong})
  for(const option of ['A','B','C','',null,0,'1/2','-','1.','0x1','1e1','12345678',{},'2.01234']){
    const fake=structuredClone(c);fake.args.option=option
    assert.equal(apply(s,fake).ok,false)
    assert.equal(response(q,i,option),undefined)
  }
  const before=structuredClone(s.growth)
  g.act('lessonPick',{option:wrong})
  g.no('lessonPick',{option:wrong+'.0'})
  assert.equal(apply(g.state,c).ok,false)
  g.reload()
  assert.deepEqual(g.state.voyage.school.card.eliminated,[wrong])
  g.act('lessonHint')
  g.act('lessonPick',{option:a});g.reload()
  assert.deepEqual(g.state.growth,before)
  const rows=g.state.study.history.filter(h=>h.issue===issue)
  assert.ok(rows.length===1&&rows[0].done&&rows[0].first==='wrong'&&rows[0].work==='axis')
})
test('V0.41 伪造方式、旧题号与错误历史无效，旧档原选项可继续提交',personal,()=>{
  const g=practice(),s=g.state,i=s.voyage.school.card,q=question(i.item)
  for(const work of ['rods','write','single',undefined,'',false,null]){
    const fake=structuredClone(s)
    fake.voyage.school.card.work=work
    assert.equal(valid(fake),false)
  }
  const wrongID=structuredClone(s)
  wrongID.voyage.school.card.item='H41_distance'
  assert.equal(valid(wrongID),false)
  const old=structuredClone(s)
  delete old.voyage.school.card.work
  old.voyage.school.card.optionOrder=q.choices.map(c=>c.id)
  assert.ok(valid(old))
  const legacy=play(old)
  legacy.reload()
  assert.equal(present(legacy.state).lesson.format,'single')
  legacy.act('lessonPick',{option:q.answer})
  g.act('lessonHint')
  const fake=structuredClone(g.state);delete fake.study.history.at(-1).work
  assert.equal(valid(fake),false)
  const oldAction=command(s,'lessonPick',{option:q.answer})
  assert.equal(apply(g.state,oldAction).ok,false)
})
test('V0.41 两张新守塔题保留两主题复核，不增发同组证据',personal,()=>{
  for(const [book,card,stage] of [['physics_8b_rjb','H41_distance','2-6'],['biology_bx1_rjb','H41_enzyme','1-6']]){
    const seen=[]
    const check=s=>{
      const i=s.activity.issued
      if(i.item!==card)return
      seen.push(i.issue)
      assert.deepEqual([s.activity.node,i.purpose,i.wasNew,s.activity.review],[stage,'tower',false,true])
      assert.ok(s.study.history.some(r=>r.evidenceId===i.evidenceId&&r.done&&r.id!==card))
    }
    if(book==='physics_8b_rjb'){
      // The two-topic fixture needs two topics actually practiced. Use ordinary
      // light attacks in the first three bays. A fast duet is covered separately.
      const g=play(initial('island'))
      g.act('start');g.act('adopt',{family:'F02'})
      g.act('settings',{key:'chooseBook',point:book,option:'keep'})
      for(const [i,d] of campaign.slice(0,12).entries()){
        if(i===6)g.act('travel',{area:1})
        g.act('sail',{node:d.node});g.act('land')
        if(i>=6&&i<=8)while(g.state.activity.fog){
          g.act('attack',{skill:'light'});if(g.state.activity.issued)g.pick()
        }
        if(i===11)assert.equal(practiced(g.state).length,2)
        g.fight(s=>{if(s.activity.issued)check(s)},true)
        g.act('claim')
      }
    }else voyage14('F02',true,()=>{},true,book,check,s=>['1-2','1-3'].includes(s.activity.node)&&s.activity.fog?'steady':undefined)
    assert.equal(seen.length,1)
  }
})
