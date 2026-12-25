import assert from 'node:assert/strict'
import fs from 'node:fs'
import {installLibrary} from '../src/domain/content.ts'
import {coach} from '../src/domain/coaching.ts'
import {soundFormat} from '../src/domain/response.ts'
import {Paint} from '../src/ui/paint.ts'
import {picture} from '../src/ui/pictures.ts'
import {battleQuiz,quizHeight,numberTools} from '../src/ui/quiz.ts'

// Independently specified results for the four first- and second-grade base collections.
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
const data=[],bad=[],counts={},updated=[],small=[]
const ctx=new Proxy({}, {get:()=>()=>({addColorStop(){}})})
const paint=new Paint(ctx,{})
let layouts=0
function draw(q,hintLevel,draft=''){
  const task={...q,skill:'light',purpose:'practice',hintLevel,hint:coach(q,hintLevel),explanation:'',rejected:[],
    choices:q.choices.map(c=>({key:c.id,label:c.label,removed:false}))}
  const u={model:{task,library:{id:q.ref.book},area:3},draft,reduced:true}
  const w=320,H=530,h=quizHeight(u,w,H)
  paint.buttons=[]
  battleQuiz(paint,u,w,H-h,h)
  const keys=paint.buttons.map(k=>k.id)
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
for(const [i,q] of lib.items.entries()){
  const flags=inspect(q),r=q.ref
  const low=q.kind==='base'&&/^math_[12][ab]_/.test(r.book)
  if(low){
    const result=primary(q)
    const picked=q.choices.filter(c=>c.label===String(result))
    if(picked.length!==1||picked[0].id!==q.answer)flags.push('低年级核算')
    if(!picture(q.prompt)&&!r.aid)flags.push('缺图示')
    small.push(q)
  }
  if(!draw(q,0)||!draw(q,3)||q.format==='match'&&!draw(q,1,q.answer[0]))flags.push('短屏控件')
  let change=''
  if(before){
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
if(before)assert.equal(before.length,data.length)
const csv=[['卡号','教材','序位','题型','较0.8调整','图示或关系式','答案检查','风险规则'],...data]
fs.writeFileSync('dist/题卡可读性筛查.csv','\ufeff'+csv.map(row=>row.map(x=>'"'+String(x).replaceAll('"','""')+'"').join(',')).join('\r\n'))
console.log({cards:data.length,books:lib.courses.length,formats:counts,layouts,primary:small.length,later:small.filter(q=>q.ref.rank>6).length,figures:small.filter(q=>q.ref.aid).length,compared:!!before,changed:updated.length,edits:Object.fromEntries(['prompt','choices','explanation','answer'].map(k=>[k,before?lib.items.filter((q,i)=>JSON.stringify(q[k])!==JSON.stringify(before[i][k])).length:0])),flags:bad.length})
if(bad.length){
  console.log(bad.slice(0,10))
  fs.writeFileSync('.local-bank/clarity-review.json',JSON.stringify(bad,null,2))
  process.exitCode=1
}
