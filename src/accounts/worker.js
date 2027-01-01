// Only this installation's complete, public program. Never cache an API exchange.
const root=new URL(self.registration.scope)
const prefix='mist-shell-'+encodeURIComponent(root.pathname)+'-'
const compact=new URL(self.location.href).searchParams.get('art')==='small'
const key=prefix+EDITION+'-__BUILD_ID__'+(compact?'-small':'')
const names=__ASSET_LIST__
const checks=__SHELL_DIGESTS__
const selected=names.some(n=>n.endsWith('.webp'))?names.filter(n=>compact?!/\.(png|jpg)$/.test(n):!n.endsWith('.webp')):names
const assets=['','identity.js','identity.css',...selected].map(name=>root.pathname+name)
self.addEventListener('install',e=>e.waitUntil((async()=>{
  const cache=await caches.open(key)
  // A fresh installation used to queue every ocean at once, ahead of the first
  // save or score. Keep room for the player and never activate a partial shell.
  const queue=assets.slice()
  async function fill(){
    for(let path=queue.shift();path;path=queue.shift()){
      const integrity=checks[path.slice(root.pathname.length)]||''
      const request=new Request(new URL(path,root),{priority:'low',integrity,redirect:'error'})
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
    const retry=url.searchParams.get('resume')==='1'
    const hashed=/-[a-f0-9]{12}\.(js|json|webp|png|jpg)$/.test(path)
    if(self.navigator?.onLine===false||hashed&&!retry||retry&&path===root.pathname+'identity.js'){
      const hit=await fallback().catch(()=>null)
      if(hit)return hit
    }
    if(hashed&&retry){
      // The path is a member of this release's static list. Never put an
      // arbitrary query, partial response or unverified byte into this shell.
      const expected=checks[path.slice(root.pathname.length)]
      if(!expected)return fetch(e.request)
      const reply=await fetch(url.href,{credentials:'omit',mode:'same-origin',cache:'no-store',redirect:'error'})
      if(reply.status!==200)return reply
      try{
        const bytes=await reply.clone().arrayBuffer()
        const digest=await crypto.subtle.digest('SHA-256',bytes)
        if('sha256-'+btoa(String.fromCharCode(...new Uint8Array(digest)))!==expected)return Response.error()
        if(await caches.has(key)){
          const cache=await caches.open(key)
          if(await cache.match(path))await cache.put(path,reply.clone())
        }
      }catch{/* Quota or eviction: the loader still verifies the live response. */}
      return reply
    }
    // Only a previously completed installation can rescue a hanging landing.
    // Give the live edition priority. A cache miss keeps waiting for the network.
    const controller=new AbortController()
    let alarm
    try{
      const live=fetch(e.request,{signal:controller.signal})
      const result=await Promise.race([live,new Promise(resolve=>{
        alarm=setTimeout(()=>resolve(null),2450)
      })])
      if(!result){
        const hit=await fallback().catch(()=>null)
        if(hit){controller.abort();return hit}
        return await live
      }
      return result.status>=500?await fallback()||result:result
    }catch{return await fallback()||Response.error()}
    finally{clearTimeout(alarm)}
  })())
})
