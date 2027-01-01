// T190. Verify installed content as issued, including numeric variants of choice cards.
// This tool has no dependency on save storage and never modifies the source bank.
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {cardsFor,courses,installLibrary,question} from '../src/domain/content.ts'
import {answerCode,response,soundFormat} from '../src/domain/response.ts'
import {canWrite,deskValue,keyLimits} from '../src/domain/desks.ts'
import {apparatus,blankSlate} from '../src/domain/manipulatives.ts'
import {lessonCue} from '../src/domain/lessonCue.ts'
import {coach,guidance} from '../src/domain/coaching.ts'
import {relation} from '../src/domain/relations.ts'
import {picture} from '../src/ui/pictures.ts'
import {paperTool} from '../src/ui/paperLab.ts'
import {Paint} from '../src/ui/paint.ts'
import {extra} from '../src/ui/extra.ts'
import {quizHeight,battleQuiz,sideQuiz} from '../src/ui/quiz.ts'

const dir=process.argv.includes('--v099')?'artifacts/v099/bank/':process.argv.includes('--v097')?'artifacts/v097/bank/':'artifacts/v091/bank/'
mkdirSync(dir,{recursive:true})
installLibrary(JSON.parse(readFileSync('.local-bank/bank.json','utf8')))
const all=courses.flatMap(c=>cardsFor(c.id))
assert.equal(all.length,12650)
assert.equal(courses.length,48)
const data=[],issues=[],frames=new Map()
const canvas=new Proxy({}, {get:(obj,key)=>obj[key]??(()=>({addColorStop(){},width:10}))})
const p=new Paint(canvas,{})
let count=0,lessons=0,zoom=0
const numbers=s=>(s.match(/\d+(?:\.\d+)?/g)??[]).map(Number)
const label=q=>q.choices.find(v=>v.id===q.answer)?.label??q.answer
// Recompute from the prompt. No generator, explanation or stored key is used here.
function solve(q){
 const s=q.prompt,k=q.ref.recipe
 const [a,b,c,d,e]=numbers(s),[u,v,w,x]=(s.match(/[−-]?\d+(?:\.\d+)?/g)??[]).map(n=>Number(n.replace('−','-')))
 switch(k){
  case 'collinear':return b*c/a
  case 'massnum':case 'genotype':case 'twoD':case 'diceCnt':case 'term':case 'seriesR':case 'threePlus':case 'blood':case 'cellNet':case 'eq5':return a+b
  case 'netF':return Math.abs(a-b)
  case 'minusTen':case 'cocoon':case 'mass':case 'thermo':return a-b
  case 'measure':case 'stopwatch':return b-a
  case 'avg3':case 'sampleB':case 'groupLeaf':return (a+b+c)/3
  case 'pupae':case 'tissue':return a+b+c
  case 'coord':case 'volts':case 'wire':case 'lenses':case 'tile3':case 'travel4':case 'heat':case 'workR':case 'circleP':case 'pairP':case 'multi5':case 'force':case 'pair3':case 'decimal5':case 'field':case 'impulse':case 'wave':case 'weight':case 'horiz':case 'timesA':case 'neuron2':case 'moment':return a*b
  case 'mixCalc':return a/b+c
  case 'heatP':case 'fall':case 'crate':return a*b*c
  case 'emf':return a*c/b
  case 'shelf':case 'takeBack':return a-b+(/没有再收到/.test(s)?0:c)
  case 'unitDiv':case 'current':case 'pressure':case 'brake':case 'divLong':case 'powerAC':case 'stomata':case 'split':return a/b
  case 'stack4':case 'pitch':case 'density':case 'rateC':case 'revolve':case 'jet':case 'eqK':return b/a
  case 'perimeter':return 2*(a+b)
  case 'ore':case 'foodEnergy':return a*b*c/(k==='ore'?10000:100)
  case 'halfLife':return a/2**b
  case 'intersect':return -v/(u-1)
  case 'stoich':return c*b/a
  case 'cellDiv':return a*2**b
  case 'equation':return (c-b)/a
  case 'readClock':return b/5
  case 'joule':return a*a*b*c
  case 'terminal':return a-b*c
  case 'diff3':return 3*b*b+u
  case 'qr':return (-u+Math.sqrt(u*u-4*v))/2
  case 'kin':return a*b*b/2
  case 'origin':return -u
  case 'titrate':return b*c/a
  case 'avgInv':return 4*a-b
  case 'blendSol':return (b+c)/2
  case 'geneF':return (2*b+c)*50/a
  case 'trip4':return (a+b)*c
  case 'wait4':return Math.max(a,b)
  case 'big':return a*10000+b
  case 'ratioDiff':return Math.abs(a-b)*c/(a+b)
  case 'plantRate':return d/c-b/a
  case 'queue2':case 'leftTeam':return (a-b)/c
  case 'sumn':return a*(b+c)/2
  case 'fitline':return (x-v)/(w-u)
  case 'coneV':return a*b*b/3
  case 'towerH':return a+c
  case 'dotV':return u*w+v*x
  case 'ratioBack':return (a+b)*c/Math.abs(a-b)
  case 'diff4':return v-u*u/4
  case 'trials':return a*c/b
  case 'powerW':case 'lever':return b*c/a
  case 'liftP':return (a+b)/2
  case 'saveE':return a*b/1000
  case 'slide':return (b-c)/a
  case 'eqparen':return c/a-b
  case 'trisum':return 180-a-b
  case 'tickets3':return (a*b+c)*d
  case 'dist4':case 'decShop':return a*b+c*d
  case 'boxInv':return a/b/c
  case 'avgSpeed':return (b+d)/(a+c)
  case 'rho':return (c-a)/b
  case 'centri':return b*b/a
  case 'ekin':return a*b*b/2
  case 'dietB':return c*b/a
  case 'boatCount':case 'meetSet':case 'shared':return a+b-c
  case 'plantBack':return b/(a-1)
  case 'fracBack':return a*(b-1)/b
  case 'mid':return (u+w)/2
  case 'vertex':return w
  case 'solute':return a*b/100
  case 'lineUp':return a+b+1
  case 'timesPlus':return a*b+c
  case 'frame3':return 4*a-b
  case 'setInv':return b+c-a
  case 'plant5':return b/a+1
  case 'cylInv':return a/b/b
  case 'off6':return a*b/10
  case 'drawer':return (b-1)*a+1
  case 'diff1':return u
  case 'acc':return (w-v)/a
  case 'crash':return (a+b)/2
  case 'waveback':return b/a/c
  case 'animalRate':return b-c
  case 'catchB':return a*b/c
  case 'ineq':return (w-v)/a
  case 'change10':case 'back2':case 'classCnt':return a-b-c
  case 'shop':return 10*c-a-b
  case 'roundTime':return (a+b)*60
  case 'pigeon6':return Math.ceil(a/b)
  case 'spatial':case 'unitV':return w
  case 'oscPath':return 4*a*b
  case 'likeRoot':return u+w
  case 'chicken3':return (b-1)*a
  case 'spaceD':return a*a+b*b+c*c
  case 'turns':return c*b/a
  case 'behaveC':return Math.abs(b/a-c)
  case 'weighted':return (a*c+b*d)/(c+d)
  case 'leafNet':return (a-b)*c
  case 'biasB':return (a-b)*c/100
  case 'percentB':return (b+c)*50/a
  case 'variance':return ((a-b)/2)**2
  case 'shop2':return c-a*b
  case 'arithmetic':return a+(c-1)*b
  case 'geometric':return a*b*b
  case 'diff2':return 2*v+u
  case 'lung':return a*(b-c)
  case 'cylinder':return a*a*b
  case 'digitFour':return Math.floor(a/1000)
  case 'shell':return 2*b*b
  case 'imag':return v
  case 'efficiency':return a/b*2*c
  case 'sineSin':return a/2
  case 'sinLaw':return b*2
  case 'fn':return u*w+v
  case 'hess':return u+v
 }
 if(/^(\d+)＋(\d+)＝？$/.test(s))return a+b
 if(/^(\d+)−(\d+)＝？$/.test(s))return a-b
 if(/^(\d+)×(\d+)＝？$/.test(s))return a*b
 if(/^(\d+)÷(\d+)＝？$/.test(s))return a/b
}

const reject=(q,type,detail)=>issues.push({id:q.id,type,detail,prompt:q.prompt})
function render(q,work,level,wide,panel='play'){
 const W=wide?640:320,H=wide?(panel==='lesson'?400:294):530
 const t={...q,format:work?'number':q.format,work,kit:apparatus(q),skill:'light',purpose:'practice',issue:1,hintLevel:level,hint:coach(q,level),explanation:'',rejected:[],choices:work?[]:q.choices.map(c=>({key:c.id,label:c.label,removed:false}))}
 const u={model:{task:t,player:{id:'F03'},library:{id:q.ref.book},area:3},draft:'',marks:[],sketch:blankSlate(),reduced:true,since:0}
 p.buttons=[]
 const shown=[]
 p.text=v=>shown.push(String(v))
 if(panel==='play'){
   const h=quizHeight(u,W,H)
   if(wide)sideQuiz(p,u,W,H)
   else battleQuiz(p,u,W,H-h,h)
   count++
 }else{
   u.panel=panel;u.stack=[];u.voice=true;u.model.details=[]
   u.model.lesson={...t,kind:'practice',title:q.prompt,level,choices:work?[]:q.choices,removed:[]}
   delete u.model.task
   extra(p,u,W,H)
   if(panel==='lesson')lessons++
   else zoom++
 }
 const seen=new Set()
 const fail=msg=>reject(q,work||t.format,[panel,W,H,level,msg])
 if(lessonCue(q.id,q.prompt)){
   const copy=shown.join('')
   if(!copy.includes(q.prompt))fail('missing condition')
   if(level&&!copy.includes(t.hint))fail('missing hint')
 }
 for(const [j,b] of p.buttons.entries()){
  const {id,x,y,w,h}=b
  if(seen.has(id))fail(id+' duplicate')
  seen.add(id)
  if(!Number.isFinite(x+y+w+h)||x<-.1||y<-.1||w<=0||h<=0||x+w>W+.1||y+h>H+.1)fail('bounds '+id)
  for(let k=0;k<j;k++){
   const a=p.buttons[k]
   if(Math.min(a.x+a.w,x+w)-Math.max(a.x,x)>.1&&Math.min(a.y+a.h,y+h)-Math.max(a.y,y)>.1)fail('overlap '+a.id+' '+id)
  }
 }
 if(panel==='original'){
   if(!seen.has('back')||!seen.has('listen'))fail('zoom')
 }else{
   if(!seen.has(panel==='play'?'hint':'lessonHint')||!seen.has('original'))fail('shortcut')
   if(t.format==='single'&&!t.choices.every(v=>seen.has((panel==='play'?'option-':'studyPick-')+v.key)))fail('choices')
 }
 const pic=picture(q.prompt)
 if(pic&&['apple','fish','star','bird','pair','sticks','fruit','color'].includes(pic.kind)&&!q.ref.aid&&!t.kit){
   const marks=[...seen].filter(k=>k.startsWith('mark-'))
   if(marks.length!==pic.a+(pic.remove?0:pic.b))fail('count '+marks.length)
 }
}
function artCheck(q){
 const aid=q.ref.aid,kind=aid?.split(' ')[0],pic=picture(q.prompt),v=parseFloat(label(q)),s=q.prompt
 const [a,b,c]=numbers(aid??''),[x,y]=numbers(s)
 if(kind==='@ruler'&&!(b>a&&a===x&&b===y&&b-a===v))reject(q,'ruler',aid)
 if(kind==='@boats'&&!(a===x&&b===y&&a+b===v))reject(q,'boats',aid)
 if(kind==='@line'&&!(a===x&&b===y&&a+b+1===v))reject(q,'line',aid)
 if(kind==='@clock'){
   if(!(a>=0&&a<=12&&b>=0&&b<60))reject(q,'clock',aid)
   if(c===undefined&&b===0&&a!==v)reject(q,'clock-answer',aid)
 }
 if(pic?.remove&&!(x===pic.a&&y===pic.b&&x>=y&&x-y===v))reject(q,'removal',pic)
 if(pic?.kind==='fish'&&pic.a+pic.b!==v)reject(q,'fish',pic)
 if(pic?.kind==='star'&&!pic.remove&&pic.a+pic.b!==v)reject(q,'star',pic)
 if(pic?.kind==='ten'&&pic.a*10+pic.b!==v)reject(q,'ten',pic)
 if(pic?.kind==='frame'&&pic.a+pic.b!==v)reject(q,'frame',pic)
 if(pic?.kind==='groups'&&pic.a*2!==v)reject(q,'groups',pic)
 if(aid&&!aid.startsWith('@')&&/^\d+(?:\s*[+−×÷]\s*\d+)+\s*=\s*\?$/.test(aid)){
   const terms=aid.split(/\s+/),ops=terms.filter(o=>/[+−×÷]/.test(o))
   if(ops.length&&(!ops.includes('×')&&!ops.includes('÷')||ops.length===1)){
    const n=numbers(aid).reduce((a,b,j)=>({'+':a+b,'−':a-b,'×':a*b,'÷':a/b})[ops[j-1]])
    if(n!==v)reject(q,'diagram-math',[aid,label(q),n])
   }
 }
 return lessonCue(q.id,s)?.art||apparatus(q)?.type||paperTool(s)||aid||pic?.kind||(relation(s)?'relation':/^H/.test(q.id)?'workshop':'')
}
for(const q of all){
 const w=canWrite(q,'practice'),rec=solve(q),art=artCheck(q)
 if(rec!==undefined&&(!Number.isFinite(rec)||!Number.isFinite(+label(q))||Math.abs(+label(q)-rec)>1e-7))reject(q,'math',[label(q),rec])
 if(!soundFormat(q)||question(q.id)!==q||!courses.some(c=>c.id===q.ref.book&&c.points.some(a=>a.id===q.point)))reject(q,'identity')
 const hints=[1,2,3].map(i=>coach(q,i))
 if(coach(q,0)||hints.some(x=>!x)||new Set(hints).size!==3)reject(q,'step',hints)
 for(const work of w?[undefined,w]:[undefined]){
  const i={optionOrder:q.choices.map(c=>c.id),eliminated:[],work}
  const expected=deskValue(q,i,q.answer)
  if(response(q,i,expected)!==expected||response(q,i,'')!==undefined||response(q,{...i,eliminated:[expected]},expected)!==undefined)reject(q,'grade',expected)
  if(work||q.format==='number'){
   const v=Number(expected),limits=keyLimits(q.ref.book)
   if(!Number.isFinite(v)||!limits.signed&&v<0||!limits.decimal&&!Number.isInteger(v)||work==='axis'&&(v< -12||v>12||!Number.isInteger(v))||
     work==='rods'&&(v<0||v>99||!Number.isInteger(v))||work&&response(q,i,q.answer)!==undefined)reject(q,'keyboard',expected)
  }
  if(!process.argv.includes('--quick'))for(let level=0;level<4;level++)for(const wide of [false,true]){
    render(q,work,level,wide)
    if(!wide||!q.id.startsWith('H26_'))render(q,work,level,wide,'lesson')
    if(!level||lessonCue(q.id,q.prompt))render(q,work,level,wide,'original')
  }
 }
 data.push({book:q.ref.book,id:q.id,format:q.format,work:w||'',art,verified:rec!==undefined,source:guidance(q).source})
}
const books=courses.map(c=>{
 const list=data.filter(q=>q.book===c.id)
 return {book:c.id,name:c.title,total:list.length,math:list.filter(x=>x.verified).length,visual:list.filter(x=>x.art).length,desks:list.filter(x=>x.work).length}
})
const sum=k=>books.reduce((a,b)=>a+b[k],0)
const summary={total:all.length,books:books.length,math:sum('math'),visual:sum('visual'),desks:sum('desks'),frames:count,lessons,zoom,issues:issues.length}
for(const [name,obj] of Object.entries({summary,books,data,issues}))writeFileSync(dir+'study-'+name+'.json',JSON.stringify(obj,null,name==='data'?0:2))
console.log(summary)
if(issues.length){console.log(issues.slice(0,4));process.exitCode=1}
