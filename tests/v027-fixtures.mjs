import {waters} from '../src/domain/straits.ts'
import {chart} from '../src/domain/starlight.ts'

// Exhaust the displayed cells without calling movement, scoring, generation
// predicates or the engine. Paths use the V0.27 alphabet for the tapped column.
export function explore(id,board=waters(id)){
  const n=board.length
  let full,drift,zero,one,canAlwaysCollect=false,used=7,direct=0,blocked=0,solved=0,both=0,paths=0,order=''
  const special={},flights=new Set()
  const collect=['star','pearl','shell','gate']
  const dfs=(y,pos,wing,gust,key,stars,pearls,line,mechanics,rewards,flight,naked,passedPrize)=>{
    if(y===n){
      paths++
      if(!stars)zero??=line
      if(stars===1)one??=line
      if(stars===3){
        if(wing)drift??=line
        if(pearls===3){
          flights.add(flight)
          if(!full)order=rewards
          full??=line
          both+=+wing;solved++
          used&=mechanics
          if(naked)direct++
          if(!passedPrize)canAlwaysCollect=true
        }
      }
      return
    }
    const row=board[y]
    let options=0
    for(let j=0;j<5;j++){
      const v=row[j],dx=Math.abs(pos-j),far=!gust&&dx===2
      if(v==='rock'||v==='gate'&&!key||!gust&&(dx>2||far&&!wing))continue
      options++
      const end=j+(v==='right'?2:v==='left'?-2:0),t=row[end]
      if(!t||t==='rock'||t==='gate'&&!key||j!==end&&!collect.includes(t))throw Error('invalid exit '+id+' '+y+' '+j)
      const a=+(t==='star'||t==='gate'),b=t==='shell'?2:+(t==='pearl')
      const path=line+'ABCDE'[j]
      if(j!==end)special.current??=path
      if(t==='wind'||t==='key'||t==='shell'||t==='gate')special[t]??=path
      if(gust&&dx>=3)special.far??=path
      if(far)special.flight??=path
      const bits=(j!==end?1:0)|(t==='gate'?2:0)|(gust&&dx>=3?4:0)
      // Count a sacrifice only when a reachable alternative would increase
      // a counter now. Riding a current directly to a prize is a collection.
      const passed=!!(t==='key'||t==='wind')&&row.some((u,x)=>{
        if(!gust&&Math.abs(pos-x)>(wing?2:1)||u==='gate'&&!key)return false
        const dest=row[x+(u==='left'?-2:u==='right'?2:0)]
        return stars<3&&(dest==='star'||dest==='gate')||pearls<3&&(dest==='shell'||dest==='pearl')
      })
      dfs(y+1,end,wing&&!far,t==='wind',key||t==='key',Math.min(3,stars+a),Math.min(3,pearls+b),path,
          mechanics|bits,rewards+(a?'星':b===1?'珠':b===2?'双':'·'),far?y+1:flight,naked&&collect.includes(v),passedPrize||passed)
    }
    if(!options)blocked++
  }
  dfs(0,2,true,false,false,0,0,'',0,'',0,true,false)
  return {id,n,full,drift,zero,one,special,used,canAlwaysCollect,direct,blocked,solved,both,paths,order,flights:[...flights]}
}
export function series(limit){
  const fresh=[],legacy=[]
  for(let i=0;i<limit;i++){
    fresh.push(explore(i))
    legacy.push(explore(i,chart(i)))
  }
  const report=rows=>({
    count:rows.length,
    paths:rows.reduce((a,b)=>a+b.paths,0),
    blocked:rows.reduce((a,b)=>a+b.blocked,0),
    sizes:[5,6,7,8].map(n=>rows.filter(x=>x.n===n).length),
    trade:rows.filter(r=>!r.canAlwaysCollect).length,
    direct:rows.filter(r=>r.direct).length,
    patterns:new Set(rows.map(r=>r.order)).size,
    required:[1,2,4].map(k=>rows.filter(r=>r.used&k).length),
    both:rows.filter(r=>r.both).length,
    wrong:rows.filter(r=>!r.drift||!r.full||!r.one||r.id&&r.both||r.blocked).map(r=>r.id)
  })
  return {fresh,legacy,stats:[report(legacy),report(fresh)]}
}
