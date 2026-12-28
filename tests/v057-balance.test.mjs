import assert from 'node:assert/strict'
import test from 'node:test'
import {play} from './seas-fixtures.mjs'
import {album} from './v025-fixtures.mjs'
import {exposed,finisher,lamp,pathHint} from '../src/domain/reef.ts'
import {letterPending} from '../src/domain/seas.ts'
import {scaleBook} from '../src/domain/scales.ts'
import {pilot} from '../src/domain/pilot.ts'
import {inspectArchive,archive} from '../src/platform/archive.ts'
import {board,source,fire,surge,pearlAt,score,stars} from '../src/domain/homeward.ts'
import {markOf} from '../src/domain/sigils.ts'
import {sailingChoices,forecast} from '../src/ui/portGuide.ts'

function take(g,slot){
  const {act}=g
  act('land',{option:'bow'})
  for(let n=0;n<40;n++){
    const a=g.state.activity
    if(a.phase==='won')return
    if(a.volley?.held){act('shoot',{action:a.roundsDone,key:'star',family:a.party[0]});continue}
    if(a.issued){g.pick();continue}
    if(a.reef&&exposed(a)){act('secure',{key:exposed(a)});continue}
    if(a.reef&&!lamp(a)&&!finisher(a)){act('charge');continue}
    if(letterPending(a)){act('signal',{key:'carry'});continue}
    if(!a.swapped&&a.roundsDone===1&&slot){
      act('switch',{family:a.party[slot]});continue
    }
    const skill=a.reef?finisher(a)?'burst':pathHint(a):pilot(a).skill
    act('attack',{skill})
  }
  assert.fail('unfinished')
}
test('V0.57 全收集旧档跨岛重访，18 枚彩鳞全可达，存取和货币对账',()=>{
  const g=play(album)
  let q=0
  for(let k=0;k<4;k++){
    g.act('travel',{area:k})
    for(let j=k?1:3;j<6;j++){
      const node=(k+1)+'-'+j
      g.act('sail',{node})
      const start=g.state,items=start.study.history.length
      const solo=play(start)
      take(solo,0)
      const slot=start.activity.party.findIndex((x,i)=>i>0)
      assert.ok(slot>0)
      take(g,slot)
      const a=g.state.activity
      assert.equal(scaleBook(g.state).painted,true,node+' '+a.turns.map(z=>z.skill))
      assert.ok(g.state.study.history.length<=solo.state.study.history.length,node)
      q+=g.state.study.history.length-items
      g.reload()
      g.act('claim')
    }
  }
  const money=album.growth.shells+36
  assert.equal(scaleBook(g.state).rainbow.length,18)
  assert.equal(g.state.growth.shells,money)
  const best=scaleBook(g.state).price
  g.act('shop')
  g.act('buy',{key:'whale'})
  assert.equal(g.state.growth.shells,money-best)
  g.act('refund',{key:'whale'})
  assert.equal(g.state.growth.shells,money)
  assert.equal(inspectArchive(archive(g.state),g.state.mode).growth.shells,money)
  console.log('18 rainbow',q,'questions',money,'shells')
})

const crew=Array.from({length:10},(_,i)=>i)
export function compare(i,opener,route){
  let f=opener,b=source(i,0,33),log=''
  const path=[]
  while(!b.end){
    const card=sailingChoices(b,f,crew,{})[route==='guard'?0:1]
    let j=surge(b),tool=0
    if(route!=='plain'&&card){j=card.j;tool=card.tool;f=card.f}
    else if(route==='guard'&&b.riposte){
      const k=pearlAt(b)>=0?pearlAt(b):b.left.findIndex((n,k)=>n&&k!==j)
      if(k>=0)j=k
    }
    const a=forecast(b,f,j,tool)
    path.push([f,j,tool,a.trick,a.damage])
    log+=String(f)+j+(tool?markOf(tool):0)
    b=fire(b,f,j,tool)
  }
  assert.deepEqual(board(i,{aid:0,edition:33,log}),b)
  return {i,opener,route,score:score(b),stars:stars(b),step:b.step,hearts:b.hearts,pearls:b.pearls,path}
}
test('V0.57 110 个相同开局的蓝金路线均有更好的港，至少一港随首发反转',()=>{
  let blue=0,gold=0,tie=0
  const winners=[]
  for(let i=0;i<11;i++){
    const signs=new Set()
    for(const f of crew){
      const [plain,a,b]=['plain','guard','side'].map(k=>compare(i,f,k))
      assert.equal(plain.hearts,3)
      const delta=Math.sign(a.score-b.score)
      signs.add(delta)
      if(delta===1)blue++;else if(delta===-1)gold++;else tie++
    }
    winners.push(signs)
  }
  assert.ok(blue>0&&gold>0)
  assert.ok(winners.some(s=>s.has(1)&&s.has(-1)))
  assert.ok(winners.some(s=>!s.has(1))&&winners.some(s=>!s.has(-1)))
  console.log('Different openings',blue,gold,tie)
})
