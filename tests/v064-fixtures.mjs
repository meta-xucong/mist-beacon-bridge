import assert from 'node:assert/strict'
import {champ,marks} from './v025-fixtures.mjs'
import {play} from './seas-fixtures.mjs'
import {present} from '../src/ui/model.ts'
import {markOf} from '../src/domain/sigils.ts'
import {board,emptyRun,surge,current,familyId} from '../src/domain/homeward.ts'
import {hunt,nestLane} from '../src/domain/starBow.ts'

export function aimed(node='1-3',relay=false,from=marks.get('story-'+node)){
  const g=play(from)
  g.act('land',{option:relay?'bow':'relay62'})
  for(let n=0;n<36;n++){
    const a=g.state.activity
    if(a.volley?.held)return g
    if(a.issued){g.pick();continue}
    if(a.reef){
      const r=present(g.state).reef
      if(r.ready)g.act('secure',{key:r.ready})
      else if(!r.left)g.act('charge')
      else g.act('attack',{skill:r.hint})
    }else if(relay&&a.roundsDone===1&&!a.swapped){
      g.act('switch',{family:a.party[1]})
    }else g.act('attack',{skill:a.roundsDone?'guard':'light'})
  }
  assert.fail('No star bow at '+node)
}
export function shoot(g,key,family=g.state.activity.active){
  const a=g.state.activity
  const args={family,key,action:a.roundsDone,...key==='paw'&&hunt(g.state)?{area:nestLane(a)}:{}}
  g.act('shoot',args)
  g.no('shoot',args)
  g.reload()
  return g.state
}
export function eggMap(){
  for(const node of ['1-3','1-4','1-5']){
    const g=aimed(node)
    shoot(g,'star')
    g.act('claim')
    if(g.state.voyage.pets.nest?.eggs[1]?.step===0)return g.state
  }
  assert.fail('missing egg')
}

export function crossing(i,tool=25,base=champ){
  const g=play(base),row=()=>g.state.voyage.homeward.ports[i]
  const sea=()=>board(i,row().run??emptyRun(g.state.voyage.homeward))
  g.act('expedition',{area:i,key:'retry',action:row().run.log.length/3})
  const cast=(f,j,t=0)=>{
    const options={area:i,key:'cast',action:sea().step,family:familyId(f),option:''+j+(t===25?'p':t===0?'0':markOf(t))}
    g.act('expedition',options)
    g.no('expedition',options)
  }
  while(!sea().wave&&sea().step<25)cast(0,surge(sea()))
  const second=g.state,start=sea(),move=current(start)
  assert.equal(start.wave,1)
  cast(1,move.side,tool)
  const hit=g.state
  while(!sea().end&&sea().step<33)cast(1,surge(sea()))
  assert.ok(sea().won)
  g.reload()
  return {start,second,hit,run:row().run,result:sea(),state:g.state}
}
