import {current,netView} from '../src/domain/shoals.ts'
export function routeOf(v,k,lap=1){
  const {round,seed}=netView(v,k,lap)
  return [0,1,2].map(n=>{
    const w=current(k,seed,round,n)
    const lane=Array.from({length:w.width},(_,i)=>i).find(i=>w.exit(i)===w.dest)
    return {lane,move:w.move(lane),wrong:w.move(k?2:(lane+1)%w.width)}
  })
}
export const headings=(g,k)=>routeOf(g.state.voyage.homeward,k,g.state.lap).map(s=>s.move)
export async function finishNet(i,hit,view,at=0,frame=async()=>{}){
  const k=i===1?0:1,m=await view(),path=routeOf(m.homeward,k,m.lap)
  for(let n=at;n<3;n++){
    await frame(k+'-'+n+'-open')
    if(k){
      let a=2
      while(a!==path[n].lane){
        const right=path[n].lane>a
        await hit('tilt-'+n+'-'+a+'-'+(right?'r':'l'),175)
        a+=right?1:-1
      }
      await frame(k+'-'+n+'-beam')
    }
    await hit('haul-'+path[n].move,248)
  }
}
