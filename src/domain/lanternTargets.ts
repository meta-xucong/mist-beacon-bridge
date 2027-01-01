import {drift,litQuay,shortestCatch,ringId,nextRing,nextChart,detour,type Lanterns,type Outing} from './lanterns.ts'
import {ringCourse} from './ringWaters.ts'
import {starDuo} from './currentCharts.ts'

// Which nets can catch all three at par. Verified against every path; no
// solution or stored hint. The roster order breaks ties within one net.
const nets=['焰','芽焰','芽潮焰','芽','潮','芽']
type Mate={id:string;element:string}
export function nextQuay(book:Lanterns,crew:Mate[]){
  const last=book.last
  if(!last||!crew.length)return
  const lit=litQuay(book)
  const from=last.water*2+drift(last)!.end
  const pilot=crew.find(m=>m.id===last.pilot)??crew[0]
  const choices=[]
  for(let j=1;j<=6;j++){
    const i=(from+j)%6,water=i>>1,side=i%2
    const record=book.best?.[i]
    if(record&&shortestCatch(water,drift(record)!))continue
    const available=crew.filter(m=>nets[i].includes(m.element))
    // Revisit a known bank only when the goal is achievable.
    if(!available.length&&record)continue
    const mate=available.find(m=>m.element!==pilot.element)??available[0]??pilot
    const priority=Number(!lit[side])*64+Number(!record)*32+
      Number(!!available.length)*16+Number(mate.element!==pilot.element)*8+6-j
    choices.push({water,side,pilot:mate.id,priority})
  }
  return choices.sort((a,b)=>b.priority-a.priority)[0]
}

// For a finished partner, leave the album on a chart another owned
// partner has yet to solve. Manual partner selection always wins.
export function nextAlbum(book:Lanterns,crew:Mate[],id:string){
  for(const pilot of [id,...crew.map(m=>m.id).filter(m=>m!==id)]){
    const card=nextRing(book,pilot),map=ringCourse(pilot,card)
    if(map&&book.night?.album[ringId(pilot,card)]?.length!==map.par)return {pilot,card}
  }
  return {pilot:id,card:nextRing(book,id)}
}
export function longestLeg(rows:Outing[]){
  return rows.reduce((best,row,k)=>detour(row)>detour(rows[best])?k:best,0)
}
export function studyLeg(book:Lanterns){
  const rows=book.relay?.rows
  if(rows?.length===3){
    const at=longestLeg(rows)
    // All equal at par: revisit the last played stage with reversed nets.
    const slot=detour(rows[at])?at:(book.relay?.last?.card??8)%3
    const {card,pilot}=rows[slot],last=book.relay?.last
    // A tied finish keeps the record holder. Alternate the actual last
    // starter on a mastered trip, even when the record did not move.
    const previous=!detour(rows[at])&&last&&last.card===card&&drift(last)?.completed?last.pilot:pilot
    const reverse=starDuo(card!)!.find(id=>id!==previous)!
    // Different starting nets can have different par values for the same map.
    const longer=ringCourse(reverse,card)!.par>ringCourse(pilot,card)!.par
    return {card:card!,pilot:detour(rows[slot])&&longer?pilot:reverse}
  }
  const card=nextChart(book)
  const [first,second]=starDuo(card)!
  const relay=book.relay
  if(relay?.last?.card===card)return {card,pilot:relay.last.pilot}
  const previous=relay?.previous?.[0]
  // Compare only the route the player actually took. The two nets on a
  // given chart have disjoint winning paths. Do not search for a solution.
  if(!rows?.length&&previous&&!detour(previous)&&previous.path.length===ringCourse(first,card)!.par&&
    drift({...previous,card,pilot:first})?.completed)return {card,pilot:second}
  return {card,pilot:first}
}
