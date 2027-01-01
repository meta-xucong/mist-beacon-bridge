import {prepareLessons,type TutorData} from './lessonCue.ts'
import {soundFormat} from './response.ts'
import {expand,type Compact} from './compact.ts'
import {extras} from './extraCards.ts'
declare const WITH_WORKSHOP:boolean
import book from '../../reference/01-data/demo.json' with {type:'json'}
import world from '../../reference/01-data/world.json' with {type:'json'}
import rules from '../../reference/01-data/rules.json' with {type:'json'}
import start from '../../reference/03-test/bridge-start.json' with {type:'json'}

export {rules, start}
export type Subject='M'|'Y'|'P'|'B'|'C'
export interface Source {aid?:string;raw:string;book:string;chapter:string;tag:string;score:number;rank?:number;adapted:boolean;recipe?:string;variant?:number}
export const displaySource=(r?:Source)=>r?r.raw+(r.variant?'_v'+r.variant:''):''
export type Question = (typeof book.items)[number] & {ref?:Source;reasons?:string[]}
export interface Capacity {base:number;extra:number;diagnostic:number;transfer:number;reserve:number;families:number;stars:number}
export type Point=Omit<(typeof book.points)[number],'prerequisites'> & {prerequisites:string[];guide?:string;visual?:string;tip?:string;example?:string;worked?:string;capacity?:Capacity}
export interface Course {id:string;subject:Subject;title:string;book:string;stage:string;name:string;points:Point[]}
export interface Library {tutors?:TutorData;version:string;attribution:string;courses:Course[];items:Question[]}
export const courses:Course[]=[]
export type Family = (typeof world.families)[number]
export type Skill = 'light' | 'guard' | 'burst'
export const clone = <T>(value:T):T => JSON.parse(JSON.stringify(value))
export const campaign=world.stages
export const families=world.families
export const demoPoints:Point[]=book.points
export const points:Point[]=[...demoPoints]
export const island = campaign.slice(0,6)
export const region=(index:number)=>campaign.slice(index*6,index*6+6)
export const home=(id:string)=>Number(id[0])-1
// At the third plank a crew can use its new form before the first guardian.
export const maxForm=(xp:number)=>Math.max(xp>=30?2:1,1+rules.rankEvolution.filter(r=>rankOf(xp)>=r).length)
export const lands=[
  {name:'苔桥港',guide:'禾禾',number:'第一岛',medal:'苔桥守灯章',puzzle:'扣紧桥绳',order:['星','月','日'],action:'按顺序点绳扣',crisis:'巨浪来了，稳住吊桥！',wave:'巨浪',goal:'放下吊桥',done:'吊桥接通两岸。巨蟹终于能松开钳子了。',task:'暴风扯断了桥绳。快去找雾里的船！',color:'#ffcb62',labels:['码头','桥洞','林间','水下','钟楼','灯塔']},
  {name:'镜潮湾',guide:'风岚',number:'第二岛',medal:'弯月信使章',puzzle:'翻转镜面',order:['左','中','右'],action:'沿光线点亮航标',crisis:'水里倒着的是哪条航线？',wave:'回潮',goal:'扶正航标',done:'月光照回航标。北边的炉火岬却黑了。',task:'沿倒流的潮水，找回失散的信件',color:'#77e6fa',labels:['碎月','回潮','浮岛','旋流','信箱','镜塔']},
  {name:'炉火岬',guide:'陶伯',number:'第三岛',medal:'琉火巡夜章',puzzle:'点亮灯芯',order:['二','一','三'],action:'把火苗放进空格',crisis:'灯芯要熄了，快传火！',wave:'浓烟',goal:'重燃窑火',done:'炉火照亮了海面。风里飘来半张星图。',task:'穿过烟雾，把最后一缕火送回窑炉',color:'#ff9368',labels:['石阶','渡口','烟道','风口','钟楼','暖窑']},
  {name:'星帆屿',guide:'澄澄',number:'第四岛',medal:'星海领航章',puzzle:'连起星图',order:['桥','月','火','星'],action:'跟着船点亮四座岛',crisis:'把四座灯塔连在一起！',wave:'暗流',goal:'星桥合拢',done:'四座灯连成了路，外海传来新的呼救。',task:'重拾散落的星图，带最后一班船回家',color:'#b4abff',labels:['松林','纸鸢','月光','暗流','灯船','星塔']}
]
export type Stage = (typeof island)[number]
export const stage = (id:string)=>campaign.find(it=>it.node===id)!
export const node = stage('1-2') // 原交接演练的默认值
export const rankOf = (xp:number)=>Math.min(rules.rankCap,1+Math.floor(xp/rules.xpPerRank))
export const decoration = [
  ['flag','晨芽旗'],['star','榕木船舵'],['moon','潮汐旗'],['pearl','月光蚌壳'],
  ['ember','陶火旗'],['lamp','巡夜灯笼'],['sky','星纹旗'],['compass','星海罗盘']
].map(([id,name],i)=>({id,name,price:i%2?30:15,area:Math.floor(i/2),slot:i%2}))
export const family = (id:string) => world.families.find(it => it.id===id)!
export const question = (id:string) => index.get(id)!
export const pointName = (id:string) => points.find(it=>it.id===id)?.name ?? id
export function checkContent(mode:string, pack=book, map=world) {
  if(mode !== 'internal-test' || !pack.distribution.includes(mode) || rules.version!==pack.version ||
     map.version!==rules.version || start.design!==rules.version || start.deck!==pack.packId+'@'+pack.version)
    throw new Error('仅限内部试玩，内容或版本不匹配')
  const unique = (arr:string[])=>arr.every(Boolean) && new Set(arr).size===arr.length
  const points = new Set(pack.points.map(p=>p.id))
  if(points.size!==pack.points.length || !unique(pack.items.map(it=>it.id)) || !unique(pack.items.map(it=>it.evidenceId)) ||
     !unique(map.families.map(it=>it.id)) || !unique(map.stages.map(it=>it.node)) ||
     pack.points.some(p=>p.prerequisites.some(k=>!points.has(k))) ||
     pack.legacyAliases.some(a=>pack.items.some(i=>a.id===i.id)|| !pack.items.some(i=>a.evidenceId===i.evidenceId)))
    throw new Error('内容身份或知识关系冲突')
  for (const i of pack.items) {
    const p = pack.points.find(p=>p.id===i.point)
    if (!p || p.subject!==i.subject || p.unit!==i.unit || i.requires.some(k=>!points.has(k)) ||
        !unique(i.choices.map(c=>c.id)) || !unique(i.choices.map(c=>c.label.trim())) ||
        !i.choices.some(c=>c.id===i.answer) || i.status!=='internal-demo')
      throw new Error('检查题目 '+i.id)
  }
  map.stages.forEach((s,index)=>{
    const f=map.families.find(f=>f.id===s.family)
    if (!f || !f.forms.includes(s.enemy) || s.element!==f.element ||
        s.needClear!==(map.stages[index-1]?.node??null)) throw new Error('检查关卡 '+s.node)
  })
}
export const allQuestions:Question[] = [...book.items]
const index=new Map(allQuestions.map(q=>[q.id,q]))
const shelves=new Map<string,Question[]>([['demo',allQuestions.slice()]])
export const cardsFor=(book?:string)=>shelves.get(book??'demo')??[]
export function installLibrary(lib:Library){
  const unique=(a:string[])=>a.length>0&&a.every(k=>!!k?.trim())&&new Set(a).size===a.length
  const pts=lib.courses.flatMap(c=>c.points)
  if(courses.length||!['personal-1.7.3-2','personal-1.7.3-3','personal-1.7.3-4','personal-1.7.3-5'].includes(lib.version)||!unique(lib.courses.map(c=>c.id))||
    !unique([...points,...pts].map(p=>p.id))||!unique([...allQuestions,...lib.items].map(q=>q.id))||
    !unique(lib.items.filter(q=>!q.ref?.recipe).map(q=>q.evidenceId))||!unique(lib.items.map(q=>q.prompt)))throw Error('题库版本或身份冲突')
  const groups=new Map(pts.map(p=>[p.id,[] as Question[]]))
  const books=new Map(lib.courses.flatMap(c=>c.points.map(p=>[p.id,{c,p}] as const)))
  for(const q of lib.items)groups.get(q.point)?.push(q)
  for(const c of lib.courses){
    if(!/^[a-z0-9_]+$/.test(c.id)||c.id==='demo'||!['M','P','C','B'].includes(c.subject)||
      !c.points.length||c.points.length>4||c.points.some(p=>p.subject!==c.subject||!p.capacity||p.unit!=='U'+c.id||
      !groups.get(p.id)!.some(q=>q.kind==='base'&&!q.mailOrder)))throw Error('课程缺少可用主题 '+c.id)
  }
  const aliases:Record<string,string>={math_1a_rjb_exe32:'E-M02',math_1a_rjb_exe36:'E-M11',math_1a_rjb_exe34:'E-M01'}
  for(const q of lib.items){
    const r=q.ref,entry=books.get(q.point),p=entry&&entry.c.id===r?.book?entry.p:undefined
    const bounded=(v=0)=>Number.isInteger(v)&&v>0&&v<=24
    const extra=r?.variant!==undefined
    if(!r||!p||!r.adapted||!r.raw||!r.chapter.startsWith(r.book+'_')||
      extra&&(!Number.isSafeInteger(r.variant)||(r.variant??0)<1||!r.recipe||r.raw!==r.book+'_practice_'+r.recipe.toLowerCase()||r.chapter!==r.book+'_practice'||q.mailOrder!==0&&!/^reserve[1-4]n\d+$/.test(r.recipe))||
      !extra&&r.raw.includes('_practice_')||r.recipe&&(!/^[a-zA-Z][a-zA-Z0-9]*$/.test(r.recipe)||q.kind!=='base'&&!(extra&&q.kind==='transfer'&&/^(reserve[1-4]n\d+|v6p[1-4]t[1-4]|v7p[1-4]t[12])$/.test(r.recipe)))||
      q.id!=='Q_'+r.raw+(extra?'_v'+r.variant:'')||
      q.evidenceId!==(r.recipe?'E-'+p.id+'-'+r.recipe:aliases[r.raw]??'E-'+r.raw)||
      p.subject!==q.subject||p.unit!==q.unit||q.status!=='personal'||!['base','transfer','diagnostic'].includes(q.kind)||
      !bounded(r.score)||q.kind==='base'&&!bounded(r.rank)||![1,2,3].includes(q.difficulty)||
      !q.prompt||q.prompt.length>56||!q.explanation||q.explanation.length>65||!soundFormat(q)||
      r.recipe&&/^v[67]p/.test(r.recipe)&&(q.format==='single'||q.kind!=='transfer'||q.family!==q.point+'-'+r.recipe||r.variant!==1))throw Error('检查个人题 '+q.id)
  }
  for(const c of lib.courses){
    for(const p of c.points){
      const local=groups.get(p.id)!
      const rows=local.filter(q=>q.kind==='base')
      if(['personal-1.7.3-4','personal-1.7.3-5'].includes(lib.version)){
        const required=lib.version==='personal-1.7.3-5'?6:4
        const t=local.filter(q=>q.kind==='transfer')
        if(!p.tip||!p.visual||!p.example||!p.worked||t.length!==required||p.capacity!.transfer!==required||p.capacity!.families!==required||p.capacity!.stars!==3||
          new Set(t.map(q=>q.family)).size!==required||new Set(t.map(q=>q.evidenceId)).size!==required||
          t.some(q=>!q.changedContext||q.difficulty!==2))throw Error('迁移数据异常 '+p.id)
      }
      const n=new Set(rows.map(q=>q.evidenceId)).size
      if(n!==p.capacity!.base||rows.length!==n+p.capacity!.extra)throw Error('主题计数异常 '+p.id)
    }
  }
  const extra=(typeof WITH_WORKSHOP==='undefined'||WITH_WORKSHOP)&&lib.version==='personal-1.7.3-5'?extras(lib.courses):[]
  if(extra.some(q=>!soundFormat(q))||!unique([...lib.items,...extra].map(q=>q.id)))throw Error('自编练习异常')
  // Two points would always be collinear. These exercises compare vector components.
  const initial=[...lib.items,...extra].map(q=>q.ref?.recipe==='collinear'&&/^\(\d+,\d+\)与\(\d+,y\)共线/.test(q.prompt)
    ?{...q,prompt:'向量'+q.prompt.replace('与','与向量')}:q)
  const {rendered:installed,commit}=prepareLessons(initial,lib.tutors)
  if(!unique(installed.map(q=>q.prompt))||installed.some(q=>q.prompt.length>56||q.explanation.length>65||!soundFormat(q)))throw Error('复核后的题面不完整')
  commit()
  const byBook=new Map(lib.courses.map(c=>[c.id,[] as Question[]]))
  for(const q of installed)if(q.ref)byBook.get(q.ref.book)?.push(q)
  for(const [id,items] of byBook)shelves.set(id,items)
  courses.push(...lib.courses)
  points.push(...pts)
  for(const q of installed){allQuestions.push(q);index.set(q.id,q)}
}
declare const PERSONAL_BANK:Compact|undefined
if(typeof PERSONAL_BANK!=='undefined')installLibrary(expand(PERSONAL_BANK))
export const oldIdentity=(id:string)=>book.legacyAliases.find(a=>a.id===id||'E-'+a.id===id)?.evidenceId
export const supply=(amount:number)=>{
  const [one,small,full]=rules.study.smallBankCutoffs
  return amount<one?'暂无可用题':amount<small?'重复练习':amount<full?'小题包':'常规练习'
}
export const profiles = {
  island:['蓝帆号 · 数学','四岛冒险，数学起步'],
  pinyin:['星光号 · 拼音','四岛冒险，拼音起步'],
  math: ['数学救援','跨十加法 · 凑成十'],
  words:['拼音救援','看拼音，找词语'],
  team:['换宠演练','三位伙伴，轮流出场'],
  danger:['险境演练','体力仅剩 3，试试守击']
}
export type Profile = keyof typeof profiles
export const adventure=(mode:Profile)=>mode==='island'||mode==='pinyin'
export const profileID = (mode:Profile)=>mode==='math'?start.profile:adventure(mode)?'harbor-v2-'+mode:'training-'+mode
