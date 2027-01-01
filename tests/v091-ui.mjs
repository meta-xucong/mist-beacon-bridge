// Compare the same fresh save and raw clicks against the previous offline build.
import assert from 'node:assert/strict'
import {resolve} from 'node:path'
import {existsSync,writeFileSync} from 'node:fs'
import {island,current} from './v031-play.mjs'
import {launch} from './browser.mjs'
import {question} from '../src/domain/content.ts'
import {play} from './seas-fixtures.mjs'
import {initial} from '../src/domain/model.ts'
import {today} from '../src/platform/save.ts'
import {solveIssued} from './answer-ui.mjs'

const previous=resolve('dist/雾海灯塔队-V0.90.0.html'),b=await launch(),metrics={}
const v99=process.argv.includes('--v099'),v98=v99||process.argv.includes('--v098'),v97=v98||process.argv.includes('--v097')
const v95=(v97||process.argv.includes('--v096')||process.argv.includes('--v095'))
const v94=v95||process.argv.includes('--v094')
const v93=v94||process.argv.includes('--v093')
const rc=process.argv.includes('--v100')
const next=resolve(rc?'dist/雾海灯塔队-V1.0.0-rc.1.html':'dist/雾海灯塔队-V0.91.0.html')
try{
 for(const old of existsSync(previous)?[true,false]:[false]){
  const file=old?previous:v93?current:existsSync(next)?next:current
  const folder=old?'before':'after'
  const {p,read,load,btn,hit,go,snap,close,reload}=await island(b,390,844,folder)
  const screen=async(w,h)=>{await p.setViewportSize({width:w,height:h});await p.waitForTimeout(400)}
  const ids=()=>p.locator('button[data-action]:enabled').evaluateAll(items=>items.map(el=>el.dataset.action))
  const buttons=async()=> (await ids()).filter(k=>k!=='close'&&k!=='home')
  await load(undefined,file)
  assert.match(await p.title(),old?/0\.90\.0/:v99?/0\.99\.12/:v98?/0\.98\.0/:v97?/0\.97\.0/:process.argv.includes('--v096')?/0\.96\.0/:v95?/0\.95\.0/:v94?/0\.94\.0/:v93?/0\.93\.0/:rc?/1\.0\.0-rc\.1/:/0\.91\.0/)
  await go('start','adopt-F02','keep-book')
  await snap('map')
  const start=await read()
  const route=['books','adult-94']
  await go(...route);await snap('shelf')
  await hit('go-family');await snap('family')
  const primary=await buttons()
  if(!old&&v99)assert.deepEqual(primary,['page-1','manage'])
  if(!old){
   await go('page-1','set-rest','set-rest','set-rest')
   assert.equal(await btn('applyPlan').count(),0)
   await snap('settings')
   await hit('page-0')
  }
  await go('close','close')
  assert.deepEqual(await read(),start)
  await go(...route,'readcourse-math_2a_rjb')
  await snap('preview')
  if(!old&&v93){
    assert.equal(await btn('example-next').count(),0)
    if(v94&&!v97)await hit('bookTools')
    await hit('bookSample');await snap('sample')
  }
  await go('example-next');await snap('later')
  assert.deepEqual(await read(),start)
  if(!old&&v93)await hit('foldSample')
  await hit('select-math_2a_rjb')
  assert.equal((await read()).voyage.school.library,'math_2a_rjb')
  const cube=question('Q_math_1a_rjb_exe12')
  await go(...route,'readcourse-math_1a_rjb','select-math_1a_rjb')
  if(!old){
    await go(...route,'go-trends');await snap('empty')
    assert.equal(await btn('reportPractice').count(),0)
    await go('close','close')
  }
  await go('hub','go-study','study-'+cube.point,'learn-hands')
  await snap('block')
  await go('pad-cell-0','pad-cell-1','pad-cell-4','pad-cell-5')
  if(!old&&v94){
    const before=await read()
    await go('pad-turn','pad-turn','pad-turn','pad-turn')
    await snap('turned')
    assert.deepEqual(await read(),before)
  }
  await hit('original')
  await snap('zoom')
  await go('back','studyPick-A');await snap('wrong')
  await hit('lessonHint');await snap('method')
  await reload(file)
  assert.ok(await btn('studyPick-A').isDisabled())
  await hit('studyPick-B')
  const corrected=await read()
  assert.equal(corrected.study.history.length,1)
  assert.equal(corrected.study.history[0].first,'wrong')
  assert.equal(corrected.study.history[0].support,2)
  await hit('leaveLesson')
  let clean=await read()
  const report=old?[...route,'go-family','go-trends']:[...route,'go-trends']
  await go(...report);await snap('week')
  const trail=(await ids()).find(k=>k.startsWith('trail-'))
  assert.equal(trail,'trail-'+cube.point)
  await hit(trail);await snap('trail')
  if(!old){await hit('review-0');await snap('evidence');await hit('review-0')}
  await hit('back')
  await hit('page-1');await snap('chart')
  await hit('page-2');await snap('support')
  await hit('page-0')
  assert.deepEqual(await read(),clean)
  const drill=old?['study-'+cube.point,'learn-practice']:['reportPractice']
  await go(...drill)
  const d=await read()
  assert.equal(question(d.voyage.school.card.item).point,cube.point)
  if(!old&&v97)assert.equal(d.voyage.school.card.item,cube.id)
  assert.equal(d.study.history.length,1)
  await snap('practice')
  metrics[folder]={change:[...route,'readcourse-math_2a_rjb','select-math_2a_rjb'].length,report:report.length,drill:drill.length,primary,firstQuestion:d.voyage.school.card.item}
  if(!old){
   await screen(844,390);await snap('wide-practice')
   await solveIssued(hit,question(d.voyage.school.card.item),d.voyage.school.card,true)
   await snap('wide-result')
   await hit('leaveLesson')
   await load(clean,file)
   const reopened=await read()
   assert.deepEqual(reopened,{...clean,writerEpoch:clean.writerEpoch+1})
   clean=reopened
   await hit('books');await snap('gate')
   await go('adult-94','go-trends');await snap('wide-week')
   await go('trail-'+cube.point,'review-0');await snap('wide-evidence')
   await go('back','page-1');await snap('wide-chart')
   await go('page-2');await snap('wide-support')
   await go('close','go-family','page-1','go-scope');await snap('wide-range')
   await go('stageScope');await snap('wide-settings')
   await go('page-0',v99?'close':'books','readcourse-math_2a_rjb');await snap('wide-preview')
   assert.deepEqual(await read(),clean)
   await screen(320,530);await snap('narrow-preview')
   await go('back','go-trends')
   await snap('narrow-week')
   assert.deepEqual(await read(),clean)
  }
  // Compare the very same fresh battle task, including correction on both builds.
  const g=play(initial('island',today()))
  g.act('start');g.act('adopt',{family:'F02'});g.act('settings',{key:'chooseBook',point:'math_1a_rjb',option:'keep'})
  g.act('sail',{node:'1-1'});g.act('land',{option:'coast76'});g.act('charge')
  await screen(390,844);await load(g.state,file)
  await snap('fish');const fish=question(g.state.activity.issued.item)
  await hit('mark-0');await hit('mark-1')
  await hit('option-'+fish.choices.find(c=>c.id!==fish.answer).id,390)
  await snap('fish-first');await hit('hint');await snap('fish-second')
  assert.equal((await read()).study.history.length,1)
  await hit('option-'+fish.answer)
  if(!old){
   // Fake the local speech interface only. No audio or test save is sent over the network.
   await p.addInitScript(()=>{
    window.spoken=[]
    window.SpeechSynthesisUtterance=class {constructor(text){this.text=text}}
    Object.defineProperty(window,'speechSynthesis',{value:{
     getVoices:()=>[{lang:'zh-CN',localService:true}],
     cancel:()=>{},speak:u=>window.spoken.push(u.text)
    }})
   })
   await load(g.state,file)
   const before=await read()
   await go('original','back')
   assert.deepEqual(await p.evaluate(()=>window.spoken),[])
   await go('sound','original')
   assert.deepEqual(await p.evaluate(()=>window.spoken),[fish.prompt])
   await snap('speak')
   await go('listen','back')
   assert.deepEqual(await p.evaluate(()=>window.spoken),[fish.prompt,fish.prompt])
   assert.deepEqual(await read(),before)
   assert.equal(await btn('listen').count(),0)
  }
  await close()
 }
 if(metrics.before){
  const {before,after}=metrics
  assert.equal(after.change,before.change)
  assert.ok(after.primary.length<before.primary.length)
  assert.equal(after.report+after.drill,before.report+before.drill-2)
  if(v97)assert.equal(after.firstQuestion,'Q_math_1a_rjb_exe12')
  else assert.equal(after.firstQuestion,before.firstQuestion)
 }
 console.log('PASS',JSON.stringify(metrics))
 writeFileSync(v99?'artifacts/v099/learning-metrics.json':v98?'artifacts/v098/learning-metrics.json':v97?'artifacts/v097/learning-metrics.json':process.argv.includes('--v096')?'artifacts/v096/learning-metrics.json':v95?'artifacts/v095/learning-metrics.json':v94?'artifacts/v094/learning-metrics.json':v93?'artifacts/v093/learning-metrics.json':rc?'artifacts/v100/learning-metrics.json':'artifacts/v091/metrics.json',JSON.stringify(metrics,null,2))
}finally{await b.close()}
