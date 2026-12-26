import {sail,frontier,skyVersion,type Sky} from '../domain/starlight.ts'

// Opt-in test transport only. No remote URL, player ID or network calls in the game.
// The caller supplies an isolated channel shared by devices for one test participant.
export type Mark={chart:number;path:string}
type Job={op:'save';chart:number;path:string}|{op:'withdraw'|'delete'}
export type Request=Job&{rule:string;base:number}
type Result={status:'ok'|'stale'|'gone'|'invalid';version:number}
type Transport=(r:Request)=>Promise<Result>

// Project an official local record, never an active line, practice or an imported copy.
export function exportMark(s:Sky|undefined,chart:number,origin:'local'|'copy'|'probe'):Mark|undefined{
  if(origin!=='local'||!Number.isSafeInteger(chart)||chart<0)return
  const path=s?.log[chart]
  if(s&&chart<frontier(s)&&path&&sail(chart,path)?.win)return {chart,path}
}
export function outbox(send:Transport,initial=0){
  const queue:Job[]=[]
  let version=initial,busy=false
  const push=(j:Job)=>{
    if(j.op==='save'){
      if(!Number.isSafeInteger(j.chart)||j.chart<0||!sail(j.chart,j.path)?.win)throw Error('invalid mark')
      queue.push({op:'save',chart:j.chart,path:j.path})
    }else if(j.op==='withdraw'||j.op==='delete')queue.push({op:j.op})
    else throw Error('invalid operation')
  }
  return {
    push,get version(){return version},get waiting(){return queue.length},
    cancel(){if(!busy)queue.pop()},
    async flush(){
      if(busy)return 'busy'
      busy=true
      try{
        while(queue.length){
          const ack=await send({...queue[0],base:version,rule:skyVersion})
          if(ack.status!=='ok')return ack.status
          if(ack.version!==version+1)throw Error('invalid reply')
          version=ack.version
          queue.shift()
        }
        return 'ok'
      }finally{busy=false}
    }
  }
}

// Anonymous in-memory endpoint for simulations. A public board would require
// server-issued trials and identity checks. Clients cannot submit scores.
export function testChannel(){
  let version=0,last='',gone=false,mark:Mark|undefined
  const reply=(status:Result['status']):Result=>({status,version})
  const receive=(v:unknown):Result=>{
    if(!v||typeof v!=='object'||Array.isArray(v))return reply('invalid')
    const r=v as Request
    if(r.rule!==skyVersion||!Number.isSafeInteger(r.base)||r.base<0||
       Object.keys(v).sort().join()!==(r.op==='save'?'base,chart,op,path,rule':'base,op,rule'))return reply('invalid')
    if(r.op==='save'){
      if(!Number.isSafeInteger(r.chart)||r.chart<0||typeof r.path!=='string'||!sail(r.chart,r.path)?.win)return reply('invalid')
    }else if(r.op!=='withdraw'&&r.op!=='delete')return reply('invalid')
    const key=JSON.stringify([r.base,r.op,...(r.op==='save'?[r.chart,r.path]:[])])
    if(key===last)return reply('ok')
    if(gone)return reply('gone')
    if(r.base!==version)return reply('stale')
    mark=r.op==='save'?{chart:r.chart,path:r.path}:undefined
    gone=r.op==='delete'
    version++;last=key
    return reply('ok')
  }
  return {receive,read:()=>mark?{...mark,points:sail(mark.chart,mark.path)!.points}:undefined}
}
