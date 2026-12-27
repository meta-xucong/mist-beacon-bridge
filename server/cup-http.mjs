import {networkInterfaces} from 'node:os'
import {isIPv4} from 'node:net'

// Explicit opt-in. Never bind the default launcher to every adapter.
export function hostFor(flag,interfaces=networkInterfaces()){
  if(!flag||flag==='--lan=127.0.0.1')return '127.0.0.1'
  const local=Object.values(interfaces).flat().filter(a=>a&&!a.internal&&isIPv4(a.address)&&
    /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(a.address)).map(a=>a.address)
  const choice=flag==='--lan'?local.find(a=>a.startsWith('192.168.'))??local[0]:flag.slice(6)
  if(!local.includes(choice))throw Error('请先连接家庭 Wi-Fi，再启动联赛。')
  return choice
}
export function cupHandler(cup){
  const limits=new Map()
  return async(req,res)=>{
    const fail=status=>{res.writeHead(status);res.end('{}')}
    res.setHeader('Content-Type','application/json; charset=utf-8')
    if(req.method!=='POST'||!/^application\/json(?:\s*;|$)/i.test(req.headers['content-type']||'')||
      req.headers.origin!=='http://'+req.headers.host)return fail(403)
    const ip=req.socket.remoteAddress,now=Date.now()
    for(const [key,v] of limits)if(v.until<=now)limits.delete(key)
    const tally=limits.get(ip)??{until:now+60000,count:0,joined:0}
    limits.set(ip,tally)
    if(++tally.count>240)return fail(429)
    try{
      let size=0
      const chunks=[]
      for await(const chunk of req){
        size+=chunk.length
        if(size>1024)return fail(413)
        chunks.push(chunk)
      }
      const body=JSON.parse(Buffer.concat(chunks).toString('utf8'))
      if(body?.op==='join'&&++tally.joined>20)return fail(429)
      res.end(JSON.stringify(cup.request(body)))
    }catch(error){
      fail(error.message==='IDENTITY'?401:error.message==='RULE'?412:error.message==='CLOCK'?503:409)
    }
  }
}
