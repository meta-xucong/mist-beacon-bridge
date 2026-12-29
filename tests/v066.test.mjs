import test from 'node:test'
import assert from 'node:assert/strict'
import {play} from './seas-fixtures.mjs'
import {ninth,mirror,duo} from './v063-fixtures.mjs'
import {voyage} from './v059-pilot.mjs'
import {page,sea,target,tactic,race,crowned} from './v066-fixtures.mjs'
import {apply,valid} from '../src/domain/game.ts'
import {command} from '../src/domain/model.ts'
import {familyId} from '../src/domain/homeward.ts'
import {validTides,startTide,stroke,tide} from '../src/domain/tides.ts'
import {duetGuide,duetLine,handoff} from '../src/domain/duet.ts'
import {canRace,choices,liveMarks,position,representatives,scoreLine,swapPreview,topLine,memento,courseMap} from '../src/domain/voyageReplay.ts'
import {archive,inspectArchive} from '../src/platform/archive.ts'
const journal=s=>sea(s).journal
const linkAt=s=>representatives(sea(s))[0]
const stamp=(key,action)=>({key,area:8,issue:0,attempt:308,action})
const cast=(l,i)=>({...stamp('tripCast',i),family:familyId(+l[2*i]),option:l[2*i+1]})
const guide=(q,g,t,l)=>duetGuide(q,g,t,l)
test('T141 · original crown, two kinds of actual handoff, PB survives a slower replay without official progress',()=>{
 const g=crowned(),s=g.state,logs=tactic(s),t=sea(s),p=page(s),a=t.atlas
 assert.ok(linkAt(s).crown)
 assert.deepEqual([0,1,2].map(k=>scoreLine(a,p,k,topLine(p,k)).count),[3,3,3])
 assert.ok(canRace(p,3,a))
 assert.equal(canRace(p,4,a),false)
 const pairs=[]
 for(const [i,{q,goal,i:port}] of target(s).lights.entries()){
   const log=logs[i],pair=handoff(q,log)
   assert.ok(pair&&pair.from!==pair.to)
   assert.ok(tide(port,{q,v:60,log}).won)
   const pre=log.slice(0,(pair.step-1)*2)
   const help=guide(q,goal,p.teams[i],pre)
   assert.equal(help.ready[pair.to][+log[pair.step*2-1]],pair.kind)
   assert.equal(help.ready[pair.from],undefined)
   assert.deepEqual(guide(q,goal,p.teams[i],log).pair,pair)
   pairs.push(pair.kind)
 }
 assert.deepEqual(pairs,['shield','shield','crown'])
 race(g,3,logs)
 const after=g.state,r=journal(after).run,done=position(page(after),r)
 assert.ok(done.done&&linkAt(after).crown&&linkAt(after).linked)
 assert.deepEqual(liveMarks(page(after),r,courseMap(a,p),done.board),[2,2,2])
 assert.deepEqual(page(after).records[3],logs)
 race(g,3,duo)
 assert.deepEqual(topLine(page(g.state),3),logs)
 assert.deepEqual(sea(g.state).atlas,a)
 assert.deepEqual(sea(g.state).ports,t.ports)
 assert.deepEqual(g.state.study,s.study)
 assert.deepEqual(g.state.growth,s.growth)
 assert.deepEqual(page(g.state).records[0],mirror)
 assert.deepEqual(page(g.state).records[2],duo)
})
test('T141 · one actor, mere switch, stale shield, same actor spending, broken crown, cross-turn forgery',()=>{
 const p=page(ninth),q=308
 assert.ok(!canRace({...p,teams:['0',...p.teams.slice(1)]},3))
 assert.equal(duetLine(q,0,'0'),'')
 assert.equal(duetLine(q,0,''),'')
 assert.equal(handoff(q,''),undefined)
 const seen=new Set()
 const b=startTide(q)
 for(let f=0;f<10;f++)for(let j=0;j<3;j++){
   const a=stroke(b,f,j)
   for(let t=0;t<10;t++)for(let k=0;k<3;k++)if(a.next.left[k]){
     const n=stroke(a.next,t,k),key=''+f+j+t+k
     const offer=!a.early&&(a.lit&&n.closing||a.shield===1&&n.shield===-1)
     const valid=offer&&t!==f&&!n.early
     assert.equal(!!handoff(q,key),valid)
     if(offer&&f===t)seen.add('solo')
     if(!offer&&f!==t)seen.add('just switch')
     if(a.early||n.early)seen.add('broken')
     if(a.shield!==1||n.shield!==0||n.early||a.early||!n.next.ward||handoff(q,key))continue
     for(let h=0;h<3;h++)if(n.next.left[h]){
       const x=stroke(n.next,(t+1)%10,h)
       if(!(n.lit&&x.closing)&&x.shield===-1&&!x.early){
         assert.equal(handoff(q,key+(t+1)%10+h),undefined)
         seen.add('stale')
       }
     }
   }
 }
 assert.deepEqual([...seen].sort(),['broken','just switch','solo','stale'])
 const g=play(ninth),log=tactic(ninth)[0]
 g.act('tide',{key:'tripStart',area:8,action:3})
 const cmd=command(g.state,'tide',cast(log,0))
 g.act('tide',cast(log,0));g.reload()
 g.no('tide',cast(log,0));g.no('tide',stamp('tripNext',1))
 g.act('tide',stamp('tripReset',1))
 assert.equal(apply(g.state,cmd).ok,false)
 g.no('tide',cast(log,1))
 assert.deepEqual(journal(g.state).run.logs,[''])
})
test('T142 · archive a ninth crown on replacement and recover its exact original and all personal records from the ship',()=>{
 const g=crowned()
 race(g,3,tactic(g.state))
 const ninthPage=structuredClone(page(g.state))
 voyage(g,0)
 const t=sea(g.state),snapshot=structuredClone(t)
 assert.equal(swapPreview(t,9),'重赛保留')
 assert.deepEqual(t,snapshot)
 g.act('tide',{key:'tripRepin',area:9})
 g.act('tide',{key:'tripStart',area:9,action:0})
 g.reload()
 assert.deepEqual(choices(sea(g.state)),[9])
 assert.deepEqual(journal(g.state).gallery[0],ninthPage)
 assert.deepEqual(linkAt(g.state).page,ninthPage)
 assert.ok(linkAt(g.state).crown&&linkAt(g.state).linked)
 g.no('tide',{key:'tripStart',area:8,action:3})
 g.act('tide',{key:'tripRestart',area:8,action:3})
 assert.equal(journal(g.state).gallery[0],undefined)
 assert.equal(journal(g.state).run.lap,8)
 assert.deepEqual(page(g.state),ninthPage)
 for(const k of [1,2,3,4,5,6,7,0,0])voyage(g,k)
 g.reload()
 const s=inspectArchive(archive(g.state),g.state.mode)
 assert.ok(valid(s))
 assert.deepEqual(page(s),ninthPage)
 assert.ok(Object.keys(journal(s).gallery).length<=8&&Object.keys(journal(s).pages).length<=3)
 assert.equal(representatives(sea(s)).filter(Boolean).length,8)
 assert.deepEqual(linkAt(s).page,ninthPage)
})
test('T142 · old editions use proven crews only. Wrong sign, duplicates, invalid records, bad rosters and extra statuses are rejected',()=>{
 const old=structuredClone(ninth)
 delete journal(old).gallery
 const newFile=inspectArchive(archive(old).replace('"version":"1.0.0-rc.1"','"version":"0.65.0"'),old.mode)
 assert.deepEqual(newFile,old)
 const early=representatives(sea(newFile)).find(x=>x.page.lap===0).page
 for(const [i,team] of early.teams.entries())assert.equal(team,[...new Set(early.path.slice(0,i+1).flatMap(r=>r.log.match(/./g).filter((_,n)=>!(n%2))))].sort().join(''))
 assert.ok(memento(sea(newFile).atlas,page(newFile)))
 const g=crowned()
 race(g,3,tactic(g.state));voyage(g,1)
 g.act('tide',{key:'tripRepin',area:9})
 g.act('tide',{key:'tripStart',area:9,action:2})
 assert.ok(valid(g.state))
 for(const [i,change] of [
  j=>j.gallery[0].records[3]=duo,j=>j.gallery[0].records[3][0]+='10',j=>j.gallery[0].records[4]=duo,
  j=>j.gallery[0].crown=true,j=>j.gallery[0].teams[1]='0',j=>j.gallery[0].path.reverse(),
  j=>j.gallery[1]=j.gallery[0],j=>j.gallery[8]=j.gallery[0],j=>j.gallery[1]=j.pages[9],
  j=>j.gallery[0].lap=9,j=>j.gallery[0]=null,j=>j.gallery=[],j=>j.gallery={},j=>j.gallery[0].path[0].q+=11,
  j=>j.gallery[0].records[3][0]=null,j=>j.gallery[0].path[1].v=59,j=>j.run.goal=4
 ].entries()){
   const bad=structuredClone(g.state)
   change(journal(bad))
   assert.equal(validTides(bad),false,'corrupt #'+i)
 }
})

test('T141 · one real pair plus two suggested pairs in a browser-free renderer. No score or study mutation',async()=>{
 const {Paint}=await import('../src/ui/paint.ts')
 const {render}=await import('../src/ui/render.ts')
 const {present}=await import('../src/ui/model.ts')
 const snapshot=structuredClone(ninth)
 for(const [w,h] of [[320,568],[844,390],[1366,768]]){
   const p=new Paint(new Proxy({},{get:(obj,key)=>obj[key]??(()=>({addColorStop(){},width:15}))}),{})
   const symbols=[],faces=[]
   p.text=v=>symbols.push(v)
   p.sprite=id=>faces.push(id)
   render(p,{model:present(ninth),panel:'voyageReplay',voyagePage:8,voyageView:'choose',voyageGoal:3,
     tab:0,stack:[],motion:null,reduced:true,pressed:'',hover:''},w,h,1000)
   assert.equal(symbols.filter(x=>x==='+').length,2)
   assert.ok(faces.length>=6)
 }
 assert.deepEqual(ninth,snapshot)
})
