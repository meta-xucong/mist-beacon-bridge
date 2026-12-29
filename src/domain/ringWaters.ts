import {starCourse} from './currentCharts.ts'
// Each row fixes three lamps, a buoy to sail through, the bank (tree 0,
// boat 1) and the minimum length. These coordinates form the replay format.
// Keep ids stable. The independent solver in v069.test checks all 60 charts.
type Card=[number,number,number,number,number,number]
const charts:Record<string,Card[]>={
  F01: [[5,7,8,10,1,4], [0,1,5,7,1,6], [5,8,10,7,0,6], [2,5,9,0,0,8], [0,5,6,2,1,8], [1,5,10,8,0,8]],
  F02: [[1,2,7,0,0,4], [2,7,8,10,0,6], [0,2,5,7,1,6], [1,8,10,7,0,8], [1,5,8,7,1,8], [0,2,6,5,1,8]],
  F03: [[0,6,9,2,0,4], [5,7,9,0,0,6], [2,7,10,0,0,6], [0,7,10,8,1,8], [2,6,8,0,1,8], [0,7,9,10,1,8]],
  F04: [[1,7,10,9,1,4], [8,9,10,7,0,6], [1,6,8,7,1,6], [0,1,10,2,0,8], [0,2,10,7,0,8], [1,7,8,10,0,8]],
  F05: [[2,6,7,0,0,4], [2,9,10,7,0,6], [2,8,9,10,1,8], [1,2,8,10,0,8], [2,6,8,7,1,8], [0,5,9,2,1,8]],
  F06: [[1,2,5,0,0,4], [0,7,9,2,0,6], [1,2,7,0,1,6], [1,6,7,10,1,8], [0,5,7,10,0,8], [0,6,10,8,1,8]],
  F07: [[7,9,10,8,1,4], [1,8,9,7,1,6], [6,7,8,1,0,8], [0,7,9,2,1,8], [0,1,10,7,0,8], [0,9,10,2,0,8]],
  F08: [[1,2,6,0,0,4], [1,2,7,5,1,6], [2,6,7,9,0,8], [6,7,8,0,1,8], [0,1,7,10,0,8], [2,5,8,0,1,8]],
  F09: [[0,1,7,2,0,4], [1,2,9,7,0,6], [0,2,5,9,1,8], [2,5,8,10,0,8], [2,6,8,10,1,8], [2,8,9,7,1,8]],
  F10: [[1,5,6,7,1,4], [8,9,10,7,1,6], [0,7,9,10,0,8], [0,5,10,2,1,8], [5,8,10,1,1,8], [1,2,10,8,0,8]]
}
export const coursesPerPilot=6
type Course={lamps:number[];buoy:number;side:number;par:number;rock?:number;mate?:string}
export function ringCourse(id:string,card?:number):Course|undefined{
  if(card===undefined||!Number.isInteger(card)||!Object.hasOwn(charts,id))return
  if(card>=6)return starCourse(id,card)
  const c=charts[id][card]
  if(c)return {lamps:c.slice(0,3),buoy:c[3],side:c[4],par:c[5]}
}
