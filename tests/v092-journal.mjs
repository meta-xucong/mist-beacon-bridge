import {build} from 'esbuild'
import {launch} from './browser.mjs'
import assert from 'node:assert/strict'
// Real IndexedDB and the shipped account storage module, with controlled
// acknowledgements. No production service, real browser profile or real id.
const js=(await build({entryPoints:['src/accounts/depot.js'],bundle:true,platform:'browser',format:'iife',globalName:'Depot',write:false})).outputFiles[0].text
const b=await launch()
try{
 const p=await b.newPage()
 await p.route('**/*',r=>r.fulfill({contentType:'text/html',body:'<title>Isolated</title>'}))
 await p.goto('https://local.test/')
 await p.addScriptTag({content:js})
 const result=await p.evaluate(async()=>{
   const {journal,nonce,stamp,readSlot,editSlot,allSlots,rememberPass,offlinePass,needsAttention,decode}=Depot
   const ship={id:nonce(),cloud:true},session={ship,remember:true,until:Date.now()+4000000}
   const pid=ship.id,a=nonce(),other=nonce()
   const seed={id:a,owner:'old',fork:nonce(),rev:6,term:1,mode:'island',save:{sum:5},catalog:'book',pending:[]}
   const tools={read:()=>({mode:'island'}),catalog:()=>'book'}
   const assert=(v,msg)=>{if(!v)throw Error(msg)}
   const expect=async(fn,msg)=>{let error;try{await fn()}catch(e){error=e.message};assert(error===msg,'expected '+msg+' got '+error)}
   const copy=async v=>editSlot(pid,a,()=>v)
   const results=[]
   rememberPass(session,a)
   assert(offlinePass().slot===a,'pass')
   const key='mist-v46-offline',pass=offlinePass()
   for(const data of [{at:Date.now()+36000},{until:Date.now()-2},{until:'123'},{at:null},{until:pass.at+86400001}]){
     localStorage.setItem(key,JSON.stringify({...pass,...data}));assert(!offlinePass(),'bad clock')
   }
   results.push('badge and clock')
   await editSlot(pid,other,()=>({...seed,id:other}))
   for(const bad of [{...seed,id:other},{...seed,pending:null},{...seed,pending:[{}]},{...seed,pending:[{rid:nonce(),move:{kind:'turn'},sum:2}]}]){
     await copy(bad)
     const row=(await allSlots(pid)).find(r=>r.id===a)
     assert(needsAttention(row),'lost queue')
     await expect(()=>decode(tools,row),'BAD_SAVE')
     assert((await readSlot(pid,other)).id===other,'wrong sibling')
     assert(!await readSlot(nonce(),a),'wrong player')
   }
   results.push('bad key, queue, checksum and sibling isolation')
   const first=await copy(seed),events=[]
   const opts={session,id:a,tools,expected:first,allowed:()=>true,api:async()=>{throw Error('unexpected')},
     changed:code=>events.push(code),disconnect:code=>events.push(code),report:v=>events.push(v)}
   await editSlot(pid,a,d=>({...d,owner:'different'}))
   await expect(()=>journal(opts),'CHANGED')
   assert((await readSlot(pid,a)).owner==='different','stale card')
   results.push('stale card')
   const draft=await copy({...seed,pending:[{rid:nonce(),sum:5,move:{kind:'turn'}}]})
   let release,opened
   const opening=new Promise(resolve=>opened=resolve)
   const cloud=await journal({...opts,expected:draft,api:async(op,args)=>{
     if(op==='receipt')return {rev:7}
     if(op==='open'){
       opened()
       await new Promise(r=>release=r)
       return {rev:7,term:2}
     }
     throw Error(op)
   }})
   const resume=cloud.resume()
   await opening
   cloud.offline()
   release()
   await resume
   assert(cloud.away&&!events.includes('synced'),'stale network callback')
   const applied=await readSlot(pid,a)
   assert(!applied.pending.length&&applied.rev===7&&applied.save.sum===5,'ack')
   results.push('one receipt and delayed resume after second disconnect')
   let finish,waiting
   const ready=new Promise(r=>waiting=r)
   const old=await journal({...opts,expected:await copy(draft),api:async(op)=>{
     if(op==='receipt'){
       waiting()
       return new Promise(resolve=>finish=resolve)
     }
     throw Error(op)
   }})
   const paused=old.resume()
   await ready
   const newer=await editSlot(pid,a,d=>({...d,owner:nonce()}))
   finish({rev:7})
   await paused
   const after=await readSlot(pid,a)
   assert(stamp(after)===stamp(newer)&&after.pending.length===1&&events.includes('STALE_WRITER'),'stale receipt')
   results.push('takeover cannot clear a newer local queue')
   for(const hold of ['receipt','push','beat','open']){
     const queued=['receipt','push'].includes(hold)
     const row=await copy(queued?draft:seed)
     const claim=['push','beat'].includes(hold)?{body:'one',rev:6,term:1}:undefined
     let stop,go
     const started=new Promise(ok=>go=ok)
     const list=[]
     const m=await journal({...opts,tools:{...tools,inspect:()=>({mode:'island'}),pack:()=>seed.save},
       expected:row,claim,report:s=>list.push(s),changed:s=>list.push(s),disconnect:s=>list.push(s),
       api:async(op)=>{
         if(op!==hold)throw Error('unexpected '+op)
         go()
         await new Promise(r=>stop=r)
         return {rev:queued?7:6,term:hold==='open'?2:1}
       }})
     const running=claim?m.sync():m.resume()
     await started
     m.offline()
     stop()
     await running
     const now=await readSlot(pid,a)
     assert(now.term===1&&now.rev===6&&now.pending.length===Number(queued),'late '+hold)
     assert(list.join()==='local'&&m.away,'bad status '+hold)
     results.push('discard stale '+hold+' across disconnect')
   }
   return results
 })
 assert.equal(result.length,9)
 for(const name of result)console.log('PASS',name)
}finally{await b.close()}
