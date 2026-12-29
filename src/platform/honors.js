import {milestones,localLegacy,marks,total,combine,calendar,tier,honorRule,lasting,titles} from '../domain/achievements.ts'
import {passage} from '../domain/seas.ts'
import {honorPanel} from './honorPanel.js'

const key='honors/v1'
const id=()=>Array.from(crypto.getRandomValues(new Uint8Array(16)),n=>n.toString(16).padStart(2,'0')).join('')
const empty=()=>({known:{},witness:{},queue:[],wear:-1,peak:-1,windows:[],seen:{}})
function update(space,fn){
  return new Promise((resolve,reject)=>{
    const req=indexedDB.open('mist-harbor-demo-v1'+space,1)
    req.onupgradeneeded=()=>req.result.createObjectStore('bridge')
    req.onerror=req.onblocked=()=>reject(Error('STORAGE'))
    req.onsuccess=()=>{
      const db=req.result,tx=db.transaction('bridge','readwrite'),table=tx.objectStore('bridge')
      let out
      tx.oncomplete=()=>{db.close();resolve(out)}
      tx.onabort=()=>{db.close();reject(Error('STORAGE'))}
      const read=table.get(key)
      read.onsuccess=()=>{
        try{out=read.result||empty();if(fn(out)!==false)table.put(out,key)}
        catch{tx.abort()}
      }
    }
  })
}
function season(d,now){
  d.windows=calendar(now).map((p,i)=>d.windows[i]?.start===p.start?d.windows[i]:
    {...p,active:false,marks:i?{}:{...d.known}})
}
function flash(items,quiet){
  const index=items.findIndex(n=>n>0)
  if(index<0)return
  document.querySelector('.honor-flash')?.remove()
  const el=document.createElement('div')
  el.setAttribute('role','status')
  el.className='honor-flash'
  el.style.cssText='position:fixed;top:max(8px,env(safe-area-inset-top));left:50%;transform:translateX(-50%);z-index:16;padding:7px 16px;border:1px solid #ffe184;border-radius:24px;background:#072b42ed;color:#ffdf86;font:bold 15px sans-serif;pointer-events:none;white-space:nowrap'
  const gains=items.filter(n=>n>0)
  el.textContent='✦ '+(gains.length===1?titles[index]+'分':'冒险分')+' ＋'+gains.reduce((a,n)=>a+n,0)
  // Narrate the score without covering the title or the pet's victory.
  if(quiet)el.style.clipPath='inset(50%)'
  document.body.append(el)
  if(!quiet&&!matchMedia('(prefers-reduced-motion: reduce)').matches)el.animate([{opacity:0,marginTop:'12px'},{opacity:1,marginTop:'0',offset:.22},{opacity:1,offset:.78},{opacity:0}],1500)
  setTimeout(()=>el.remove(),1500)
}

// The outbox is written in the very transaction that commits the adventure. Replies modify
// only acknowledged ids and never put an earlier copy of the save back into the database.
export function createHonors(images,space,session=()=>({}),post,alive=()=>true){
  const generation=()=>session().ship?.honors||''
  let db=empty(),away=false,stopped=false,playing,listen=()=>{},timer,job,retry=1000,offset=0,skew=false
  let board,epoch=0,pending
  const now=()=>Date.now()+offset
  const active=()=>!stopped&&alive()
  const channel=()=>!!(generation()&&post)
  const remote=()=>channel()&&db.gen===generation()?db.remote:undefined
  const wear=()=>remote()?.wear??(channel()?-1:db.wear)
  const panel=honorPanel(images,{state,load,action,go:i=>playing?.(i),retry:()=>connect()})
  function state(){
    season(db,now())
    const view=remote()
    return {enabled:channel(),view,wear:wear(),away,board,busy:!!job,playing:!!playing,game:pending,
      windows:view?.windows??db.windows.map(w=>({...w,...total(w.marks)})),
      localMarks:db.windows[0].marks,local:total(db.windows[0].marks),peak:view?.badge??db.peak,queued:db.queue.length,skew}
  }
  function adopt(d){
    if(!active())return
    db=d
    listen(wear())
    panel.refresh()
  }
  function align(d){
    if(d.gen!==generation()){
      board=undefined;epoch++
      d.queue=[];d.remote=undefined;d.gen=generation();d.seen={}
      if(d.gen)for(const p of Object.values(d.witness)){
        if(['chart','net'].includes(p[0])||d.seen[JSON.stringify(p)])continue
        d.queue.push([id(),'',1,p])
        d.seen[JSON.stringify(p)]=1
      }
    }
    season(d,now())
  }
  function add(d,entries,legacy,game){
    align(d)
    const before=total(d.windows[0].marks)
    if(legacy){combine(d.known,legacy);combine(d.windows[0].marks,legacy)}
    for(const {proof,past} of entries){
      const m=marks(proof,!!past),identity=proof[0]+'/'+proof[1]
      const gain=Object.fromEntries(Object.entries(m).filter(([k])=>!lasting(k)||!d.known[k]))
      const changed=d.windows.some((w,i)=>Object.entries(i?gain:m).some(([k,v])=>(w.marks[k]??0)<v))
      const missing=d.remote?.windows.some((w,i)=>w.start===d.windows[i].start&&
        Object.entries(i?gain:m).some(([k,v])=>(w.marks[k]??0)<v))
      const boats=proof[0]==='shore'&&proof[1]>=6&&game?.voyage?.fleet?.[Math.floor(proof[1]/6)+1+'-'+(1+proof[1]%6)]
      const record=!!boats&&passage(boats).boats===2
      const prior=d.witness[identity],puzzle=['chart','net'].includes(proof[0])
      const better=!puzzle&&(!prior||proof[0]==='pet'&&proof[2]>prior[2]||proof[0]==='port'&&m['S'+proof[1]]>marks(prior)['S'+proof[1]]||
        record&&!d.witness['boats/'+Math.floor(proof[1]/6)])
      if(better)d.witness[identity]=proof
      if(record)d.witness['boats/'+Math.floor(proof[1]/6)]=proof
      if(d.gen&&(past?!d.seen[JSON.stringify(proof)]:changed||better||missing&&!d.queue.length)){
        d.queue.push([id(),d.remote?.pass||'',+!!past,proof])
        if(!['chart','net'].includes(proof[0]))d.seen[JSON.stringify(proof)]=1
      }
      for(const [k,v] of Object.entries(m))if(lasting(k))d.known[k]=v
      d.windows.forEach((w,i)=>{
        if(past&&i)return
        combine(w.marks,i?gain:m)
        if(!past&&total(gain).points)w.active=true
      })
    }
    const after=total(d.windows[0].marks)
    if(d.windows[0].active)d.peak=Math.max(d.peak,tier(after.points))
    return after.items.map((v,i)=>v-before.items[i])
  }
  function stage(table,before,after){
    const entries=milestones(before,after)
    if(!entries.length)return
    const read=table.get(key)
    read.onsuccess=()=>{
      try{
        const d=read.result||empty()
        const items=add(d,entries,null,after)
        table.put(d,key)
        table.transaction.addEventListener('complete',()=>{
          if(!active())return
          adopt(d)
          flash(items,after.voyage?.screen==='map'||after.voyage?.screen==='fight'&&after.activity?.phase==='won')
          if(d.queue.length)schedule(420)
        })
      }catch{table.transaction.abort()}
    }
  }
  function schedule(ms){
    if(!channel()||!active())return
    clearTimeout(timer)
    timer=setTimeout(connect,ms)
  }
  async function api(op,args={}){
    const gen=generation(),tag=session().tag
    if(!active()||!gen||session().cold)throw Error('OFFLINE')
    const answer=await post(op,tag,{rule:honorRule,gen,...args},'honor')
    if(!active()||gen!==generation()||tag!==session().tag)throw Error('STALE')
    return answer
  }
  async function accept(data){
    const gen=generation(),received=new Set(data.ack.map(v=>v[0]))
    offset=data.now-Date.now()
    skew=data.ack.some(v=>v[1]==='expired'||v[1]==='invalid')
    adopt(await update(space,d=>{
      if(!active()||gen!==generation()||d.gen!==gen)return false
      d.queue=d.queue.filter(v=>!received.has(v[0]))
      if((d.remote?.now||0)<=data.now)d.remote=data
    }))
    away=false;retry=1000
  }
  async function sync(){
    adopt(await update(space,d=>{if(!active())return false;align(d)}))
    if(!channel()||!active())return
    do{
      const batch=[]
      for(const row of db.queue.slice(0,32)){
        if(batch.length&&JSON.stringify([...batch,row]).length>19000)break
        batch.push(row)
      }
      await accept(batch.length?await api('sync',{batch}):await api('desk'))
    }while(active()&&db.queue.length)
    if(panel.visible)await load(...panel.selection)
    const end=Math.min(...(remote()?.windows||[]).map(w=>w.until))
    if(Number.isFinite(end))schedule(Math.min(2147483647,Math.max(2000,end-now()+250)))
  }
  function connect(){
    if(!active())return
    if(job)return job
    job=sync().catch(e=>{
      if(e.message==='DENIED'||e.message==='STALE'){board=undefined;db.remote=undefined}
      away=true;schedule(retry);retry=Math.min(60000,retry*2)
    }).finally(()=>{job=null;panel.refresh();if(!away&&(db.queue.length||db.gen!==generation()))schedule(250)})
    return job
  }
  async function load(kind,item,page){
    const n=++epoch
    if(!channel()||!active()){board=undefined;panel.refresh();return}
    try{
      const data=await api('board',{kind,item,page})
      if(n===epoch){board=data;away=false}
    }catch{away=true}
    if(n===epoch)panel.refresh()
  }
  async function action(op,args){
    if(!channel()&&op==='wear'){
      if(args.wear>=-1&&args.wear<=db.peak)adopt(await update(space,d=>{d.wear=args.wear}))
      return
    }
    await job
    await accept(await api(op,args))
    if(panel.visible)await load(...panel.selection)
  }
  function remember(s){
    pending=s
    if(!s.voyage?.starter){void connect();return}
    const rows=milestones(undefined,s),legacy=localLegacy(s)
    void update(space,d=>{if(!active())return false;add(d,rows,legacy,s)}).then(d=>{
      adopt(d)
      if(d.queue.length||!remote())schedule(150)
    }).catch(()=>{away=true})
  }
  function refocus(){if(document.visibilityState==='visible'&&panel.visible)void connect()}
  document.addEventListener('visibilitychange',refocus)
  function stop(){stopped=true;document.removeEventListener('visibilitychange',refocus);clearTimeout(timer);panel.close();window.removeEventListener('online',connect)}
  window.addEventListener('online',connect)
  return {stage,refresh(){if(panel.visible&&!job)void load(...panel.selection)},committed(s){pending=s},opened:remember,listen(fn){listen=fn;fn(wear())},connect,stop,get away(){return away},
    open(fn){playing=fn;panel.open();void connect()}}
}
