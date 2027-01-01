import type {Copy} from './archive.ts'
import {firstSave,pack,unpack,checked,type Saves,type Snapshot} from './save.ts'
import {lapSuffix} from '../domain/model.ts'
import {courses} from '../domain/content.ts'

type Pair={current:Snapshot;previous?:Snapshot;owner:string;epoch:number}
export async function indexed(space='',allowed=()=>true,honor?:import('./honors.js').Honors):Promise<Saves>{
  const guard=()=>{if(!allowed())throw Error('STALE_WRITER')}
  guard()
  const connect=()=>new Promise<IDBDatabase>((resolve,reject)=>{
    const req=indexedDB.open('mist-harbor-demo-v1'+space,1)
    let blocked=false
    const timer=setTimeout(()=>{blocked=true;reject(Error('BLOCKED'))},12000)
    req.onupgradeneeded=()=>req.result.createObjectStore('bridge')
    req.onsuccess=()=>{
      clearTimeout(timer)
      const conn=req.result
      if(blocked){conn.close();return}
      conn.onversionchange=()=>conn.close()
      resolve(conn)
    }
    req.onerror=()=>{clearTimeout(timer);reject(req.error)}
    req.onblocked=()=>{clearTimeout(timer);blocked=true;reject(new Error('BLOCKED'))}
  })
  let db=await connect(),opening:Promise<IDBDatabase>|undefined
  // A suspended browser may have discarded its IDB connection. Retry only
  // transaction creation. Never replay an action after the first request.
  async function begin<T>(mode:IDBTransactionMode,run:(tx:IDBTransaction,ok:(v:T)=>void,no:(e:unknown)=>void)=>void):Promise<T>{
    guard()
    let tx:IDBTransaction
    try{tx=db.transaction('bridge',mode)}catch(e){
      if((e as Error).name!=='InvalidStateError')throw e
      opening??=connect().finally(()=>{opening=undefined})
      db=await opening
      guard()
      tx=db.transaction('bridge',mode)
    }
    return new Promise<T>((resolve,reject)=>{
      tx.onabort=()=>reject(tx.error??Error('SAVE_FAILED'))
      try{run(tx,resolve,reject)}catch(e){try{tx.abort()}catch{}reject(e)}
    })
  }
  const owner=Date.now()+'-'+Math.random().toString(36).slice(2)
  const ch=typeof BroadcastChannel==='function'?new BroadcastChannel('mist-bridge-owner-v1'+space):null
  const namespace=courses.length?'personal-v1/':''
  let prefix='',active:string|undefined
  if(ch)ch.onmessage=({data})=>{
    if(data?.probe===owner && data.mode===active) ch.postMessage({alive:owner})
  }
  function online(id:string,mode:string):Promise<boolean>{
    if(!ch || id===owner)return Promise.resolve(false)
    return new Promise(resolve=>{
      const ack=(e:MessageEvent)=>{if(e.data?.alive===id)finish(true)}
      const finish=(live:boolean)=>{clearTimeout(timeout);ch.removeEventListener('message',ack);resolve(live)}
      const timeout=setTimeout(()=>finish(false),160)
      ch.addEventListener('message',ack)
      ch.postMessage({probe:id,mode})
    })
  }
  function transact<T>(mode:string,fn:(data:Pair|undefined,put:(p:Pair)=>void,table:IDBObjectStore)=>T):Promise<T>{
    return begin<T>('readwrite',(tx,resolve,reject)=>{
      const store=tx.objectStore('bridge'),key=courses.length?'personal-v1/'+mode:mode,req=store.get(key)
      let result:T
      req.onsuccess=()=>{
        try{guard();result=fn(req.result,(p)=>store.put(p,key),store)}
        catch(e){tx.abort();reject(e)}
      }
      tx.oncomplete=()=>resolve(result)
      tx.onabort=()=>reject(tx.error??new Error('SAVE_FAILED'))
    })
  }
  return {
    async copies(mode){
      guard()
      return begin<Copy[]>('readonly',(tx,resolve,reject)=>{
        const req=tx.objectStore('bridge').get(namespace+'copies/'+mode)
        req.onsuccess=()=>{
          try{guard();resolve(req.result??[])}catch(e){reject(e)}
        }
        req.onerror=()=>reject(req.error)
      })
    },
    async addCopy(game){
      const current=pack(game),mode=game.mode
      return begin<Copy>('readwrite',(tx,resolve,reject)=>{
        const store=tx.objectStore('bridge')
        const k=namespace+'copies/'+mode,req=store.get(k)
        let row:Copy
        req.onsuccess=()=>{
          try{
            guard()
            const rows:Copy[]=req.result??[],id=rows.length+1
            row={id,day:game.day,lap:game.lap??1,clears:game.growth.clears.length}
            // add, never put. Both writes share the transaction.
            store.add({current,owner:'',epoch:0},namespace+'copy-'+id+'/'+mode+lapSuffix(row.lap))
            store.put([...rows,row],k)
          }catch(e){
            try{tx.abort()}catch{/* already aborted */}
            reject(e)
          }
        }
        tx.oncomplete=()=>resolve(row)
        tx.onabort=()=>reject(tx.error??Error('SAVE_FAILED'))
      })
    },
    async open(mode,day,force=false,lap=1,fresh,copy=0){
      if(!Number.isSafeInteger(copy)||copy<0)throw Error('MODE')
      const slot=copy?'copy-'+copy+'/':''
      const key=slot+mode+lapSuffix(lap)
      const last=await transact(key,r=>{
        if(r!==undefined&&(!r||typeof r.owner!=='string'))throw Error('BAD_SAVE')
        return r?.owner
      })
      const live=last && !force && await online(last,key)
      if(copy&&last===undefined&&!fresh)throw Error('MISSING_COPY')
      const seed=!copy&&lap===1&&courses.length&&!last?await begin<Pair|undefined>('readonly',(tx,resolve,reject)=>{
        const req=tx.objectStore('bridge').get(mode)
        req.onsuccess=()=>resolve(req.result)
        req.onerror=()=>reject(req.error)
      }):undefined
      const result=await transact(key,(r,put)=>{
        const src=r===undefined?seed:r
        if(src!==undefined&&(!src||!Number.isSafeInteger(src.epoch)||src.epoch<0||src.epoch>=Number.MAX_SAFE_INTEGER))throw Error('BAD_SAVE')
        const inSlot=(raw?:Snapshot)=>{
          const saved=unpack(raw,mode)
          return saved&&(saved.lap??1)===lap?saved:null
        }
        const curr=inSlot(src?.current)
        const game=src?curr??inSlot(src.previous):firstSave(mode,day,lap,fresh)
        if(!game)throw new Error('BAD_SAVE')
        if(r && !force && (live || (r.owner!==last && r.owner!==owner)))return {game,readonly:true}
        game.writerEpoch=(src?.epoch??0)+1
        // Keep the verified fallback until a new move commits, even after an interrupted reopen.
        put({owner,current:pack(game),previous:src?.previous,epoch:game.writerEpoch})
        return {game,readonly:false,recovered:!!src&&!curr}
      })
      prefix=slot
      active=result.readonly?undefined:key
      return result
    },
    async write(s){
      await transact(prefix+s.mode+lapSuffix(s.lap),(r,put,table)=>{
        if(!r||r.owner!==owner||r.epoch!==s.writerEpoch||active!==prefix+s.mode+lapSuffix(s.lap))throw new Error('STALE_WRITER')
        const prev=unpack(r.current,s.mode),action=checked(prev,s)
        if(prev)honor?.stage(table,prev,s)
        put({owner,current:pack(s),previous:action==='reset'?undefined:r.current,epoch:r.epoch})
      })
    }
  }
}
