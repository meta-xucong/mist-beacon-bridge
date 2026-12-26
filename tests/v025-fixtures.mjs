import {headings} from './nets.mjs'
import assert from 'node:assert/strict'
import {voyage14,play} from './seas-fixtures.mjs'
import {planStars} from './tide-strategy.mjs'
import {source,fire,board,emptyRun,crowned,familyId,pearlAt,qualifies,surge} from '../src/domain/homeward.ts'
import {present} from '../src/ui/model.ts'
export const marks=new Map()
export const album=voyage14('F02',true,(id,s)=>marks.set(id,s))
const friend=play(marks.get('story-2-3'))
friend.act('land')
friend.fight(()=>{},true)
assert.ok(friend.state.activity.joined)
marks.set('friend',friend.state)
export function official(g,i,path){
  const act=(key,action,extra={})=>g.act('expedition',{area:i,action,key,...extra})
  const row=g.state.voyage.homeward?.ports[i]
  if(row?.run)act('retry',row.run.log.length/3)
  for(const [n,{f,j,relic}] of path.entries())act('cast',n,{family:familyId(f),option:''+j+relic})
  assert.ok(board(i,g.state.voyage.homeward.ports[i].run).won)
}
export function challenge(i,kind){
  if(kind==='solo')return planStars(i,3,['F01'])
  // Take the pearl on the opening wave under the salvaged shield, then
  // intercept. The eye's light protects the second pearl in wave two.
  let b=source(i,3)
  const path=[]
  while(!b.end&&b.step<32){
    const j=!b.turn&&pearlAt(b)>=0?pearlAt(b):surge(b)
    const f=b.step===0?2:0
    path.push({f,j,relic:0});b=fire(b,f,j,0)
  }
  const run={aid:3,edition:24,log:path.map(a=>''+a.f+a.j+'0').join('')}
  assert.ok(qualifies(kind,run,b),i+' '+kind+' '+run.log)
  return path
}
const g=play(album)
for(let i=0;i<11;i++){
  const v=g.state.voyage.homeward
  const path=planStars(i,v?emptyRun(v).aid:0,present(g.state).roster.map(p=>p.id).sort(),undefined,1,33)
  official(g,i,path)
  if([1,3].includes(i)){
    marks.set('net-'+i,g.state)
    for(const [action,option] of headings(g,i===1?0:1).entries()){
      g.act('expedition',{area:i,action,key:'haul',option})
      g.reload()
    }
  }
}
export const champ=g.state
assert.ok(crowned(champ.voyage.homeward))
marks.set('champ',champ)
