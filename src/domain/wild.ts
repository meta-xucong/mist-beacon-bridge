import type {Args,Game} from './model.ts'
import type {Homeward,Crossing,SeaBoard} from './homeward.ts'

export const visitors=['铃芽鹿','月贝兔','霞翼鲸']
export const places=['星帆林溪','潮落月湾','天光云海']
export const deeds=['挡下一击','捞珠反击','击碎掀浪']
export const species=[1,2,3] as const
export type Visitor=typeof species[number]
export const isVisitor=(n:unknown):n is Visitor=>n===1||n===2||n===3
export const gatePort=(id:Visitor)=>id===1?-1:id===2?4:10
export const wildKey=(id:Visitor)=>30+id
type Site={path:string;arrival?:Crossing;photo?:{i:number;run:Crossing}}
export type Wild={sites:Partial<Record<Visitor,Site>>;active?:Visitor}
export const bonded=(v:Homeward,id:Visitor)=>typeof v.wild?.sites?.[id]?.path==='string'&&v.wild?.sites?.[id]?.path?.at(-1)==='*'
export const unlocked=(v:Homeward,total:number,id:Visitor)=>id===1?total>=19:!!v.ports[gatePort(id)]?.best
export const nextSite=(v:Homeward,total:number)=>species.find(id=>unlocked(v,total,id)&&!bonded(v,id))
  ??v.wild?.active??species.find(id=>!bonded(v,id))??1

// The three elbows bend left→down, up→right and left→up. Each quarter-turn
// is permanent, including a partial connection made from the far end.
export const sockets=[2,0,3]
export function habitat(id:Visitor,lap:number,path:string){
  const caught=path.endsWith('*'),steps=caught?path.slice(0,-1):path
  const order=[0,1,2].map(k=>(k*(lap%2?1:2)+lap+id)%3)
  const turns=order.map((r,k)=>r+1-[...steps].filter(d=>d===String(k)).length)
  const ready=id===2?turns.every(n=>!n):steps.length===3
  const options=ready?[]:id===2?[0,1,2].filter(k=>turns[k]>0):[order[steps.length]]
  return {order,turns,ready,options,caught,steps}
}
export function explore(s:Game,a:Args){
  const t=s.voyage!,id=a.area,total=s.growth.clears.length
  if(!isVisitor(id)||!['map','finish','crew'].includes(t.screen)||s.activity.issued||t.suspended||
    total<19||Object.keys(a).length!==3||!Object.hasOwn(a,'action')||!Object.hasOwn(a,'area')||
    !Object.hasOwn(a,'key')||typeof a.key!=='string')return false
  const v=t.homeward??={ports:{},nets:['','']}
  if(!unlocked(v,total,id))return false
  const w=v.wild??={sites:{}},site=w.sites[id],path=site?.path??''
  const now=habitat(id,s.lap??1,path)
  if(now.caught){
    if(a.action!==(w.active??0))return false
    if(a.key==='board'&&w.active!==id)w.active=id
    else if(a.key==='stay'&&w.active===id)delete w.active
    else return false
    return true
  }
  if(a.action!==path.length||(now.ready?a.key!=='*':!now.options.some(k=>String(k)===a.key)))return false
  if(site)site.path+=a.key
  else w.sites[id]={path:a.key,...id===1?{}:{arrival:{...v.ports[gatePort(id)].best!}}}
  return true
}

const shape=(o:object,keys:string[])=>!!o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).every(k=>keys.includes(k))
export function validWild(v:Homeward,total:number,lap:number,proof:(i:number,r:Crossing)=>SeaBoard|undefined,
  depends:(key:number,b:SeaBoard)=>void){
  const w=v.wild
  if(w===undefined)return true
  if(total<19||!shape(w,['sites','active'])||!shape(w.sites,['1','2','3'])||!Object.keys(w.sites).length)return false
  for(const id of species){
    const site=w.sites[id]
    if(site===undefined)continue
    if(!shape(site,['path','photo','arrival'])||!unlocked(v,total,id)||typeof site.path!=='string'||
      !site.path||site.path.length>10||!/^[012]+\*?$/.test(site.path))return false
    let prefix=''
    for(const key of site.path){
      const h=habitat(id,lap,prefix)
      if(h.caught||(h.ready?key!=='*':!h.options.includes(Number(key))))return false
      prefix+=key
    }
    if(id===1){
      if(site.arrival!==undefined)return false
    }else{
      const origin=site.arrival&&proof(gatePort(id),site.arrival)
      if(!origin?.won)return false
      depends(wildKey(id),origin)
    }
    if(site.photo!==undefined){
      const p=site.photo
      if(!shape(p,['i','run'])||!Number.isInteger(p.i)||p.i<0||p.i>10||!bonded(v,id))return false
      const b=proof(p.i,p.run)
      if(!b?.won||b.friend!==id||!b.helped)return false
    }
  }
  return w.active===undefined||isVisitor(w.active)&&bonded(v,w.active)
}
