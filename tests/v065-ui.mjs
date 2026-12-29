import assert from 'node:assert/strict'
import {resolve} from 'node:path'
import {existsSync,readFileSync,mkdirSync} from 'node:fs'
import {build} from 'esbuild'
import {launch,status} from './browser.mjs'
import {island} from './v031-play.mjs'
import {champ,marks} from './v025-fixtures.mjs'
import {aimed} from './v064-fixtures.mjs'
import {coach} from '../src/domain/coaching.ts'
import {question} from '../src/domain/content.ts'
import {play} from './seas-fixtures.mjs'
import {present} from '../src/ui/model.ts'
import {board,stars} from '../src/domain/homeward.ts'
import {example} from '../src/ui/portGuide.ts'
const file=resolve('dist/account-game.html')
const prev=resolve('dist/雾海灯塔队-V0.64.0.html')
const dir=process.argv.includes('--v069')?'artifacts/v069/study/':process.argv.includes('--v066')?'artifacts/v066/study/':'artifacts/v065/study/'
mkdirSync(dir,{recursive:true})
const browser=await launch()
try{
 const page=await browser.newPage({viewport:{width:720,height:985},deviceScaleFactor:1})
 await page.setContent('<style>body{margin:0;background:#051731}</style><canvas width=720 height=985></canvas>')
 const {outputFiles}=await build({stdin:{resolveDir:process.cwd(),contents:`
 import {Paint} from './src/ui/paint.ts'
 import {originalTask,answers} from './src/ui/quiz.ts'
 import {extra} from './src/ui/extra.ts'
 window.renderSample=async({art,qs,level})=>{
  const canvas=document.querySelector('canvas'),ctx=canvas.getContext('2d')
  const img=new Image()
  img.src=art
  await img.decode()
  const p=new Paint(ctx,{enamel:img})
  ctx.clearRect(0,0,720,985)
  const enlarge=level===4
  return qs.map((q,i)=>{
   const x=i%2*360,y=Math.floor(i/2)*329
   const u={model:{task:q,details:[]},reduced:true,panel:'original',marks:[],stack:[],voice:false}
   p.buttons=[]
   const body=()=>originalTask(p,u,q.prompt,q.help,level,13,12,334,197)
   if(enlarge)p.pane(x,y,.625,576,524,()=>extra(p,u,576,524))
   else p.pane(x,y,1,360,325,()=>{
    p.box(4,5,352,319,16,'#062447','#44769a')
    body()
    if(level===2){
     u.marks=p.buttons.filter(v=>v.id.startsWith('mark-')).slice(0,i>=4?3:2).map(v=>Number(v.id.slice(5)))
     p.box(8,9,344,199,12,'#062447')
     p.buttons=[];body()
    }
    answers(p,'option-',q.choices.map(c=>({key:c.id,label:c.label})),13,224,334,78)
   })
   return p.buttons.filter(b=>b.id.startsWith('mark-')).length
  })
 }`},bundle:true,platform:'browser',write:false})
 await page.addScriptTag({content:outputFiles[0].text})
 const art='data:image/png;base64,'+readFileSync('assets/enamel.png','base64')
 for(const level of [0,1,2,3,4]){
   const qs=['1a_rjb_exe1','1a_rjb_exe2','1a_rjb_exe3','1a_rjb_exe29','1b_rjb_exe8','1b_rjb_exe24']
    .map(s=>question('Q_math_'+s)).map(q=>({...q,help:coach(q,level)}))
   const values=await page.evaluate(params=>window.renderSample(params),{art,qs,level})
   assert.deepEqual(values,[6,7,3,4,5,5])
   await page.screenshot({path:dir+'quiz-'+level+'.png'})
 }
 await page.close()
 console.log('6 boards, 3 help levels, enlarged original, 30 renders passed')
 const {p,load,read,go,hit,btn,reload,snap,close}=await island(browser,390,844,'check65')
 const resize=async(width,height)=>{await p.setViewportSize({width,height});await p.waitForTimeout(305)}
 const old=aimed('1-4').state
 if(existsSync(prev)){
   await load(old,prev)
   assert.match(await p.title(),/0\.64\.0/)
   await reload(file)
   assert.match(await p.title(),/0\.73\.0/)
   assert.deepEqual((await read()).activity,old.activity)
   assert.equal(await btn('cast-guard').count(),0)
   await hit('shoot-star',670)
   assert.equal((await read()).activity.phase,'won')
   console.log('real prior 0.64 pending volley carried to 0.69')
 }
 const g=play(marks.get('story-1-4'))
 g.act('land',{option:'coast65',family:'F01'})
 while(!g.state.activity.volley?.held){
   const a=g.state.activity
   if(a.issued){g.pick();continue}
   const r=present(g.state).reef
   if(r.ready)g.act('secure',{key:r.ready})
   else if(!r.left)g.act('charge')
   else g.act('attack',{skill:r.hint})
 }
 for(const key of ['guard','chase']){
   await load(g.state,file)
   for(const [w,h] of [[320,568],[844,390],[390,844]]){
     await resize(w,h)
     await snap('pilot-'+w)
   }
   await hit('pilot-F01')
   await hit('cast-'+key,490)
   const after=await read()
   assert.equal(after.activity.volley.move.key,key)
   await reload(file)
   assert.deepEqual((await read()).activity,after.activity)
   await snap('after-'+key)
   const mate=after.activity.volley.move.pass
   if(mate)await hit('archer-'+mate)
   const both=!!await btn('shoot-pair').count()
   assert.equal(both,!!mate)
   await hit(both?'shoot-pair':'shoot-paw',630)
   const won=await read()
   assert.equal(won.activity.phase,'won')
   assert.equal(!!won.voyage.lights['1-4'].star,!!mate||key==='chase')
   assert.equal(won.voyage.lights['1-4'].paw,after.activity.id)
   assert.deepEqual(won.activity.turns,g.state.activity.turns)
   console.log(key,'saved',after.activity.volley.move,'fog',g.state.activity.fog,after.activity.fog)
 }
 await load(champ,file)
 await hit('go-homeward')
 if(!await btn('port-0').count())await hit('rescueMap')
 await hit('port-0')
 const before=await read(),run=before.voyage.homeward.ports[0].run
 assert.equal(stars(board(0,run)),3)
 await snap('full')
 await hit('seePace')
 const review=example(0,run,24,2,undefined,undefined,true)
 for(const [w,h] of [[320,568],[844,390],[390,844]]){
   await resize(w,h)
   for(const [i,r] of review.routes.entries()){
     await hit('recast-'+i)
     assert.ok((await status(p)).includes(r.hit.label))
     await snap('compare-'+w+'-'+i)
   }
 }
 await go('endReview','seePace')
 assert.deepEqual(await read(),before)
 await reload(file)
 const after=await read()
 assert.deepEqual(after.voyage.homeward,before.voyage.homeward)
 assert.deepEqual(after.study,before.study)
 assert.deepEqual(after.growth,before.growth)
 console.log('port 0 complete, selectable routes',review.routes.length,'saved run unchanged after reload')
 await close()
}finally{await browser.close()}
