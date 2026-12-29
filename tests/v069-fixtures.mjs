import {marks,champ} from './v025-fixtures.mjs'
import {play} from './seas-fixtures.mjs'
import {guest} from '../src/domain/debut.ts'
import {present} from '../src/ui/model.ts'
import {star} from './v067-fixtures.mjs'
import {familyId} from '../src/domain/homeward.ts'
import {family} from '../src/domain/content.ts'
import {ringCourse} from '../src/domain/ringWaters.ts'

export function opener(node){
 const from=marks.get('story-'+node),g=play(from),extra=guest(from)
 g.act('land',{option:'coast65',...extra?{family:extra.pet}:{}})
 for(let i=0;i<40;i++){
   const a=g.state.activity
   if(a.volley?.held)return g.state
   if(a.issued){g.pick();continue}
   if(a.reef){
     const r=present(g.state).reef
     if(r.ready)g.act('secure',{key:r.ready})
     else if(!r.left)g.act('charge')
     else g.act('attack',{skill:r.hint})
   }else g.act('attack',{skill:a.roundsDone?'guard':'light'})
 }
 throw Error(node)
}

export const allPaths=[]
function walk(t=[4]){
  if([3,11].includes(t.at(-1))){allPaths.push(t.slice(1));return}
  const v=t.at(-1)
  for(let n=0;n<12;n++){
    if(t.includes(n)||Math.abs(n%4-v%4)+Math.abs((n>>2)-(v>>2))!==1)continue
    walk([...t,n])
  }
}
walk()
allPaths.sort((a,b)=>a.length-b.length)
export const pathText=t=>t.map(k=>k.toString(12)).join('')
export const pilots=Array.from({length:10},(_,i)=>familyId(i))
// Independent of drift, reach, the game solver and recorded achievements.
export function solutions(id,k){
  const {side,lamps,buoy}=ringCourse(id,k)
  const el=family(id).element
  const net=el==='芽'?['0,-1','1,-1']:el==='潮'?['0,1','1,1']:['-1,0','0,1']
  return allPaths.filter(t=>t.at(-1)===3+side*8&&t.includes(buoy)&&
    lamps.every(n=>t.slice(0,-1).some(v=>n===v||net.includes([n%4-v%4,(n>>2)-(v>>2)].join())))).map(pathText)
}
export const gold=['5123','0159ab','89a623','8956ab','5123','59ab']
export const winners=['F03','F01','F01','F01','F02','F01']
export function travel(g,water,pilot,path,card){
 const args={area:water,family:pilot,...card!==undefined?{attempt:card}:{}}
 g.act('lantern',{key:'launch',...args})
 for(let i=0;i<path.length;i++)g.act('lantern',{key:'row',...args,option:path.slice(0,i),action:parseInt(path[i],12)})
 return g.state.voyage.lanterns
}
export function crowns(){
 const g=play(star(champ))
 gold.forEach((path,i)=>travel(g,i>>1,winners[i],path))
 return g.state
}
