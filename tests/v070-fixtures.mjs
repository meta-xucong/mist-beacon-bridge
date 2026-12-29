import {marks} from './v025-fixtures.mjs'
import {play} from './seas-fixtures.mjs'
import {guest} from '../src/domain/debut.ts'
import {family} from '../src/domain/content.ts'
import {ringCourse} from '../src/domain/ringWaters.ts'
import {allPaths,pathText,crowns,pilots,travel,solutions} from './v069-fixtures.mjs'

export function openingGame(node){
 const from=marks.get('story-'+node),g=play(from),extra=guest(from)
 g.act('land',{option:'coast70',...extra?{family:extra.pet}:{}})
 if(g.state.activity.reef)g.act('charge')
 if(g.state.activity.issued)g.pick()
 return g
}
export const move=(t)=>({key:'pair70',family:t.second?t.mate:t.lead,skill:t.second?t.reply:t.skill,action:+t.second})
export function completeAlbum(from=crowns()){
 const g=play(from)
 for(const id of pilots)for(let k=0;k<6;k++){
   const text=solutions(id,k)[0]
   if(g.state.voyage.lanterns.night?.album[id+'-'+k]?.length!==text.length)travel(g,k%3,id,text,k)
 }
 return g.state
}
// This enumerator does not call drift(), reach() or read the par value.
const nets={'芽':['0:-1','1:-1'],'潮':['0:1','1:1'],'焰':['-1:0','0:1']}
export function routes(id,k){
 const {side,lamps,buoy,mate,rock}=ringCourse(id,k)
 const pair=[id,mate].map(a=>nets[family(a).element])
 return allPaths.filter(t=>t.at(-1)===3+side*8&&t.includes(buoy)&&!t.includes(rock)&&
   lamps.every(n=>t.slice(0,-1).some((v,i)=>n===v||
    pair[+(i>t.indexOf(buoy))].includes([n%4-v%4,(n>>2)-(v>>2)].join(':'))))).map(pathText)
}
