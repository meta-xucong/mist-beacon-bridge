// Only imported by automated tests. Every instance uses its own disposable identity database.
import {randomBytes} from 'node:crypto'
import {accounts} from '../server/accounts.mjs'
import {rule,example,weekOf} from '../src/domain/regatta.ts'
export const rid=()=>randomBytes(16).toString('hex')
export const firstMonday=weekOf(Date.UTC(2026,11,27,2))
export const pass='Silvery tides and amber 237'
export function fixture(file=':memory:',start=firstMonday,until){
  let now=start,service=accounts(file,()=>now,until),serial=0
  function client(){
    const peer='test-'+(++serial)
    let token='',tag=''
    return {
      async auth(op,args={}){
        const res=await service.request({op,tag,...args},token,peer)
        if(res.cookie!==undefined){token=res.cookie;tag=res.body.tag}
        return res.body
      },
      adventure(op,args={}){return service.adventure({op,rule:'voyage-1',tag,...args},token,peer).body},
      call(op,args={}){
        return service.race({op,rule,tag,...args},token,peer).body
      },
      act(op,args={}){return this.call(op,{rid:rid(),...args})},
      desk(){return this.call('desk')},
      board(week=weekOf(now),page=-1,version=''){return this.call('board',{week,page,version})},
      open(weapon=0,over={}){
        return this.act('start',{week:weekOf(now),weapon,...over}).active
      },
      shoot(run,aim,extra={}){
        return this.act('shoot',{run:run.id,step:run.line.length,aim,...extra})
      },
      play(weapon=0,line=example(this.desk().map,weapon)){
        let b=this.open(weapon),answer
        for(const k of line){answer=this.shoot(b,+k);b=answer.active}
        return answer
      }
    }
  }
  async function family(email='ship'+(++serial)+'@example.org'){
    const credentials={email,password:pass,device:0},manager=client()
    await manager.auth('register',{email,password:pass,recovery:rid()+rid(),name:'家里的船',icon:0})
    const first=(await manager.auth('login',credentials)).ships[0].id
    return {manager,first,credentials,
      async reauthorize(){
        const admin=client()
        const {roster}=await admin.auth('login',credentials)
        await admin.auth('racePermit',{player:first,enabled:true,visible:true,roster})
      },
      async enable(pid=first,enabled=true,visible=true){
        const {roster}=await manager.auth('status')
        return manager.auth('racePermit',{player:pid,enabled,visible,roster})
      },
      async join(pid=first){
        const c=client()
        await c.auth('login',credentials)
        c.ship=await c.auth('select',{player:pid,device:0,remember:true})
        return c
      },
      async add(name){
        const r=await manager.auth('add',{name,icon:2})
        return r.ships.at(-1).id
      }}
  }
  async function seed(n){
    const list=[]
    let h
    for(let i=0;i<n;i++){
      if(i%5===0)h=await family()
      const pid=i%5?await h.add('小船'+i):h.first
      await h.enable(pid)
      const c=await h.join(pid)
      c.play()
      list.push(c)
    }
    return list
  }
  return {family,client,seed,now:()=>now,at:v=>now=v,tick:()=>service.closeWeeks(),
    review:(...args)=>service.reviewEvent(...args),restart(){service.close();service=accounts(file,()=>now,until)},close(){service.close()}}
}
