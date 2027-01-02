// Slot data and the unsent command log live in the SAME record as the current snapshot.
// Changing players also changes the database. A late callback must still own that exact record.
import {validId} from '../domain/identity.mjs'

export const nonce=()=>Array.from(crypto.getRandomValues(new Uint8Array(16)),v=>v.toString(16).padStart(2,'0')).join('')
const prefix='personal-v1/sail/'
const store='bridge'
const badge='mist-v46-offline'
const hours=86400000
export function forgetPass(){
  try{localStorage.removeItem(badge)}catch{}
}
export function rememberPass(session,slot){
  if(!session.remember||session.cold)return
  const now=Date.now()
  try{localStorage.setItem(badge,JSON.stringify({ship:session.ship,slot,at:now,until:Math.min(session.until,now+hours)}))}catch{}
}
export function offlinePass(){
  try{
    const p=JSON.parse(localStorage.getItem(badge))
    const now=Date.now()
    if(validId(p?.ship?.id)&&(p.ship.cloud?validId(p.slot):p.slot===null)&&
      Number.isSafeInteger(p.at)&&Number.isSafeInteger(p.until)&&p.at<=now&&p.until>now&&p.until-p.at<=hours)
      return {...p,cold:true,role:'player',tag:'offline',remember:true}
  }catch{}
}
export async function cacheShell(){
  if(!navigator.serviceWorker)return false
  try{
    const pier=new URL('./',location.href)
    const worker=new URL('sail-worker.js',pier)
    if(document.documentElement.dataset.art==='small')worker.searchParams.set('art','small')
    await navigator.serviceWorker.register(worker,{scope:pier.pathname,updateViaCache:'none'})
    return await Promise.race([navigator.serviceWorker.ready.then(()=>true),new Promise(done=>setTimeout(()=>done(false),10000))])
  }catch{return false}
}
export function ensure(v,key='CHANGED'){if(!v)throw Error(key)}
function database(pid){
  ensure(pid===''||validId(pid))
  return new Promise((ok,no)=>{
    const r=indexedDB.open('mist-harbor-demo-v1'+(pid?'-ship-'+pid:''),1)
    r.onupgradeneeded=()=>r.result.createObjectStore(store)
    let failed=false
    const timer=setTimeout(()=>{failed=true;no(Error('STORAGE'))},12000)
    r.onsuccess=()=>{
      clearTimeout(timer)
      if(failed){r.result.close();return}
      r.result.onversionchange=()=>r.result.close()
      ok(r.result)
    }
    r.onerror=r.onblocked=()=>{clearTimeout(timer);failed=true;no(Error('STORAGE'))}
  })
}
async function records(pid,action){
  const db=await database(pid)
  try{
    return await new Promise((ok,no)=>{
      const tx=db.transaction(store,'readwrite'),table=tx.objectStore(store)
      let out
      tx.oncomplete=()=>ok(out)
      tx.onabort=()=>no(Error('STORAGE'))
      const run=(req,fn)=>{
        req.onsuccess=()=>{
          try{out=fn(req.result,table)}
          catch(e){tx.abort();no(e)}
        }
      }
      action(table,run)
    })
  }finally{db.close()}
}
const key=id=>{ensure(validId(id));return prefix+id}
// Preserve a damaged row under its actual key. A corrupt id in its body
// must never direct a read or a discard to a different slot.
function atSlot(id,r){
  if(r===undefined)return
  return r?.id===id&&Array.isArray(r.pending)?r:{id,damaged:true,raw:r}
}
export const readSlot=(pid,id)=>records(pid,(t,run)=>run(t.get(key(id)),x=>atSlot(id,x)))
export const allSlots=pid=>records(pid,(t,run)=>{
  const range=IDBKeyRange.bound(prefix,prefix+'\uffff')
  const keys=t.getAllKeys(range)
  run(t.getAll(range),rows=>rows.map((r,i)=>atSlot(keys.result[i].slice(prefix.length),r)))
})
export const editSlot=(pid,id,fn)=>records(pid,(t,run)=>run(t.get(key(id)),(old,table)=>{
  const r=fn(atSlot(id,old),table)
  if(r===null)table.delete(key(id))
  else table.put(r,key(id))
  return r
}))
export const stamp=r=>r?.damaged?'damaged/'+JSON.stringify(r.raw):
  r?[r.id,r.owner,r.rev,r.term,r.fork,r.pending?.length,r.pending?.[0]?.rid,r.save?.sum].join('/'):''
export const needsAttention=r=>!!r&&(r.damaged||!Array.isArray(r.pending)||r.pending.length>0)
export async function oldShips(pid,tools){
  const list=[]
  await records(pid,(t,run)=>run(t.getAllKeys(),keys=>{
    for(const k of keys){
      const m=/^personal-v1\/(?:copy-(\d+)\/)?(island|pinyin)(?:\/lap-\d+)?$/.exec(k)
      if(!m)continue
      run(t.get(k),r=>{
        const g=tools.read(r?.current,m[2])||tools.read(r?.previous,m[2])
        if(g)list.push({game:g,copy:m[1],source:pid?'我的本机':'本机访客'})
      })
    }
  }))
  return list.sort((a,b)=>b.game.day.localeCompare(a.game.day)||b.game.rev-a.game.rev)
}
export function decode(tools,r){
  ensure(validId(r?.id)&&!r.damaged&&Number.isSafeInteger(r.rev)&&r.rev>=0&&
    Number.isSafeInteger(r.term)&&r.term>=0&&Array.isArray(r.pending),'BAD_SAVE')
  const g=tools.read(r.save,r.mode)
  ensure(g&&r.catalog===tools.catalog()&&(!r.pending.length||
    validId(r.fork)&&r.pending.at(-1)?.sum===r.save.sum&&r.pending.every(q=>
      validId(q?.rid)&&Number.isSafeInteger(q.sum)&&typeof q.move?.kind==='string')),'BAD_SAVE')
  return g
}
// The first operation may already have committed when its HTTP response was lost.
export async function acknowledge(pid,record,api,allowed){
  if(!record?.pending?.length)return record
  const rid=record.pending[0].rid
  const ack=await api('receipt',{slot:record.id,rid})
  if(!ack.rev)return record
  return editSlot(pid,record.id,r=>{
    ensure(allowed()&&stamp(r)===stamp(record)&&ack.rev===r.rev+1)
    r.pending.shift()
    r.rev=ack.rev
    return r
  })
}
export async function journal({session,id,expected,claim,tools,api,allowed,changed,disconnect,report}){
  const pid=session.ship.id,owner=nonce()
  const first=claim?tools.inspect(claim.body):undefined
  const local=await editSlot(pid,id,old=>{
    ensure(allowed()&&stamp(old)===stamp(expected))
    if(!claim||needsAttention(old)){
      decode(tools,old)
      if(claim){
        ensure(old.rev===claim.rev)
        old.term=claim.term
      }
      old.owner=owner
      return old
    }
    return {id,owner,mode:first.mode,save:tools.pack(first),catalog:tools.catalog(),pending:[],rev:claim.rev,term:claim.term}
  })
  const start=decode(tools,local)
  let live=true,away=!claim,pumping,again=false,until=0,connection=0
  const current=r=>live&&allowed()&&r?.owner===owner
  const check=r=>ensure(current(r),'STALE_WRITER')
  const valid=ticket=>live&&allowed()&&ticket===connection
  async function drain(ticket){
    while(valid(ticket)&&!away){
      const r=await readSlot(pid,id)
      if(!valid(ticket))return
      check(r)
      const step=r.pending[0]
      if(!step){
        if(Date.now()>=until){
          const ack=await api('beat',{slot:id,term:r.term})
          if(!valid(ticket))return
          ensure(ack.rev===r.rev&&ack.term===r.term)
          until=Date.now()+20000
        }
        if(!again&&!away&&live&&allowed())report('synced')
        return
      }
      const result=await api('push',{slot:id,base:r.rev,term:r.term,...step})
      if(!valid(ticket))return
      await editSlot(pid,id,now=>{
        ensure(valid(ticket))
        check(now)
        ensure(now.rev===r.rev&&now.term===r.term&&now.pending[0]?.rid===step.rid&&result.rev===now.rev+1&&result.term===now.term)
        now.pending.shift()
        now.rev=result.rev
        return now
      })
      if(valid(ticket))until=Date.now()+20000
    }
  }
  function fail(e){
    if(!live||!allowed())return
    if(['OFFLINE','SERVICE','RATE','LEASE'].includes(e.message)){
      away=true
      report('local')
      disconnect(e.message)
    }else{
      live=false
      changed(e.message)
    }
  }
  function sync(){
    if(away||!live)return
    if(pumping){again=true;return pumping}
    const ticket=connection
    pumping=drain(ticket).catch(e=>{if(valid(ticket))fail(e)}).finally(()=>{
      pumping=undefined
      if(again){again=false;void sync()}
    })
    return pumping
  }
  async function resume(){
    if(!live||!away||!allowed())return
    const ticket=connection
    while(pumping&&valid(ticket))await pumping
    if(!valid(ticket)||!away)return
    pumping=(async()=>{
      let r=await readSlot(pid,id)
      if(!valid(ticket))return
      check(r)
      // Don't alter a local pending revision while an action is still being saved.
      if(r.pending.length){
        const rid=r.pending[0].rid
        const answer=await api('receipt',{slot:id,rid})
        if(!valid(ticket))return
        if(answer.rev)r=await editSlot(pid,id,now=>{
          ensure(valid(ticket))
          check(now)
          ensure(now.pending[0]?.rid===rid&&now.rev+1===answer.rev)
          now.pending.shift();now.rev=answer.rev
          return now
        })
      }
      if(ticket!==connection||!live||!allowed())return
      const result=await api('open',{slot:id,term:r.term,base:r.rev,take:false})
      if(!valid(ticket))return
      await editSlot(pid,id,now=>{
        ensure(valid(ticket))
        check(now)
        ensure(now.rev===result.rev&&now.term===r.term&&Number.isSafeInteger(result.term)&&result.term>=r.term)
        now.term=result.term
        return now
      })
      if(ticket!==connection||!live||!allowed())return
      away=false
      until=Date.now()+20000
    })().catch(e=>{if(valid(ticket))fail(e)}).finally(()=>{pumping=undefined;void sync()})
    await pumping
  }
  const cloud={slot:id,mode:start.mode,lap:start.lap||1,store:{
    async open(mode,_day,_force,lap,seed){
      ensure(mode===cloud.mode)
      if(seed&&lap===cloud.lap+1){
        await cloud.store.write(seed,{kind:'lap',day:seed.day})
        cloud.lap=lap
      }
      ensure(lap===cloud.lap)
      const r=await readSlot(pid,id)
      check(r)
      return {game:decode(tools,r),readonly:false}
    },
    async write(game,move){
      const save=tools.pack(game),rid=nonce()
      ensure(move&&game.mode===cloud.mode)
      if(save.body.length>5000000)tools.archive(game)
      await editSlot(pid,id,(r,table)=>{
        check(r)
        const before=decode(tools,r)
        ensure(move.kind==='lap'?(game.lap===(before.lap||1)+1&&game.rev===0):
          (game.lap===before.lap&&game.rev===before.rev+1&&game.writerEpoch===before.writerEpoch),'STALE_WRITER')
        cloud.honor?.stage(table,before,game)
        // A fork retries the same payload until this branch actually moves again.
        r.fork=nonce()
        r.pending.push({move,rid,sum:save.sum})
        r.save=save
        return r
      })
      report(away?'local':'sending')
      void sync()
    }
  },sync,resume,get away(){return away},
  pause(){connection++;away=true;again=false},
  offline(){cloud.pause();report('local')},
  async leave(){
    await Promise.race([sync()||Promise.resolve(),new Promise(done=>setTimeout(done,2200))])
    if(!away&&live&&allowed()){
      const r=await readSlot(pid,id)
      if(current(r)&&!r.pending.length)await api('release',{slot:id,term:r.term}).catch(()=>{})
    }
    live=false
  }}
  return cloud
}
