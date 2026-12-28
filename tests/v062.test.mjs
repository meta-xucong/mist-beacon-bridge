import assert from 'node:assert/strict'
import test from 'node:test'
import {play,voyage14} from './seas-fixtures.mjs'
import {moments,savedGift} from '../src/domain/moments.ts'
import {sailingChoices,counterLane} from '../src/ui/portGuide.ts'
import {present} from '../src/ui/model.ts'
import {album} from './v025-fixtures.mjs'
import {exposed,finisher,lamp,pathHint} from '../src/domain/reef.ts'
import {letterPending,passage} from '../src/domain/seas.ts'
import {scaleBook} from '../src/domain/scales.ts'
import {pilot} from '../src/domain/pilot.ts'
import {inspectArchive,archive} from '../src/platform/archive.ts'
import {targetFor,nextTrick,intercept,opener} from '../src/domain/relay.ts'
import {valid} from '../src/domain/game.ts'
import {doubleShot} from '../src/domain/starBow.ts'
import {judge} from '../server/adventure-proof.mjs'
import {shoreProof} from '../src/domain/achievements.ts'
import {source,fire,surge,aim,board,current} from '../src/domain/homeward.ts'

const known=Object.fromEntries(['P','R'].flatMap(k=>Array.from({length:35},(_,i)=>[k+i,1])))
function run(g,way,version='relay62'){
  const {act}=g,base=g.state.study.history.length
  act('land',{option:version})
  const party=g.state.activity.party
  let charge
  for(let n=0;n<40;n++){
    const a=g.state.activity
    if(a.phase==='won'){
      const k=g.state.study.history.length-base
      return {n:a.roundsDone,k,r:+scaleBook(g.state).painted,duo:party.filter(f=>doubleShot(a,f)).length,h:a.health,charge}
    }
    if(a.volley?.held){act('shoot',{action:a.roundsDone,key:'star',family:party[0]});continue}
    if(a.issued){g.pick();continue}
    if(a.reef&&exposed(a)){act('secure',{key:exposed(a)});continue}
    if(a.reef&&!lamp(a)&&!finisher(a)){act('charge');continue}
    if(letterPending(a)){act('signal',{key:'carry'});continue}
    if(a.roundsDone===1)charge=a.energy
    if(!a.swapped&&(way==='aware'||way==='blind')&&a.roundsDone===0&&a.sea?.crew?.[a.active]===targetFor(a)?.path&&
        !party.some(f=>f!==a.active&&a.sea.crew[f]===targetFor(a).path)){
      act('switch',{family:party[1]});continue
    }
    if(!a.swapped&&a.roundsDone===1&&way>0){
      const id=party[way]
      if(id!==a.active){act('switch',{family:id});continue}
    }
    if(a.roundsDone===1&&!a.swapped&&(way==='aware'||way==='blind'&&opener(a)==='light')){
      const id=party.find(f=>nextTrick(a,f))
      assert(id,'no teammate '+a.node+' '+party)
      act('switch',{family:id});continue
    }
    const hint=a.reef?finisher(a)?'burst':pathHint(a):pilot(a).skill
    const skill=way==='aware'||way==='blind'?(a.roundsDone===0?way==='blind'?'light':opener(a):nextTrick(a,a.active)?.skill??hint):way===-1?'light':hint
    act('attack',{skill})
  }
  assert.fail('unfinished')
}
test('T133 同档 18 站各四路，按场景打能拿全，彩鳞单次，旧版可读，服务端复核',()=>{
 const g=play(album),stats=[-1,0,1,2,'blind','aware'].map(way=>({way,moves:0,questions:0,rainbows:0}))
 for(let k=0;k<4;k++){
   g.act('travel',{area:k})
   for(let j=k?1:3;j<=5;j++){
     const node=(k+1)+'-'+j
     g.act('sail',{node})
     const start=g.state
     for(const row of stats){
       const game=row.way==='aware'?g:play(start)
       const a=run(game,row.way)
       row.moves+=a.n;row.questions+=a.k;row.rainbows+=a.r
       if(row.way==='aware'){
         assert.equal(a.r,1,node)
         assert.equal(a.duo,3)
         assert(intercept(g.state.activity))
         if(k)assert.equal(passage(g.state.activity).boats,2)
         const proof=JSON.parse(JSON.stringify(shoreProof(g.state)))
         assert.ok(judge(proof,false,known),'server '+node)
         const field=proof[6]??proof[7]
         field.crew[proof[5][0]]='unknown'
         assert.equal(judge(proof,false,known),false)
         g.reload()
       }
     }
     g.act('claim')
   }
 }
 console.log(stats)
 assert.deepEqual(stats.map(z=>z.rainbows).slice(0,2),[0,0])
 for(const x of stats.slice(2,4))assert(x.rainbows<18&&x.rainbows>0)
 assert(stats[4].rainbows<18)
 assert.equal(stats[5].rainbows,18)
 assert(stats[5].questions<=22)
 assert(stats[2].questions<=22&&stats[3].questions<=22&&stats[0].questions<=31&&stats[1].questions<=22)
 assert.equal(g.state.growth.shells,album.growth.shells+36)
 assert.equal(scaleBook(inspectArchive(archive(g.state),g.state.mode)).rainbow.length,18)
 const money=g.state.growth.shells
 g.act('sail',{node:'4-5'})
 assert.equal(run(g,'aware').r,0)
 assert.equal(g.state.growth.shells,money)
})
test('T133 四处普通战同一组伙伴，换开场或接手改变挡浪、蓄力与双箭',()=>{
 for(const node of ['1-4','2-3','3-2','4-1']){
   const base=play(album)
   base.act('travel',{area:+node[0]-1});base.act('sail',{node})
   const safe=play(base.state),bold=play(base.state)
   const r=run(safe,0)
   const s=run(bold,'aware')
   assert.equal(s.r,1)
   assert.equal(r.r,0)
   assert.equal(safe.state.activity.phase,'won')
   assert.equal(bold.state.activity.phase,'won')
   assert(s.k<=r.k)
   const fresh=f=>{
     const t=play(base.state)
     t.act('land',{option:'relay62'})
     if(!t.state.activity.sea){t.act('charge');t.pick()}
     if(t.state.activity.active!==f)t.act('switch',{family:f})
     t.act('attack',{skill:'light'})
     if(t.state.activity.issued)t.pick()
     t.reload()
     return t.state.activity
   }
   const shield=fresh('F02'),dash=fresh('F04')
   assert.equal(shield.energy,1);assert.equal(dash.energy,2)
   assert.equal(shield.health,shield.limit)
   assert(dash.health<shield.health)
   console.log(node,r,s)
 }
})
test('T133 主力或入队顺序变更，预览、重开、改档、只换射手不能冒领',()=>{
 const g=play(album)
 g.act('travel',{area:1});g.act('crew')
 g.act('lead',{family:'F04'});g.act('harbor')
 g.act('sail',{node:'2-1'});g.act('land',{option:'relay62'})
 const c=g.state.activity.sea.crew
 g.act('attack',{skill:'light'});g.reload()
 const id=g.state.activity.issued.item
 g.act('restart');g.reload()
 assert.deepEqual(g.state.activity.sea.crew,c)
 assert.equal(g.state.activity.issued.item,id)
 const wrong=structuredClone(g.state)
 wrong.activity.sea.crew.F04='guard'
 assert(!valid(wrong))
 const downgraded=structuredClone(g.state)
 delete downgraded.activity.sea.crew
 downgraded.activity.sea.sync=55
 assert(!valid(downgraded))
 const back=play(album)
 back.act('travel',{area:1});back.act('sail',{node:'2-1'})
 const old=run(back,1,'bow')
 assert.equal(old.r,1)
 back.act('claim');back.act('sail',{node:'2-1'})
 run(back,1);back.reload()
 assert.equal(scaleBook(back.state).rainbow.length,1)
})
test('T133 两首领同一第二波，护帆留盾反击与断缆避风都能赢',()=>{
 for(const i of [4,10]){
   let b=source(i,0,33),log=''
   const cast=(f,j,t)=>{log+=String(f)+j+(t===24?'o':t===25?'p':'0');b=fire(b,f,j,t)}
   while(!b.wave&&b.step<25)cast(0,surge(b),0)
   assert.equal(b.wave,1)
   const prior=log,start=b
   for(const t of [24,25]){
     log=prior;b=start
     const {hot,side}=current(b),j=t===24?hot:side,hit=aim(b,1,j,t)
     const card=sailingChoices(b,1,[0,1],{banners:undefined}).find(c=>c.tool===t)
     assert.equal(card.hit.total,hit.damage.reduce((n,k)=>n+k,0))
     assert.equal(card.second,true)
     if(t===25)assert.equal(card.effect,i===4?'拦浪':'避风')
     cast(1,j,t)
     if(t===24){
       assert.ok(b.ward&&b.riposte)
       const k=counterLane(b)
       assert.equal(k,card.reply)
       assert(k>=0);assert.equal(aim(b,1,k,0).trick,'反击')
       cast(1,k,0)
     }else assert(i===4?hit.release:hit.sheltered)
     while(!b.end&&b.step<33)cast(1,surge(b),0)
     assert.ok(b.won)
     assert.deepEqual(board(i,{log,aid:0,edition:33}),b)
     console.log(i,t,b.hearts,b.step,log)
   }
 }
})

test('T133 无新鳞片的重打也保留真正生效的首功，不可伪造、不可转移或重复领取',()=>{
 const g=play(album)
 g.act('travel',{area:1})
 g.act('crew')
 g.act('starPet',{area:1,key:'touch',action:0})
 g.act('starPet',{area:1,key:'touch',action:1})
 g.act('harbor')
 const money=g.state.growth.shells
 let earned
 for(const node of ['2-1','2-2','2-3','2-4','2-5']){
   g.act('sail',{node})
   run(g,-1)
   const s=g.state,net=savedGift(s.activity),m=moments(s).find(z=>z.star===1)
   if(net&&!earned)earned=m
   if(earned)assert.deepEqual(m,earned)
   else assert(!m)
   g.act('claim');g.reload()
 }
 assert.equal(g.state.growth.shells,money)
 assert.ok(earned)
 const s=g.state
 assert.ok(s.voyage.firstStars?.[1])
 const m=s.voyage.firstStars[1]
 assert.equal(earned.run,m.id)
 assert.equal(earned.target,'挡住 5')
 assert.equal(s.voyage.scales?.[m.node]?.id===m.id,false)
 assert.deepEqual(moments(inspectArchive(archive(s),s.mode)),moments(s))
 for(const change of [v=>{v.firstStars[2]=v.firstStars[1]},v=>{v.firstStars[1].turns[0].fog++},v=>{v.firstStars={}},v=>{v.firstStars[1].sea.sky=0}]){
   const wrong=structuredClone(s)
   change(wrong.voyage);assert(!valid(wrong))
 }
 console.log('first effective gift',earned)
})
test('T133 交换两个位置或以另一只伙伴入队，特长跟人走。两条可行路线同样救到两艘船',()=>{
 for(const [state,flip,id] of [[album,false,'F04'],[album,true,'F04'],[voyage14('F03',true),true,'F03']]){
   const g=play(state)
   g.act('travel',{area:1});g.act('crew')
   if(flip)g.act('exchange',{family:'F01',key:'F04'})
   if(id==='F03')g.act('lead',{family:'F01'})
   g.act('harbor');g.act('sail',{node:'2-3'});g.act('land',{option:'relay62'})
   g.act('attack',{skill:'light'});g.pick()
   g.act('switch',{family:id});g.reload()
   const m=present(g.state)
   assert.equal(m.tricks[id].skill,'light')
   assert.equal(m.route.guide,'light')
   assert.equal(m.pose.counter,'light')
   for(const skill of ['light','guard']){
     const t=play(g.state)
     t.act('attack',{skill})
     assert.ok(t.state.activity.volley.held)
     const a=t.state.activity
     t.act('shoot',{action:a.roundsDone,key:'star',family:a.party[0]})
     assert.equal(passage(t.state.activity).boats,2)
     assert.equal(scaleBook(t.state).painted,skill==='light')
     t.reload()
   }
 }
})

test('T133 双追浪确实可以提前破厚炉，单宠也能通过 18 个普通站',()=>{
 const fire=play(album)
 fire.act('travel',{area:2});fire.act('crew')
 fire.act('exchange',{family:'F03',key:'F01'})
 fire.act('lead',{family:'F03'});fire.act('harbor')
 fire.act('sail',{node:'3-2'})
 const rescue=run(fire,'aware')
 assert.deepEqual(fire.state.activity.turns.map(t=>[t.active,t.skill]),[['F03','light'],['F04','burst']])
 assert.equal(rescue.k,1)
 assert.equal(rescue.r,1)
 fire.reload()
 const solo=play(voyage14('F03',false))
 let stations=0
 for(let i=0;i<4;i++){
   solo.act('travel',{area:i})
   for(let j=i?1:3;j<=5;j++){
     solo.act('sail',{node:(i+1)+'-'+j})
     const route=run(solo,0)
     assert.equal(solo.state.activity.party.length,1)
     assert.equal(route.r,0)
     solo.act('claim');solo.reload()
     stations++
   }
 }
 assert.equal(stations,18)
})
