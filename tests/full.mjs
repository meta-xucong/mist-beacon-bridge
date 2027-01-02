import {friendly,exercises} from './hello.ts'
import {lamp,pathHint,exposed,finisher} from '../src/domain/reef.ts'
import {solveIssued} from './answer-ui.mjs'
import {readFileSync,appendFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {personal,launch,page,tap,status,errors,shot,readScenes} from './browser.mjs'
import {boardRead} from './voyage-state.mjs'
import {installLibrary,campaign,question,lands,decoration} from '../src/domain/content.ts'
import {scaleBook} from '../src/domain/scales.ts'
import {intervention,needsMove,pilots,doubleShot,linkedArcher,hunt,nestLane,lights} from '../src/domain/starBow.ts'
import {duet} from '../src/domain/encounter.ts'
import {pilot} from '../src/domain/pilot.ts'
import {passage} from '../src/domain/seas.ts'
import {knotNeeded} from '../src/domain/voyage.ts'
import assert from 'node:assert/strict'
if(personal)installLibrary(JSON.parse(readFileSync('.local-bank/bank.json','utf8')))
const journey=process.argv.includes('--homeward')?await import('./v023-route.mjs'):undefined
const routes=process.argv.includes('--island-routes')
import {circuit,freePair} from '../src/domain/prism.ts'
import {tell,inDuel} from '../src/domain/duel.ts'
import {watch as tideWatch} from '../src/domain/pennants.ts'
const web99=process.argv.includes('--v099')
const web98=web99||process.argv.includes('--v098')
const web97=web98||process.argv.includes('--v097')
const learn97=web97&&process.argv.includes('--third-grade')
const reviewed97=learn97?new Set(Object.keys(JSON.parse(readFileSync('tests/v097-review.json','utf8')))):null
const examples97=[]
const web96=web97||process.argv.includes('--v096')
const web95=web96||process.argv.includes('--v095')
const web94=web95||process.argv.includes('--v094')
const web93=web94||process.argv.includes('--v093')
const candidate=web93||process.argv.includes('--v100')
const web913=candidate||process.argv.includes('--v0913')
const web912=web913||process.argv.includes('--v0912')
const web911=web912||process.argv.includes('--v0911')
const web91=web911||process.argv.includes('--v091')
const web90=web91||process.argv.includes('--v090')
const web80=web90||process.argv.includes('--v080')
const web79=web80||process.argv.includes('--v079')
const web78=web79||process.argv.includes('--v078')
const web77=web78||process.argv.includes('--v077')
const web76=web77||process.argv.includes('--v076')
const web75=web76||process.argv.includes('--v075')
const web74=web75||process.argv.includes('--v074')
const web73=web74||process.argv.includes('--v073')
const web72=web73||process.argv.includes('--v072')
const web71=web72||process.argv.includes('--v071')
const web70=web71||process.argv.includes('--v070')
const web69=web70||process.argv.includes('--v069')
const web68=web69||process.argv.includes('--v068')
const web67=web68||process.argv.includes('--v067')
const web66=web67||process.argv.includes('--v066')
const web65=web66||process.argv.includes('--v065')
const main65=web65&&process.argv.includes('--main65')
const verify65=web65&&process.argv.includes('--verify65')
const web64=web65||process.argv.includes('--v064')
const web63=web64||process.argv.includes('--v063')
const web62=web63||process.argv.includes('--v062')
const observe=web62&&process.argv.includes('--inputs-only')
const web61=web62||process.argv.includes('--v061')
const web60=web61||process.argv.includes('--v060')
const web59=web60||process.argv.includes('--v059')
const web58=web59||process.argv.includes('--v058')
const web57=web58||process.argv.includes('--v057')
const web56=web57||process.argv.includes('--v056')
const web55=web56||process.argv.includes('--v055')
const web54=web55||process.argv.includes('--v054')
const web53=web54||process.argv.includes('--v053')
const web521=web53||process.argv.includes('--v0521')
const web52=web521||process.argv.includes('--v052')
const adaptive=web52&&process.argv.includes('--adaptive')
const web51=web52||process.argv.includes('--v051')
const recovery=web51&&process.argv.includes('--recover')
const web50=web51||process.argv.includes('--v050')
const honor49=web50||process.argv.includes('--v049')
const fleet48=honor49||process.argv.includes('--v048')
const league47=fleet48||process.argv.includes('--v047')
const cloud46=league47||process.argv.includes('--v046')
const account45=cloud46||process.argv.includes('--v045')
const cup44=account45||process.argv.includes('--v044')
const fair43=cup44||process.argv.includes('--v043')
const bond42=fair43||process.argv.includes('--v042')
const study41=bond42||process.argv.includes('--v041')
const wild40=study41||process.argv.includes('--v040')
const combo39=wild40||process.argv.includes('--v039')
const transfer381=combo39||process.argv.includes('--v0381')
const clarity38=transfer381||process.argv.includes('--v038')
const learning37=clarity38||process.argv.includes('--v037')
const passage36=learning37||process.argv.includes('--v036')
const desktop=process.argv.includes('--desktop')
const short=process.argv.includes('--short')
const published=passage36&&process.argv.includes('--published')
if(published)assert.match(process.env.PLAY_URL??'',/^https:\/\//)
const passage35=passage36||process.argv.includes('--v035')
const passage34=passage35||process.argv.includes('--v034')
const passage33=passage34||process.argv.includes('--v033')
const errands=passage33||process.argv.includes('--v032')
const familyRoutes=errands||process.argv.includes('--v031')
const pairedRoutes=familyRoutes||process.argv.includes('--v030')
const tales=pairedRoutes||process.argv.includes('--v029')
const current=tales||process.argv.includes('--v028')
const active=current||process.argv.includes('--v027')
const newest=active||process.argv.includes('--v026')
const nextVersion=newest||process.argv.includes('--v025')
const manipulativeRun=familyRoutes&&process.argv.includes('--repeat')
const escorted=passage33&&process.argv.includes('--escort')
const confirm34=passage34&&process.argv.includes('--confirm')
const nextUI=process.argv.includes('--accept999')
const keepFire=process.argv.includes('--visual11')&&process.argv.includes('--keep-fire')
const folder=process.env.TEST_CLOUD_CAMPAIGN==='1'?'artifacts/v09913/'+(desktop?'desktop/':'touch/'):process.argv.includes('--visual12')?'artifacts/v09912/'+(desktop?'desktop-escort/':'touch-fast/'):keepFire?'artifacts/v09911/keep-fire/':process.argv.includes('--visual11')?'artifacts/v09911/'+(desktop?'desktop-escort/':'touch-fast/'):process.argv.includes('--visual10')?'artifacts/v09910/'+(desktop?'desktop-escort/':'touch-fast/'):nextUI?'artifacts/v0999/verified/'+(desktop?'desktop-escort/':'touch-fast/'):process.argv.includes('--accept996')?'artifacts/v0996/verified/'+(desktop?'desktop-escort/':'touch-fast/'):process.argv.includes('--accept995')?'artifacts/v0995/verified/'+(desktop?'desktop-escort/':'touch-fast/'):process.argv.includes('--accept994')?'artifacts/v0994/verified/'+(desktop?'desktop-escort/':'touch-fast/'):process.argv.includes('--accept993')?'artifacts/v0993/verified/'+(desktop?'desktop-escort/':'touch-fast/'):process.argv.includes('--accept992')?'artifacts/v0992/verified/'+(desktop?'desktop-escort/':'touch-fast/'):process.argv.includes('--accept991')?'artifacts/v0991/accepted/'+(desktop?'desktop-escort/':'touch-fast/'):process.argv.includes('--balance')?'artifacts/v0991/verified/final/'+(desktop?'desktop-escort/':'touch-fast/'):process.argv.includes('--mini98')?web99?'artifacts/v099/mini/':'artifacts/v098/mini/':learn97?(web99?'artifacts/v099/third-grade-13/':web98?'artifacts/v098/third-grade-13/':'artifacts/v097/third-grade-13/'):web67?(web99?'artifacts/v099/verified/':web98?'artifacts/v098/verified/':web97?(published?'artifacts/publish097/campaign/':'artifacts/v097/verified/'):web96?(published?'artifacts/publish096/campaign/':'artifacts/v096/verified/'):web95?(published?'artifacts/publish095/campaign/':'artifacts/v095/verified/'):web94?(process.argv.includes('--verified94')?'artifacts/v094/verified/':desktop?'artifacts/v094/desktop/':'artifacts/v094/campaign/'):web93?(desktop?'artifacts/v093/desktop/':'artifacts/v093/campaign/'):candidate?(published?'artifacts/publish100/campaign/':'artifacts/v100/campaign/'):web913?main65?'artifacts/v0913/packaged/':'artifacts/v0913/':web912?main65?'artifacts/v0912/packaged/':'artifacts/v0912/':web911?main65?'artifacts/v0911/packaged/':'artifacts/v0911/':web91?main65?'artifacts/v091/packaged/':'artifacts/v091/':web90?main65?'artifacts/v090/packaged/':'artifacts/v090/':web80?main65?'artifacts/v080/packaged/':'artifacts/v080/':web79?main65?'artifacts/v079/packaged/':'artifacts/v079/':web78?main65?'artifacts/v078/packaged/':'artifacts/v078/':web77?main65?'artifacts/v077/packaged/':'artifacts/v077/':web76?main65?'artifacts/v076/packaged/':'artifacts/v076/':web75?main65?'artifacts/v075/packaged/':'artifacts/v075/':web74?main65?'artifacts/v074/packaged/':'artifacts/v074/':web73?main65?'artifacts/v073/packaged/':'artifacts/v073/':web72?main65?'artifacts/v072/packaged/':'artifacts/v072/':web71?main65?'artifacts/v071/packaged/':'artifacts/v071/':web70?main65?'artifacts/v070/packaged/':'artifacts/v070/':web69?main65?'artifacts/v069/packaged/':'artifacts/v069/':web68?'artifacts/v068/':'artifacts/v067/')+(process.argv.includes('--rerun')?'final/':'release/')+(desktop?'desktop-escort/':'touch-fast/'):web66?'artifacts/v066/'+(process.argv.includes('--rerun')?'final/':'release/')+(desktop?'desktop-escort/':'touch-fast/'):verify65?'artifacts/v065/verified/'+(desktop?'desktop-escort/':'touch-fast/'):main65?'artifacts/v065/packaged/'+(desktop?'desktop-escort/':'touch-fast/'):observe?(web65?'artifacts/v065/inputs/':web64?'artifacts/v064/inputs/':web63?'artifacts/v063/inputs/':'artifacts/v062/inputs/')+(desktop?'desktop-escort/':'touch-fast/'):process.argv.includes('--web-guest')?'artifacts/mob/'+(process.argv.includes('--published')?'live-':'local-')+(desktop?'desktop/':short?'wide/':'touch/'):learning37?(web61?(web65?'artifacts/v065/':web64?'artifacts/v064/':web63?'artifacts/v063/':web62?'artifacts/v062/':'artifacts/v061/')+(process.argv.includes('--rerun')?'final/':'release/'):web60?'artifacts/v060/'+(process.argv.includes('--rerun')?'final/':'release/'):web59?'artifacts/v059/'+(process.argv.includes('--rerun')?'final/':''):web58?'artifacts/v058/'+(process.argv.includes('--rerun')?'final/':''):web57?(process.argv.includes('--rerun')?'artifacts/v057/final/':'artifacts/v057/'):web56?(process.argv.includes('--rerun')?'artifacts/v056/final/':'artifacts/v056/'):web55?'artifacts/v055/':web54?'artifacts/v054/':web53?'artifacts/v053/':web521?'artifacts/v0521/':adaptive?'artifacts/v052/adaptive/':web52?recovery?'artifacts/v052/recovery/':'artifacts/v052/':web51?recovery?'artifacts/v051/recovery/':'artifacts/v051/':web50?(process.env.TEST_CLOUD_CAMPAIGN?'artifacts/v050/cloud/':'artifacts/v050/'):honor49?(process.env.TEST_CLOUD_CAMPAIGN?'artifacts/v0491/cloud/':'artifacts/v0491/'):fleet48?(process.env.TEST_CLOUD_CAMPAIGN?'artifacts/v048/cloud/':'artifacts/v048/'):league47?(process.env.TEST_CLOUD_CAMPAIGN?'artifacts/v047/cloud/':'artifacts/v047/'):cloud46?(process.env.TEST_CLOUD_CAMPAIGN?'artifacts/v046/cloud/':'artifacts/v046/'):account45?'artifacts/v045/':cup44?'artifacts/v044/':fair43?'artifacts/v043/':bond42?'artifacts/v042/':study41?'artifacts/v041/':wild40?'artifacts/v040/':combo39?'artifacts/v039/':transfer381?'artifacts/v0381/':clarity38?'artifacts/v038/':'artifacts/v037/')+(confirm34?'confirm/':'')+(desktop?'desktop':'touch')+(escorted?'-escort/':'-fast/'):published?'artifacts/v036/live/'+(desktop?'desktop':'touch')+(escorted?'-escort/':'-fast/'):passage36?'artifacts/v036/'+(confirm34?'confirm/':'final/')+(escorted?'active/':'safe/'):passage35?'artifacts/v035/'+(confirm34?'confirm/':'final/')+(escorted?'active/':'safe/'):passage34?(confirm34?'artifacts/v034/confirm/':'artifacts/v034/final/')+(escorted?'active/':'safe/'):escorted?'artifacts/v033/final/active/':passage33?'artifacts/v033/final/safe/':errands?'artifacts/v032/trip/':familyRoutes?(manipulativeRun?'artifacts/v031/blocks/':'artifacts/v031/trip/'):pairedRoutes?'artifacts/v030/trip/':tales?'artifacts/v029/trip/':current?(process.argv.includes('--repeat')?'artifacts/v028/repeat/':'artifacts/v028/trip/'):active?'artifacts/v027/trip/':newest?'artifacts/v026/trip/':nextVersion?'artifacts/v025/trip/':'artifacts/v024/trip/'
const log=journey?.tripLog(routes?folder:undefined)
if(web58&&routes)writeFileSync(folder+'flow.ndjson','')
const browser=await launch()
try{
  const p=await page(await browser.newContext({reducedMotion:escorted?'no-preference':'reduce',hasTouch:!desktop,isMobile:!desktop}),desktop?1366:short?771:390,desktop?768:short?221:844)
  p.useTouch=!desktop
  if(process.argv.includes('--mini98')||web99&&process.argv.includes('--mirror99'))await (await import('./v098-mini.mjs')).mirrorMini(browser,p,folder)
  if(published||learning37){
    assert.match(await p.title(),web99?/0\.99\.13/:web98?/0\.98\.0/:web97?/0\.97\.0/:web96?/0\.96\.0/:web95?/0\.95\.0/:web94?/0\.94\.0/:web93?/0\.93\.0/:candidate?/1\.0\.0-rc\.1/:web913?/0\.91\.3/:web912?/0\.91\.2/:web911?/0\.91\.1/:web91?/0\.91\.0/:web90?/0\.90\.0/:web80?/0\.80\.0/:web79?/0\.79\.0/:web78?/0\.78\.0/:web77?/0\.77\.0/:web76?/0\.76\.0/:web75?/0\.75\.0/:web74?/0\.74\.0/:web73?/0\.73\.0/:web72?/0\.72\.0/:web71?/0\.71\.0/:web70?/0\.70\.0/:web69?/0\.69\.0/:web68?/0\.68\.0/:web67?/0\.67\.0/:web66?/0\.66\.0/:web65?/0\.65\.0/:web64?/0\.64\.0/:web63?/0\.63\.0/:web62?/0\.62\.0/:web61?/0\.61\.0/:web60?/0\.60\.0/:web59?/0\.59\.0/:web58?/0\.58\.0/:web57?/0\.57\.0/:web56?/0\.56\.0/:web55?/0\.55\.0/:web54?/0\.54\.0/:web53?/0\.53\.0/:web521?/0\.52\.1/:web52?/0\.52\.[01]/:web51?/0\.(?:51\.0|52\.[01])/:web50?/0\.(?:50\.2|51\.0|52\.[01])/:honor49?/0\.(49\.1|50\.0)/:fleet48?/0\.48\.0/:league47?/0\.47\.0/:cloud46?/0\.46\.0/:account45?/0\.45\.0/:cup44?/0\.44\.0/:fair43?/0\.43\.0/:bond42?/0\.42\.0/:study41?/0\.41\.0/:wild40?/0\.40\.0/:combo39?/0\.39\.0/:transfer381?/0\.38\.1/:clarity38?/0\.38\.[01]/:learning37?/0\.3[78]\.0/:/0\.36\.0/)
    assert.equal(await p.locator(p.cloudRead?'[data-action="adopt-F01"]':'[data-action="start"]').count(),1)
    console.log('Fresh',p.url(),await p.title(),p.viewportSize(),browser.version())
  }
  const read=()=>boardRead(p,personal?'personal-v1/island':'island'),pic=id=>web93&&routes&&/^(play-1-2-|before-1-[12]|draw-2-|ferry-|error|map-|fresh)/.test(id)?p.screenshot({path:folder+id+'.png',scale:'css'}):web913&&routes&&/^(?:two-(?:report|won|battle)-[0-9]+|battle-[234]-6|boss-320|lane-3-3)$/.test(id)?p.screenshot({path:folder+id+'.png',scale:'css'}):web90&&routes&&/^(?:act-(?:1-1|1-6|2-1|3-1|4-1|[234]-6)-plot-next-(?:start-\d|fork-\d|road-0|lock-0|harbor-lights-0|homecoming-\d|sea-(?:0-\d|4-0|10-0))|ending-[12]|two-won-4|joined-1-1|two-map)$/.test(id)?p.screenshot({path:folder+id+'.png',scale:'css'}):web80&&routes&&/^(fresh|ending-[03]|crew-1-4|play-1-2-1|joined-1-1|grow-F02|after-[14]-6|two-(won-10|review-0|battle-[05]|plan-10)|two-pairs)$/.test(id)?p.screenshot({path:folder+id+'.png',scale:'css'}):observe||(main65||verify65)&&!/^(error|crew-1-4|draw-cast-1-4|draw-2-1|Q8|two-review-\d+|two-won-10)$/.test(id)?Promise.resolve():confirm34&&!(clarity38&&/^(fresh|after-1-|joined-1-|ferry-|play-1-2-1)/.test(id))&&!(learning37&&/^(crew-|draw-|aim-|wide-bow|fish-|post-|mail-|early-port|before-|two-|puzzle-|route-fork|power-|fire-|review-|choice-4-|battle-)/.test(id))&&!(passage36&&/^(act-|before-1-|after-[1-4]-6|battle-1-6)/.test(id))&&!/^(error|plus|found|grow-F02|last-stamp|guard-pearl|pair|crown|two-won-10|no-pearl|ending-3|shop-1)$/.test(id)?Promise.resolve():routes?p.screenshot({path:folder+id+'.png',scale:'css'}):shot(p,(personal?'course-':'full-')+id)
  if(passage36){
    mkdirSync(folder,{recursive:true})
    writeFileSync(folder+'story.ndjson','')
    p.onStoryPage=async key=>{
      const s=await read()
      const id=s.activity.node
      const line=await status(p)
      appendFileSync(folder+'story.ndjson',JSON.stringify({id,key,line,rev:s.rev})+'\n')
      await pic('act-'+id+'-'+key)
    }
  }
  // Exercise a real pointer slide. No model calls or save writes on this path.
  const gesture=(s,id)=>appendFileSync(folder+'gestures.ndjson',JSON.stringify({node:s.activity.node,id,clear:s.growth.clears.length})+'\n')
  if(nextUI&&!p.mirror){
    mkdirSync(folder,{recursive:true})
    writeFileSync(folder+'gestures.ndjson','')
    p.mirror=async id=>{
      if(/^(quickCrew-|swap-|takeMate-|read71-|prism73-|guard$|light$|burst$|shoot-)/.test(id))gesture(await read(),id)
    }
  }
  const slideHand=async(actor,skill)=>{
    const box=async id=>{
      const control=p.locator('[data-action="'+id+'"]:enabled').first()
      await control.waitFor({state:'attached',timeout:5000})
      const b=await control.boundingBox();assert.ok(b,id)
      return {x:b.x+b.width/2,y:b.y+b.height/2}
    }
    const a=await box('quickCrew-'+actor),z=await box(skill)
    const session=await p.context().newCDPSession(p)
    try{
      const finger=(type,point)=>session.send('Input.dispatchTouchEvent',{type,touchPoints:point?[point]:[]})
      await finger('touchStart',a)
      for(let j=1;j<=5;j++){
        await finger('touchMove',{x:a.x+(z.x-a.x)*j/5,y:a.y+(z.y-a.y)*j/5})
        await p.waitForTimeout(32)
      }
      const s=await read()
      if(recordArt){
        const key='scene-'+s.activity.node+'-'+s.activity.roundsDone+'-slide'
        writeFileSync(folder+key+'.json',JSON.stringify(s))
        await p.screenshot({path:folder+key+'.png',scale:'css'})
      }
      if(s.activity.node==='3-2')await p.screenshot({path:folder+'drag-'+s.activity.roundsDone+'.png'})
      await finger('touchEnd')
      await p.waitForTimeout(395)
      console.log('SLIDE',s.activity.node,actor,skill)
      if(nextUI)gesture(s,'slide-'+actor+'-'+skill)
    }finally{await session.detach()}
  }
  const recordArt=(process.argv.includes('--visual11')||process.argv.includes('--visual12'))&&process.argv.includes('--save-states')
  const observed=new Set()
  const hit=async(id,ms=260)=>{
    try{
      if(p.cloudRead&&['hub','books','arcade','shop'].includes(id)&&!await p.locator('[data-action="'+id+'"]').count()){
        if(await p.locator('[data-action="pause"]').count())await tap(p,'pause',230)
        if(id==='shop'||id==='arcade')await tap(p,'hub',240)
        if(id==='shop')await tap(p,'collection',240)
      }
      const begin=Date.now()
      await p.locator('[data-action="'+id+'"]:enabled').first().waitFor({timeout:web65?12000:4200})
      if(web65&&Date.now()-begin>=4200)console.warn('slow control',id,Date.now()-begin)
      if(recordArt&&/^(light$|guard$|burst$|lead70-|read71-|knot-|signal$|quickCrew-|showRoutes|firstMate|claim$|carry-letter|haulPet|pet-ring|adopt|story|plot)/.test(id)){
        const state=await read(),a=state?.activity
        if(a?.node){
          const key='scene-'+a.node+'-'+a.roundsDone+'-'+id.split('-')[0]+(id.startsWith('knot-')?'-'+id.slice(5):'')
          if(!observed.has(key)){
            observed.add(key)
            writeFileSync(folder+key+'.json',JSON.stringify(state))
            if(!desktop||a.node.endsWith('-6')||a.node.endsWith('-1'))await p.screenshot({path:folder+key+'.png',scale:'css'})
          }
        }
      }
      if(web79&&process.argv.includes('--save-states')&&/^(sail-|land|claim|firstMate|lift-|secure-|steady-|starEgg-|port-0$|harbor$|go-homeward$)/.test(id)){
        const state=await read(),node=state?.activity?.node
        if(node?.startsWith('1-')||id==='harbor'||id.startsWith('sail-'))
          writeFileSync(folder+'before-'+node+'-'+id+'.json',JSON.stringify(state))
      }
      await tap(p,id,ms)
      if(web94&&/^(quickCrew-|swap-)/.test(id)){
        const confirm=await p.locator('[data-action^="takeMate-"]').first().getAttribute('data-action',{timeout:160}).catch(()=>null)
        if(confirm){assert.equal(confirm.split('-')[1],id.split('-')[1]);await tap(p,confirm,ms)}
      }
    }catch(err){await pic('error');console.log(await status(p),id,await p.locator('button').evaluateAll(bs=>bs.map(b=>b.dataset.action)));throw err}
  }
  const reload=async()=>{
    const before=await read()
    await p.reload()
    await p.waitForSelector('#loading',{state:'hidden'})
    const after=await read()
    assert.equal(before.rev,after.rev)
    assert.deepEqual(before.voyage,after.voyage)
    assert.deepEqual(before.activity,after.activity)
    await readScenes(p)
  }
  if(!p.cloudRead)await hit('start')
  if(nextVersion){
    const s=await read()
    await pic('start')
    await hit('sample-F01')
    for(const k of [1,2,3]){await hit('compare-'+k,155);await pic('start-'+k)}
    await hit('back')
    assert.deepEqual(await read(),s)
  }
  await hit(escorted?'adopt-F03':'adopt-F02')
  if(personal){
    if(escorted||learn97)p.manualPlot=true
    await hit('keep-book')
    if(escorted||learn97){
      assert.equal((await read()).voyage.screen,'story')
      await hit('plot-exit')
      p.manualPlot=false
    }
    assert.equal((await read()).voyage.school.library,'math_1a_rjb')
    if(learn97){
      // A third, separate save starts at the real book picker. Chapter progress stays at 1-1.
      for(const step of ['books','adult-94','readcourse-math_3a_rjb','placement-math_3a_rjb','startAt-13','select-math_3a_rjb'])await hit(step)
      assert.equal((await read()).voyage.school.library,'math_3a_rjb')
    }else if(escorted){
      for(const step of ['books','adult-94','readcourse-math_2b_rjb','select-math_2b_rjb'])await hit(step)
      assert.equal((await read()).voyage.school.library,'math_2b_rjb')
    }
    await pic('fresh')
  }else{
  await hit('hub');await pic('hub')
  await hit('go-permit');await hit('adult-94');await pic('family')
  await hit('page-1');await hit('go-scope');await hit('scope-S');await hit('scope-Y');await hit('know-T');await pic('scope')
  await hit('stageScope');await hit('set-check');await hit('applyPlan')
  assert.equal((await read()).selection.learned.includes('T'),true)
  await hit('hub');await hit('go-permit');await hit('adult-94');await hit('go-report')
  await hit('tagFor-T');await hit('tag-1');await pic('report')
  await hit('close');await hit('close')
  await hit('go-study');await hit('study-A');await hit('guide');await hit('page-1');await pic('guide');await hit('back')
  await hit('learn-remedy');await hit('lessonHint');await reload()
  let q=(await read()).voyage.school.card
  assert.equal(q.first,'help')
  await pic('lesson');await hit('studyPick-'+question(q.item).answer)
  await hit('learn-retry');await hit('lessonPause');await hit('go-confirmEnd');await hit('leaveLesson')
  assert.equal((await read()).voyage.school.card,undefined)
  await hit('hub');await hit('go-atlas');await pic('atlas');await hit('area-0')
  }
  const draws=[],items=[],controls=[]
  const answer=async()=>{
    const a=(await read()).activity,q=question(a.issued.item)
    if(personal){
      assert.ok(q.ref)
      if(web62){
        await p.locator('button[data-action]:enabled').first().waitFor({state:'attached',timeout:6000})
        const keys=await p.locator('button[data-action]:enabled').evaluateAll(bs=>bs.map(b=>b.dataset.action.split('-')[0]))
        controls.push({id:q.id,work:a.issued.work,kind:a.issued.purpose,keys:[...new Set(keys)]})
      }
      if(passage33){items.push([items.length+1,a.node,q.id,q.prompt,q.choices,q.answer]);await pic('Q'+items.length)}
      if(a.issued.skill&&q.ref.rank)draws.push([a.node,q.ref.rank])
      if(a.roundsDone===0&&a.issued.skill)await pic('card-'+a.node)
    }
    if(learn97)console.log('BOOK',a.node,q.id,q.ref.rank)
    if(reviewed97?.has(q.id)){
      const shot=part=>p.screenshot({path:folder+a.node+'-'+q.id+'-'+part+'.png',scale:'css'})
      await shot('start')
      await hit('hint');await shot('look')
      await hit('hint');await shot('method')
      await hit('original');await shot('zoom');await hit('back')
      const help=await read()
      assert.equal(help.activity.issued.item,q.id)
      assert.equal(help.study.history.at(-1).support,2)
      examples97.push(q.id)
      console.log('GUIDE',a.node,q.prompt)
    }
    if(manipulativeRun&&q.id==='Q_math_1a_rjb_exe12'){
      const before=await read()
      for(const id of [0,1,2,3])await hit('pad-cell-'+id,150)
      await hit('pad-clear',160)
      for(const id of [5,6,9,10])await hit('pad-cell-'+id,150)
      assert.deepEqual(await read(),before)
      await pic('both-'+a.node)
      console.log('PASS two distinct shapes on',a.node,'no spend, score or draft answer')
    }
    if(escorted){
      const numCard=items.length
      if(numCard===1||['Q_math_2b_rjb_exe7','Q_math_2b_rjb_exe4'].includes(q.id)||/曲别针|每行1到4/.test(q.prompt)){await hit('hint');await pic('hint1-'+numCard);await hit('hint');await pic('hint2-'+numCard)}
      if(/轴对称图形|^仓库有|曲别针|每行1到4/.test(q.prompt)){
        const pre=await read()
        for(const k of /^仓库/.test(q.prompt)?[1,2]:/每行1到4/.test(q.prompt)?[1,3,2]:[0,1]){
          await hit('pair-'+k);await pic('paper-'+numCard+'-'+k)
        }
        assert.deepEqual(await read(),pre)
      }
    }
    if(passage33&&q.id.startsWith('H33_')){
      const {entries}=await import('./answer-ui.mjs')
      for(const key of entries(q))await hit(key,125)
      await p.waitForTimeout(190);await pic('draft-'+items.length)
      await hit('submitDraft',350)
    }else await solveIssued(hit,q,a.issued)
  }
  for(const [i,d] of campaign.entries()){
    const area=Math.floor(i/6)
    if(learn97&&i===6)break
    if(i%6===0){
      if(i)await hit('area-'+area)
      await pic('map-'+area)
    }
    const prior=journey?await read():undefined
    if(passage34&&d.node==='1-2'&&!prior.growth.families.F04){
      await hit('crew');await pic('plus')
      await hit('arcade');await hit('findMoreCrew');await pic('seek')
      const {printRoute}=await import('../src/domain/footprints.ts')
      const path=printRoute('F04')
      await hit('print-F04-0-'+((Number(path[0])+1)%3));await pic('wrong')
      for(const [k,j] of [...path].entries())await hit('print-F04-'+k+'-'+j)
      await pic('found');if(web94)await hit('findRoute');await hit('findSail')
    }else if(!i&&personal&&!escorted&&!learn97){
      assert.equal((await read()).voyage.screen,'fight')
    }else await hit('sail-'+d.node)
    if(i%6===0)await pic('story-'+area)
    if(tales)await pic('before-'+d.node)
    const departed=web95&&(await read()).voyage.screen==='fight'
    if(recordArt&&!departed)await p.screenshot({path:folder+'boarding-'+d.node+'.png',scale:'css'})
    if(web95)console.log('出发',d.node,departed?'末幕':'选路')
    const automatic=web93&&d.node==='1-2'&&(departed?(await read()).activity.id.includes('/pal52-'):!!await p.locator('[data-action="landGuest"]:enabled').count())
    const withPal=automatic||web52&&!escorted&&!recovery&&!!(await read()).voyage.pets?.guest
    if(automatic)assert.equal(await p.locator('[data-action="land"]').count(),0)
    if(withPal&&area===3)await hit('bringGuest')
    if(departed||web94&&d.node==='1-1')assert.equal((await read()).voyage.screen,'fight')
    else await hit(withPal&&area!==3?'landGuest':'land')
    if(withPal){
      assert.ok((await read()).activity.id.includes('/pal52-'))
      await pic('helper-'+d.node)
    }
    if(recordArt){
      const actual=await read()
      writeFileSync(folder+'arrival-'+d.node+'.json',JSON.stringify(actual))
      await p.screenshot({path:folder+'arrival-'+d.node+'.png',scale:'css'})
    }
    if(keepFire&&d.node==='3-2'){
      const before=await read()
      await hit('signal',515)
      const warmed=await read()
      assert.equal(warmed.activity.sea.signal,0)
      assert.deepEqual(warmed.study,before.study)
      console.log('KEEP-FIRE fresh 3-2, no round or question spent')
    }
    if(i%6===0||d.type==='守塔')await pic('battle-'+d.node)
    if(i===23&&!desktop&&!short){
      await p.setViewportSize({width:320,height:568});await p.waitForTimeout(210)
      await pic('boss-320');await p.setViewportSize({width:390,height:844});await p.waitForTimeout(210)
    }
    for(let n=0;n<30;n++){
      const a=(await read()).activity
      assert.equal(a.node,d.node)
      if(a.phase==='won')break
      if(a.phase==='lost'){await hit('again');continue}
      if(a.volley?.held){
        if(web65&&needsMove(await read())){
          const pilotsHere=pilots(a),guest=pilotsHere.find(x=>x.guest)
          const crew=escorted?pilotsHere.find(x=>x.id===a.active):guest??pilotsHere.find(x=>!a.turns.some(t=>t.active===x.id))??pilotsHere[0]
          await hit('pilot-'+crew.id)
          if(i<5||['2-3','3-2','4-1','4-4'].includes(d.node))await pic('crew-'+d.node)
          const key=escorted?'guard':hunt(await read())&&i!==2||crew.guest&&i%2===1?'guard':'chase'
          await hit('cast-'+key,405)
          const s=await read()
          assert.equal(s.activity.volley.move.family,crew.id)
          assert.equal(s.activity.volley.move.key,key)
          assert.equal(s.activity.fog,a.fog-intervention(s.activity).damage)
          assert.deepEqual(s.activity.turns,a.turns)
          if(i===2||i===3)await reload()
          if(i<6||crew.guest)await pic('draw-cast-'+d.node)
          continue
        }
        if(['1-3','2-1','3-2','4-4'].includes(d.node)){
          await pic('draw-'+d.node)
          if(d.node==='2-1'){
            await reload()
            if(!desktop){
              await p.setViewportSize({width:844,height:390});await p.waitForTimeout(245);await pic('wide-bow')
              await p.setViewportSize({width:390,height:844});await p.waitForTimeout(245)
            }
          }
        }
        const hero=escorted?a.active:(web69?a.volley.move?.pass:undefined)??a.party.find(x=>doubleShot(a,x))??a.party.find(x=>x!==a.active)??a.active
        if(hero!==a.active){await hit('archer-'+hero);if(i<12)await pic('aim-'+d.node)}
        const wild=hunt(await read()),pick=web912&&wild||!escorted&&(wild||!doubleShot(a,hero)&&i%2===1)?'paw':'star'
        const fish=wild&&pick==='paw'&&!intervention(a)?.safe
        if(web61){
          const line=await p.locator('#status').textContent()
          assert.match(line,/最后一箭/)
          assert.doesNotMatch(line,/请选择招式|点灯后答对/)
        }
        const pair=web69&&await p.locator('[data-action="shoot-pair"]:enabled').count()>0
        if(web69)console.log('ARROW',a.node,a.volley.move?.family,a.volley.move?.key,a.volley.move?.pass,hero,pair?'pair':pick)
        await hit(pair?'shoot-pair':'shoot-'+pick,fish?220:610)
        if(web94){
          const arrow=p.locator('[data-action^="fireBow-"]:enabled')
          if(await arrow.count())await hit(await arrow.getAttribute('data-action'),fish?220:610)
        }
        if(fish){
          await pic('fish-'+d.node)
          if(i<=6){
            await hit('bubble-'+(nestLane(a)+1)%3)
            assert.deepEqual((await read()).activity,a)
          }
          await hit('bubble-'+nestLane(a),620)
        }
        const after=await read()
        assert.equal(after.activity.phase,'won')
        if(wild&&pick==='paw')assert.equal(after.activity.joined,true)
        continue
      }
      if(web71&&inDuel(a)&&!a.issued&&a.roundsDone>=2&&(!a.reef||!exposed(a))){
        let hero=a.active
        assert.ok(a.roundsDone<4)
        if(a.roundsDone===3){
          for(let n=0;n<50&&(await read()).activity.roundsDone===3;n++)await p.waitForTimeout(60)
          assert.equal((await read()).activity.roundsDone,4)
          continue
        }
        await p.waitForTimeout(escorted?375:140)
        await p.screenshot({path:folder+'response-'+a.node+'-'+a.roundsDone+'.png',scale:'css'})
        if(!escorted&&a.roundsDone===2&&a.active!==a.turns[0].active){
          const marked=await p.locator('[data-action^="swap-"][aria-label*="双箭"]:enabled').first().getAttribute('data-action',{timeout:1800}).catch(()=>null)
          hero=marked?.slice(5)??a.turns[0].active
          await hit('swap-'+hero,285)
          if(i<5||i===15)await p.screenshot({path:folder+'switch-'+a.node+'.png',scale:'css'})
        }
        // Read the two furnaces even on the fixed route. Missing their
        // armoured window loses the second boat (covered by the rules suite).
        const move=a.roundsDone===3||escorted&&!['3-2','3-4'].includes(a.node)?'light':tell(a)
        const lines=web73&&a.roundsDone===2&&circuit(a,hero)
        if(lines){
          await p.screenshot({path:folder+'line-'+a.node+'.png',scale:'css'})
          const path=lines.paths.find(x=>x.skill===move)
          assert.ok(path)
          await hit('prism73-'+hero+'-'+path.start,420)
        }else await hit('read71-'+a.roundsDone+'-'+hero+'-'+move,420)
        const after=(await read()).activity
        assert.ok(after.roundsDone===a.roundsDone+1||a.roundsDone===2&&after.roundsDone===4&&after.turns[3].skill==='light')
        assert.ok(!after.issued)
        console.log('READ',a.node,hero,tell(a),move,a.fog,after.fog)
        continue
      }
      if(web70&&!escorted&&a.roundsDone<2&&!a.issued&&!a.outcome){
        const tide=web74&&inDuel(a)&&tideWatch(a)
        if(tide&&(!a.reef||lamp(a)&&!exposed(a))){
          const shore=a.sea?.rival?.shore
          const skill=keepFire&&a.node==='3-2'&&a.roundsDone===1?'guard':shore?shoreStroke(a,a.roundsDone):(i+a.roundsDone)%2?'guard':'light'
          const actor=shore&&a.turns[0]?.active===tide[skill]?tide[skill==='guard'?'light':'guard']:tide[skill]
          if(nextUI&&!desktop&&a.sea&&actor!==a.active)await slideHand(actor,skill)
          else{
            if(actor!==a.active)await hit((a.sea?'quickCrew-':'swap-')+actor,340)
            await p.screenshot({path:folder+'choose-'+a.node+'-'+a.roundsDone+'.png',scale:'css'})
            await hit(skill,375)
          }
          if((await read()).activity.issued)await answer()
          const post=(await read()).activity
          assert.equal(post.roundsDone,a.roundsDone+1)
          assert.equal(post.turns.at(-1).active,actor)
          console.log('TIDE',a.node,actor,skill)
          if(a.node==='2-3'&&!a.roundsDone)await reload()
          continue
        }
        // In three fresh-save encounters use only the ordinary attack and
        // quick-switch controls. Do not seed funding, party or progress.
        if(web73&&!web74&&a.sea&&inDuel(a)&&['2-1','3-1','4-3'].includes(a.node)&&a.party.length===3){
          const first=a.turns[0],skill=first?'guard':'light'
          const mate=first&&a.party.find(active=>freePair(a,[first,{active,skill}]))
          if(!first||mate){
            if(mate&&mate!==a.active)await hit('quickCrew-'+mate,360)
            await p.screenshot({path:folder+'choose-'+a.node+'-'+a.roundsDone+'.png',scale:'css'})
            await hit(skill,375)
            if((await read()).activity.issued)await answer()
            const post=(await read()).activity
            assert.equal(post.roundsDone,a.roundsDone+1)
            console.log('SELF',a.node,post.active,skill)
            continue
          }
        }
        const expanded=web913&&!!await p.locator('[data-action="showRoutes"]:enabled').count()
        if(expanded)await hit('showRoutes')
        const plans=await p.locator('[data-action^="lead70-"]:enabled').evaluateAll(buttons=>buttons.map(b=>b.dataset.action))
        if(plans.length){
          const choice=plans[(i+a.roundsDone)%plans.length]
          await p.screenshot({path:folder+'watch-'+a.node+'-'+a.roundsDone+'.png',scale:'css'})
          await hit(choice,350)
          const post=(await read()).activity
          if(post.issued)await answer()
          const s=await read()
          assert.equal(s.activity.roundsDone,a.roundsDone+1)
          assert.equal(s.activity.turns.at(-1).active,choice.split('-')[2])
          if(a.node==='2-3'&&!a.roundsDone)await reload()
          console.log('OPEN',a.node,choice,s.activity.health,s.activity.fog,s.activity.energy)
          continue
        }
        if(expanded)await hit('foldBack')
      }
      if(errands&&['1-1','1-2'].includes(a.node))await pic('play-'+a.node+'-'+n)
      if(current&&a.node==='1-6')await pic('ferry-'+n)
      if(current&&a.sea&&a.roundsDone===1&&d.type!=='守塔')await pic('lane-'+a.node)
      if(web54&&!escorted&&a.roundsDone===1&&!a.swapped&&a.party.length>1&&
        (a.node==='1-3'&&lamp(a)&&!exposed(a)||a.sea&&['2-2','2-3','3-3','3-5','4-3','4-4'].includes(a.node))){
        const alt=a.party.filter(f=>f!==a.active)
        const quick=web93&&await p.locator('[data-action="quickCrew-'+alt[i%alt.length]+'"]:enabled').count()
        if(a.sea&&!quick&&await p.locator('[data-action="switch"]:enabled').count()){await hit('switch');await pic('duo-'+a.node)}
        await hit((quick?'quickCrew-':'swap-')+alt[i%alt.length]);await pic('relay-'+a.node)
        continue
      }
      if(web54&&a.reef&&lamp(a)&&a.roundsDone<3)await pic('kind-'+a.node+'-'+a.roundsDone)
      if(a.reef){
        if(learning37&&a.node==='1-1'&&lamp(a))await pic('power-'+a.roundsDone)
        if(learning37&&a.node==='1-6'&&await p.locator('[aria-label^="护送"][data-action="light"]').count())await pic('route-fork')
        if(exposed(a)){
          const target=exposed(a),choose=web79&&await p.locator('[data-action="steady-'+target+'"]:enabled').count()
          if(choose&&process.argv.includes('--preview-fork')){
            const before=await read()
            await hit('secure-'+target,155)
            assert.deepEqual(await read(),before,'touching the fork does not choose')
          }
          await hit((escorted&&a.node==='1-6'&&target==='ferry'?'steady-':choose?'lift-':'secure-')+target,430)
        }
        else if(recovery&&a.node==='1-6'&&lamp(a)&&a.roundsDone>=2&&a.roundsDone<=4){
          if(a.roundsDone===3){
            assert.ok(a.turns.at(-1).rescue.drift)
            await reload();await pic('pull-back')
          }
          if(a.roundsDone===4){
            assert.ok(!await p.locator('[data-action="light"]:enabled').count())
            await pic('hold-post')
          }
          await hit(a.roundsDone===4?'guard':'light',360)
        }
        else if(web53&&finisher(a))await hit('burst',550)
        else if(escorted&&a.node==='1-2'&&!a.roundsDone&&lamp(a))await hit('brace',435)
        else if(escorted&&lamp(a))await hit((a.node==='1-6'&&await p.locator('[aria-label^="护送"][data-action="light"]:enabled').count())?'light':pathHint(a),330)
        else if(lamp(a))await hit(errands&&a.node==='1-2'?'light':pathHint(a),330)
        else {await hit('charge');await answer()}
        continue
      }
      if(knotNeeded(a)){
        if(!a.knots){
          await pic('puzzle-'+area);await reload()
          if(area===1&&await p.locator('[data-action="carry-letter"]').count()){
            await pic('post-choice')
            if(!escorted){
              await hit('carry-letter')
              assert.ok((await read()).activity.sea.carry)
              await pic('post-carry');await reload()
              assert.equal(await p.locator('[data-action="signal"],[data-action="carry-letter"]').count(),0)
            }
          }
          if(escorted&&area===1){
            await hit('signal')
            const guided=await read()
            assert.equal(passage(guided.activity).boats,2)
            assert.equal(guided.activity.roundsDone,a.roundsDone)
            await pic('mail-mirror');await reload()
          }
          if(area){
            await hit('showPath')
            assert.equal((await read()).activity.knots,0)
            if(!desktop&&!short)await p.setViewportSize({width:320,height:568})
            await p.waitForTimeout(220)
          }
          await hit('knot-'+lands[area].order[1])
          if(area){
            await pic('retry-'+area)
            if(!desktop&&!short)await p.setViewportSize({width:390,height:844})
            await p.waitForTimeout(220)
          }
          assert.equal((await read()).activity.knots,0)
        }else if(a.knots===1)await reload()
        if(a.knots)await pic('puzzle-'+area+'-'+a.knots)
        await hit('knot-'+lands[area].order[a.knots])
      }else{
        if(learning37&&a.node==='3-6'&&a.energy===2)await pic('fire-'+a.roundsDone)
        if(routes&&a.sea&&d.type!=='守塔'){
          if(a.roundsDone===1||a.roundsDone===2)await pic('choice-'+d.node+'-'+a.roundsDone)
          if(web52&&!escorted&&a.node==='2-1'&&!a.roundsDone){
            const wanted=pilot(a).skill
            await hit(wanted==='guard'?'light':'guard')
            const before=(await read()).activity.issued
            await hit('changeCast');await pic('pending')
            await hit('cast-'+wanted)
            const back=(await read()).activity.issued
            assert.equal(back.item,before.item);assert.equal(back.issue,before.issue)
            assert.notEqual(back.action,before.action)
          }else await hit(pilot(a).skill)
        }else await hit(d.intent[a.roundsDone%3]>=8&&a.fog>15?'guard':a.energy===2?'burst':'light')
        const b=(await read()).activity
        if(b.issued)await answer()
        else assert.equal(b.turns.at(-1).echo,true)
      }
    }
    assert.equal((await read()).activity.phase,'won')
    if(tales)await pic('after-'+d.node)
    if(web913){
      const before=await read()
      await p.screenshot({path:folder+'win-'+d.node+'.png',scale:'css'})
      if(['1-1','1-3','1-6','2-1','3-3','4-6'].includes(d.node)){
        await hit('showLoot')
        await p.screenshot({path:folder+'loot-'+d.node+'.png',scale:'css'})
        await hit('foldBack')
        assert.deepEqual(await read(),before)
      }
    }
    if(!(web53&&escorted&&i===0)&&await p.locator('[data-action="invite"]:enabled').count()){
      const n=(await read()).study.history.length
      await hit('invite');await friendly(read,hit)
      if(tales){
        const after=await read()
        assert.equal(after.activity.issued,null)
        assert.equal(after.study.history.length,n)
        assert.equal(after.study.bonds.at(-1).method,'receipt')
      }else if((await read()).activity.issued)await answer()
      assert.ok((await read()).activity.joined)
      if(nextVersion)await pic('joined-'+d.node)
    }
    if(web54){
      const s=await read(),k=area+1,egg=s.voyage.pets.nest?.eggs[k]
      if(egg?.run===s.activity.id&&!escorted){
        await hit('starEgg-'+k);await pic('egg-'+k)
        await hit('starTouch-0');await pic('hello-'+k)
        await hit('starTouch-1');await pic('star-'+k)
        assert.equal((await read()).voyage.pets.nest.eggs[k].step,2)
        const currentEgg=(await read()).voyage.pets.nest
        await hit(currentEgg.active===k||!web56?'returnStars':'back')
      }
    }
    if(log){
      const now=await read(),a=now.activity
      if(routes&&a.sea&&d.type!=='守塔')assert.equal(passage(a).boats,2,d.node)
      log('route',{node:d.node,helper:a.id.match(/pal52-(F\d\d)/)?.[1],boats:routes&&a.sea?passage(a).boats:undefined,turns:a.roundsDone,shots:a.turns?.map(t=>t.skill[0]).join(''),hp:a.health,cap:a.limit,
        ...(web73?{treasure:scaleBook(now).treasure}:{}),
        ...(web57?{rainbow:scaleBook(now).rainbow.length,painted:scaleBook(now).painted}:{}),
        ...(web65?{intervention:a.volley?.move}:{}),
        ...(web56?{volley:a.volley?.shot,double:a.volley?.shot&&linkedArcher(a,a.volley.shot.family),light:lights(now,area+1),wing:(a.reef??a.sea)?.wing}:{}),
        ...(web55?{combo:duet(a)?.combo,gain:scaleBook(now).gain,scale:scaleBook(now).count}:{}),
        ...(web54?{actors:a.turns.map(t=>t.active),sky:(a.reef??a.sea)?.sky,nest:Object.values(now.voyage.pets.nest?.eggs??{}).map(e=>[e.node,e.step])}:{}),
        ...(web53?{stamps:Object.fromEntries(Object.entries(now.voyage.pets.wins??{}).map(([id,v])=>[id,Object.keys(v).length]))}:{}),
        questions:now.study.history.length-prior.study.history.length,squad:a.party,joined:a.joined,fam:Object.keys(now.growth.families).length})
    }
    await hit('claim')
    assert.equal((await read()).growth.clears.length,i+1)
    if(web54&&i===4){
      await hit('crew');await pic('crew-stars');await hit('starNest');await pic('nest')
      if(web56&&!escorted&&lights(await read(),1).level){
        if(web94&&(await read()).growth.squad.length>1)await hit('nestView')
        await hit('starEgg-1')
        await hit('starArt-bolt');await pic('learned')
        await hit('starArt-ward');await hit('back')
        if(web94)await hit('nestView')
      }
      const lead=(await read()).growth.squad
      const tag=lead[1]
      if(tag){
        await hit('captain-'+tag)
        assert.equal((await read()).growth.squad[0],tag)
        await hit('captain-'+lead[0])
        assert.deepEqual((await read()).growth.squad,lead)
      }
      if(!escorted&&lead.length===3){
        const bench=Object.keys((await read()).growth.families).find(k=>!lead.includes(k))
        if(bench){
          await hit('bench-'+lead[2]);await pic('bench');await hit('place-'+bench);await pic('two-pairs')
          assert.equal((await read()).growth.squad[2],bench)
          await hit('bench-'+bench);await hit('place-'+lead[2])
          assert.deepEqual((await read()).growth.squad,lead)
        }
      }
      await hit('back');await hit('harbor');await reload()
    }
    if(web56&&!escorted&&area===3&&d.node==='4-5'&&lights(await read(),4).level){
      await hit('crew');await hit('starNest');if(web94&&(await read()).growth.squad.length>1)await hit('nestView');await hit('starEgg-4')
      await hit('follow-'+(await read()).voyage.pets.nest.active);await pic('comet')
      await hit('starArt-ward')
      await hit('back');await hit('back');await hit('harbor')
    }
    if(d.type!=='守塔')continue
    if(escorted)await p.waitForTimeout(1240)
    await pic('ending-'+area)
    if(passage33&&area===1)assert.equal(passage((await read()).voyage.fleet['2-6']).boats,escorted?2:1)
    if(journey&&!area){
      await hit('harbor');if(!p.cloudRead)await hit('hub');await hit('go-homeward');await pic('early-tide');await hit('port-0');await pic('early-port')
      await hit('close');await hit('close')
    }
    await reload()
    if(area===3){
      if(web94&&!p.cloudRead)await hit('keepsakes')
      await hit('photo');await hit('closePhoto')
      const old=await read(),next=()=>boardRead(p,(personal?'personal-v1/':'')+'island/lap-2')
      if(web94&&await p.locator('[data-action=keepsakes]').count())await hit('keepsakes')
      await hit('newLap')
      if(p.cloudRead){
        await hit('startLap')
        await p.waitForSelector('[data-action=adopt-F01]')
      }
      if(await p.locator('[data-action=startLap]').count()){await pic('new-lap');await hit('startLap')}
      await hit('adopt-F01')
      const fresh=await next()
      assert.deepEqual([fresh.voyage.screen,fresh.growth.xp,fresh.growth.clears.length,fresh.study.history.length],['map',0,0,0])
      assert.equal(fresh.voyage.school?.library,old.voyage.school?.library)
      await pic('lap2');await p.reload();await p.waitForSelector('#loading',{state:'hidden'})
      if(p.cloudBack)await p.cloudBack()
      else {await hit('pause');await pic('laps');await hit('prevLap')}
      assert.deepEqual((await read()).growth,old.growth)
      assert.deepEqual((await read()).study,old.study)
      if(!p.cloudBack){
        if(web94&&await p.locator('[data-action=keepsakes]').count())await hit('keepsakes')
        await hit('newLap')
        assert.equal((await next()).voyage.starter,'F01')
        await hit('pause');await hit('prevLap')
      }
    }
    if(area===3)await hit('harbor')
    await hit('shop')
    const saveForSail=passage34&&escorted
    const buys=saveForSail?[['fern'],['whale'],['dawn','ruby'],['veil','comet']][area]:decoration.filter(o=>o.area===area).map(o=>o.id)
    for(const id of buys){
      await hit('tryOn-'+id)
      if(passage34)await pic('fitting-'+id)
      await hit('buy-'+id)
    }
    const dock=await read()
    assert.equal(dock.growth.shells,(saveForSail?!area?30:scaleBook(dock).count*2:0)+(web57?2*scaleBook(dock).rainbow.length:0)+
      (web73?3*Object.keys(dock.voyage.scales??{}).filter(k=>k.endsWith('~')).length:0))
    await pic('shop-'+area);await hit('harbor')
    console.log('PASS',d.node,(await read()).growth.xp)
  }
  if(learn97){
    const final=await read()
    assert.equal(final.growth.clears.length,6)
    assert.ok(examples97.length>0)
    assert.deepEqual(errors,[])
    writeFileSync(folder+'items.ndjson',items.map(v=>JSON.stringify(v)).join('\n')+'\n')
    console.log('PASS three-A first island',items.length,examples97)
  }else{
  await hit('crew')
  if(passage34){
    await hit('arcade');await hit('findMoreCrew');await hit('seek-F04');await pic('greet')
    const {printRoute}=await import('../src/domain/footprints.ts')
    const saved=await read(),done=saved.voyage.fieldbook?.tracks.F04??''
    const trail=printRoute('F04',saved.lap)
    assert.ok(trail.startsWith(done))
    for(let k=done.length;k<trail.length;k++)await hit('print-F04-'+k+'-'+trail[k])
    await hit('touch-F04');await pic('stamp')
    await hit('seek-F10')
    for(const [k,j] of [...printRoute('F10')].entries())await hit('print-F10-'+k+'-'+j)
    await hit('touch-F10');await pic('last-stamp')
    await hit('back');await hit(web95?'close':'back');await reload()
  }
  for(let tab=0;tab<3;tab++){
    if(tab)await hit('page-'+tab)
    for(let n=0;n<9;n++){
      const practice=await p.locator('button[data-action^="practice-F"]').first().getAttribute('data-action',{timeout:120}).catch(()=>null)
      if(practice){
        await hit(practice)
        for(const key of exercises[practice.slice(9)])await hit('pet-'+key,370)
      }
      const id=await p.locator('button[data-action^="evolve"]').first().getAttribute('data-action',{timeout:400}).catch(()=>null)
      if(!id)break
      const who=id.slice(7)
      await hit(id)
      if(passage34){
        await hit('path-'+(Number(who.slice(1))%2?'chase':'guard'))
        if(who==='F03'||who==='F02')await pic('grow-'+who)
      }
      await hit('grow-'+who)
      if(nextVersion){
        const s=await read()
        assert.equal(s.voyage.screen,'crew')
        if(s.growth.families[who]===3){
          await pic('grown-'+who)
          await hit('trySkill',175)
          for(const form of [1,2,3]){
            await hit('compare-'+form,151)
            await hit('trialCast',161)
            if(['F02','F06','F10'].includes(who))await pic('trial-'+who+'-'+form)
          }
          await hit('back',162)
          assert.deepEqual(await read(),s)
        }
      }else await hit('crew')
    }
    await pic('crew-'+tab)
  }
  await hit('harbor');await hit('hub');await hit('collection');await hit('go-photo');await pic('photo');await hit('closePhoto')
  await hit('back')
  if(p.cloudRead){await hit('close');await hit('crew')}
  await hit('go-book');await hit('page-1');await hit('detail-F10');await pic('detail')
  await hit('close');await hit('close')
  if(p.cloudRead){await hit('harbor');await hit('hub')}
  await hit('collection');await hit('records');await pic('records');await hit('back');await hit('back')
  await hit('go-atlas');await hit('area-1');await reload()
  const final=await read()
  assert.deepEqual([final.growth.xp,final.growth.purchased.length,final.voyage.area],[280,passage34&&escorted?6:8,1])
  assert.deepEqual(Object.values(final.growth.families),Array(10).fill(3))
  if(personal){
    const avg=[1,2,3,4].map(i=>{
      const cards=draws.filter(([n])=>n.startsWith(i+'-'))
      return cards.reduce((a,[,rank])=>a+rank,0)/cards.length
    })
    console.log('各岛实测平均序位',avg)
    assert.ok(avg.every((v,i)=>!i||avg[i-1]<v))
  }
  if(passage33&&log){
    const {writeFileSync}=await import('node:fs')
    writeFileSync(folder+'items.ndjson',items.map(row=>JSON.stringify(row)).join('\n')+'\n')
  }
  if(web62&&log)writeFileSync(folder+'controls.ndjson',controls.map(row=>JSON.stringify(row)).join('\n')+'\n')
  if(observe){
    assert.equal(controls.length,items.length)
    assert.equal((await read()).growth.clears.length,24)
    assert.deepEqual(errors,[])
    console.log('PASS four islands, observed controls',controls.length)
  }else{
  if(!main65&&errands&&!escorted||process.argv.includes('--rescue')){
    const {completeJobs}=await import('./rescue-ui.mjs')
    await completeJobs({p,read,pic,hit,reload})
    if(journey){
      await hit('harbor')
      await p.setViewportSize(desktop?{width:1366,height:768}:{width:390,height:844})
      await p.waitForTimeout(250)
    }
  }
  if(web57)await (await import('./v057-route.mjs')).cross({p,read,pic,hit,final:await read(),log,solo:escorted})
  else if(adaptive)await (await import('./v052-route.mjs')).cross({p,read,pic,hit,final:await read(),log})
  else if(escorted)await (await import('./v033-active.mjs')).sailActive({p,read,pic,hit,final,log})
  else if(journey)await journey.followSurge({p,read,pic,hit,final:await read(),log})
  if(web69&&(main65||web70))writeFileSync(folder+'harbor-save.json',JSON.stringify(await read()))
  if(process.argv.includes('--visual12')&&main65){
    // cross() ends on the rescue board. Leave it through the visible X,
    // then restore it after the photo, as harborLights() expects.
    const before=await read()
    await hit('close')
    await p.screenshot({path:folder+'return-map.png',scale:'css'})
    for(const action of ['hub','collection','go-photo','weave'])await hit(action)
    await p.screenshot({path:folder+'voyage-photo.png',scale:'css'})
    for(const action of ['closePhoto','back','close'])await hit(action)
    assert.equal(await p.locator(p.cloudRead?'[data-action="pause"]:enabled':'[data-action="hub"]:enabled').count(),1)
    await hit('go-homeward')
    const after=await read()
    assert.equal(after.rev,before.rev)
    assert.deepEqual(after.growth,before.growth)
    assert.deepEqual(after.study,before.study)
    assert.deepEqual(after.voyage,before.voyage)
    console.log('PASS same fresh save after 11 ports, collection, weaving, return to map')
  }
  if(web67)await (await import('./v067-route.mjs')).harborLights({p,read,folder,desktop})
  if(main65){
    if(p.cloudCheck)await p.cloudCheck()
    assert.deepEqual(errors,[])
    console.log('PASS shipped HTML from new game to all 24 island battles, 10 pets and 11 ports')
  }else{
  if(web58)await (await import('./v058-route.mjs')).surfRoute({p,hit,read,pic,log,solo:escorted})
  if(web59&&!escorted)await (await import('./v059-route.mjs')).starJourney({p,read,pic,hit,folder})
  if(combo39)await (await import('./v039-duel.mjs')).rematch({p,read,pic,hit,reload,folder})
  if(wild40)await (await import('./v040-route.mjs')).wildJourney({p,read,pic,hit,reload,folder})
  if(bond42)await (await import('./v042-route.mjs')).pairJourney({p,read,hit,reload,folder})
  if(fair43)await (await import('./v043-route.mjs')).raceJourney({p,read,hit,reload,folder})
  if(p.cloudCheck)await p.cloudCheck()
  assert.deepEqual(errors,[])
  console.log(desktop?'PASS 桌面鼠标、四岛、全收集、重访':personal?'PASS 个人题库手机触控、四岛、全收集、重访':'PASS 手机触控全流程、家庭设置、短练恢复与退出、全收集、重访',final.rev)
  }
  }
  }
}finally{await browser.close()}

import {shoreStroke} from '../src/domain/relay.ts'
