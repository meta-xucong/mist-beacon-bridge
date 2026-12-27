// Only this installation's complete, public program. Never cache an API exchange.
const root=new URL(self.registration.scope)
const prefix='mist-shell-'+encodeURIComponent(root.pathname)+'-'
const compact=new URL(self.location.href).searchParams.get('art')==='small'
const key=prefix+EDITION+'-__BUILD_ID__'+(compact?'-small':'')
const names=__ASSET_LIST__
const selected=names.some(n=>n.endsWith('.webp'))?names.filter(n=>compact?!/\.(png|jpg)$/.test(n):!n.endsWith('.webp')):names
const assets=['','identity.js','identity.css',...selected].map(name=>root.pathname+name)
self.addEventListener('install',e=>e.waitUntil((async()=>{
  const cache=await caches.open(key)
  // A fresh installation used to queue every ocean at once, ahead of the first
  // save or score. Keep room for the player and never activate a partial shell.
  const queue=assets.slice()
  async function fill(){
    for(let path=queue.shift();path;path=queue.shift()){
      const request=new Request(new URL(path,root),{priority:'low'})
      try{await cache.add(request)}
      catch{await cache.add(request)}
    }
  }
  const results=await Promise.allSettled([fill(),fill()])
  if(results.some(r=>r.status==='rejected')){
    await caches.delete(key)
    throw Error('INCOMPLETE_SHELL')
  }
  await self.skipWaiting()
})()))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  await self.clients.claim()
  for(const name of await caches.keys())if(name!==key&&name.startsWith(prefix))await caches.delete(name)
})()))
self.addEventListener('fetch',e=>{
  const url=new URL(e.request.url)
  const path=url.pathname===root.pathname+'index.html'?root.pathname:url.pathname
  if(e.request.method!=='GET'||url.origin!==root.origin||!assets.includes(path))return
  e.respondWith((async()=>{
    const fallback=async()=>await (await caches.open(key)).match(path)
    if(/-[a-f0-9]{12}\.(js|json|webp|png|jpg)$/.test(path)){
      const hit=await fallback().catch(()=>null)
      if(hit)return hit
    }
    try{
      const result=await fetch(e.request)
      return result.status>=500?await fallback()||result:result
    }catch{return await fallback()||Response.error()}
  })())
})
