import test from 'node:test'
import assert from 'node:assert/strict'
import {campaign} from '../src/domain/content.ts'
import {valid} from '../src/domain/game.ts'
import {openings} from '../src/domain/firstWatch.ts'
import {intercept} from '../src/domain/relay.ts'
import {exposed} from '../src/domain/reef.ts'
import {markOf} from '../src/domain/sigils.ts'
import {board,surge,current,changeWatch} from '../src/domain/homeward.ts'
import {starDuo,tides} from '../src/domain/currentCharts.ts'
import {ringCourse} from '../src/domain/ringWaters.ts'
import {drift,mastered,nextChart,relayScore} from '../src/domain/lanterns.ts'
import {play} from './seas-fixtures.mjs'
import {album} from './v025-fixtures.mjs'
import {allPaths,pathText,crowns,travel} from './v069-fixtures.mjs'
import {openingGame,move,completeAlbum,routes} from './v070-fixtures.mjs'

test('T150 两种先手分别在四岛实际出招，检查预报、机关优先、单次扣题和旧卡',()=>{
 let n=0,used=0
 for(const {node} of campaign.filter(d=>/^(1-[345]|[234]-[1-5])$/.test(d.node))){
   const s=openingGame(node).state,cards=openings(s.activity)
   assert.equal(cards.length,2,node)
   assert.notEqual(cards[0].skill,cards[1].skill)
   const states=[]
   for(const card of cards){
     const g=play(s)
     const act=plan=>{
       const args=move(plan),q=g.state.nextIssue
       g.no('attack',{...args,action:99})
       g.no('attack',{...args,family:'F11'})
       g.no('attack',{...args,option:'free'})
       g.act('attack',args)
       g.no('attack',args)
       if(g.state.activity.issued){g.reload();g.pick();used++}
       const a=g.state.activity
       assert.ok(g.state.nextIssue<=q+1)
       assert.equal(a.turns.at(-1).active,args.family)
       assert.equal(a.turns.at(-1).skill,args.skill)
       assert.equal(a.health,plan.move.health,node)
       assert.equal(a.energy,plan.move.energy,node)
       assert.equal(a.fog,plan.move.fog,node)
       assert.ok(valid(g.state),node)
       g.reload()
     }
     act(card)
     const a=g.state.activity
     states.push([a.fog,a.energy,a.health,a.active,card.reply])
     const key=a.reef&&exposed(a)
     if(key){
       assert.deepEqual(openings(a),[])
       g.no('attack',{key:'pair70',family:card.mate,skill:card.reply,action:1})
       g.act('secure',{key})
     }
     const plan=openings(g.state.activity).find(o=>o.mate===card.mate&&o.reply===card.reply)
     assert.ok(plan,node+' '+card.id+' '+card.reply)
     act(plan)
     const after=g.state.activity
     if(plan.name!=='加火')assert.ok(intercept(after),node)
     assert.equal(after.roundsDone,2)
     assert.deepEqual(openings(after),[])
     n++
   }
   assert.notDeepEqual(states[0],states[1])
 }
 console.log('T150',{n,used})
 assert.equal(n,36)
})

test('T151 11 港 × 10 位船员。任一人原地连按都不通过，换人后合法，旧航程和单伙伴可过',()=>{
 let swaps=0,second=0
 for(let i=0;i<11;i++)for(let f=0;f<10;f++){
   for(const helm of [undefined,1,2]){
     let r={aid:0,log:'',edition:33,...helm?{helm}:{}},b=board(i,r),lead=f
     while(!b.end){
       const c=current(b),j=surge(b),gate=changeWatch(b,r)
       let option=j+'0'
       if(gate){
         assert.ok(c)
         assert.equal(board(i,{...r,log:r.log+lead+option}),undefined)
         if(helm===2){
           for(let k=0;k<3;k++)assert.equal(board(i,{...r,log:r.log+lead+k+'0'}),undefined)
           swaps++;second+=b.wave
           lead=(lead+1)%10
         }else option=c.hot+markOf(22)
       }
       r={...r,log:r.log+lead+option}
       b=board(i,r)
       assert.ok(b,JSON.stringify({i,r}))
     }
     assert.ok(b.won,JSON.stringify({i,r}))
   }
 }
 assert.equal(swaps,130)
 assert.equal(second,20)
})
test('T151 事务层拒绝首击重放、同人绕过、普通港伪装试航和替换历史',()=>{
 const g=play(album)
 const cast=(action,family,key='cast')=>({area:0,action,family,option:'00',key})
 g.no('expedition',cast(0,'F01','trialCast'))
 g.act('expedition',cast(0,'F01','helmCast'))
 g.reload()
 assert.equal(g.state.voyage.homeward.ports[0].run.helm,2)
 g.no('expedition',cast(0,'F01','helmCast'))
 g.no('expedition',cast(1,'F01'))
 g.no('expedition',cast(1,'F02','helmCast'))
 g.act('expedition',{...cast(1,'F02'),option:'20'})
 const fake=structuredClone(g.state)
 fake.voyage.homeward.ports[0].run.log='000020'
 assert.equal(valid(fake),false)
 assert.ok(valid(g.state))
})
test('T152 独立穷举所有 162 张水图，每图两种先手的全部过关路径不相交，礁石不可穿过',()=>{
 const seen=new Map(),timeline=[]
 let n=0
 for(let k=6;k<6+3*tides;k++){
   const duo=starDuo(k),c=ringCourse(duo[0],k)
   const key=[...c.lamps,c.buoy,c.rock,c.side].join()
   timeline.push(key)
   if(seen.has(key))continue
   const [a,b]=duo.map(id=>routes(id,k))
   seen.set(key,new Set([...a,...b]))
   assert.ok(a.length&&b.length&&!a.some(x=>b.includes(x)))
   for(const id of duo){
     const answers=id===duo[0]?a:b
     assert.equal(answers[0].length,ringCourse(id,k).par)
     const read=path=>drift({bay:'old',pilot:id,water:k%3,card:k,star:0,path})
     for(const t of allPaths){
       const path=pathText(t),b=read(path)
       assert.equal(!!b,!t.includes(c.rock))
       assert.equal(!!b?.completed,answers.includes(path),id+' '+k+' '+path)
       n++
     }
     const stack=['']
     while(stack.length){
       const path=stack.pop(),b=read(path)
       if(b.end<0)assert.ok(b.open.length)
       for(const j of b.open){
         assert.notEqual(j,c.rock)
         const next=path+j.toString(12)
         assert.ok(read(next))
         stack.push(next)
       }
     }
   }
 }
 const combos=new Set()
 const disjoint=(a,b)=>![...seen.get(a)].some(x=>seen.get(b).has(x))
 for(let p=0;p<tides;p++){
   const [a,b,c]=timeline.slice(3*p,3*p+3)
   assert.ok(disjoint(a,b)&&disjoint(a,c)&&disjoint(b,c)&&disjoint(c,timeline[((p+1)%tides)*3]))
   for(let d=1;d<=3;d++)for(let j=0;j<3;j++)assert.notEqual(timeline[p*3+j],timeline[((p+d)%tides)*3+j])
   combos.add([a,b,c].join('/'))
 }
 assert.equal(seen.size,162)
 assert.equal(combos.size,20468)
 assert.equal(starDuo(6+3*tides),undefined)
 assert.equal(n,12312)
 console.log('T152',{fields:seen.size,n,sets:combos.size})
})
test('T152 六冠与全精通区分，撤步、漏灯、跨站、丢档、乱序、刷新、刷新最佳和换程',()=>{
 const seed=crowns(),first={key:'launch',family:'F01',area:0,attempt:6}
 play(seed).no('lantern',first)
 const s=completeAlbum(seed),g=play(s),book=()=>g.state.voyage.lanterns
 assert.ok(mastered(book()))
 const old=structuredClone(s)
 delete old.voyage.lanterns.night.album['F01-0']
 play(old).no('lantern',first)
 g.no('lantern',{...first,attempt:9})
 g.no('lantern',{...first,family:'F05',area:1,attempt:7})
 g.no('lantern',{...first,family:'F06'})
 g.no('lantern',{...first,attempt:6+tides*3})
 g.act('lantern',first)
 const step={...first,key:'row',option:'',action:0}
 g.act('lantern',step);g.no('lantern',step)
 g.reload()
 const {action,...back}=step
 g.act('lantern',{...back,key:'back',option:'0'})
 g.act('lantern',{...back,key:'back'})
 const onward={key:'next',attempt:0}
 const failed=travel(g,0,'F05',routes('F01',6)[0],6)
 assert.equal(failed.relay.rows.length,0)
 g.no('lantern',onward)
 const playChart=(k,index=0,slow=false)=>{
   const id=starDuo(k)[index],paths=routes(id,k)
   travel(g,k%3,id,slow?paths.at(-1):paths[0],k)
   g.reload()
   assert.ok(valid(g.state))
 }
 playChart(6)
 assert.equal(nextChart(book()),7)
 playChart(7,1,true)
 g.no('lantern',onward)
 playChart(8)
 assert.deepEqual(relayScore(book().relay.best),{golds:2,extra:2})
 playChart(7,1)
 assert.deepEqual(relayScore(book().relay.best),{golds:3,extra:0})
 const best=book().relay.best
 playChart(7,1,true)
 assert.deepEqual(book().relay.best,best)
 for(const mutate of [r=>r.page++,r=>r.rows.reverse(),r=>r.best[0].path='0003',r=>r.best[1].card=10,r=>r.last.card=6,r=>r.best.length=2,r=>r.rows.push(r.rows[0])]){
   const x=structuredClone(g.state)
   mutate(x.voyage.lanterns.relay)
   assert.equal(valid(x),false)
 }
 g.act('lantern',first)
 g.no('lantern',onward)
 g.act('lantern',{...back,key:'back'})
 g.act('lantern',onward);g.no('lantern',onward)
 g.reload()
 g.no('lantern',first)
 assert.equal(nextChart(book()),9)
 const jumped=structuredClone(g.state);jumped.voyage.lanterns.relay.page++
 assert.equal(valid(jumped),false)
 assert.deepEqual(book().relay.best,best)
 assert.deepEqual(book().night,s.voyage.lanterns.night)
 assert.deepEqual(g.state.study,s.study)
 assert.deepEqual(g.state.growth,s.growth)
})
