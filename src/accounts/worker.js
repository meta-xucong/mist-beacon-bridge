// Only this installation's complete, public program. Never cache an API exchange.
const root=new URL(self.registration.scope)
const prefix='mist-shell-'+encodeURIComponent(root.pathname)+'-'
const key=prefix+EDITION+'-__BUILD_ID__'
const assets=['','identity.js','identity.css',...__ASSET_LIST__].map(name=>root.pathname+name)
self.addEventListener('install',e=>e.waitUntil((async()=>{
  const cache=await caches.open(key)
  await cache.addAll(assets)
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
    try{
      const result=await fetch(e.request)
      return result.status>=500?await fallback()||result:result
    }catch{return await fallback()||Response.error()}
  })())
})
