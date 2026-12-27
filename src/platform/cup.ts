import {credential,cupRule,round,compare,total,type Row,type Envelope,type Order,type Reply,type Standings} from '../domain/cup.ts'
import {validDate} from '../domain/study.ts'

export type CupPage='setup'|'invite'|'return'|'board'|'race'|'drop'|'erase'|'pending'|'gone'|'expired'|'blocked'|'offline'|'update'
export type CupState={page:CupPage;board?:Standings;pageNo:number;previous?:CupPage}
export type CupLink={entry:()=>CupPage;request:(order:Order)=>Promise<Standings|CupPage>}
type Send=(body:Envelope)=>Promise<Reply>

function validRow(r:Row){
  return r&&/^([珊晨潮星蓝贝][瑚风汐光鲸壳])号\d{3,12}$/.test(r.alias)&&
    Number.isSafeInteger(r.rank)&&r.rank>=0&&Number.isSafeInteger(r.steps)&&r.steps>=0&&r.steps<=24&&
    Array.isArray(r.stars)&&r.stars.length===2&&r.stars.every(n=>Number.isInteger(n)&&n>=0&&n<=3)&&
    (!!total(r)===!!r.rank)
}
function checked(b:Standings){
  if(!b||!validDate(b.day)||!Number.isSafeInteger(b.rev)||b.rev<0||!validRow(b.me)||!Array.isArray(b.rows)||
    b.rows.length>30||b.rows.some((r,i)=>!validRow(r)||!r.rank||i&&compare(b.rows[i-1],r)>0))throw Error('FORMAT')
  if(b.run)round(b.day,b.run)
  return b
}

// One anonymous berth per browser and referee, independent of profiles, copies and laps.
// A queued withdrawal blocks every other operation, even after a reload.
export function cupClient(room:string,send:Send,storage:()=>Storage):CupLink{
  const key='mist-tide-'+room
  let active=''
  function stored(){
    const value=storage().getItem(key)??''
    if(value&&!credential(value)&&!(value.startsWith('!')&&credential(value.slice(1))))throw Error('STORAGE')
    return value
  }
  function set(value:string){
    if(stored()!==active)throw Error('CHANGED')
    if(value)storage().setItem(key,value)
    else storage().removeItem(key)
    if(stored()!==value)throw Error('STORAGE')
    active=value
  }
  function entry():CupPage{
    try{
      active=stored()
      return active.startsWith('!')?'pending':active?'return':'invite'
    }catch{return 'blocked'}
  }
  async function request(order:Order):Promise<Standings|CupPage>{
    const erase=order.op==='forget',join=order.op==='join'
    try{
      if(stored()!==active)return 'expired'
      if(active.startsWith('!')&&!erase)return 'pending'
      if(join===!!active)return 'expired'
      if(join){
        const probe=key+'-test'
        storage().setItem(probe,'1')
        if(storage().getItem(probe)!=='1')return 'blocked'
        storage().removeItem(probe)
      }
      if(erase&&!active.startsWith('!'))set('!'+active)
    }catch{return 'blocked'}
    const captured=active
    let result:Reply
    try{
      result=await send({...order,rule:cupRule,room,...join?{}:{token:active.replace(/^!/,'')}})
    }catch(err){
      if(erase)return 'pending'
      if(err instanceof Error&&err.message==='IDENTITY'){
        try{if(active===captured&&stored()===active)set('')}catch{return 'blocked'}
        return 'expired'
      }
      if(err instanceof Error&&err.message==='RULE')return 'update'
      return join?'invite':'offline'
    }
    try{
      if(active!==captured||stored()!==captured)return 'expired'
      if(erase){
        if(!('erased' in result)||result.erased!==true)return 'pending'
        set('')
        return 'gone'
      }
      if(!('board' in result))return join?'invite':'offline'
      const board=checked(result.board)
      if(join){
        if(!result.token||!credential(result.token))return 'blocked'
        set(result.token)
      }
      return board
    }catch{return erase?'pending':join?'blocked':'offline'}
  }
  return {entry,request}
}

export function browserCup(room:string){
  return cupClient(room,async data=>{
    const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),5000)
    try{
      const r=await fetch('/api/cup',{method:'POST',headers:{'Content-Type':'application/json'},redirect:'error',
        credentials:'omit',referrerPolicy:'no-referrer',body:JSON.stringify(data),signal:controller.signal})
      if(!r.ok)throw Error(r.status===401?'IDENTITY':r.status===412?'RULE':'RETRY')
      return await r.json()
    }finally{clearTimeout(timer)}
  },()=>window.localStorage)
}
