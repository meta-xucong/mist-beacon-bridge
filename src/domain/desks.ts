import type {Question} from './content.ts'
import type {Issued,Purpose} from './model.ts'

export type Desk='axis'|'rods'|'write'
export const keyLimits=(book='')=>({signed:!/^math_(?:[1-5][ab]|6a)_/.test(book),decimal:!/^math_(?:[12][ab]|3a)_/.test(book)})
// Eligibility is independent of the answer key. An exact value must make
// sense on its own, without a list of possible values or a missing figure.
const optionDependent=/选项|下列|以下|下述|选出|选择|哪|最接近|正确的|可能|错误|可以是|不一定|不应|不符合|能是|可为|近似|约|估算|估计|舍入|四舍五入|保留|约等|给出一个|举例|任写|任意一个|举出|写一个|有一个解|其中一个|方程的一个根/
const existing=/^仓库有\d+箱，发出|^每行1到4|^两个相同的曲别针|^\d+人喜欢跳绳|^\d+有几个千|^数\d+里一共有几个完整的十/
const value=/^-?\d{1,7}(?:\.\d{1,4})?$/
export function deskFor(q:Question):Desk|undefined{
  const r=q.ref
  if(!r||q.kind!=='base'||q.format!=='single'||!q.id.startsWith('Q_')||q.revision!==1||
     /^Q_math_(1a_rjb_exe12|2b_rjb_exe16|3b_rjb_exe7)$/.test(q.id)||
     q.mailOrder||r.aid?.startsWith('@')||optionDependent.test(q.prompt)||existing.test(q.prompt)||
     q.choices.length<2||!r.recipe&&!/^math_[123456][ab]_/.test(r.book))return
  const limits=keyLimits(r.book)
  const labels=q.choices.map(v=>v.label)
  if(!labels.every(s=>value.test(s)&&String(Number(s))===s&&(limits.signed||s[0]!=='-')&&(limits.decimal||!s.includes('.'))))return
  const ns=labels.map(Number)
  if(ns.every(n=>Number.isInteger(n)&&n>=-12&&n<=12))return 'axis'
  if(ns.every(n=>Number.isInteger(n)&&n>=0&&n<=99))return 'rods'
  return 'write'
}

export function canWrite(q:Question,kind:Purpose){
  if(kind==='invite'||kind==='diagnostic'||kind==='verify'||kind==='transfer'||kind==='mail')return
  return deskFor(q)
}
// The catalogue and the hero's learning evidence retain the original item id.
// A freshly issued numeric desk only has a numeric input on the wire.
export function deskValue(q:Question,i:Issued,code:string){
  return i.work?q.choices.find(c=>c.id===code)?.label??code:code
}
export function playCard(q:Question,i:Issued):Question {
  return i.work?{...q,format:'number',choices:[],answer:deskValue(q,i,q.answer)}:q
}
