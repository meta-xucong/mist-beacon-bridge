import {letterPending} from '../src/domain/seas.ts'
// Construct checkpoints only with commands. Require the actual earlier client to
// open each before testing a swap to the current build in the same origin.
import {readFileSync,writeFileSync,existsSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
import {launch,tap} from './browser.mjs'
import {boardRead} from './voyage-state.mjs'
import {play,voyage14} from './seas-fixtures.mjs'
import {exposed,lamp,pathHint} from '../src/domain/reef.ts'
import {knotNeeded} from '../src/domain/voyage.ts'
import {solve} from './answer-ui.mjs'
import {campaign,lands,question} from '../src/domain/content.ts'
import {initial,command} from '../src/domain/model.ts'
import {apply} from '../src/domain/game.ts'
import {after} from '../src/domain/study.ts'
import {today,pack} from '../src/platform/save.ts'

const active=play(initial('island',today()))
active.act('start');active.act('adopt',{family:'F02'})
active.act('settings',{key:'chooseBook',point:'math_1a_rjb',option:'keep'})
let s=active.state
const point='Kmath_1a_rjb_2'
function step(op,args={},date=s.day){
  const d=apply(s,command(s,op,args),date)
  assert.ok(d.ok,op+' '+d.reason)
  s=d.state
}
function study(key='practice'){
  step('lesson',{point,key})
  if(key==='transfer')step('lessonHint')
  step('lessonPick',{option:question(s.voyage.school.card.item).answer})
  step('leaveLesson')
}
s=initial('island',after(today(),-6))
step('start');step('adopt',{family:'F02'})
step('settings',{key:'chooseBook',point:'math_1a_rjb',option:'keep'})
for(let i=0;i<4;i++)study()
for(let i=0;i<6;i++){
  study('transfer')
  step('settings',{key:'target',point},after(s.day,1));study()
}
step('lesson',{point,key:'transfer'})
step('lessonPick',{option:question(s.voyage.school.card.item).answer})
assert.ok(s.voyage.school.card.pairStart)
active.act('sail',{node:'1-1'});active.act('land');active.act('charge')
active.act('settings',{key:'chooseBook',point:'math_2a_rjb',option:'keep'})
const filename='雾海灯塔队-个人题库.html',now=readFileSync('dist/'+filename)
const build10=execFileSync(process.env.PYTHON||'python',['-X','utf8','-c','import sys,zipfile;sys.stdout.buffer.write(zipfile.ZipFile(sys.argv[1]).read(sys.argv[2]))','dist/雾海灯塔队-v0.10.0-个人题库-离线试玩.zip',filename],{maxBuffer:24*1024*1024})
const build19=readFileSync('artifacts/v020/prev019.html')
const browser=await launch(),errors=[]
try{
 const album=voyage14('F02',true)
 const oldFile='artifacts/v020/archive10-run.json'
 const resume=process.argv.includes('--resume')&&existsSync(oldFile)?JSON.parse(readFileSync(oldFile)):undefined
 for(const [ver,old] of [['0.10',build10],['0.19',build19]]){
   for(const [id,g] of [['pending',active.state],['verify',s],['album',ver==='0.10'?resume??initial('island',today()):album]]){
     const ctx=await browser.newContext({viewport:{width:390,height:800},reducedMotion:'reduce'})
     const p=await ctx.newPage(),key='personal-v1/island',read=()=>boardRead(p,key)
     p.on('pageerror',e=>errors.push(e.message))
     let body=old
     await p.route('**/*',r=>r.fulfill({contentType:'text/html; charset=utf-8',body:r.request().url().endsWith('/seed')?'<title>Seed</title>':body}))
     await p.goto('http://long.test/seed')
     await p.evaluate(async([key,g])=>{
       localStorage.setItem('harbor-reduced','1')
       const db=await new Promise(ok=>{
         const req=indexedDB.open('mist-harbor-demo-v1',1)
         req.onupgradeneeded=()=>req.result.createObjectStore('bridge')
         req.onsuccess=()=>ok(req.result)
       })
       const tx=db.transaction('bridge','readwrite')
       tx.objectStore('bridge').put(g,key)
       await new Promise((ok,no)=>{tx.oncomplete=ok;tx.onabort=no})
       db.close()
     },[key,{current:pack(g),owner:'seed',epoch:g.writerEpoch}])
     const ready=async()=>{await p.waitForSelector('#loading',{state:'hidden'});await p.waitForTimeout(440)}
     await p.goto('http://long.test/app');await ready()
     if(ver==='0.10'&&id==='album'){
       // Old clients cannot read later rescue logs. Play this archive from the beginning.
       const hit=async action=>{
         try{
           await p.locator('[data-action="'+action+'"]:enabled').first().waitFor({timeout:5800})
           await tap(p,action,220)
         }catch(e){console.error('old',action,(await read()).activity.node,await p.locator('button').evaluateAll(bs=>bs.map(b=>b.dataset.action)));throw e}
       }
       if(!resume){await hit('start');await hit('adopt-F02');await hit('keep-book')}
       for(const [i,d] of campaign.entries()){
         if(i<g.growth.clears.length)continue
         if(i&&i%6===0){
           if((await read()).voyage.screen==='fight')await hit('claim')
           if((await read()).voyage.screen!=='map'){await hit('shop');await hit('harbor')}
           await hit('area-'+i/6)
         }
         await hit('sail-'+d.node);await hit('land')
         for(let t=0;t<55;t++){
           const a=(await read()).activity
           if(a.phase==='won')break
           if(a.issued){await solve(hit,question(a.issued.item));continue}
           if(a.reef){
             if(exposed(a))await hit('secure-'+exposed(a))
             else if(lamp(a))await hit(pathHint(a))
             else await hit('charge')
           }else if(letterPending(a)){await hit('carry-letter');continue}
           else if(knotNeeded(a))await hit('knot-'+lands[Math.floor(i/6)].order[a.knots])
           else await hit(d.intent[a.roundsDone%3]>=8&&a.fog>15?'guard':a.energy===2?'burst':'light')
         }
         await p.waitForTimeout(480)
         await hit('claim')
         if((await read()).voyage.screen==='fight')await hit('claim')
         assert.equal((await read()).growth.clears.length,i+1)
         if(i%6===5){
           console.log('archived campaign',d.node)
           await p.reload();await ready()
           writeFileSync(oldFile,JSON.stringify(await read()))
         }
       }
     }
     const before=await read()
     assert.ok((await p.title()).includes(ver))
     assert.ok(before.writerEpoch>g.writerEpoch,ver+' / '+id+' snapshot not opened')
     if(id!=='album')assert.equal(before.rev,g.rev)
     body=now;await p.reload();await ready()
     const after=await read()
     assert.ok(after.writerEpoch>before.writerEpoch)
     for(const k of ['activity','study','growth','voyage'])assert.deepEqual(after[k],before[k])
     if(id==='pending'){
       assert.equal(after.voyage.school.pending.id,'math_2a_rjb')
       assert.equal(question(after.activity.issued.item).ref.book,'math_1a_rjb')
     }else if(id==='verify'){
       assert.ok(after.voyage.school.card.pairStart)
       assert.equal(after.study.stars[point],2)
     }else{
       await tap(p,'newLap',360);await tap(p,'startLap',520)
       assert.equal((await boardRead(p,key+'/lap-2')).lap,2)
       await tap(p,'adopt-F01',440)
       await tap(p,'pause',420)
       await tap(p,'prevLap',500)
       assert.deepEqual((await read()).study,before.study)
       assert.deepEqual((await read()).growth,before.growth)
     }
     console.log('PASS',ver,id,after.rev)
     await ctx.close()
   }
 }
 assert.deepEqual(errors,[])
}finally{await browser.close()}
