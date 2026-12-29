import {startTide,stroke,type TideBoard} from './tides.ts'

type Move=ReturnType<typeof stroke>
type Kind='shield'|'crown'
type Offer={from:number;shield:boolean;crown:boolean}
export type Partnership={from:number;to:number;kind:Kind;step:number}
type Exchange={offer?:Offer;pair?:Partnership}

// Only the immediately preceding cast can own a new shield or a lit crown.
// A banked shield merely staying on the boat does not count as spending it.
function advance(prev:Exchange,f:number,m:Move):Exchange{
  if(prev.pair)return prev
  if(m.early||!m.damage.some(Boolean))return {}
  const a=prev.offer
  if(a&&a.from!==f){
    const kind=a.crown&&m.closing?'crown':a.shield&&m.shield===-1&&m.hearts>=0?'shield':undefined
    if(kind)return {pair:{from:a.from,to:f,kind,step:m.next.step}}
  }
  return m.lit||m.shield===1?{offer:{from:f,shield:m.shield===1,crown:m.lit}}:{}
}
function evidence(q:number,log:string){
  let b=startTide(q),x:Exchange={}
  for(let i=0;i<log.length;i+=2){
    const f=+log[i],hit=stroke(b,f,+log[i+1])
    x=advance(x,f,hit)
    b=hit.next
  }
  return {b,x}
}
export const handoff=(q:number,log:string)=>evidence(q,log).x.pair

// A bounded constructive check, never a scoring shortcut. A cached result is
// an immutable string of legal moves, not a flag provided by a save file.
const samples=new Map<string,string>()
export function duetLine(q:number,goal:number,team:string,log=''){
  if(team.length<2)return ''
  const key=[q,goal,team,log].join('/')
  const saved=samples.get(key)
  if(saved!==undefined)return saved
  const start=evidence(q,log),ids=[...team].map(Number)
  let budget=54
  let crown=(start.b.i===4||start.b.i===10)&&!start.b.broken&&!start.x.pair
  function search(b:TideBoard,x:Exchange,line:string):string{
    if(b.end)return b.won&&b.pilots[goal]>=0&&x.pair?line:''
    if(b.step>=31||--budget<0)return ''
    const moves=[],seen=new Set<string>()
    for(const f of ids)for(let j=0;j<3;j++)if(b.left[j]){
      const m=stroke(b,f,j),next=advance(x,f,m),after=m.next
      if(crown&&(m.early||next.pair?.kind==='shield'||m.closing&&!next.pair))continue
      const lit=after.pilots[goal]>=0
      if(after.end&&(!after.won||!lit||!next.pair))continue
      const key=[after.previous,after.left.join(','),after.flow!.start,after.flow!.link,after.hearts,
        after.wave,after.ward,after.broken,lit,!!next.offer,!!next.pair].join('/')
      if(seen.has(key))continue
      seen.add(key)
      const side=after.left.reduce((n,d,k)=>k===b.crown?n:n+d,0)
      const focus=crown&&!next.pair?(m.lit&&!side?310:-side*18-(after.left[b.crown]===1?85:0)):0
      const value=focus+Number(!!next.pair)*500+Number(lit)*180+Number(!m.early)*50+
        Number(!!next.offer)*30+m.hearts*25+Number(j===b.flow!.start)*10+
        (next.pair?1:-1)*m.damage.reduce((n,d)=>n+d,0)
      moves.push({f,j,after,next,value})
    }
    if(!crown&&!x.pair&&!moves.some(m=>m.next.pair)){
      for(const m of moves)if(m.next.offer){
        const possible=ids.some(id=>id!==m.f&&m.after.left.some((n,j)=>n&&
          advance(m.next,id,stroke(m.after,id,j)).pair))
        if(possible)m.value+=260
      }
    }
    for(const m of moves.sort((l,r)=>r.value-l.value)){
      const route=search(m.after,m.next,line+m.f+m.j)
      if(route)return route
      if(budget<=0)break
    }
    return ''
  }
  let line=crown?search(start.b,start.x,log):''
  if(!line){
    crown=false
    budget=120
    line=search(start.b,start.x,log)
  }
  if(samples.size>=192)samples.delete(samples.keys().next().value!)
  samples.set(key,line)
  return line
}
export function duetGuide(q:number,goal:number,team:string,log:string){
  const {b,x}=evidence(q,log),ready:Record<number,Record<number,Kind>>={}
  if(!b.end&&x.offer){
    for(const f of [...team].map(Number))for(let j=0;j<3;j++)if(b.left[j]){
      const hit=stroke(b,f,j)
      if(hit.next.end&&(!hit.next.won||hit.next.pilots[goal]<0))continue
      const pair=advance(x,f,hit).pair
      if(pair)(ready[f]??={})[j]=pair.kind
    }
  }
  const line=x.pair||b.end?'':duetLine(q,goal,team,log)
  const step=line.slice(log.length,log.length+2)
  return {...x,ready,lead:step?{f:+step[0],lane:+step[1]}:undefined}
}
