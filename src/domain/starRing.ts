import type {Sail} from './starSail.ts'

// A digit is the seat (0,1,2) and direction (even left, odd right).
// Keep only this flight and the most recently completed one. A crew
// change never restores a spent distance or changes the current chart.
export type Ring={rounds:number;short:number;deep:number;crowns:number;chain:number;best:number;
  sparks:number;line:string;last:string;long:boolean;
  // at counts legacy long arrows. extra counts accepted arrows beyond the
  // first in each victory, so six shots never fund six battle rewards.
  rush?:{at:number;extra:number;plumes:number}}
export type Track={marks:number[];racks:number[][];start:number;size:number}
export type Arrow={support?:string;family:string;key:'paw'|'star';ring?:true;net?:true;flight?:string}
export const compass=(n:number)=>(n%12+12)%12
export const fullColour=(s:Sail)=>/^[a-j]{18}$/.test(s.sky?.album??'')
export const emptyRing=(s:Sail):Ring=>({rounds:0,short:0,deep:0,crowns:0,chain:0,best:0,sparks:0,line:'',last:'',long:fullColour(s)})
type Rack=number[]
const sets:Rack[]=[[1,2,3],[1,2,4],[1,3,4],[1,3,5],[1,2,5],[2,3,5],[2,3,4],[1,4,5],[2,4,5],[3,4,5]]
function delta(r:Rack,n:number){return r[n>>1]*(n%2?1:-1)}
const seats=(line:string)=>[...line].map(c=>Number(c)>>1)
export function spent(line:string){return seats(line.slice(line.length-line.length%3))}
export function nextSpot(t:Track,pos:number,index:number,n:number){
  return compass(pos+delta(t.racks[Math.floor(index/3)],n))
}
// Build the puzzle by walking a legal solution, not by tossing arbitrary
// stars on a circle. At the start at least two different stars can be hit.
// Prefer forks that need a change of direction and are not simple sweeps.
export function ringTrack(node:string,round:number,long:boolean):Track{
  const port=Number(node[0])*37+Number(node[2])*11
  let seed=(Math.imul(port,0x123cd)+Math.imul(round+1,0x7641d)+Number(long)*907)>>>0
  function take(n:number){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0
    return (seed>>>8)%n
  }
  const rack=(port+round%10*3+Math.floor(round/10)%10*2)%10
  const start=take(12),first=sets[rack]
  const racks=[first]
  if(long)racks.push(sets[(rack+1+take(9))%10])
  const size=long?6:3
  for(let trial=0;trial<80;trial++){
    const marks:number[]=[]
    let pos=start,mask=0
    for(const r of racks){
      const pool=[...r]
      while(pool.length){
        const step=pool.splice(take(pool.length),1)[0],way=take(2)
        mask|=1<<way
        pos=compass(pos+step*(way?1:-1));marks.push(pos)
      }
    }
    if(new Set([start,...marks]).size!==size+1||mask!==3)continue
    if(!marks.slice(1).some(n=>first.includes(Math.min(compass(start-n),compass(n-start)))))continue
    return {start,marks:marks.sort((a,b)=>a-b),racks,size}
  }
  // Deterministic backstop for a bounded generator on a slow device.
  const t={start,marks:[] as number[],racks,size}
  const search=(pos:number,line:string):boolean=>{
    if(line.length===size)return t.marks.slice(1).some(n=>first.includes(Math.min(compass(start-n),compass(n-start))))
    for(let d=0;d<6;d++){
      if(spent(line).includes(d>>1))continue
      const to=nextSpot(t,pos,line.length,d)
      if(to===start||t.marks.includes(to))continue
      t.marks.push(to)
      if(search(to,line+d))return true
      t.marks.pop()
    }
    return false
  }
  if(!search(start,''))throw Error('Unreachable sky track')
  t.marks.sort((a,b)=>a-b)
  return t
}
export function traceRing(t:Track,line:string){
  const path=[t.start],lit:number[]=[]
  let hit=false
  for(const [i,d] of [...line].entries()){
    const pos=nextSpot(t,path[i],i,+d)
    hit=t.marks.includes(pos)&&!lit.includes(pos)
    if(hit)lit.push(pos)
    path.push(pos)
  }
  return {path,lit,pos:path.at(-1)!,hit}
}
// A missed star breaks the crown attempt. A single new feather then flies
// to a reachable endpoint on every remaining shot. No random or stored target.
function feather(t:Track,pos:number,prefix:string,visited:number[]){
  const used=spent(prefix)
  const choices=[0,1,2,3,4,5].filter(d=>!used.includes(d>>1))
    .map(d=>nextSpot(t,pos,prefix.length,d))
  const fresh=choices.filter(k=>!visited.includes(k))
  const pool=fresh.length?fresh:choices
  let seed=t.start+1
  for(const n of [...t.marks,...[...prefix].map(Number)])seed=Math.imul(seed^n,16777619)>>>0
  return pool[(seed>>>8)%pool.length]
}
export type Landing='star'|'feather'|'miss'
export function traceFlight(track:Track,line:string,offset=0){
  const {path,pos}=traceRing(track,line)
  const lit:number[]=[],landings:Landing[]=[]
  let chasing=false,bird:number|undefined
  for(let i=0;i<=line.length;i++){
    const next=path[i+1]
    if(chasing&&i>=offset&&i<track.size){
      bird=feather(track,path[i],line.slice(0,i),path.slice(0,i+1))
      if(i===line.length)break
      landings.push(next===bird?'feather':'miss')
      bird=undefined
    }else if(i<line.length){
      const hit=track.marks.includes(next)&&!lit.includes(next)
      if(hit)lit.push(next)
      else chasing=true
      landings.push(hit?'star':'miss')
    }
  }
  const score=landings.filter(x=>x!=='miss').length
  return {path,pos,lit,landings,bird,score,hit:!!line&&landings.at(-1)!=='miss'}
}
export function ringView(node:string,s:Sail,previous=false,draft?:string){
  const log=s.ring??emptyRing(s)
  const old=previous&&!!log.last,line=old?log.last:log.line+(draft??'')
  const track=ringTrack(node,log.rounds-Number(old),old?log.last.length===6:log.long)
  const start=(log.deep-Number(old))*6
  const offset=track.size!==6?6:log.rush?Math.max(0,log.rush.at-start):!old&&draft!==undefined?log.line.length:6
  return {track,log,line,used:spent(line),offset,...traceFlight(track,line,offset)}
}
export function longRing(s:Sail){return s.ring?.long??fullColour(s)}
export function canFly(s:Sail,line:string){
  const prefix=s.ring?.line??''
  return longRing(s)&&typeof line==='string'&&line.length>0&&validLine(prefix+line)
}
export function settleFlight(node:string,s:Sail,flight:string){
  if(!canFly(s,flight))return
  const {log,line,score,lit,landings}=ringView(node,s,false,flight)
  const rush=log.rush??{at:log.deep*6+log.line.length,extra:0,plumes:0}
  const fresh=landings.slice(log.line.length)
  const progress={...log,sparks:log.sparks+fresh.filter(k=>k==='star').length,
    rush:{at:rush.at,extra:rush.extra+flight.length-1,
      plumes:rush.plumes+fresh.filter(k=>k!=='miss').length}}
  if(line.length<6)return {...progress,line}
  const crown=lit.length===6&&score===6
  const chain=crown?log.chain+1:0
  return {...progress,line:'',last:line,rounds:log.rounds+1,deep:log.deep+1,
    crowns:log.crowns+Number(crown),chain,best:Math.max(chain,log.best)}
}
export const wingRank=(score:number)=>score===6?'极光冠':score===5?'银翼':score>=3?'铜翼':'星羽'
export function wingFill(plumes:number,page:number){
  const total=Math.floor(plumes/36),tail=plumes%36
  return {total:total+Number(tail>=6*(page+1)),lit:total?6:Math.max(0,Math.min(6,tail-6*page))}
}
export function nextRing(node:string,s:Sail,after:Sail,digit:number){
  const {track,log,line,used}=ringView(node,s)
  if(log.rush||!Number.isInteger(digit)||digit<0||digit>5||used.includes(digit>>1))return
  const next=line+digit,result=traceRing(track,next)
  const sparks=log.sparks+Number(result.hit)
  if(next.length<track.size)return {...log,line:next,sparks}
  const perfect=result.lit.length===track.size,master=track.size===6
  const chain=master&&perfect?log.chain+1:0
  return {rounds:log.rounds+1,short:log.short+Number(!master&&perfect),deep:log.deep+Number(master),
    crowns:log.crowns+Number(master&&perfect),chain,best:Math.max(log.best,chain),
    sparks,last:next,line:'',long:fullColour(after)}
}
export function digitFor(party:string[],a:Arrow){
  return party.indexOf(a.family)*2+Number(a.key==='star')
}
export function sameRing(a?:Ring,b?:Ring){
  return a===b||!!(a&&b&&a.rounds===b.rounds&&a.short===b.short&&a.deep===b.deep&&
    a.crowns===b.crowns&&a.chain===b.chain&&a.best===b.best&&a.sparks===b.sparks&&
    a.line===b.line&&a.last===b.last&&a.long===b.long&&
    a.rush?.at===b.rush?.at&&a.rush?.extra===b.rush?.extra&&a.rush?.plumes===b.rush?.plumes)
}
function validLine(v:string){
  if(typeof v!=='string'||!/^[0-5]{0,6}$/.test(v))return false
  for(let j=0;j<v.length;j+=3){
    const part=v.slice(j,j+3)
    if(new Set(seats(part)).size!==part.length)return false
  }
  return true
}
export function validRing(s:Sail,node?:string){
  const r=s.ring
  if(r===undefined)return true
  if(!s.sky||s.laps<6||!r||typeof r!=='object'||Array.isArray(r)||
    Object.keys(r).sort().join()!=='best,chain,crowns,deep,last,line,long,rounds'+(r.rush===undefined?'':',rush')+',short,sparks')return false
  const {rounds,short,deep,crowns,chain,best,sparks,line,last,long}=r
  if(![rounds,short,deep,crowns,chain,best,sparks].every(n=>Number.isSafeInteger(n)&&n>=0)||
    typeof long!=='boolean'||!validLine(line)||!validLine(last)||line.length>=(long?6:3)||
    last.length!==(deep?6:rounds?3:0)||!rounds&&!line||long&&!fullColour(s)||
    !long&&(deep>0||!line&&fullColour(s))||deep>rounds||short>rounds-deep||
    crowns>deep||chain>best||best>crowns||!!best!==!!crowns||
    chain<best&&chain+best>crowns||crowns===deep&&chain!==deep)return false
  const steps=(rounds+deep)*3+line.length,won=short*3+crowns*6
  const rush=r.rush,totalLong=deep*6+line.length
  if(rush!==undefined){
    if(!long||!rush||typeof rush!=='object'||Array.isArray(rush)||Object.keys(rush).sort().join()!=='at,extra,plumes'||
      ![rush.at,rush.extra,rush.plumes].every(k=>Number.isSafeInteger(k)&&k>=0))return false
    const moves=totalLong-rush.at
    const minWins=Math.ceil(totalLong/6)-Math.floor(rush.at/6)
    if(moves<=0||rush.extra>moves-minWins||rush.plumes>moves||
       rush.plumes<Math.max(0,crowns*6-rush.at))return false
  }
  if(steps-(rush?.extra??0)>(s.laps-6)*3+s.path.length||sparks<won||sparks>steps-(rounds-short-crowns))return false
  if(node){
    const active=ringView(node,s),old=last?ringView(node,s,true):undefined
    if(rush){
      const recent=[...(last.length===6?old!.landings:[]),...active.landings]
      const moves=totalLong-rush.at
      const known=recent.slice(-moves).filter(v=>v!=='miss').length
      if(rush.plumes<known||rush.plumes>known+Math.max(0,moves-recent.length))return false
    }
    const paid=sparks-active.lit.length-(old?.lit.length??0)
    const perfect=!!old&&old.lit.length===last.length
    const high=rounds-short-crowns-Number(!!old&&!perfect)
    const low=won-(perfect?last.length:0)
    if(deep&&!!chain!==perfect||!deep&&rounds&&perfect&&!short||
       low<0||high<0||paid<low||paid>steps-line.length-last.length-high)return false
  }
  return true
}
