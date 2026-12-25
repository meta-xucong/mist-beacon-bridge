import {firstSave,pack,unpack,checked,type Saves,type Snapshot} from './save.ts'
import {lapSuffix} from '../domain/model.ts'
import {courses} from '../domain/content.ts'

type Pair={current:Snapshot;previous?:Snapshot;owner:string;epoch:number}
export async function indexed():Promise<Saves>{
  const db=await new Promise<IDBDatabase>((resolve,reject)=>{
    const req=indexedDB.open('mist-harbor-demo-v1',1)
    req.onupgradeneeded=()=>req.result.createObjectStore('bridge')
    req.onsuccess=()=>resolve(req.result)
    req.onerror=()=>reject(req.error)
    req.onblocked=()=>reject(new Error('BLOCKED'))
  })
  const owner=Date.now()+'-'+Math.random().toString(36).slice(2)
  const ch=typeof BroadcastChannel==='function'?new BroadcastChannel('mist-bridge-owner-v1'):null
  let active:string|undefined
  if(ch)ch.onmessage=({data})=>{
    if(data.probe===owner && data.mode===active) ch.postMessage({alive:owner})
  }
  function online(id:string,mode:string):Promise<boolean>{
    if(!ch || id===owner)return Promise.resolve(false)
    return new Promise(resolve=>{
      const ack=(e:MessageEvent)=>{if(e.data.alive===id)finish(true)}
      const finish=(live:boolean)=>{clearTimeout(timeout);ch.removeEventListener('message',ack);resolve(live)}
      const timeout=setTimeout(()=>finish(false),160)
      ch.addEventListener('message',ack)
      ch.postMessage({probe:id,mode})
    })
  }
  function transact<T>(mode:string,fn:(data:Pair|undefined,put:(p:Pair)=>void)=>T):Promise<T>{
    return new Promise((resolve,reject)=>{
      const tx=db.transaction('bridge','readwrite')
      const store=tx.objectStore('bridge'),key=courses.length?'personal-v1/'+mode:mode,req=store.get(key)
      let result:T
      req.onsuccess=()=>{
        try{result=fn(req.result,(p)=>store.put(p,key))}
        catch(e){tx.abort();reject(e)}
      }
      tx.oncomplete=()=>resolve(result)
      tx.onabort=()=>reject(tx.error??new Error('SAVE_FAILED'))
    })
  }
  return {
    async open(mode,day,force=false,lap=1,fresh){
      const key=mode+lapSuffix(lap)
      const last=await transact(key,r=>r?.owner)
      const live=last && !force && await online(last,key)
      const seed=lap===1&&courses.length&&!last?await new Promise<Pair|undefined>((resolve,reject)=>{
        const req=db.transaction('bridge').objectStore('bridge').get(mode)
        req.onsuccess=()=>resolve(req.result)
        req.onerror=()=>reject(req.error)
      }):undefined
      const result=await transact(key,(r,put)=>{
        const src=r??seed,curr=unpack(src?.current,mode)
        const game=src?curr??unpack(src.previous,mode):firstSave(mode,day,lap,fresh)
        if(!game||(game.lap??1)!==lap)throw new Error('BAD_SAVE')
        if(r && !force && (live || (r.owner!==last && r.owner!==owner)))return {game,readonly:true}
        game.writerEpoch=(src?.epoch??0)+1
        put({owner,current:pack(game),previous:curr?r?.previous:undefined,epoch:game.writerEpoch})
        return {game,readonly:false,recovered:!!src&&!curr}
      })
      active=result.readonly?undefined:key
      return result
    },
    async write(s){
      await transact(s.mode+lapSuffix(s.lap),(r,put)=>{
        if(!r || r.owner!==owner)throw new Error('STALE_WRITER')
        const action=checked(unpack(r.current,s.mode),s)
        put({owner,current:pack(s),previous:action==='reset'?undefined:r.current,epoch:r.epoch})
      })
    }
  }
}
