import {createServer} from 'node:http'
import {readFile,mkdir} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
import {league} from '../server/league.ts'
const port=Number(process.env.PORT||4173)
const full=process.argv.includes('--full')
const page=new URL(full?'../雾海灯塔队.html':process.env.PERSONAL==='1'?'../dist/雾海灯塔队-个人题库.html':'../dist/雾海灯塔队.html',import.meta.url)
const packaged=full?await readFile(page):null
const storage=new URL('../.runtime/',import.meta.url)
await mkdir(storage,{recursive:true})
const weekly=league(process.env.WEEK_DB||fileURLToPath(new URL('harbor.sqlite',storage)))
const routes=['/','/index.html',...['雾海灯塔队','苔桥港','桥洞救援'].map(n=>'/'+encodeURIComponent(n+'.html'))]
const server=createServer(async(req,res)=>{
  res.setHeader('Cache-Control','no-store')
  res.setHeader('X-Content-Type-Options','nosniff')
  if(req.url==='/api/week'||req.url==='/api/boat'){
    res.setHeader('Content-Type','application/json; charset=utf-8')
    if(req.method!=='POST'||!req.headers['content-type']?.startsWith('application/json')||
        req.headers.origin&&!['http://127.0.0.1:'+port,'http://localhost:'+port].includes(req.headers.origin)){
      res.writeHead(403);res.end('{}');return
    }
    try{
      let data=''
      for await(const chunk of req){data+=chunk;if(data.length>2048)throw Error('SIZE')}
      res.end(JSON.stringify((req.url==='/api/boat'?weekly.boat:weekly.request)(JSON.parse(data))))
    }catch(error){res.writeHead(error.message==='IDENTITY'?401:409);res.end('{}')}
    return
  }
  if(!routes.includes(req.url.split('?')[0])){res.writeHead(404);res.end();return}
  try{
    const html=packaged??await readFile(page)
    res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'})
    // Advertise the week service only from a host that actually serves it.
    res.end(html.toString('utf8').replace('<head>','<head><meta name="mist-week" content="1">'))
  }catch{res.writeHead(503);res.end(full?'Restore the full game HTML from the release archive.':'Run npm run build first.')}
})
server.listen(port,'127.0.0.1',()=>console.log('http://127.0.0.1:'+port+'/'))
server.on('close',()=>weekly.close())
