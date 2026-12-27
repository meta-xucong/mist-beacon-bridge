// Design-only score model. Input is an already verified list, never raw client claims.
export const labels=['探险','伙伴','稀有','解谜','战术']
export const caps=[140,100,280,300,180]
export const grades=['见习','扬帆','破浪','领航','追星','灯塔大师']
export const gates=[1,150,300,500,700,900]
export const grade=score=>gates.filter(g=>g<=score).length-1
export const prizes=['潮纹船旗','月光船帆','极光尾迹','赛季金冠']
export const levels=n=>[Math.floor(n/2),Math.floor(n/5),Math.floor(n/10),1]
export const reward=(rank,n)=>!Number.isInteger(rank)||rank<1||n<10?[]:prizes.filter((_,i)=>rank<=levels(n)[i])
export const order=(rows,by=-1)=>{
  const key=r=>by<0?r.points:r.items[by]
  const sorted=rows.filter(r=>r.visible&&r.active&&key(r)>0)
    .sort((a,b)=>key(b)-key(a)||a.id-b.id)
  if(sorted.length<10)return []
  let place
  return sorted.map((r,i)=>{
    if(!i||key(r)!==key(sorted[i-1]))place=i+1
    return {...r,rank:place,value:key(r)}
  })
}
const bounds={route:[35,1],family:[10,3],mark:[4,1],rare:[3,1],help:[3,11],lock:[4,1],net:[2,1],chart:[12,4],stars:[11,3],flag:[12,1]}
export function tally(events){
  const fields=Object.fromEntries(Object.entries(bounds).map(([k,[n]])=>[k,Array(n).fill(0)]))
  const support=[new Set(),new Set(),new Set()]
  for(const [key,index,v=1] of events){
    if(!Object.hasOwn(bounds,key)||!Number.isInteger(index)||!Number.isInteger(v)||index<0||
      index>=bounds[key][0]||v<1||v>bounds[key][1])throw Error('Invalid normalized fact')
    const a=fields[key]
    if(key==='help')support[index].add(v)
    else if(key==='chart')a[index]|=1|(1<<(v-1)) // any seal proves a completed route
    else a[index]=Math.max(a[index],v)
  }
  const sum=a=>a.reduce((x,y)=>x+y,0)
  const cruise=4*sum(fields.route)
  const team=sum(fields.family.map(n=>n===3?10:n?6:0))
  const rare=40*sum(fields.rare)+10*sum(fields.mark)
  const help=sum(support.map((s,i)=>fields.rare[i]?Math.min(2,s.size)*20:0))
  const solve=(sum(fields.lock)+sum(fields.net))*20+
    sum(fields.chart.map(m=>m?6+3*[2,4,8].filter(v=>v&m).length:0))
  const fight=4*(sum(fields.stars)+sum(fields.flag))
  const items=[cruise,team,rare+help,solve,fight]
  return {points:sum(items),items,kept:cruise+team+rare,season:solve+fight+help}
}
export const list=(key,n,v=1)=>Array.from({length:n},(_,i)=>[key,i,v])
export const start=[
  ...list('route',35),...list('family',10),...list('family',8,3),...list('mark',4),
  ['rare',0],['help',0,1],...list('lock',2),['net',0],
  ...[2,3,4].flatMap(v=>list('chart',4,v)),...list('stars',3,3),['stars',3,1]
]
// Illustrative, public, anonymised example rows. No shipping game uses them.
export const action=[
  [['rare',1]],
  [['help',1,6],['stars',5,2]],
  [['help',1,7],['stars',6,2]],
  [['chart',4,2]],
  [['chart',4,3]],
  [['chart',4,4]]
]
const boats=['海风','小满','松涛','流萤','晨曦','远帆','星屿','云雀','珊瑚','弯月','夏蝉','蓝鲸']
const adjectives=['银','冬','金','蓝','红','夏','春','晴','青','白']
const subjects=['贝','石','羽','霞','沙','叶','月','铃','浪','雾']
export const example=Array.from({length:99},(_,i)=>{
  // Distinct confirmed category subtotals. Successful ships include historical collections.
  const items=i<8?[140,100,160+20*Math.min(6,7-i),120+15*(7-i),20+8*(7-i)]:
    i<12?[140,100,120,120,44-8*(i-8)]:
    [140,100-4*((i-12)%9),80-10*(i%4),
      120-3*Math.floor((i-12)/3),40-4*(i%8)]
  return {id:i+1,name:(boats[i]||adjectives[(i-12)%10]+subjects[Math.floor((i-12)/10)])+'号',pet:i%3+1,visible:true,active:true,
    points:items.reduce((a,b)=>a+b,0),items}
})
export const me=facts=>({id:0,name:'晴汐号',pet:2,visible:true,active:true,...tally(facts)})
