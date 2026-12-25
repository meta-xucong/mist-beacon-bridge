import fs from 'node:fs'
import assert from 'node:assert/strict'
const status=['改造已接','合并','不纳入']
const unique=a=>Array.from(new Set(a))
const count=(a,key)=>Object.fromEntries(unique(a.map(q=>q[key])).map(k=>[k,a.filter(q=>q[key]===k).length]))
const total=a=>[a.length,...status.map(k=>a.filter(q=>q.status===k).length),a.filter(q=>q.card).length]
const role=q=>q.kind==='diagnostic'?'摸底':q.kind==='transfer'?'跨日迁移':q.mailOrder?'来信预留':'战斗与短练'
const csv=x=>{
  const str=String(x??'')
  return '"'+(/^[\s\uFEFF]*[=@+\-]/.test(str)?"'":'')+str.replaceAll('"','""')+'"'
}
const notice=`雾海灯塔队 · 个人版学习题与清册
来源为用户本地 xgteacher-self-study-skills 1.7.3 的 data/kgraph。
K12-KGraph，Hao Liang 等，北京大学 PKU-DCAI 团队
https://github.com/haolpku/K12-KGraph
Copyright (c) 2026 K12-KGraph Authors
https://creativecommons.org/licenses/by-nc-sa/4.0/
本地整理，题库改编部分沿用 CC BY-NC-SA 4.0。保留原始题号及来源。修改包括分拆选项、纠正部分答键、选取子问题、补条件和干扰项、编写提示和讲解、重编学习主题与难度。每条来源记录均有改编或处置记录，按新条件判分。未对所有原题逐小问独立重解。`
export function writeLedger(rows,pack,books,out){
  fs.mkdirSync('dist',{recursive:true})
  const write=(f,t)=>fs.writeFileSync(f,t,'utf8')
  write('dist/题库来源与许可.txt',notice+'\n\n'+fs.readFileSync(out+'/LICENSE.txt','utf8'))
  const list=rows.map(r=>{
    const c=r.card
    const {stem,answer,analysis,concepts,...meta}=r
    return {...meta,method:r.method??r.reason,card:c?{id:c.id,role:role(c),prompt:c.prompt,labels:c.choices.map(a=>a.id+'  '+a.label).join('    '),
      key:c.answer+' · '+c.choices.find(a=>a.id===c.answer).label,explanation:c.explanation,hint:c.hint,revision:c.revision,
      rank:c.ref.rank,score:c.ref.score,level:c.difficulty,evidence:c.evidenceId}:null}
  })
  const header=['原题号','科目','学段','册','章','题型','原难度','结论','理由和动作','复核标记','近似题号','复核方式','学习主题','用途','游戏题号','版本','游戏题干','选项','答键','提示','讲解','复杂度','册内序位','难度档','证据身份','源文件','定位','章ID','题面摘要指纹']
  const rowsCsv=list.map(r=>{
    const c=r.card??{}
    return [r.id,r.name,r.stage,r.book,r.chapter,r.type,r.difficulty,r.status,r.reason,r.flags.join(' / '),r.similar?.join(' / '),r.method,r.topic,c.role,c.id,c.revision,c.prompt,c.labels,c.key,c.hint,c.explanation,c.score,c.rank,c.level,c.evidence,r.file,r.pointer,r.chapterId,r.digest]
  })
  assert.ok(rowsCsv.every(r=>r.length===header.length))
  write('dist/题库明细.csv','\uFEFF'+[header,...rowsCsv].map(a=>a.map(csv).join(',')).join('\r\n'))
  write(out+'/ledger.json',JSON.stringify(list))
  const template=fs.readFileSync('scripts/ledger.html','utf8')
  write('dist/题库清册.html',template.replace('__ROWS__',()=>JSON.stringify(list).replaceAll('<','\\u003c')).replace('__NOTICE__',()=>notice))
  const pts=pack.courses.flatMap(c=>c.points),cards=pack.items
  const table=(label,entries)=>['|'+[label,'总计',...status,'已接合计'].join('|')+'|','|---|---:|---:|---:|---:|---:|',...entries.map(([k,a])=>'|'+[k,...total(a)].join('|')+'|')].join('\n')
  const by=key=>unique(rows.map(q=>q[key])).map(n=>[n,rows.filter(q=>q[key]===n)])
  const bullets=x=>Object.entries(x).map(([k,v])=>k+' '+v).join('、')
  const flags=unique(rows.flatMap(r=>r.flags)).map(k=>k+' '+rows.filter(q=>q.flags.includes(k)).length)
  const sum=total(rows)
  const originals=cards.filter(q=>!q.ref.variant),extra=cards.length-originals.length
  assert.equal(sum[0],sum.slice(1,4).reduce((a,b)=>a+b,0))
  assert.equal(originals.length,sum[1])
  assert.equal(list.filter(q=>q.card).length,originals.length)
  const output=(name,cols,matrix)=>write('dist/'+name+'.csv','\uFEFF'+[cols,...matrix].map(a=>a.map(csv).join(',')).join('\r\n'))
  const names={single:'单选',number:'填数',sequence:'排序',match:'判断与依据'}
  const response=q=>q.choices.map(c=>c.id+' '+c.label).join(' / ')+(q.reasons?' ｜ 依据 '+q.reasons.map((v,i)=>'ABC'[i]+' '+v).join(' / '):'')
  output('三星迁移',['册','主题','独立题族','题号','题型','题目','选项与依据','答键','讲解'],
    cards.filter(q=>q.kind==='transfer').map(q=>[q.ref.tag,pts.find(p=>p.id===q.point).name,q.family,q.id,names[q.format],q.prompt,response(q),q.answer,q.explanation]))
  output('全册练习',['册','主题','用途','题号','计入来源','规则','同组记录','推荐站','复杂度','档','题型','题干','选项','答键','讲解'],
    cards.map(q=>[q.ref.tag,pts.find(p=>p.id===q.point).name,role(q),q.id,q.ref.variant?'补练':q.ref.raw,q.ref.recipe,q.evidenceId,q.ref.rank,q.priority,q.difficulty,names[q.format],q.prompt,response(q),q.answer,q.explanation]))
  const matrix=pack.courses.map(c=>{
    const qs=cards.filter(q=>q.ref.book===c.id)
    const active=qs.filter(q=>q.kind==='base'&&!q.mailOrder)
    const ranks=Array.from({length:24},(_,i)=>active.filter(q=>q.ref.rank===i+1).length)
    assert.ok(Math.min(...ranks)>0)
    return [c.title,qs.filter(q=>!q.ref.variant).length,qs.filter(q=>q.ref.variant).length,new Set(qs.map(q=>q.evidenceId)).size,active.length,...ranks]
  })
  output('逐站供题',['教材','改编','补练','独立记录','常规卡',...Array.from({length:24},(_,i)=>'第'+(i+1)+'站')],matrix)
  const text=[
    '# 全册个人题库 · xgteacher 1.7.3',
    '六个来源文件共 '+rows.length+' 个题号，'+rows.filter(q=>q.analysis).length+' 条带原解析。上一版 412 条全部保留编号和判分位置，本轮复核其余 2,788 条。每条记录在清册中列出题号、位置、标记、处理和游戏判分。原题、原答案、原解析和原图谱留在本地只读输入中。',
    '按来源计 '+bullets(count(rows,'status'))+'。按实际出题计 '+originals.length+' 张改编卡和 '+extra+' 张补练，共 '+cards.length+' 张，覆盖 '+pack.courses.length+' 册、'+pts.length+' 个主题、'+new Set(cards.map(q=>q.evidenceId)).size+' 个计分身份（含摸底和迁移）。同一教材主题的同一生成式只计一次新掌握。补练按主题独立编写，不能用来增加来源覆盖数。',
    '多问、图表、推导与操作题只提取一个自足的关键步骤，或另设相同考点的可判分任务。对照的是条目去向与改编后判分，不等于逐小问验算所有原题。未作独立教师审校。难度为设计值，未用学生实测数据校准。',
    '## 按来源盘点',table('科目',[...by('name'),['全库',rows]]),table('学段',by('stage')),table('册别',books.map(b=>[b.title,rows.filter(q=>q.bookId===b.id)])),
    '## 处理记录','来源标记可重叠。'+flags.join('，')+'。',...rows.filter(q=>!q.card||q.flags.includes('专项复核')).map(q=>'- '+q.id+' · '+q.status+' · '+q.reason),
    '## 游戏内使用','按文字、运算和推理要求计复杂度，先在各册独立排序，再按实际站点需求分配到 24 站。来信预留、邀伴、摸底与跨日迁移另计。范围不足时只在允许的题库中回访。二星需最近 4 个不同基础身份独立答对至少 3 个，三星要求不同迁移族、跨日和改变情境。各主题上限未扣除家庭限制与已见记录。'+bullets(count(pts.map(p=>({name:p.capacity.stars+'星上限'})),'name'))+'。',
    ['|教材|主题|基础身份|同组额外卡|来信预留|摸底|迁移|最高星级|','|---|---|---:|---:|---:|---:|---:|---:|',...pack.courses.flatMap(c=>c.points.map(p=>{const a=p.capacity;return '|'+[c.title,p.name,a.base,a.extra,a.reserve,a.diagnostic,a.transfer,a.stars].join('|')+'|'}))].join('\n'),
    '## 复现','运行 npm run bank，按版本和文件指纹检查只读输入。dist/题库清册.html 和 dist/题库明细.csv 逐条列明来源去向，dist/全册练习.csv 包含补练在内的实际题卡，dist/逐站供题.csv 列出每册每站供题。',notice
  ]
  write('docs/题库-盘点结果.md',text.join('\n\n')+'\n')
  console.log('来源',bullets(count(rows,'status')),'主题',pts.length,'补练',extra,'用途',bullets(count(cards,'kind')))
}
