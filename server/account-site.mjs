import {createServer} from 'node:http'
import {createHash} from 'node:crypto'
import {isIP} from 'node:net'
import {readFile,mkdir} from 'node:fs/promises'
import {resolve} from 'node:path'
import {accounts,AccountError} from './accounts.mjs'

// The web bundle is a closed list. Request paths are never passed to the filesystem.
const sha=bytes=>createHash('sha256').update(bytes).digest('hex')
export async function webBundle(dir){
  const manifest=JSON.parse(await readFile(resolve(dir,'manifest.json'),'utf8'))
  const assets=new Map()
  let html
  for(const [name,hash] of Object.entries(manifest)){
    if(!/^(?:index\.html|NOTICE\.txt|[a-zA-Z0-9_]+-[a-f0-9]{12}\.(?:js|png|jpg|json|webp))$/.test(name))throw Error('Unexpected asset')
    const body=await readFile(resolve(dir,name))
    if(sha(body)!==hash||name.includes('-')&&!name.includes('-'+hash.slice(0,12)+'.'))throw Error('Asset digest mismatch')
    if(name==='index.html')html=body.toString('utf8')
    else assets.set(name,body)
  }
  const scripts=[...assets.keys()].filter(name=>name.endsWith('.js'))
  const small=[...assets.keys()].filter(n=>n.endsWith('.webp'))
  const masters=[...assets.keys()].filter(n=>/\.(?:jpg|png)$/.test(n))
  const catalogs=[...assets.keys()].filter(n=>/^lessons-[a-f0-9]{12}\.json$/.test(n))
  const paired=small.length===21&&catalogs.length===1&&masters.every(k=>small.some(s=>s.split('-')[0]===k.split('-')[0]))
  if(masters.length!==21||!(assets.size===23||assets.size===45&&paired)||!assets.has('NOTICE.txt')||scripts.length!==1||!html?.includes('src="'+scripts[0]+'"')||
    ![...assets.keys()].every(name=>html.includes(name)||assets.get(scripts[0]).includes(name)))throw Error('Incomplete web bundle')
  return {html,assets}
}
export function site({html,js,css,worker='',file,origin='',clock,base='/',assets=new Map()}){
  const publicSite=origin!==''
  if(publicSite&&(!origin.startsWith('https://')||new URL(origin).origin!==origin))throw Error('MIST_ORIGIN 必须为 HTTPS 站点源，不带路径或尾斜线')
  if(!/^\/(?:[a-z][a-z0-9-]{0,39}\/)?$/.test(base))throw Error('Invalid MIST_BASE_PATH')
  const boot=`<meta name="mist-identity" content="1"><link rel="stylesheet" href="${base}identity.css"><script ${assets.size?'defer ':''}src="${base}identity.js"></script>`
  const script=html.split('<script>')[1]?.split('</script>')[0]
  if(!html.includes('V0.50.1')||(!script&&!assets.size))throw Error('请使用 V0.50 完整版')
  const digest=script?" 'sha256-"+createHash('sha256').update(script.replace(/\r\n?/g,'\n')).digest('base64')+"'":''
  const page=Buffer.from(html.replace('</head>',boot+'</head>'))
  worker=worker.replace('__ASSET_LIST__',JSON.stringify([...assets.keys()])).replace('__BUILD_ID__',sha(page).slice(0,16))
  const app=accounts(file,clock)
  const server=createServer(async(req,res)=>{
    const expected=origin||'http://127.0.0.1:'+server.address().port
    const cookie=publicSite?(base==='/'?'__Host-mist':'__Secure-mist-'+base.slice(1,-1)):'mist45_'+server.address().port
    res.setHeader('Cache-Control','no-store')
    res.setHeader('Referrer-Policy','no-referrer')
    res.setHeader('X-Content-Type-Options','nosniff')
    res.setHeader('Content-Security-Policy',`default-src 'none'; frame-ancestors 'none'; form-action 'none'; base-uri 'none'; script-src 'self'${digest}; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; worker-src 'self'`)
    const json=(status,obj)=>{res.writeHead(status,{'Content-Type':'application/json;charset=utf-8'});res.end(JSON.stringify(obj))}
    const peer=publicSite?req.headers['x-real-ip']:req.socket.remoteAddress
    if(req.headers.host!==new URL(expected).host||!isIP(peer||'')||publicSite&&req.headers['x-forwarded-proto']!=='https')return json(403,{error:'ORIGIN'})
    if(!req.url.startsWith(base))return json(404,{error:'ROUTE'})
    const route='/'+req.url.slice(base.length)
    if(req.method==='GET'||req.method==='HEAD'){
      const key=route.slice(1).split('?')[0]
      if(key==='healthz'){
        try{if(app.ready())return json(200,{ok:true,version:'0.50.1'})}catch{}
        return json(503,{ok:false})
      }
      if(assets.has(key)){
        const ext=key.split('.').at(-1)
        if(ext!=='txt')res.setHeader('Cache-Control','public,max-age=31536000,immutable')
        res.setHeader('Content-Type',({json:'application/json',webp:'image/webp',png:'image/png',jpg:'image/jpeg',js:'application/javascript',txt:'text/plain; charset=utf-8'})[ext])
        res.setHeader('Content-Length',assets.get(key).length)
        return res.end(assets.get(key))
      }
      if(['','index.html','identity.js','identity.css','sail-worker.js'].includes(key)){
        const ext=key.split('.').pop()
        res.setHeader('Content-Type',(ext==='js'?'text/javascript':ext==='css'?'text/css':'text/html')+'; charset=utf-8')
        return res.end(key==='sail-worker.js'?worker:ext==='js'?js:ext==='css'?css:page)
      }
    }
    const sync=route==='/api/v1/cloud',awards=route==='/api/v1/adventure'
    if(route==='/api/v1/race')return json(410,{error:'UPGRADE'})
    if(!sync&&!awards&&route!=='/api/v1/account')return json(404,{error:'ROUTE'})
    if(req.method!=='POST'||req.headers.origin!==expected||req.headers['x-mist-client']!=='45'||
      !/^application\/json(?:;|$)/i.test(req.headers['content-type']||''))return json(403,{error:'ORIGIN'})
    try{
      const chunks=[]
      let bytes=0
      for await(const chunk of req){
        bytes+=chunk.length
        if(bytes>(sync?26*1024*1024:awards?65536:4096))return json(413,{error:'INVALID'})
        chunks.push(chunk)
      }
      let body
      try{body=JSON.parse(Buffer.concat(chunks).toString('utf8'))}catch{return json(400,{error:'INVALID'})}
      if(!sync&&!awards&&['racePermit','fleetPermit','duelPermit'].includes(body?.op))return json(410,{error:'UPGRADE'})
      const token=(req.headers.cookie||'').split(/;\s*/).find(v=>v.startsWith(cookie+'='))?.slice(cookie.length+1)
      const r=awards?app.adventure(body,token,peer):sync?app.voyage(body,token,peer):await app.request(body,token,peer)
      if(r.cookie!==undefined)res.setHeader('Set-Cookie',cookie+'='+r.cookie+'; Path='+base+'; HttpOnly; SameSite=Strict'+
        (publicSite?'; Secure':'')+(r.age==null?'':'; Max-Age='+r.age))
      json(200,r.body)
    }catch(e){
      if(!(e instanceof AccountError)){console.error('request failed',e?.code==='ERR_SQLITE_ERROR'?'database '+Number(e.errcode):'service');return json(503,{error:'SERVICE'})}
      const name=e.message
      json(({NO_RUN:404,IN_PLAY:409,STEP:409,PERIOD:409,RACE_OFF:403,FLEET_OFF:403,SITE:409,STALE:409,CHANGED:409,HELD:409,LEASE:409,GONE:410,DISABLED:403,CAPACITY:409,ADMIN:403,DENIED:403,RATE:429,BUSY:503,CREDENTIAL:401,RECOVERY:401,EXPIRED:410})[name]||400,{error:name})
    }
  })
  const timer=setInterval(()=>{
    try{app.closeWeeks()}catch{console.error('成绩复核暂缓，稍后重试')}
  },60000)
  timer.unref()
  server.on('close',()=>{clearInterval(timer);app.close()})
  return server
}
export async function listen(js,css,worker){
  const folder=resolve(process.env.MIST_DATA||'.runtime')
  await mkdir(folder,{recursive:true})
  const file=resolve(folder,'accounts.sqlite')
  const origin=process.env.MIST_ORIGIN||''
  const base=process.env.MIST_BASE_PATH||'/'
  const bundle=process.env.MIST_WEB?await webBundle(process.env.MIST_WEB):{html:await readFile('雾海灯塔队.html','utf8')}
  const server=site({...bundle,js,css,worker,file,origin,base})
  const bind=origin&&process.env.MIST_INTERNAL==='1'?'0.0.0.0':'127.0.0.1'
  server.listen(Number(process.env.PORT||4195),bind,()=>console.log((origin||'http://127.0.0.1:'+server.address().port)+base))
  process.once('SIGTERM',()=>server.close())
}
