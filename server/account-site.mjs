import {createServer} from 'node:http'
import {createHash} from 'node:crypto'
import {isIP} from 'node:net'
import {readFile,mkdir} from 'node:fs/promises'
import {resolve} from 'node:path'
import {accounts,AccountError} from './accounts.mjs'

// Only the entry file is read. Never expose a filesystem or the old LAN APIs.
export function site({html,js,css,worker='',file,origin='',clock}){
  const publicSite=origin!==''
  if(publicSite&&(!origin.startsWith('https://')||new URL(origin).origin!==origin))throw Error('MIST_ORIGIN 必须为 HTTPS 站点源，不带路径或尾斜线')
  const app=accounts(file,clock)
  const boot='<meta name="mist-identity" content="1"><link rel="stylesheet" href="/identity.css"><script src="/identity.js"></script>'
  const script=html.split('<script>')[1]?.split('</script>')[0]
  if(!script||!html.includes('V0.49.1'))throw Error('请使用 V0.49 完整单页')
  const digest=createHash('sha256').update(script.replace(/\r\n?/g,'\n')).digest('base64')
  const page=Buffer.from(html.replace('</head>',boot+'</head>'))
  const server=createServer(async(req,res)=>{
    const expected=origin||'http://127.0.0.1:'+server.address().port
    const cookie=publicSite?'__Host-mist':'mist45_'+server.address().port
    res.setHeader('Cache-Control','no-store')
    res.setHeader('Referrer-Policy','no-referrer')
    res.setHeader('X-Content-Type-Options','nosniff')
    res.setHeader('Content-Security-Policy',`default-src 'none'; frame-ancestors 'none'; form-action 'none'; base-uri 'none'; script-src 'self' 'sha256-${digest}'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; worker-src 'self'`)
    const json=(status,obj)=>{res.writeHead(status,{'Content-Type':'application/json;charset=utf-8'});res.end(JSON.stringify(obj))}
    const peer=publicSite?req.headers['x-real-ip']:req.socket.remoteAddress
    if(req.headers.host!==new URL(expected).host||!isIP(peer||'')||publicSite&&req.headers['x-forwarded-proto']!=='https')return json(403,{error:'ORIGIN'})
    if(req.method==='GET'&&['/','/index.html','/identity.js','/identity.css','/sail-worker.js'].includes(req.url)){
      const ext=req.url.split('.').pop()
      res.setHeader('Content-Type',(ext==='js'?'text/javascript':ext==='css'?'text/css':'text/html')+'; charset=utf-8')
      res.end(req.url==='/sail-worker.js'?worker:ext==='js'?js:ext==='css'?css:page)
      return
    }
    const sync=req.url==='/api/v1/cloud',awards=req.url==='/api/v1/adventure'
    if(req.url==='/api/v1/race')return json(410,{error:'UPGRADE'})
    if(!sync&&!awards&&req.url!=='/api/v1/account')return json(404,{error:'ROUTE'})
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
      if(r.cookie!==undefined)res.setHeader('Set-Cookie',cookie+'='+r.cookie+'; Path=/; HttpOnly; SameSite=Strict'+
        (publicSite?'; Secure':'')+(r.age==null?'':'; Max-Age='+r.age))
      json(200,r.body)
    }catch(e){
      if(!(e instanceof AccountError))return json(503,{error:'SERVICE'})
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
  const html=await readFile('雾海灯塔队.html','utf8')
  const server=site({html,js,css,worker,file,origin})
  server.listen(Number(process.env.PORT||4195),'127.0.0.1',()=>console.log(origin||'http://127.0.0.1:'+server.address().port+'/'))
}
