import {rid} from './v047-fixture.mjs'
export const grant=async(a,pid=a.first,enabled=true,visible=enabled)=>{
  const {roster}=await a.manager.auth('status')
  return a.manager.auth('adventurePermit',{player:pid,enabled,visible,roster})
}
export function wrap(c){
  const call=(op,args={})=>c.adventure(op,{gen:c.ship.ship.honors,...args})
  return {call,c,send:batch=>call('sync',{batch}),desk:()=>call('desk'),
    board:(item=0,kind=0,page=-1)=>call('board',{item,kind,page})}
}
export async function circuit(h,n=10){
  const list=[]
  let a
  for(let i=0;i<n;i++){
    if(i%5===0)a=await h.family()
    const id=i%5?await a.add('家人'+i):a.first
    await grant(a,id)
    const u=wrap(await a.join(id))
    u.send([[rid(),'',0,['pet',i%3,1,-1]]])
    list.push({...u,id,a})
  }
  return list
}
