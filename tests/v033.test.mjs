import {test} from 'node:test'
import assert from 'node:assert/strict'
import {album,marks,champ} from './v025-fixtures.mjs'
import {play} from './seas-fixtures.mjs'
import {valid} from '../src/domain/game.ts'
import {courses,question} from '../src/domain/content.ts'
import {assignSubject,mistakes} from '../src/domain/school.ts'
import {pool,procedure,stagePool} from '../src/domain/study.ts'
import {board,emptyRun,emptyRoute,source,fire,gearFor,pearlAt,personalBest,stars,surge,trialBest} from '../src/domain/homeward.ts'
import {example,forecast} from '../src/ui/portGuide.ts'
import {dockSketch} from '../src/ui/dockPuzzle.ts'
import {ending,sentHome} from '../src/ui/tale.ts'
import {present} from '../src/ui/model.ts'

test('T86 先减再分属同一种操作，末塔能穿插别的解法，定向和难度上限仍有效',{skip:!courses.length},()=>{
  const g=play(marks.get('map-1-1'))
  g.act('settings',{key:'chooseBook',point:'math_2b_rjb',option:'keep'})
  const s=structuredClone(g.state)
  Object.assign(s.activity,assignSubject(s),{courseStep:24,node:'4-6',roundsDone:2})
  const base=pool(s),flower=base.find(q=>q.ref.recipe==='leftTeam'),pencil=base.find(q=>q.ref.recipe==='queue2')
  assert.equal(procedure(flower),procedure(pencil))
  const other=base.find(q=>q.ref.recipe==='mixCalc'&&q.ref.rank===18)
  s.study.history.push({id:flower.id,kind:'tower',first:'right',evidenceId:flower.evidenceId})
  assert.equal(stagePool(s,[pencil,other],true)[0],other)
  assert.equal(stagePool(s,[pencil],true)[0],pencil)
  s.selection.difficultyCap=1
  const easy=pool(s)
  assert.ok(easy.some(q=>q.id.startsWith('H33_')))
  assert.ok(easy.every(q=>q.difficulty===1))
  Object.assign(s.selection,{mode:'fixed',target:easy[0].point})
  const chosen=stagePool(s,easy)
  assert.ok(chosen.length&&chosen.every(q=>q.point===easy[0].point))
  assert.deepEqual(chosen,stagePool(s,easy))
})
test('T86 三个图标实际落在对应文字上方，选项换位不改变六种草稿',{skip:!courses.length},()=>{
  const {id,choices}=question('H33_starmap')
  for(const draft of ['ABC','ACB','BAC','BCA','CAB','CBA']){
    const glyphs=new Map()
    const paint={
      c:new Proxy({},{get:()=>()=>{}}),box(){},grad(){},icon(){},star(){},
      circle(x,y,r){if(r===11*.55)glyphs.set(x,'太阳');if(r===11*.9)glyphs.set(x,'月亮')},
      line(coords){if(coords.length===20)glyphs.set(Math.round(coords[0]),'星星')}
    }
    dockSketch(paint,id,0,0,245,46,draft,choices.slice().reverse())
    assert.deepEqual([-72,0,72].map(x=>glyphs.get(x)),Array.from(draft,k=>choices.find(c=>c.id===k).label))
  }
})
test('T87 航迹决定两座岛的信物，结局按外海进展变化',()=>{
  const m=present(album)
  const at=(area,n)=>({...m,area,fleet:{'2-6':n}})
  assert.ok(sentHome(at(1,2)))
  assert.match(ending(at(1,2)),/收到/)
  assert.match(ending(at(1,1)),/身边/)
  assert.match(ending(at(2,2)),/捧着/)
  assert.doesNotMatch(ending(at(2,1)),/家书/)
  assert.match(ending(at(3,1)),/团聚.*求救/)
  assert.match(ending({...present(champ),area:3}),/风眼平静/)
})
function coast(i,edition,f=1){
  let s=source(i,0,edition),log=''
  for(let j=0;j<33&&!s.end;j++){
    const target=surge(s)
    log+=''+f+target+'0'
    s=fire(s,f,target,0)
  }
  const run={aid:0,log,...edition===22?{}:{edition}}
  assert.deepEqual(board(i,run),s)
  assert.ok(s.won&&s.hearts===3)
  return run
}
test('T88 首锤直击珠，回弹拦浪。单宠无需工具也可通关，失星复盘给出可用目标',()=>{
  const b=source(0,0,33),old=source(0,0,24)
  assert.equal(emptyRun(emptyRoute()).edition,33)
  assert.equal(pearlAt(old),-1)
  assert.equal(pearlAt(b),2)
  const p=forecast(b,1,2,1)
  assert.equal(p.trick,'回弹')
  assert.deepEqual(p.damage,[2,0,2])
  assert.deepEqual(board(0,{log:'121',edition:33,aid:0}),fire(b,1,2,1))
  assert.equal(fire(b,1,2,1).pearls,1)
  assert.equal(fire(b,1,0,1).pearls,0)
  assert.equal(fire(old,1,2,1).hearts,2)
  const retry=example(0,coast(0,33),6,2,[1])
  assert.ok(retry.alternative.hit.pearl)
  assert.equal(retry.alternative.after.hearts,3)
  for(let i=0;i<11;i++)for(let f=0;f<3;f++)coast(i,33,f)
})
test('T88 十一片海逐击比对三种规则的预演和结算，五种效果可触发且仅新档有效',()=>{
  const tricks=new Set()
  for(const edition of [22,24,33])for(let i=0;i<11;i++){
    let b=source(i,3,edition)
    while(!b.end){
      const before=structuredClone(b)
      for(let f=0;f<10;f++)for(const j of [0,1,2])if(b.left[j])for(const tool of [0,...gearFor(i)]){
        const a=forecast(b,f,j,tool),next=fire(b,f,j,tool)
        assert.equal(b.hearts+a.hearts,next.hearts)
        assert.equal(b.pearls+Number(a.pearl),next.pearls)
        if(next.wave===b.wave)assert.deepEqual(b.left.map((v,k)=>v-a.damage[k]),next.left)
        if(a.trick){assert.equal(edition,33);tricks.add(a.trick)}
      }
      assert.deepEqual(b,before)
      b=fire(b,1,surge(b),0)
    }
  }
  assert.deepEqual(tricks,new Set(['回弹','折光','破冰','借风','护珠']))
})
test('T88 借风只在换伙伴、换侧路、无道具时生效，预览能看见浪头少一格',()=>{
  const b=fire(source(3,0,33),1,0,0)
  const j=1
  assert.equal(surge(b),2)
  const wind=forecast(b,0,j,0)
  assert.equal(wind.trick,'借风')
  assert.equal(wind.damage[2],1)
  assert.equal(wind.hurt,false)
  assert.equal(forecast(b,1,j,0).trick,'')
  assert.equal(forecast(b,0,0,0).trick,'')
  assert.equal(forecast(b,0,2,0).trick,'')
  assert.equal(forecast(b,0,j,4).trick,'')
  assert.equal(forecast({...b,edition:24},0,j,0).trick,'')
})
test('T88 旧战报可恢复，第三版不覆盖老纪录，拒绝伪造支援、重复奖和断层',()=>{
  const s=structuredClone(album)
  const old=coast(0,22),mid=coast(0,24)
  s.voyage.homeward=emptyRoute()
  s.voyage.homeward.ports[0]={best:mid,other:old}
  assert.ok(valid(s))
  const g=play(s)
  const cast={area:0,key:'cast',action:0,family:'F02',option:'21'}
  g.act('expedition',cast);g.reload()
  g.no('expedition',cast)
  g.no('expedition',{...cast,action:1,option:'11'})
  g.no('expedition',{...cast,action:1,option:'20'})
  g.act('expedition',{...cast,action:1,option:'10'})
  const slot=()=>g.state.voyage.homeward.ports[0]
  if(!board(0,slot().run).end)g.act('expedition',{...cast,action:2,option:'10'})
  g.reload()
  assert.equal(stars(board(0,slot().best)),3)
  assert.equal(trialBest(slot()).edition,33)
  assert.deepEqual(personalBest(slot(),24),mid)
  assert.deepEqual(personalBest(slot(),22),old)
  assert.deepEqual(g.state.growth,album.growth)
  assert.deepEqual(g.state.study,album.study)
  for(const corrupt of [a=>a.third=a.other,a=>delete a.other,a=>a.run.aid=3,a=>a.best.edition=32,a=>a.run.log+='110']){
    const bad=structuredClone(g.state)
    corrupt(bad.voyage.homeward.ports[0])
    assert.equal(valid(bad),false)
  }
})
test('T89 同一张题先求助、再答错，两类分开去重，撤销范围不泄露记录',{skip:!courses.length},()=>{
  const s=structuredClone(marks.get('map-2-1'))
  const h=s.study.history.find(row=>question(row.id)?.kind==='base')
  s.study.history=['wrong','help','help'].map(first=>({...h,first}))
  assert.deepEqual(mistakes(s).map(a=>a.first),['help','wrong'])
  s.selection.points=[]
  assert.deepEqual(mistakes(s),[])
})
