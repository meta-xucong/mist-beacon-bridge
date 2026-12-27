import {createServer} from 'node:http'
import {readFile,mkdir} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
import {league} from '../server/league.ts'
import {openCup} from '../server/cup.ts'
import {cupHandler,hostFor} from '../server/cup-http.mjs'
const lan=process.argv.find(v=>v==='--lan'||v.startsWith('--lan='))
const host=hostFor(lan)
const port=Number(process.env.PORT||4173)
const full=process.argv.includes('--full')
const page=new URL(full?'../雾海灯塔队.html':process.env.PERSONAL==='1'?'../dist/雾海灯塔队-个人题库.html':'../dist/雾海灯塔队.html',import.meta.url)
const packaged=full?await readFile(page):null
const storage=new URL('../.runtime/',import.meta.url)
await mkdir(storage,{recursive:true})
const file=process.env.WEEK_DB||fileURLToPath(new URL('harbor.sqlite',storage))
const weekly=lan?undefined:league(file)
const cup=openCup(file),handleCup=cupHandler(cup)
const marker=(weekly?'<meta name="mist-week" content="1">':'')+
  '<meta name="mist-cup" content="'+cup.room+'">'
const routes=['/','/index.html',...['雾海灯塔队','苔桥港','桥洞救援'].map(n=>'/'+encodeURIComponent(n+'.html'))]
const server=createServer(async(req,res)=>{
  res.setHeader('Cache-Control','no-store')
  res.setHeader('X-Content-Type-Options','nosniff')
  const here=server.address().port
  if(req.headers.host!==host+':'+here&&!(host==='127.0.0.1'&&req.headers.host==='localhost:'+here)){
    res.writeHead(403);res.end();return
  }
  if(req.url==='/api/cup')return handleCup(req,res)
  if(weekly&&(req.url==='/api/week'||req.url==='/api/boat')){
    res.setHeader('Content-Type','application/json; charset=utf-8')
    if(req.method!=='POST'||!req.headers['content-type']?.startsWith('application/json')||
        req.headers.origin&&!['http://127.0.0.1:'+here,'http://localhost:'+here].includes(req.headers.origin)){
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
    res.end(html.toString('utf8').replace('<head>','<head>'+marker))
  }catch{res.writeHead(503);res.end(full?'Restore the full game HTML from the release archive.':'Run npm run build first.')}
})
server.listen(port,host,()=>{
  console.log('http://'+host+':'+server.address().port+'/')
  if(lan)console.log('请让同一家庭 Wi-Fi 下的设备打开上面的网址，选「港口 → 双潮联赛」。关闭窗口即可停止。')
})
server.on('close',()=>{weekly?.close();cup.close()})
