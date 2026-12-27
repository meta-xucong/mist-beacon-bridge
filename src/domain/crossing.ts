import type {Skill} from './content.ts'
import type {Game} from './model.ts'
type Battle=Game['activity']
export type Pattern='A'|'B'
export type Route='fast'|'escort'
export type Crossing={
  relay?:string;cover?:boolean;surge?:true
  tethered?:boolean;rootUsed?:boolean
  beat:number;bolts:number;post:boolean;route?:Route;ferry:number;gate:number
  drift:boolean;missed:boolean;brace:boolean;stalls:number;event:string
}
export function crossing(a:Battle):Crossing{
  return a.turns!.at(-1)?.rescue??{beat:0,bolts:0,post:false,ferry:0,gate:0,
    drift:false,missed:false,brace:false,stalls:0,event:''}
}
// Three tides and two bridge timings. On the next lap the bridge reverses.
export function course(n:number){
  const slot=n%12
  return {slot,pattern:(n%3===1?'B':'A') as Pattern,target:(n%2?'escort':'fast') as Route,
    crest:n%3,gate:Math.floor(n/3)%2^(Math.floor(n/6)%2)}
}
function wave(z:Crossing,pattern:Pattern,object?:string,offset=0,night?:number){
  if(z.drift&&!offset)return z.stalls===1?0:2
  if(z.drift)offset=0
  if(night!==undefined){
    const k=course(night)
    if(object==='anchor')return (z.beat+offset)%3===k.crest?9:2
    if(object==='bridge')return z.gate+offset===k.gate?9:2
  }
  if(object==='anchor')return (z.beat+offset)%3===(pattern==='A'?2:1)?9:2
  if(object==='ferry')return z.route==='fast'?2:z.ferry+offset===1?9:2
  if(object==='bridge')return z.route==='fast'&&!z.gate&&!offset?9:2
  return 0
}
export function forecast(a:Battle,object?:string){
  const z=crossing(a),pattern=a.reef!.pattern!
  return {hit:wave(z,pattern,object,0,a.reef!.night),next:wave(z,pattern,object,1,a.reef!.night)}
}
export function guidance(a:Battle,object:string,heavy:boolean):Skill{
  const z=crossing(a)
  if(z.drift)return 'light'
  if(object==='anchor'&&z.bolts===2&&!z.post&&a.energy===2&&!heavy)return 'burst'
  if(heavy){
    if(a.turns!.at(-1)?.skill!=='guard')return 'guard'
    if(object==='anchor'&&a.energy===2)return 'burst'
    return 'light'
  }
  return object==='ferry'&&!z.route&&a.reef?.target!=='escort'&&a.energy===2?'burst':'light'
}
// A swap is a choice. Only the previous completed stroke can set up a relay.
export function relayFor(a:Battle,id:string,hit:number):Skill|undefined{
  const last=a.turns?.at(-1)
  if(!a.reef?.relay||!last||last.active===id||last.rescue?.drift)return
  if(last.skill==='light'&&hit===9){
    if(id==='F02'&&a.health<a.limit||id==='F04'&&!last.rescue?.brace)return 'guard'
  }
  if(last.skill==='guard'&&hit===2){
    if(id==='F01')return 'light'
    if(id==='F03'&&a.energy===2)return 'burst'
  }
}
// Simulate one real stroke. No elapsed time, random draw, answer or swap can move a boat.
export function steer(a:Battle,object:string,skill:Skill,block:boolean,hit:number,powered=true){
  const z={...crossing(a)},light=skill==='light',big=skill==='burst',heavy=hit===9
  const evolved=a.reef!.forms[a.active]>=2
  let reveal=false,breakWave=false,miss=false
  z.event=''
  delete z.relay
  delete z.surge
  let shield=0,heal=0
  if(z.cover&&hit===2){shield=2;delete z.cover}
  if(relayFor(a,a.active,hit)===skill){
    z.relay=a.active
    if(a.active==='F01')shield=2
    if(a.active==='F02')heal=3
    if(a.active==='F03')z.cover=true
    if(a.active==='F04')z.brace=true
  }
  if(a.reef?.moor===a.roundsDone)z.tethered=true
  // The two secured hooks give the winch leverage. Spend both sparks on the
  // post or keep them and catch the next crest. Neither choice erases a miss.
  const winch=a.id.includes('/winch51/')&&object==='anchor'&&z.bolts===2&&!z.post&&z.drift
  if(winch&&(light||powered&&big)){
    z.drift=false
    if(big){
      z.surge=true;z.post=true;z.event='稳桩';reveal=true;breakWave=true
    }else{
      z.beat+=2-z.beat%3
      z.event='拉回'
    }
  }else if(powered&&big){
    z.surge=true
    breakWave=true
    if(z.drift){z.drift=false;z.event='拉回'}
    else if(object==='anchor'){
      z.beat++
      if(!z.post&&(heavy||z.bolts===2)){z.post=true;z.event='稳桩'}
      else{z.bolts++;z.event='拉扣'}
      reveal=z.bolts===2&&z.post
    }else if(object==='ferry'){
      if(!z.route){z.route='fast';z.ferry=1;z.event='破浪'}
      else{
        z.ferry++;z.event=heavy?'护艇':'接船'
        reveal=!heavy
      }
    }else if(object==='bridge'){
      z.gate++;z.event=heavy?'截浪':'拉闸'
      reveal=z.gate===2
    }
  }else if(z.drift){
    if(light||evolved&&(a.active==='F02'&&big||a.active==='F04'&&block)){
      z.drift=false;z.event='拉回'
    }
  }else if(object==='anchor'){
    z.beat++
    if(heavy){
      if(block||big){
        if(!z.post)z.event='稳桩'
        z.post=true;breakWave=big
      }else miss=true
    }else if(light&&z.bolts<2){z.bolts++;z.event='拉扣'}
    reveal=z.bolts===2&&z.post
  }else if(object==='ferry'){
    if(!z.route){
      if(big||light){
        z.route=big?'fast':'escort';z.ferry=1
        z.event=big?'破浪':'推木';breakWave=big
      }
    }else if(heavy){
      if(block){z.ferry++;z.event='护艇'}
      else miss=true
    }else if(light){
      z.event=a.active==='F03'&&a.turns!.at(-1)?.skill==='burst'&&a.turns!.at(-1)?.active==='F03'?'余火开门':'接船'
      z.ferry++
      reveal=true
    }
  }else if(object==='bridge'){
    if(heavy){
      if(block){z.gate++;z.event='截浪'}
      else miss=true
    }else if(light){z.gate++;z.event='拉闸'}
    reveal=z.gate===2
  }
  if(heavy&&block&&evolved&&a.active==='F04')z.brace=true
  if(miss){
    if(z.brace){z.brace=false;z.event='稳住'}
    else if(z.tethered&&!z.rootUsed){z.rootUsed=true;z.event='榕根托船'}
    else {z.drift=true;z.missed=true;z.event='偏航'}
  }
  z.stalls=miss?1:z.event?0:z.stalls+1
  return {z,reveal,breakWave,shield,heal}
}
export interface Sailing {
  edition?:13;relays?:number
  pattern:Pattern;route:Route;stable:boolean;moves:number;hp:number;limit:number;aid:boolean
}
export const recordKey=(r:Sailing)=>[r.edition===13?'0.13':'0.11','1-6',r.pattern,r.route,r.aid?'aid':'solo'].join('/')
export function better(r:Sailing,b?:Sailing){
  if(!b)return true
  if(b.stable!==r.stable)return r.stable
  if(r.moves!==b.moves)return r.moves<b.moves
  return r.hp*b.limit>b.hp*r.limit
}
export function score(a:Battle,base:number):Sailing{
  const z=crossing(a)
  return {pattern:a.reef!.pattern!,route:z.route!,stable:!z.missed,moves:a.roundsDone,
    hp:a.health,limit:a.limit,aid:a.limit>base,...a.reef?.relay?{edition:13,relays:a.turns!.filter(t=>t.rescue?.relay).length}:{}}
}
export function filled(rows:Record<string,Sailing>){
  return Object.values(rows).filter(r=>r.edition===13&&!r.aid&&r.stable).length
}
// Special passengers board at the anchor or ferry. Later crossings can
// require two different manoeuvres. The safety brace never lights a lamp by itself.
export function stray(n:number,key?:string){
  const pair=['s-','-p','p-','-s','ps','sp','ss','pp','-s','p-','sp','ps'][n%12]
  const target=pair[key==='anchor'?0:key==='ferry'?1:2]
  return target==='s'?'steady':target==='p'?'pull':undefined
}
export const requestCount=(n:number)=>Number(!!stray(n,'anchor'))+Number(!!stray(n,'ferry'))
export type NightLog={sky?:Record<number,string>;count:number;best:Record<number,Sailing>;last:Sailing;previous?:Sailing}
export const lit=(r:Sailing,n:number)=>r.stable&&!r.aid&&r.route===course(n).target
function passengerCode(n:number){
  return ['anchor','ferry'].map(key=>stray(n,key)??'-').join('/')
}
export function passengers(a:Battle,n:number){
  return a.id.includes('/wake15/')&&['anchor','ferry'].every(key=>{
    const action=stray(n,key)
    return !action||a.turns?.some(v=>v.exposed===key&&v.secured===action&&v.rescue?.event==='护航')
  })
}
export function nightResult(t:NonNullable<Game['voyage']>,n:number,last:Sailing,a:Battle){
  const {slot}=course(n),best=t.night?.best??{},previous=best[slot],on=lit(last,n)
  if(on&&better(last,previous))best[slot]=last
  const sky=t.night?.sky??{}
  t.night={count:n+Number(on),best,last,...previous?{previous}:{}}
  if(on&&passengers(a,n))sky[slot]=passengerCode(n)
  if(Object.keys(sky).length)t.night.sky=sky
}
export function validNight(s:Game,base:number){
  const a=s.activity,v=s.voyage!,book=v.night,r=a.reef,n=r?.night
  if(a.id.includes('/wake15/')&&n===undefined)return false
  if(!book&&n===undefined)return book===undefined&&!a.id.includes('/night14-')
  if(filled(v.crossings??{})!==4)return false
  if(n!==undefined){
    const k=course(n)
    if(!Number.isSafeInteger(n)||n<0||r?.pattern!==k.pattern||r.target!==k.target||
      !a.id.includes('/c13/night14-'+n+'/goal-')||!r.relay||a.reward)return false
    const row=score(a,base)
    if((book?.count??0)!==n+Number(!!a.outcome&&lit(row,n))||
      a.outcome&&JSON.stringify(book?.last)!==JSON.stringify(row))return false
  }else if(a.id.includes('/night14-'))return false
  if(!book)return true
  const {count,best,last,previous}=book
  if(!Number.isSafeInteger(count)||count<0||count>s.rev||!best||Array.isArray(best)||!last||
     Object.keys(best).length!==Math.min(count,12))return false
  if(book.sky!==undefined){
    if(!book.sky||typeof book.sky!=='object'||Array.isArray(book.sky))return false
    for(const [slot,saved] of Object.entries(book.sky)){
      if(!/^(?:[0-9]|1[01])$/.test(slot)||Number(slot)>=count||!best[Number(slot)]||
        saved!==passengerCode(Number(slot)))return false
    }
  }
  if(n!==undefined&&a.outcome&&lit(last,n)&&passengers(a,n)&&!book.sky?.[n%12])return false
  function validRow(row:Sailing,i:number){
    return row&&row.edition===13&&row.pattern===course(i).pattern&&['fast','escort'].includes(row.route)&&
      Number.isSafeInteger(row.moves)&&row.moves>=(row.route==='escort'?8:7)&&Number.isSafeInteger(row.relays)&&
      row.relays!>=0&&row.relays!<row.moves&&Number.isSafeInteger(row.hp)&&Number.isSafeInteger(row.limit)&&
      row.hp>0&&row.hp<=row.limit&&typeof row.aid==='boolean'&&typeof row.stable==='boolean'
  }
  for(let i=0;i<Math.min(count,12);i++)if(!validRow(best[i],i)||!lit(best[i],i))return false
  // The last attempt may have failed to light its target, leaving count unchanged.
  const match=(i:number,won:boolean)=>{
    if(i<0||!validRow(last,i)||lit(last,i)!==won)return false
    const slot=course(i).slot
    if((i>=12)!==(previous!==undefined)||previous&&(!validRow(previous,i)||!lit(previous,i)))return false
    return JSON.stringify(best[slot])===JSON.stringify(won&&better(last,previous)?last:previous)
  }
  return match(count,false)||match(count-1,true)
}
export function describe(r:Sailing){
  return r.pattern+'  '+(r.route==='fast'?'抢渡 · 一船':'护送 · 两船')+'  '+(r.stable?'平稳':'救回')+'  '+r.moves+'招'+(r.aid?'  援助':'')
}
