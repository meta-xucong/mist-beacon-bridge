import assert from 'node:assert/strict'
import fs from 'node:fs'
import {apparatus} from '../src/domain/manipulatives.ts'
import {paperTool} from '../src/ui/paperLab.ts'
import {allQuestions,installLibrary} from '../src/domain/content.ts'
import {coach,guidance} from '../src/domain/coaching.ts'
import {soundFormat} from '../src/domain/response.ts'
import {Paint} from '../src/ui/paint.ts'
import {picture} from '../src/ui/pictures.ts'
import {battleQuiz,quizHeight,numberTools} from '../src/ui/quiz.ts'

// Independently specified results for the four first- and second-grade base collections.
import {hasDockSketch,draftLabels} from '../src/ui/dockPuzzle.ts'
const fixed={
 '1a':'左组|三角形|3|小军|2人|▲|向右|一样多|||圆柱|2种|6||3种|3和5|4朵和5朵|5只|10|7|7和3|8|4|2||5|4|6＋2|8|1小时|5时|15|2人|13个|12|15|1个十|9时|2个',
 '1b':'4|两个三角形|6个|4|5个|圆形和长方形|大人多2名|梨|11|3个十和5个一|＜|5串|＞|2角|2种|39角|30|28个|3|17|2|66|1元5角|3',
 '2a':'10|13米|37|72|17|50|同一点|直角|锐角|15|20根|20|小红|||24条|28|7时15分|半小时|2×8|87|4|米、厘米',
 '2b':'3个|4|正方形|右|7||67||234|＞|2|＝|1千克500克|数学书|1|4个余4个|2708|4'
}
function primary(q){
  const book=q.ref.book.slice(5,7),k=q.ref.recipe
  if(!k)return fixed[book].split('|')[Number(q.ref.raw.split('exe')[1])-1]
  if(k.startsWith('reserve'))return ({
    '1a4n1':6,'1b1n1':6,'1b3n1':10,'1b3n2':2,'1b4n1':'圆','1b4n2':3,'1b4n3':'长方形','1b4n4':'长方形',
    '1b4n5':4,'1b4n6':8,'2b3n1':'红船','2b3n2':'丙','2b3n3':'最右边'
  })[book+k.slice(7)]
  const [a,b,c,d,e,f,g]=(q.prompt.match(/\d+/g)??[]).map(Number)
  switch(k){
    case 'shells':case 'twoD':case 'bell':case 'tag2':case 'makeTen':case 'firstRight':return a+b
    case 'minusTen':case 'back':return a-b
    case 'tens':return 10+a
    case 'tenDigit':return Math.floor(a/10)%10
    case 'table':case 'weight':return a*b
    case 'readClock':return b/5
    case 'split':return a/b
    case 'digitFour':return Math.floor(a/1000)
    case 'dozens':return Math.floor(a/10)
    case 'takeBack':case 'shelf':return a-b+(c??0)
    case 'carry':case 'measure':return b-a
    case 'boatCount':return a+b-c
    case 'lineUp':return a+1+b
    case 'change10':case 'back2':case 'classCnt':return a-b-c
    case 'shop':return c*10-a-b
    case 'series':return c+(b-a)
    case 'coins10':return a*10+b
    case 'shop2':return c-b*a
    case 'timeSum':return (a+Math.floor((b+c)/60))+'点'+(b+c)%60+'分'
    case 'timesPlus':return a*b+c
    case 'leftTeam':case 'queue2':return (a-b)/c
    case 'blocks':return [a,b,c,d].find(n=>![e,f,g].includes(n))
    case 'mixCalc':return a/b+c
    case 'chicken3':return (b-1)*a
  }
}
function value(s){
  const v=s.replace(/[−–－]/g,'-').replace(/＋/g,'+').replace(/\s/g,'')
  const m=v.match(/^(-?\d+(?:\.\d+)?)(?:([×÷+\/-])(-?\d+(?:\.\d+)?))?([米克千升角元人牛个秒天]*|%)$/)
  if(!m)return v
  const a=+m[1],b=+m[3]
  const n=({'+':a+b,'-':a-b,'×':a*b,'/':a/b,'÷':a/b}[m[2]]??a)*(m[4]==='%'?.01:1)
  return String(n)+m[4].replace('%','')
}
function inspect(q){
  const labels=q.choices.map(c=>c.label),all=[q.prompt,...labels,...q.reasons??[],q.hint,q.explanation]
  const flags=[]
  if(!soundFormat(q)||all.some(s=>!s?.trim()||/�|undefined|NaN|\\frac|\\begin|图略|见教材|答案略|如图|见图|如右图|上图|左图|右图|下图|图中|图示|根据材料|据上文|见上表|下表(?!面)|表中数据|由图可知|图甲|图乙|根据图表|省略号处|上题|原题中/.test(s)))flags.push('残缺或依赖外部条件')
  if(new Set(labels.map(value)).size!==labels.length)flags.push('等值答案')
  if(labels.some(x=>/以上都|上述|[ABCD]项/.test(x))||/先选哪一张|哪张卡应排第一|两个数的十位都是|以上为正|后者是前者|体积扩大\d+倍/.test(q.prompt))flags.push('指代或动作')
  if(!q.prompt||q.prompt.length>56||!q.explanation||q.explanation.length>65)flags.push('题长')
  const choice=k=>q.choices.find(c=>c.id===k)?.label
  if(q.format==='match'&&(!q.explanation.includes(choice(q.answer[0]))||!q.explanation.includes(q.reasons['ABC'.indexOf(q.answer[1])])))flags.push('理由错位')
  if(q.format==='sequence'&&!q.explanation.includes([...q.answer].map(choice).join(' → ')))flags.push('排序与解析不符')
  if(q.format==='number'){
    const keys=numberTools(q.ref.book)
    if(!keys.signed&&q.answer.includes('-')||!keys.decimal&&q.answer.includes('.')||!q.explanation.includes(q.answer))flags.push('键盘或解析')
  }
  return flags
}
const file='.local-bank/bank.json'
const lib=JSON.parse(fs.readFileSync(file,'utf8'))
installLibrary(lib)
const oldPath='.local-bank/base08/bank.json'
const before=fs.existsSync(oldPath)?JSON.parse(fs.readFileSync(oldPath,'utf8')).items:null
const full=process.argv.includes('--v091'),latest=process.argv.includes('--v033'),sweep=full||latest||process.argv.includes('--v032'),cards=sweep?allQuestions.filter(q=>q.ref):lib.items
const data=[],bad=[],counts={},updated=[],small=[]
const rows=[],sources={},books=new Map(),seen=new Map(),templates=new Map()
function checkGuide(q,flags){
  const g=guidance(q),help=[1,2,3].map(level=>coach(q,level)),tool=paperTool(q.prompt)
  const book=q.ref.book,group=books.get(book)??{name:q.ref.tag,n:0,plain:0,custom:0}
  group.n++
  if(g.source==='读题')group.plain++
  if(tool)group.custom++
  books.set(book,group)
  sources[g.source]=(sources[g.source]??0)+1
  if(help.some(h=>!h||/undefined|NaN|�/.test(h))||help[0]===help[1]||!help[2].includes(q.explanation))flags.push('提示断层')
  const probe={...q,hint:'__另一课__'}
  if(g.source!=='单题'&&[1,2].some(n=>coach(probe,n).includes(probe.hint)))flags.push('沿用主题')
  if(/轴对称图形？$/.test(q.prompt)&&tool!=='对折')flags.push('图形不符')
  if(q.format==='single'){
    const key=[q.prompt,...q.choices.map(c=>c.label).sort()].join('|'),answer=q.choices.find(c=>c.id===q.answer)?.label
    if(seen.has(key)&&seen.get(key)!==answer)flags.push('同题异答')
    seen.set(key,answer)
  }
  const family=q.prompt.replace(/\d+(?:\.\d+)?/g,'#')
  if(!templates.has(family))templates.set(family,[g.source,q.prompt,g.method,0])
  templates.get(family)[3]++
  const art=apparatus(q)?.type??tool??q.ref.aid??(q.id.startsWith('H20_')||q.id.startsWith('H33_')||q.id.startsWith('H26_')?'专用':picture(q.prompt)?.kind??'—')
  rows.push([q.id,group.name,q.format,q.prompt,art,q.choices.map(c=>c.label).join(' / '),q.hint,g.source,...help,flags.join(' ')||'未触发'])
}
const output=full?'artifacts/v091/bank/':latest?'artifacts/v033/':'artifacts/v032/'
function save(name,table){
  fs.mkdirSync(output,{recursive:true})
  fs.writeFileSync(output+name+'.csv','\ufeff'+table.map(row=>row.map(x=>'"'+String(x).replace(/^[=+@-]/,prefix=>"'"+prefix).replaceAll('"','""')+'"').join(',')).join('\r\n'))
}
const ctx=new Proxy({}, {get:()=>()=>({addColorStop(){}})})
const paint=new Paint(ctx,{})
let layouts=0
function draw(q,hintLevel,draft=''){
  const task={...q,kit:apparatus(q),skill:'light',purpose:'practice',hintLevel,hint:coach(q,hintLevel),explanation:'',rejected:[],
    choices:q.choices.map(c=>({key:c.id,label:c.label,removed:false}))}
  const u={model:{task,player:{id:"F03"},library:{id:q.ref.book},area:3},marks:[],draft,reduced:true}
  const w=320,H=530,h=quizHeight(u,w,H)
  paint.buttons=[]
  battleQuiz(paint,u,w,H-h,h)
  const keys=paint.buttons.map(k=>k.id)
  if(sweep&&hintLevel===1){
    const action=paperTool(q.prompt)
    const needed=action==='划卡'?4:action==='对折'||action==='搬箱'||action==='分组'?2:
      action||/点圆片|点问号/.test(task.hint)?1:0
    if(keys.filter(k=>k.startsWith('pair-')).length<needed)return false
  }
  const targets=q.format==='number'?['digit-0','digit-9','submitDraft']:q.choices.map(c=>
    (q.format==='match'?draft?'reason-':'concept-':q.format==='sequence'?'place-':'option-')+c.id)
  if(!targets.every(id=>keys.includes(id)))return false
  for(const [i,b] of paint.buttons.entries()){
    if(!Number.isFinite(b.x+b.y+b.w+b.h)||b.x<0||b.y<H-h||b.x+b.w>w+.01||b.y+b.h>H+.01)return false
    if(paint.buttons.slice(i+1).some(v=>Math.min(v.x+v.w,b.x+b.w)-Math.max(v.x,b.x)>.1&&Math.min(v.y+v.h,b.y+b.h)-Math.max(v.y,b.y)>.1))return false
  }
  layouts++
  return true
}
// Negative controls must be detected by the same rules.
const base=lib.items[0]
assert.ok(inspect({...base,prompt:'如图读数。'}).length)
assert.ok(inspect({...base,choices:[{id:'A',label:'4/10'},{id:'B',label:'2/5'}]}).includes('等值答案'))
assert.ok(inspect({...base,answer:'Z'}).length)
for(const [i,q] of cards.entries()){
  const flags=inspect(q),r=q.ref
  const low=q.kind==='base'&&/^math_[12][ab]_/.test(r.book)
  if(low){
    if(q.id.startsWith('H33_')){
      const keys={ballast:'CA',pier:String(8-2),thaw:'BCA',crate:String(1000-150),furnace:'BC',nets:'ACB',cipher:'308',berth:'CA',oars:'6',buoys:'BCA',pairs:'BC',rope:'50',oil:'CAB',places:'CA',bell:'101',seats:'3',channel:'ACB',wrong:'AB',lamps:'3',anchor:'CBA',mail:'BAC',mirror:'12',ice:'6',arrival:'BCA',signal:'CB',starmap:'ACB',step:'BAC',sky:'13',gulls:'7',port:'CAB',sails:'28',boats:'BCA'}
      assert.equal(q.answer,keys[q.id.slice(4)],q.id)
      assert.ok(hasDockSketch(q.id),q.id)
      if(q.format==='sequence'){
        const choices=q.choices.slice().reverse()
        for(const draft of ['ABC','ACB','BAC','BCA','CAB','CBA','','C','BA','ZAX']){
          const expected=Array.from(draft.padEnd(3),key=>q.choices['ABC'.indexOf(key)]?.label??'')
          assert.deepEqual(draftLabels(choices,draft),expected,q.id)
          assert.ok(draw(q,0,draft),q.id)
        }
      }
    }else{
    const result=primary(q)
    const picked=q.choices.filter(c=>c.label===String(result))
    if(picked.length!==1||picked[0].id!==q.answer)flags.push('低年级核算')
    if(!picture(q.prompt)&&!r.aid)flags.push('缺图示')
    }
    small.push(q)
  }
  if(!draw(q,0)||!draw(q,3)||q.format==='match'&&!draw(q,1,q.answer[0]))flags.push('短屏控件')
  let change=''
  if(sweep){
    if(!draw(q,1)||!draw(q,2))flags.push('求助控件')
    checkGuide(q,flags)
  }
  if(before&&i<lib.items.length){
    const b=before[i]
    for(const k of ['id','answer','evidenceId','revision','family','point','source','kind','format','difficulty','priority','mailOrder'])assert.equal(b[k],q[k],q.id+' '+k)
    assert.equal(b.ref.rank,q.ref.rank)
    assert.deepEqual(b.choices.map(c=>c.id),q.choices.map(c=>c.id))
    change=['prompt','choices','explanation'].filter(k=>JSON.stringify(q[k])!==JSON.stringify(b[k])).join('+')
    if(change)updated.push(q)
  }
  counts[q.format]=(counts[q.format]??0)+1
  if(flags.length)bad.push([q.id,flags.join(' '),q.prompt])
  data.push([q.id,r.tag,r.rank??'',q.format,change||'—',r.aid?'新增':picture(q.prompt)?'既有':'—',low?'逐题核对':'格式与解析关联',flags.join(' ')||'未触发'])
}
if(before)assert.equal(before.length,lib.items.length)
if(sweep){
  assert.equal(cards.length,new Set(cards.map(q=>q.id)).size)
  assert.equal(new Set(cards.map(q=>q.ref.book)).size,lib.courses.length)
  assert.equal(cards.length,lib.items.length+(full?54:52))
  save('逐题筛查',[['卡号','教材','题型','题干','图示','选项','原方法','新方法来源','一级','二级','三级','风险规则'],...rows])
  assert.equal(books.size,lib.courses.length)
  const early=[...books].filter(([id])=>/^math_[12][ab]_/.test(id))
  assert.equal(early.length,4)
  assert.equal(early.reduce((n,[,v])=>n+v.plain,0),0)
  assert.equal(early.reduce((n,[,v])=>n+v.n,0),1063)
  save('分册统计',[['教材','张数','专项或单题方法','保守读题','纸片操作','分册编号'],...[...books].map(([k,v])=>[v.name,v.n,v.n-v.plain,v.plain,v.custom,k])])
  save('按题干复核',[['来源','代表题干','二级方法','同结构张数'],...[...templates.values()].sort((a,b)=>b[3]-a[3])])
  console.log({sources,templates:templates.size})
}
fs.mkdirSync('dist',{recursive:true})
const csv=[['卡号','教材','序位','题型','较0.8调整','图示或关系式','答案检查','风险规则'],...data]
if(!sweep)fs.writeFileSync('dist/题卡可读性筛查.csv','\ufeff'+csv.map(row=>row.map(x=>'"'+String(x).replaceAll('"','""')+'"').join(',')).join('\r\n'))
console.log({cards:data.length,books:lib.courses.length,formats:counts,layouts,primary:small.length,later:small.filter(q=>q.ref.rank>6).length,figures:small.filter(q=>q.ref.aid).length,compared:!!before,changed:updated.length,edits:Object.fromEntries(['prompt','choices','explanation','answer'].map(k=>[k,before?lib.items.filter((q,i)=>JSON.stringify(q[k])!==JSON.stringify(before[i][k])).length:0])),flags:bad.length})
if(sweep)fs.writeFileSync(output+'flags.json',JSON.stringify(bad,null,2))
if(bad.length){
  console.log(bad.slice(0,10))
  if(!sweep)fs.writeFileSync('.local-bank/clarity-review.json',JSON.stringify(bad,null,2))
  process.exitCode=1
}
