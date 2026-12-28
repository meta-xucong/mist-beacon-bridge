import {options,pilots} from './v058-pilot.mjs'

// No lookahead. Choose a visibly safe action first, then an available
// compass, missing medal conditions and finally damage.
export function steer(b,goal,crew=pilots){
 function score(m){
  return m.hearts*600+Number(b.pilots[goal]<0&&m.next.pilots[goal]>=0)*240+
    Number(m.got)*(b.hits<2?120:1)+Number(!b.relay&&m.next.relay)*34+
    m.damage.reduce((n,d)=>n+d,0)*6+Number(m.next.ward)*2+Number(m.f===b.previous)
 }
 return options(b,crew).sort((a,c)=>score(c)-score(a))[0]
}
