import test from 'node:test'
import assert from 'node:assert/strict'
import {champ} from './v025-fixtures.mjs'
import {normal,use,readArg} from './v076-fixtures.mjs'
import {travel,pilots,allPaths,pathText,crowns,solutions} from './v069-fixtures.mjs'
import {routes,completeAlbum} from './v070-fixtures.mjs'
import {watch} from '../src/domain/pennants.ts'
import {play} from './seas-fixtures.mjs'
import {present,reviewHands} from '../src/ui/model.ts'
import {example} from '../src/ui/portGuide.ts'
import {openingMoves} from '../src/ui/lesson.ts'
import {board,stars} from '../src/domain/homeward.ts'
import {archive,inspectArchive} from '../src/platform/archive.ts'
import {ringCourse} from '../src/domain/ringWaters.ts'
import {starDuo} from '../src/domain/currentCharts.ts'
import {family} from '../src/domain/content.ts'
import {shortestCatch,drift,mastered,detour} from '../src/domain/lanterns.ts'
import {nextAlbum,studyLeg,nextQuay,longestLeg} from '../src/domain/lanternTargets.ts'
import {quay} from '../src/ui/lampArt.ts'
const crew=pilots.map(id=>({id,element:family(id).element}))
function finish(node,key){
 const g=normal(node,undefined,'coast993'),f=watch(g.state.activity)
 use(g,f.light,'light');use(g,f.guard,key)
 g.act('switch',{family:f.back})
 g.act('attack',readArg(g.state.activity))
 if(!g.state.activity.volley.held)g.act('attack',readArg(g.state.activity,'light'))
 g.act('shoot',{key:'star',family:f.back,action:g.state.activity.roundsDone})
 return g
}
test('两块厚冰共用火力进度，留火与薄冰仍可走守击，首手后重读不多发题',()=>{
 for(const n of ['3-1','3-2','3-3','3-4','3-5']){
  const g=normal(n,undefined,'coast993'),f=watch(g.state.activity),thick=n==='3-2'||n==='3-4'
  const m=present(g.state),start=g.state.study.history.length
  assert.equal(m.route.armored,thick)
  assert.equal(openingMoves(m)[1],thick?'light':'guard')
  use(g,f.light,'light')
  const one=present(g.state)
  assert.equal(one.route.heat,1)
  assert.equal(one.route.saved,false)
  assert.equal(openingMoves({...one,route:{...one.route,stored:true}})[1],'guard')
  assert.ok(['guard','light'].every(k=>one.options.some(p=>p.skill===k)))
  assert.equal(one.options.some(p=>p.skill==='burst'),one.energy>=2)
  if(n==='3-2')assert.equal(one.energy,2)
  g.reload()
  assert.deepEqual(present(g.state).route,one.route)
  use(g,f.guard,thick?'light':'guard')
  const two=present(g.state)
  assert.ok(two.onTrack)
  if(thick)assert.equal(two.route.heat,2)
  assert.equal(g.state.study.history.length-start,1)
 }
})
test('回看取真实出手和当时的信号，只比较第一处分歧，不重算掉落',()=>{
 for(const n of ['3-2','3-4','4-5']){
  for(const key of ['guard','light']){
    const g=finish(n,key),s=g.state,copy=structuredClone(s),a=s.activity
    const at=reviewHands(a)
    assert.deepEqual(at.hands,a.turns.map(({active,skill})=>({active,skill})))
    if(key==='guard'){
      assert.equal(at.focus,1)
      assert.equal(at.tryHand.skill,'light')
      assert.equal(at.tryHand.active,watch(a).guard)
      if(n[0]==='3'){
        const early=reviewHands({...a,sea:{...a.sea,signal:1}})
        assert.notEqual(early.focus,1)
        assert.equal(reviewHands({...a,sea:{...a.sea,signal:2}}).focus,1)
      }
    }else{
      assert.ok(at.clean)
      assert.equal(at.tryHand,undefined)
    }
    assert.equal(reviewHands({...a,turns:a.turns.slice(0,1)}),undefined)
    for(let j=0;j<3;j++)assert.deepEqual(present(s).wake,at)
    assert.deepEqual(s,copy)
    const file=archive(s)
    assert.equal(JSON.parse(file).version,'0.99.13')
    for(const prior of ['0.99.3','0.99.4','0.99.5']){
      const archiveText=JSON.stringify({...JSON.parse(file),version:prior})
      assert.deepEqual(present(inspectArchive(archiveText,s.mode)).wake,at)
    }
    g.reload();assert.deepEqual(present(g.state).wake,at)
  }
 }
})
test('满星只推荐当手有收益的合法选择，按原输入重放能提前收尾的局面',()=>{
 const logs=['10002p300',null,null,null,null,null,null,'11052p400410410','10062p400420410','32081o220200200']
 let saved=0
 for(let i=0;i<11;i++){
   if([4,10].includes(i))continue
   const runs=[champ.voyage.homeward.ports[i].best]
   if(logs[i])runs.push({edition:33,helm:3,precision:true,swell:true,log:logs[i],aid:0,wing:{level:3,art:'ward',id:4},...i>=5?{charter:'crew'}:{}})
   for(const run of runs){
     const old=structuredClone(run),end=board(i,run)
     assert.equal(stars(end),3)
     const v=example(i,run,24,2,[0,1,2,3,4,5,6,7,8,9],undefined,true)
     const at=v.before.step*3,prefix=run.log.slice(0,at)
     assert.deepEqual(v.actual.after,board(i,{...run,log:run.log.slice(0,at+3)}))
     assert.equal(new Set(v.routes.map(t=>t.target)).size,v.routes.length)
     for(const t of v.routes){
       assert.ok(t.after.hearts>0)
       assert.deepEqual(t.after,board(i,{...run,log:prefix+t.f+t.target+t.tool}))
       assert.ok(run.log.match(/.../g).some(x=>+x[0]===t.f))
     }
     const x=v.alternative,a=v.actual
     if(x){
       assert.ok(x.hit.total>a.hit.total||x.after.hearts>a.after.hearts||x.after.pearls>a.after.pearls||
        x.after.ward&&!a.after.ward||a.after.spent&&!x.after.spent||x.after.won&&!a.after.won)
       if(x.after.won){assert.equal(stars(x.after),3);saved+=Number(x.after.step<end.step)}
     }
     for(const t of example(i,run,24,2,undefined,'bare',true).routes)assert.equal(t.tool,0)
     const solo=example(i,run,24,2,undefined,'solo',true)
     for(const t of solo.routes)assert.equal(t.f,solo.actual.f)
     assert.deepEqual(run,old)
   }
 }
 assert.ok(saved>=2)
})
test('三行四列的岸景单调对应棋盘，顶栏、两岸和底栏互不遮挡',()=>{
 for(const [w,h] of [[312,252],[382,435],[504,436],[280,312],[308,210],[544,620]]){
   const m=quay(w,h)
   assert.ok(m.Y(0)<m.Y(4)&&m.Y(4)<m.Y(8))
   assert.ok(m.treeY+46<m.boatY&&m.treeY-23>50&&m.boatY+23<h-44)
   for(const n of [0,4,8])assert.ok(m.X(n)<m.X(n+1)&&m.X(n+1)<m.X(n+2)&&m.X(n+2)<m.X(n+3)&&m.X(n+3)<m.x)
 }
})
test('枚举所有灯会航线和网型，六岸目标没有假冠、不可达搭档或重复指向',()=>{
 const book=crowns().voyage.lanterns,prior=structuredClone(book)
 assert.equal(nextQuay(book,crew),undefined)
 for(let i=0;i<6;i++){
   const part=structuredClone(book)
   const t=part.best[i]
   // A valid non-crown crossing on that bank (even with an assisting star).
   const base={...t,star:1}
   const other=allPaths.map(pathText).find(path=>{
     const b=drift({...base,path})
     return b?.end===i%2&&b.caught.length===2
   })
   part.best[i]={...base,path:other}
   assert.ok(drift(part.best[i]).assist)
   for(const m of crew){
     const eligible=allPaths.some(p=>{
       const b=drift({...base,pilot:m.id,star:0,path:pathText(p)})
       return b?.end===i%2&&shortestCatch(i>>1,b)
     })
     const g=nextQuay(part,[m])
     assert.equal(!!g,eligible)
     if(g){assert.equal(g.water*2+g.side,i);assert.equal(g.pilot,m.id)}
   }
   delete part.best[i]
   const goal=nextQuay(part,crew)
   assert.equal(goal.water*2+goal.side,i)
   assert.ok(allPaths.some(p=>{
    const b=drift({...base,pilot:goal.pilot,path:pathText(p)})
    return b?.end===goal.side&&shortestCatch(goal.water,b)
   }))
 }
 assert.deepEqual(book,prior)
})
test('金环不困在已经全金的搭档，精通后反排同一站，比较绕路步数，不写相册',()=>{
 const g=play(crowns())
 for(let j=0;j<6;j++)travel(g,j%3,'F01',solutions('F01',j)[0],j)
 assert.notEqual(nextAlbum(g.state.voyage.lanterns,crew,'F01').pilot,'F01')
 const book=completeAlbum().voyage.lanterns
 assert.ok(mastered(book))
 assert.equal(studyLeg(book).card,6)
 const rows=[6,7,8].map((card,j)=>{
   const pilot=starDuo(card)[0],paths=routes(pilot,card)
   return {card,pilot,star:0,bay:'old',water:j,path:paths[0]}
 })
 const page={...book,relay:{page:0,rows,last:rows[1]}}
 assert.deepEqual(studyLeg(page),{card:7,pilot:starDuo(7)[1]})
 let checked=0
 for(const row of rows){
   const oldPilot=row.pilot
   if(row.card===7)row.pilot=starDuo(7)[1]
   const longer=routes(row.pilot,row.card).at(-1)
   if(longer.length===routes(row.pilot,row.card)[0].length){row.pilot=oldPilot;continue}
   checked++
   const prev=row.path
   row.path=longer
   assert.ok(detour(row)>0)
   const old=structuredClone(page)
   assert.equal(longestLeg(rows),row.water)
   const plan=studyLeg(page)
   assert.equal(plan.card,row.card)
   const pars=starDuo(row.card).map(id=>ringCourse(id,row.card).par)
   assert.equal(ringCourse(plan.pilot,row.card).par,Math.min(...pars))
   if(row.card===7)assert.deepEqual(plan,{card:7,pilot:'F08'})
   assert.deepEqual(page,old)
   row.path=prev;row.pilot=oldPilot
 }
 assert.ok(checked>0)
})
