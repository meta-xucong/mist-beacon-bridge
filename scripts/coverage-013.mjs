import {readFileSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {strict as assert} from 'node:assert'
import {installLibrary,courses,cardsFor} from '../src/domain/content.ts'
import {coach} from '../src/domain/coaching.ts'
import {soundFormat} from '../src/domain/response.ts'
import {picture} from '../src/ui/pictures.ts'
const read=file=>JSON.parse(readFileSync('.local-bank/'+file+'.json','utf8'))
const bank=read('bank'),standard=read('route'),slow=read('slow-013')
installLibrary(bank)
const out='docs/下一阶段/V0.13-'
const csv=(path,rows)=>writeFileSync(out+path+'.csv','\ufeff'+rows.map(row=>row.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')).join('\r\n')+'\r\n')
const order=[...courses].sort((a,b)=>standard.find(q=>q.book===a.title).groups-standard.find(q=>q.book===b.title).groups)
const focus=[...courses.slice(0,4),...order.slice(0,3)]
const table=[['教材','可用题','基础题','基础独立组','首通组','题型与数量','一级回看末句','二级有提示','摸底','前置关系','低龄可操作示图','低龄图式辅助','首通抽题','首通重复','重访遇旧','重访总题','慢首通抽题','慢重复','慢相邻同组','慢首通组','慢后重访遇旧','慢后重访总题','四岛复杂度均值','结构扫描','逐题抽样','独立学科复核']]
for(const [i,c] of order.entries()){
  const base=standard.find(r=>r.book===c.title),more=slow.find(r=>r.book===c.title)
  const all=cardsFor(c.id),a=all.filter(q=>q.kind==='base')
  const types=Object.entries(Object.groupBy(all,q=>q.format)).map(([k,v])=>k+' '+v.length).join(' / ')
  const low=courses.indexOf(c)<4
  const bad=all.filter(q=>!q.prompt||!q.explanation||!soundFormat(q)||
    new Set(q.choices.map(k=>k.label.trim())).size!==q.choices.length||!coach(q,1)||!coach(q,2))
  assert.ok(!bad.length,bad.map(q=>q.id).join(','))
  assert.equal(base.ranks.length,24);assert.equal(more.ranks.length,24)
  table.push([c.title,all.length,a.length,new Set(a.map(q=>q.evidenceId)).size,base.groups,types,all.filter(q=>coach(q,1).startsWith('带着')).length,all.filter(q=>coach(q,2)).length,all.filter(q=>q.kind==='diagnostic').length,c.points.reduce((n,p)=>n+p.prerequisites.length,0),
    low?all.filter(q=>picture(q.prompt)).length:'',low?all.filter(q=>q.ref.aid).length:'',base.draws,base.repeat,base.used,base.again,more.draws,more.repeat,more.same,more.groups,more.used,more.again,base.diff.join('/'),'通过',focus.includes(c)?10:0,'待验'])
}
assert.equal(table.length,49)
const sample=[]
for(const c of focus){
  const all=cardsFor(c.id)
  const seen=new Set()
  for(const [kind,n] of [['base',8],['transfer',2]]){
    const ordered=all.filter(q=>q.kind===kind).sort((a,b)=>a.ref.rank-b.ref.rank||a.id.localeCompare(b.id,'en'))
    for(let j=0;j<n;j++){
      const mid=Math.floor(ordered.length*(j+.5)/n)
      const q=[...ordered.slice(mid),...ordered.slice(0,mid)].find(v=>!seen.has(v.evidenceId))
      assert.ok(q)
      seen.add(q.evidenceId)
      sample.push([c,q,createHash('sha256').update(JSON.stringify([q.prompt,q.choices,q.answer,q.explanation,coach(q,1),coach(q,2)])).digest('hex').slice(0,12)])
    }
  }
}
assert.equal(sample.length,70)
if(process.argv.includes('--view')){
  writeFileSync('.local-bank/sample-013.json',JSON.stringify(sample.map(([c,q,key])=>[key,q.prompt,q.answer+' '+q.choices.map(v=>(v.id===q.answer?'*':'')+v.label).join('|'),q.explanation,coach(q,1),coach(q,2)])))
}else{
  const notes=readFileSync('scripts/review-013.txt','utf8').trim().split(/\r?\n/)
  assert.equal(notes.length,70)
  const rows=sample.map(([c,q,key],i)=>{
    const [hash,comment,treatment]=notes[i].split(' ')
    assert.equal(hash,key,q.id+' 抽样已变化，需要重审')
    return [c.title,q.id,q.kind,q.ref.rank??'迁移',q.format,q.answer,key,comment,'保留题目',treatment,'待验']
  })
  csv('48册覆盖',table)
  csv('70题抽检',[['教材','题号','类别','设计档位','题型','答案位','内容摘要值','逐题核算与风险','处置','替换去向','独立学科复核'],...rows])
}
console.log(bank.version,table.length-1,'册',sample.length,'题',focus.map(c=>c.title))
