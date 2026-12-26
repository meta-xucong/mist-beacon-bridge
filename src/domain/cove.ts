import type {Game,Args} from './model.ts'

// No action in the cove changes the family's score, marks, or permanent party.
export const chapters=[
  {name:'桥下的叶船',icons:['leaf','ring','paw'],verbs:['捞叶船','解开绳结','伸出手'],title:'折叶鼬',line:'叶船上有一张月牙票。'},
  {name:'月牙渡口',icons:['moon','mirror','bell'],verbs:['投月牙票','转镜面','摇船铃'],title:'月光邮船',line:'信使带来一把小茶壶。'},
  {name:'炉边的脚印',icons:['bubble','flame','pot'],verbs:['接水','点火','倒茶'],title:'一杯热茶',line:'背灯兽醒了，想送你一程。'},
  {name:'船尾的灯',icons:['star','lamp','photo'],verbs:['接星光','挂灯','合影'],title:'四岛的朋友',line:'船尾的小灯，照着回家的路。'}
] as const
export type Cove={stories:string[];runs:Run[];wear?:number}
type Run={lap:number;path:string;records:string[];previous?:string}
export const routes=['护送小艇','快递靠岸','纸船赛']
export const charms=['苇叶风铃','月牙灯','星光纸帆']
export const stages=['护住两颗心','送到三只箱','收齐三颗星']
// Each row has a meaningful detour. Changing lanes costs one extra stroke.
// The wing saves a stroke, a wave costs a heart. Mirror next time.
const maps=[
  ['.>~','>~.','>~^','>^~','~.>','~~>'],
  ['*.>','~*.','*>~','..*','~*>','*.~'],
  ['>*~','~>*','*~>','.>*','*>~','~*.']
]
export const emptyCove=():Cove=>({stories:['','','',''],runs:routes.map(()=>({lap:0,path:'',records:[]}))})
export const available=(v:Cove,key:number,r1:boolean)=>v.stories[0].length===3&&(key<2||r1)
export function water(id:number,lap:number){
  const rows=maps[id]
  return rows.map((_,j)=>{
    const row=rows[(j+Math.floor(lap%6/2)*2)%6]
    return lap%2?row.split('').reverse().join(''):row
  })
}
export function trail(id:number,lap:number,path:string){
  const grid=water(id,lap)
  let hp=3,load=0,strokes=0,col=1,invalid=false
  for(const [j,k] of [...path].entries()){
    if(!hp){invalid=true;break}
    const tile=grid[j][+k]
    strokes+=2+Math.abs(+k-col)-(tile==='>'?1:0)
    col=+k
    if(tile==='~')hp--
    if(tile==='^')hp=Math.min(3,hp+1)
    if(tile==='*')load++
  }
  const end=path.length===6
  return {invalid,grid,hp,load,strokes,col,end,win:!invalid&&end&&hp>0&&(id?load>=3:hp>=2)}
}
export const betweenRaces=(id:number,r:Run)=>{
  const z=trail(id,r.lap,r.path)
  return !r.path.length||z.end||!z.hp
}
export function voyageCove(s:Game,a:Args){
  const t=s.voyage!,i=a.area!,key=a.key
  const onDeck=t.screen==='map'||(t.screen==='shop'&&key==='wear')
  if(!onDeck||t.suspended||s.activity.issued||!Number.isInteger(i)||i<0||i>3||!key||
    Object.keys(a).some(k=>!['area','key','option'].includes(k)))return false
  const v=t.cove??=emptyCove()
  if(key==='find'){
    const step=v.stories[i]
    if(!a.option||s.growth.clears.length<6*(i+1)||a.option!==chapters[i].icons[step.length])return false
    v.stories[i]+=String(step.length+1)
    return true
  }
  if(i>=3||!available(v,i,!!t.rescue?.prizes.R1))return false
  const r=v.runs[i],z=trail(i,r.lap,r.path),course=r.lap%6
  if(key==='wear'&&r.records.length&&a.option===undefined){
    if(v.wear===i)delete v.wear
    else v.wear=i
    return true
  }
  if(key==='course'){
    if(typeof a.option!=='string'||!/^[0-5]$/.test(a.option)||!betweenRaces(i,r)||
        !r.records.length||Number(a.option)>r.records.length)return false
    r.lap=Number(a.option);r.path=''
    delete r.previous
    return true
  }
  if(a.option===undefined&&(key==='next'&&r.records[course]||key==='again'&&r.path)){
    r.path=''
    if(key==='next')r.lap++
    delete r.previous
    return true
  }
  if(key!=='sail'||z.end||!z.hp||typeof a.option!=='string'||!/^[012]$/.test(a.option))return false
  r.path+=a.option
  const next=trail(i,r.lap,r.path)
  if(next.win){
    const saved=r.records[course]
    if(saved)r.previous=saved
    if(v.runs.every(run=>!run.records.length))v.wear=i
    if(!saved||next.strokes<trail(i,course,saved).strokes)r.records[course]=r.path
  }
  return true
}
// Minimum strokes from exhaustive enumeration, independently checked in cove.test.
export const goldGoal=(id:number,lap:number)=>[[9,11,9],[12,12,12],[11,11,10]][id][Math.floor(lap%6/2)]
function routeOK(i:number,course:number,path:string){
  return typeof path==='string'&&/^[012]{6}$/.test(path)&&trail(i,course,path).win
}
export function validCove(s:Game){
  const v=s.voyage!.cove
  if(v===undefined)return true
  if(!v||Object.keys(v).some(k=>!['stories','runs','wear'].includes(k))||
    !Array.isArray(v.stories)||v.stories.length!==4||!Array.isArray(v.runs)||v.runs.length!==3||
    v.stories.some((path,i)=>typeof path!=='string'||!['','1','12','123'].includes(path)||path&&s.growth.clears.length<6*(i+1)))return false
  if(v.wear!==undefined&&(!Number.isInteger(v.wear)||!v.runs[v.wear]?.records?.length))return false
  return v.runs.every((r,i)=>{
    if(!r||Object.keys(r).some(k=>!['path','lap','records','previous'].includes(k))||
      typeof r.path!=='string'||!/^[012]{0,6}$/.test(r.path)||!Number.isSafeInteger(r.lap)||r.lap<0||r.lap>s.rev||
      !Array.isArray(r.records)||r.records.length<Math.min(6,r.lap)||r.records.length>6||
      (r.lap||r.path||r.records.length)&&!available(v,i,!!s.voyage!.rescue?.prizes.R1))return false
    for(let j=0;j<r.records.length;j++)if(!routeOK(i,j,r.records[j]))return false
    const now=trail(i,r.lap,r.path),course=r.lap%6,best=r.records[course]
    if(now.invalid)return false
    if(!now.win)return r.previous===undefined
    if(!best||now.strokes<trail(i,course,best).strokes)return false
    if(r.previous===undefined)return best===r.path
    return routeOK(i,course,r.previous)&&best===(now.strokes<trail(i,course,r.previous).strokes?r.path:r.previous)
  })
}
