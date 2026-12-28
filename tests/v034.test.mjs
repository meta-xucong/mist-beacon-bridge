import {priceOf} from '../src/domain/outfits.ts'
import assert from 'node:assert/strict'
import {test} from 'node:test'
import {album,marks} from './v025-fixtures.mjs'
import {play} from './seas-fixtures.mjs'
import {apply,valid} from '../src/domain/game.ts'
import {command} from '../src/domain/model.ts'
import {bookOf,printRoute,sighting} from '../src/domain/footprints.ts'
import {aim,board,fire,source,surge,rebounds,canTrain,qualifies} from '../src/domain/homeward.ts'
import {forecast} from '../src/ui/portGuide.ts'
import {present} from '../src/ui/model.ts'
import {outfit,wardrobe} from '../src/domain/outfits.ts'
import {decoration} from '../src/domain/content.ts'
import {needsPractice,drills} from '../src/domain/companions.ts'

const follow=(g,family,stamp=true)=>{
  const path=printRoute(family,g.state.lap)+(stamp?'*':'')
  for(const [action,key] of [...path].entries()){
    const a={family,action,key}
    const c=command(g.state,'followPrint',a)
    g.act('followPrint',a)
    assert.equal(apply(g.state,c).ok,false)
    g.no('followPrint',a)
    g.reload()
  }
}
const train=(g,family,option,tier=3)=>{
  if(needsPractice(g.state,family))for(const key of drills[family])g.act('rehearse',{family,key})
  while(g.state.growth.families[family]<tier)g.act('evolve',{family,key:'aboard',action:g.state.growth.families[family],option})
}
const ship=()=>{const g=play(album);g.act('crew');return g}
const cast=(family,option,action,area=3)=>({area,key:'cast',family,option,action})

test('T90 空位指向真实关卡，没开岛只预览，未结伴或塔没亮不能提前拿星印',()=>{
  for(const [from,family,node] of [['map-1-1','F10','1-1'],['map-1-2','F04','1-2'],['map-1-4','F04','1-4'],['map-4-6','F10','4-6']]){
    const g=play(marks.get(from))
    const {growth,study}=g.state
    g.act('crew')
    const key=printRoute(family)[0]
    g.no('followPrint',{family,action:0,key:String((+key+1)%3)})
    g.no('followPrint',{family:'__proto__',key,action:0})
    g.no('followPrint',{family,action:0,key,node})
    g.no('sail',{family,node})
    if(from==='map-1-1'){
      g.no('followPrint',{family,action:0,key})
      assert.equal(sighting(g.state,family).next,undefined)
      g.no('sail',{family,node})
      continue
    }
    follow(g,family,false)
    assert.equal(sighting(g.state,family).next,node)
    g.no('followPrint',{family,key:'*',action:2})
    for(const id of ['__proto__','constructor','toString',[family],null,{}])g.no('sail',{family:id,node})
    g.no('sail',{family,node:'2-6'})
    g.no('sail',{family,node,key:'A'})
    assert.deepEqual(g.state.study,study)
    assert.deepEqual(g.state.growth,growth)
    g.act('sail',{family,node});g.reload()
    assert.equal(g.state.activity.node,node)
    assert.equal(g.state.voyage.screen,'story')
  }
})
test('T90 十族凭证保留真实相遇关，寻访不增经验和题目，禁止伪造轨迹与越级',()=>{
  const g=ship()
  for(const v of bookOf(g.state)){
    assert.equal(v.owned,true)
    if(!v.starter&&g.state.study.bonds?.length)assert.ok(v.first)
    assert.notEqual(v.route[0],v.route[1])
    assert.notEqual(v.route,printRoute(v.id,2))
    follow(g,v.id)
  }
  assert.ok(bookOf(g.state).every(v=>v.found.length===3&&!v.next))
  assert.deepEqual(g.state.growth,album.growth)
  assert.deepEqual(g.state.study,album.study)
  for(const field of [{tracks:{F02:'33*'}},{paths:{F02:'guard'}},{tracks:[]},{paths:{F01:'x'}},{extra:1}]){
    const s=structuredClone(g.state)
    Object.assign(s.voyage.fieldbook,field)
    assert.equal(valid(s),false)
  }
  g.no('choosePath',{family:'F01',key:'guard',action:1})
  g.no('evolve',{family:'F02',key:'aboard',action:1,option:'other'})
})
test('T90 先护航再追浪或反向，接力需别族、不同路线、星印。改练不改旧回放',()=>{
  for(const [one,two,a,z] of [['guard','chase','06','19'],['chase','guard','08','16']]){
    const g=ship()
    train(g,'F04',one);train(g,'F03',two);train(g,'F02',one)
    follow(g,'F02')
    g.act('harbor')
    g.no('expedition',cast('F04',z,0))
    g.no('expedition',cast('F04',one==='guard'?'05':'07',0))
    g.act('expedition',cast('F04',a,0))
    g.no('expedition',cast('F03',z,1))
    g.no('expedition',cast('F02',a,1))
    g.act('crew');follow(g,'F03');g.act('harbor')
    const option=z==='19'?'18':z
    g.act('expedition',cast('F03',option,1))
    g.reload()
    const save=()=>g.state.voyage.homeward.ports[3].run
    const b=board(3,save())
    assert.ok(b.duet&&b.trained&&!b.spent)
    g.no('expedition',cast('F02','26',2))
    g.act('crew')
    g.no('choosePath',{family:['F04'],action:3,key:two})
    g.act('choosePath',{family:'F04',action:3,key:two})
    g.no('choosePath',{family:'F04',action:3,key:two})
    g.act('harbor');g.reload()
    assert.deepEqual(board(3,save()),b)
    const bad=structuredClone(g.state)
    delete bad.voyage.fieldbook.tracks.F03
    assert.equal(valid(bad),false)
    if(!b.end)g.act('expedition',cast('F03',''+surge(b)+'4',2))
  }
})
test('T90 单晶回弹、跨波预算、首珠和反向选择。旧版和伪造手法拒绝',()=>{
  const s={...source(4,0,33),left:[0,1,0],hearts:2}
  assert.deepEqual(rebounds(s,1,8),[1])
  const b=fire(s,2,1,8)
  assert.ok(b.wave&&b.trained&&!b.duet)
  assert.equal(canTrain(b,2,6,true),false)
  assert.equal(canTrain(b,1,8,true),false)
  assert.equal(canTrain(b,1,6,false),false)
  assert.equal(canTrain(b,1,6,true),true)
  assert.equal(fire(b,1,surge(b),6).hearts,3)
  for(const edition of [undefined,24])assert.equal(board(0,{edition,aid:0,log:'005'}),undefined)
  assert.equal(board(0,{edition:33,aid:0,log:'001019'}),undefined)
  const q=source(0,0,33)
  assert.equal(fire(q,2,1,8).pearls,0)
  assert.equal(fire(q,2,2,8).pearls,1)
  assert.notDeepEqual(aim(q,2,1,8).damage,aim(q,2,1,9).damage)
  assert.equal(qualifies('bare',{edition:33,log:'005'},{...source(5,0,33),won:true,pearls:1}),false)
})
test('T90 11 港 × 10 族 × 3 晶 × 5 种分支编码，预报与落子一致',()=>{
  for(let i=0;i<11;i++)for(let f=0;f<10;f++)for(let j=0;j<3;j++)for(let k=5;k<=9;k++){
    const b={...source(i,0,33),hearts:2}
    const a=forecast(b,f,j,k),next=fire(b,f,j,k)
    assert.deepEqual(next.left,b.left.map((v,h)=>v-a.damage[h]))
    assert.equal(next.hearts,2+a.hearts)
    if(k===6)assert.equal(next.hearts,3)
    assert.deepEqual(board(i,{aid:0,edition:33,log:''+f+j+k}),fire({...b,hearts:3},f,j,k))
  }
})
test('T91 四岛同价、跨岛储蓄、穿戴、换领航、全额回收到旧档，无多退或同槽双穿',()=>{
  const a=play(marks.get('map-2-1'));a.act('shop')
  for(let i=0;i<4;i++){
    const pairs=wardrobe.filter(k=>k.area===i&&k.slot<2)
    assert.deepEqual(pairs.map(k=>k.price),[15,30,15,30])
  }
  for(const key of ['moon','fin','whale','other'])a.no('buy',{key})
  a.act('buy',{key:'flag'});a.act('buy',{key:'fern'})
  assert.deepEqual(present(a.state).equipment,['fern'])
  assert.equal(present(a.state).guideBoat,undefined)
  a.no('conduct',{key:'flag'})
  a.act('equip',{key:'flag'})
  const corrupt=structuredClone(a.state)
  corrupt.voyage.wear.push('fern')
  assert.equal(valid(corrupt),false)
  const g=play(album);g.act('shop')
  for(const k of decoration)g.act('buy',{key:k.id})
  assert.equal(g.state.growth.shells,0)
  for(const key of ['star','flag','pearl']){
    const c=command(g.state,'refund',{key})
    g.act('refund',{key});g.reload()
    assert.equal(apply(g.state,c).ok,false)
    g.no('refund',{key})
  }
  const paid=priceOf(g.state,'whale')
  assert.ok(paid<75)
  g.act('buy',{key:'whale'});g.reload()
  assert.equal(g.state.growth.shells,75-paid)
  for(const key of g.state.growth.purchased.slice()){
    g.act('refund',{key})
    assert.equal(g.state.growth.purchased.reduce((r,id)=>r+priceOf(g.state,id),g.state.growth.shells),180)
  }
  assert.equal(g.state.growth.shells,180)
  assert.deepEqual(g.state.voyage.wear,[])
  assert.deepEqual(g.state.study,album.study)
})
