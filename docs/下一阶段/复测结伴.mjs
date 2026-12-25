import {greet} from '../../tests/hello.ts'
// V0.11 只读测量。V0.10 历史表不覆盖。沿用 tests/all-books.mjs 的首通路径，另记每次邀请与上一道战斗题的关系。
// --check 核对冻结基线，--csv 把新数据送到标准输出。脚本不写题库、存档或基线。
import {lamp,pathHint,exposed} from '../../src/domain/reef.ts'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {campaign,installLibrary,courses,question,home} from '../../src/domain/content.ts'
import {initial,command} from '../../src/domain/model.ts'
import {apply,canInvite,valid} from '../../src/domain/game.ts'
import {sequence,knotNeeded} from '../../src/domain/voyage.ts'
import {unpack,pack} from '../../src/platform/save.ts'
import {coach} from '../../src/domain/coaching.ts'
const lib=JSON.parse(fs.readFileSync(new URL('../../.local-bank/bank.json',import.meta.url),'utf8'))
installLibrary(lib)
const records=[]
for(const course of courses){
  let s=initial('island')
  function step(op,args={}){
    const r=apply(s,command(s,op,args),s.day)
    assert.ok(r.ok,[course.id,s.activity.node,op,r.reason].join(' '))
    s=r.state
  }
  step('start');step('adopt',{family:'F02'})
  if(s.voyage.school.library!==course.id)step('settings',{key:'library',point:course.id})
  const log=[],base=[],used=new Set()
  for(const d of campaign){
    if(s.voyage.screen==='finish')step('travel',{area:home(d.node)})
    step('sail',{node:d.node});step('land')
    let last
    for(let n=0;n<45&&s.activity.phase!=='won';n++){
      const a=s.activity
      if(a.phase==='lost'){step('begin',{node:d.node});continue}
      if(knotNeeded(a)){step('knot',{key:sequence(d.node)[a.knots]});continue}
      if(a.reef&&exposed(a)){step('secure',{key:exposed(a)});continue}
      if(a.reef&&lamp(a)){step('attack',{skill:pathHint(a)});continue}
      if(a.reef)step('charge')
      else step('attack',{skill:d.intent[a.roundsDone%3]>=8&&a.fog>15?'guard':a.energy===2?'burst':'light'})
      const q=question(s.activity.issued.item)
      assert.equal(q.ref.book,course.id)
      last=q
      if(q.kind==='base')base.push(q)
      step('pick',{option:q.answer})
    }
    if(canInvite(s)){
      greet(()=>s,step)
      if(!s.activity.issued){
        assert.equal(s.study.bonds.at(-1).method,'receipt')
        assert.ok(s.activity.joined)
        log.push({node:d.node,receipt:true})
        step('claim')
        continue
      }
      const q=question(s.activity.issued.item)
      const alt=base.slice(0,-2).some(z=>!used.has(z.evidenceId)&&base.slice(-2).every(y=>y.evidenceId!==z.evidenceId&&z.prompt!==y.prompt))
      log.push({node:d.node,sameGroup:last.evidenceId===q.evidenceId,sameID:last.id===q.id,samePrompt:last.prompt===q.prompt,alt})
      used.add(q.evidenceId)
      step('pick',{option:q.answer})
    }
    step('claim')
    if(d.type==='守塔'){assert.ok(valid(s));s=unpack(pack(s),s.mode);assert.ok(s)}
  }
  assert.equal(s.growth.clears.length,24)
  records.push({book:course.title,log,groups:new Set(base.map(v=>v.evidenceId)).size,base:base.length})
}
const grouped=list=>[list.length,...['sameID','samePrompt','alt'].map(k=>list.filter(x=>x[k]).length)]
const logs=records.flatMap(c=>c.log), n=lib.items.filter(q=>coach(q,1).startsWith('带着'))
const summary=[courses.length,grouped(logs),[1,2,3,4].map(i=>grouped(logs.filter(z=>+z.node[0]===i))),n.length,n.filter(q=>/^math_[12][ab]_/.test(q.ref.book)).length]
const same=logs.filter(x=>x.sameID)
console.error(JSON.stringify({summary,alternateAfterRepeat:same.filter(x=>x.alt).length,firstIslandAlternate:same.filter(x=>x.alt&&x.node.startsWith('1-')).length,lowCoverage:records.filter(x=>x.groups<30).length}))
const rows=['教材,首通基础卡次,基础计分组,结伴总次,紧邻同题,其中有较早候选,首岛结伴,首岛紧邻同题,首岛其中有较早候选,紧邻同题站点,熟题,免重问,紧邻同题干,紧邻同组']
for(const rec of records){
  const totals=xs=>[xs.length,xs.filter(x=>x.sameID).length,xs.filter(x=>x.sameID&&x.alt).length]
  const book=rec.book.replaceAll('"','""')
  rows.push(['"'+book+'"',rec.base,rec.groups,...totals(rec.log),...totals(rec.log.filter(x=>x.node.startsWith('1-'))),rec.log.filter(x=>x.sameID).map(x=>x.node).join(' '),
    rec.log.filter(x=>!x.receipt).length,rec.log.filter(x=>x.receipt).length,
    rec.log.filter(x=>x.samePrompt).length,rec.log.filter(x=>x.sameGroup).length].join(','))
}
const body='\uFEFF'+rows.join('\n')+'\n'
assert.equal(logs.length,432)
assert.equal(logs.filter(x=>x.sameGroup||x.samePrompt||x.sameID).length,0)
if(process.argv.includes('--csv'))process.stdout.write(body)
else if(process.argv.includes('--check'))assert.equal(fs.readFileSync(new URL('./V0.11-结伴复测.csv',import.meta.url),'utf8').replaceAll('\r\n','\n'),body)
