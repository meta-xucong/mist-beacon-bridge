// The answers belong to the auditor, never to a child's save or the completion bot.
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {fileURLToPath} from 'node:url'
import {resolve} from 'node:path'
const root=new URL('../docs/下一阶段/',import.meta.url)
export const questions=readFileSync(new URL('V0.38-可懂性评分与三轮审计.md',root),'utf8')
  .split(/\r?\n/).filter(l=>/^\|[SG]\d\d\|/.test(l)).map(l=>l.split('|').slice(1,-1))
const pinned='b4181e43748566f8ec89997b1c44cf051a878995e5ce8a5dc2238f2fc80dfa4f'
export const gates={wrongMove:'出招图错误',stuck:'主线中断',save:'记录异常',double:'一次输入执行两次'}
function requireThat(ok,why){
  if(!ok)throw new Error(why)
}
export function verifyTable(rows){
  requireThat(createHash('sha256').update(JSON.stringify(rows)).digest('hex')===pinned,'评分表已变，请升版并重测基准')
}
verifyTable(questions)
function shape(o,keys){
  return !!o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).length===keys.length&&keys.every(k=>Object.hasOwn(o,k))
}
export function score(round){
  requireThat(shape(round,['id','name','observations','checks','gates']),'评分记录缺项或含额外字段')
  for(const k of ['id','name','observations'])requireThat(typeof round[k]==='string'&&round[k].trim(),'缺少轮次或观察记录')
  requireThat(shape(round.gates,Object.keys(gates))&&Object.values(round.gates).every(x=>typeof x==='boolean'),'阻断项未确认')
  requireThat(Array.isArray(round.checks)&&round.checks.length===questions.length,'检查组数量不符')
  let total=0,story=0
  const misses=[],weak=[],blocked=Object.keys(gates).filter(k=>!round.gates[k]).map(k=>gates[k])
  for(const [i,[id]] of questions.entries()){
    const row=round.checks[i]
    requireThat(Array.isArray(row)&&row.length===2&&row[0]===id&&typeof row[1]==='string'&&/^[01]{5}$/.test(row[1]),'检查项缺失、重复、乱序或格式错误 '+id)
    const mask=row[1],n=mask.split('1').length-1
    if(n<4)weak.push(id)
    for(let k=0;k<5;k++)if(mask[k]==='0')misses.push(id+'.'+(k+1))
    total+=n
    if(i<10)story+=2*n
  }
  const game=total*2-story
  return {story,game,total,weak,blocked,misses,ok:total>90&&story>90&&game>90&&!weak.length&&!blocked.length}
}
export function series(data){
  requireThat(Array.isArray(data)&&data.length>0,'空记录')
  const scores=data.map(score)
  requireThat(new Set(data.map(r=>r.id)).size===data.length,'轮次重复')
  return scores
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const file=process.argv[2]??new URL('V0.38.1-评分记录.json',root)
  const rounds=JSON.parse(readFileSync(file,'utf8'))
  const all=series(rounds)
  for(const [i,r] of all.entries()){
    console.log(rounds[i].name,'剧情',r.story,'玩法',r.game,'合计',r.total,r.ok?'达标':'待改')
    console.log('  未通过',r.misses.join(' ')||'无',' 低于 4 项',r.weak.join(' ')||'无',' 未排除',r.blocked.join(' ')||'无')
  }
  if(!all.at(-1).ok)process.exitCode=1
}
