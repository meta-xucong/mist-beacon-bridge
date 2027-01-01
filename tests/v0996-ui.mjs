import {launch,readScenes} from './browser.mjs'
import {island} from './v031-play.mjs'
import {play} from './seas-fixtures.mjs'
import {normal,use,readArg} from './v076-fixtures.mjs'
import {watch} from '../src/domain/pennants.ts'
import {completeAlbum,routes} from './v070-fixtures.mjs'
import {travel} from './v069-fixtures.mjs'
import {starDuo} from '../src/domain/currentCharts.ts'
import {studyLeg} from '../src/domain/lanternTargets.ts'
import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const dir=process.argv.includes('--accept999')?'artifacts/v0999/':'artifacts/v0996/'
const br=await launch()
const result={}
try{
 const {p,go,load,hit,read,btn,snap,reload,close}=await island(br,390,844,'check')
 const keys=async()=>p.locator('[data-action]:enabled').evaluateAll(xs=>xs.map(x=>[x.dataset.action,x.getAttribute('aria-label')]))
 const fair=async()=>{await hit('arcade');if(!await btn('lampNight').count())await hit('games-0');await hit('lampNight')}
 const save=async id=>{await snap(id);result[id]=await keys();writeFileSync(dir+'check/keys.json',JSON.stringify(result,null,2))}
 const g=play(completeAlbum())
 for(const i of [6,7,8]){
   const pilot=starDuo(i)[0],path=routes(pilot,i)[0]
   travel(g,i%3,pilot,i===8?path.slice(0,-1):path,i)
   if(i==8){
     await load(g.state);await fair()
     await save('final-step')
     await hit('gate-8-2-'+path.slice(0,-1)+'-'+parseInt(path.at(-1),12),700)
   }
 }
 const done=await read()
 const next=studyLeg(done.voyage.lanterns)
 result.last=done.voyage.lanterns.relay.last
 result.reverse=next
 await save('prize')
 assert.ok(!await btn('nightShelf').count())
 await hit('ringAgain');await save('ringAgain')
 assert.deepEqual(await read(),done)
 await hit('launchRing')
 result.ringAgainPilot=(await read()).voyage.lanterns.live.pilot
 assert.equal(result.ringAgainPilot,next.pilot)
 console.log('PASS full relay returns to',next)
 await load(done);await fair();await save('fair');await hit('ringBook');await save('album');await hit('relayBook');await save('direct')
 await hit('launchRing');result.directPilot=(await read()).voyage.lanterns.live.pilot;assert.equal(next.pilot,result.directPilot)
 console.log('via album',result.directPilot)
 const hand=play(done),r=routes(next.pilot,next.card)[0]
 travel(hand,next.card%3,next.pilot,r.slice(0,-1),next.card)
 await load(hand.state);await fair()
 await hit('gate-'+next.card+'-'+(next.card%3)+'-'+r.slice(0,-1)+'-'+parseInt(r.at(-1),12),720)
 await save('tie')
 const tied=await read()
 const alt=studyLeg(tied.voyage.lanterns)
 assert.notEqual(next.pilot,alt.pilot)
 assert.equal(next.card,alt.card)
 await hit('ringAgain');await save('reversed')
 assert.deepEqual(tied,await read())
 await hit('launchRing')
 assert.equal((await read()).voyage.lanterns.live.pilot,alt.pilot)
 await load(tied);await fair();await go('ringBook','relayBook')
 const restored=await read()
 assert.deepEqual({...tied,writerEpoch:restored.writerEpoch},restored)
 assert.ok(restored.writerEpoch>tied.writerEpoch)
 const manual=await keys()
 const override=manual.find(([k])=>k==='order-'+starDuo(alt.card).indexOf(next.pilot))
 assert.ok(override,JSON.stringify(manual))
 await hit(override[0]);await save('manual')
 assert.deepEqual(restored,await read())
 await hit('launchRing')
 assert.equal((await read()).voyage.lanterns.live.pilot,next.pilot)
 console.log('PASS tie returns',alt,'manual',next.pilot)
 const c=normal('3-2',undefined,'coast993'),f=watch(c.state.activity)
 use(c,f.light,'light');use(c,f.guard,'guard')
 c.act('switch',{family:f.back})
 c.act('attack',readArg(c.state.activity))
 if(!c.state.activity.volley.held)c.act('attack',readArg(c.state.activity,'light'))
 c.act('shoot',{key:'star',family:f.back,action:c.state.activity.roundsDone})
 await load(c.state);await readScenes(p);await save('cleanUp')
 await hit('showLoot');await save('try');const before=await read()
 await p.touchscreen.tap(290,162);await p.waitForTimeout(600)
 await save('tapped')
 assert.deepEqual(await read(),before)
 console.log('PASS tapping the comparison leaves the save unchanged')
 const first=normal('3-2',undefined,'coast993'),lead=watch(first.state.activity)
 use(first,lead.light,'light')
 await load(first.state);await readScenes(p)
 const old=await read()
 const handoff=(await keys()).find(([id])=>id==='quickCrew-'+lead.guard||id==='swap-'+lead.guard)
 assert.ok(handoff)
 await hit(handoff[0]);await save('preview')
 if(await btn('cancelMateBack').count()){
   assert.deepEqual(await read(),old)
   await hit('cancelMateBack');assert.deepEqual(await read(),old)
   await hit(handoff[0])
   await hit((await keys()).find(([id])=>id.startsWith('takeMate-'))[0])
 }
 const confirmed=await read()
 assert.equal(confirmed.activity.active,lead.guard)
 assert.deepEqual(confirmed.study,old.study)
 await save('confirmed')
 console.log('PASS swapped in thick ice without a new question')
 await close()
}finally{await br.close()}
