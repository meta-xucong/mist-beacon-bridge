// Only immutable, public app assets. No POST responses or player material in Cache Storage.
const key='mist-shell-'+EDITION
const assets=['/','/identity.js','/identity.css']
self.addEventListener('install',e=>e.waitUntil((async()=>{
  const cache=await caches.open(key)
  await cache.addAll(assets)
  await self.skipWaiting()
})()))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  await self.clients.claim()
  for(const name of await caches.keys())if(name!==key&&name.startsWith('mist-shell-'))await caches.delete(name)
})()))
self.addEventListener('fetch',e=>{
  const url=new URL(e.request.url),path=url.pathname==='/index.html'?'/':url.pathname
  if(e.request.method!=='GET'||url.origin!==location.origin||!assets.includes(path)||url.search)return
  e.respondWith(fetch(e.request).catch(async()=>await (await caches.open(key)).match(path)||Response.error()))
})
