import {scaleBook} from './scales.ts'
import {decoration} from './content.ts'
import type {Game} from './model.ts'

const matching=[
  ['fern','蕨羽燕尾'],['acorn','松果铃'],['fin','飞鱼燕尾'],['drop','水滴坠'],
  ['dawn','晨霞燕尾'],['ruby','熔岩晶'],['veil','极光燕尾'],['comet','星轨环']
]
export const wardrobe=[...decoration,...matching.map(([id,name],i)=>({...decoration[i],id,name})),
  {id:'whale',name:'星鲸帆',area:0,slot:2,price:75}]
export const outfit=(id:string)=>wardrobe.find(k=>k.id===id)
export const priceOf=(s:Game,key:string)=>key==='whale'?scaleBook(s).price:outfit(key)!.price
export const guideItem=(id:string):id is 'flag'|'star'=>id==='flag'||id==='star'
export function dressed(s:Game){
  // Early saves have only a purchase order. The latest purchase in each slot wins.
  const order=s.voyage?.wear??s.growth.purchased
  return order.filter((k,i)=>!order.slice(i+1).some(x=>outfit(x)?.slot===outfit(k)?.slot))
}
export function pilot(wear:string[],guide?:string){
  return guide&&guideItem(guide)&&wear.includes(guide)?guide:wear.find(guideItem)
}
export function tailor(s:Game,type:'buy'|'equip'|'refund'|'conduct',key?:string){
  const t=s.voyage!,g=s.growth,item=key&&outfit(key)
  if(!item||t.screen!=='shop'||t.suspended||g.clears.length<(item.area+1)*6)return false
  const cost=priceOf(s,item.id),worn=dressed(s),have=g.purchased.includes(item.id)
  if(type==='conduct'){
    if(!guideItem(item.id)||!worn.includes(item.id)||pilot(worn,t.guide)===key)return false
    t.guide=item.id
    return true
  }
  if(type==='refund'){
    if(!have)return false
    g.purchased=g.purchased.filter(k=>k!==item.id)
    g.shells+=cost
    t.wear=worn.filter(k=>k!==item.id)
  }else{
    if(type==='buy'){
      if(have||g.shells<cost)return false
      g.purchased.push(item.id)
      g.shells-=cost
    }else if(!have||worn.includes(item.id))return false
    t.wear=[...worn.filter(k=>outfit(k)!.slot!==item.slot),item.id]
    if(guideItem(item.id))t.guide=item.id
  }
  t.guide=pilot(t.wear,t.guide)
  if(!t.guide)delete t.guide
  return true
}
