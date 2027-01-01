import test from 'node:test'
import assert from 'node:assert/strict'
import {board,emptyRoute,isBossPort,previewRun,stars} from '../src/domain/homeward.ts'
import {example} from '../src/ui/portGuide.ts'
import {rematch} from '../src/ui/rematch.ts'

const crew=Array.from({length:10},(_,i)=>i)
const logs=['10002p300','12001o300300','11020p420','10041p300320','11020o41042012p110100','11071p400410400','12030o410420','11052p400410410','10062p400420410','32081o220200200','12061o22020031p300320200200220']
const routes={3:'10041p324',5:'11071p800101',7:'11002p400113',9:'32081o220301'}
function seed(i){
  const v={...emptyRoute(),wing:{level:3,art:'ward',id:4}}
  const run={...previewRun(v,i,crew),helm:3,log:logs[i]}
  v.ports[i]={best:run,run}
  return v
}
test('九港的历史试招与重赛分开。从空船重建全程，保住满星、心和珍珠',()=>{
  const got={}
  for(const [i,log] of logs.entries()){
    const v=seed(i),prev=structuredClone(v)
    const run=v.ports[i].run,old=board(i,run)
    assert.equal(stars(old),3)
    const choice=example(i,run,24,2,crew,undefined,true)
    if(isBossPort(i)){assert.ok(!choice?.routes);continue}
    for(const pick of choice.routes){
      const plan=rematch(i,v,crew,24,pick)
      if(!plan)continue
      if(pick===choice.alternative)got[i]=plan.log
      const fresh=previewRun({...v,ports:{[i]:{best:run}}},i,crew)
      assert.equal(fresh.charter,undefined)
      for(let j=3;j<=plan.log.length;j+=3){
        const b=board(i,{...fresh,helm:3,log:plan.log.slice(0,j)},undefined,24)
        assert.ok(b);assert.equal(!!b.won,j===plan.log.length)
        if(!b.won)continue
        assert.equal(stars(b),3);assert.equal(plan.saved,old.step-b.step)
        assert.ok(plan.saved>0&&b.pearls>=old.pearls&&b.hearts>=old.hearts)
      }
      assert.notEqual(log.slice(plan.first*3,plan.first*3+3),plan.log.slice(plan.first*3,plan.first*3+3))
    }
    assert.deepEqual(v,prev)
  }
  assert.deepEqual(got,routes)
})
test('两处失效的首通加成，不借未入队伙伴或越权工具，不缓存旧船、旧档和试炼',()=>{
  for(const i of [5,7]){
    const v=seed(i),run=v.ports[i].run,pick=example(i,run,24,2,crew,undefined,true).alternative
    assert.equal(rematch(i,v,crew,24,pick).first,i===5?2:1)
    assert.equal(rematch(i,v,run.log.match(/.../g).map(x=>+x[0]),24,pick),undefined)
    assert.equal(rematch(i,v,crew,24,pick,'bare'),undefined)
    assert.equal(rematch(i,v,crew,24,pick,'solo'),undefined)
    assert.equal(rematch(i,v,crew,1,pick),undefined)
    assert.equal(rematch(i,v,crew,24,{...pick,tool:8}),undefined)
    assert.equal(rematch(i,v,[0],24,pick),undefined)
    v.ports[i].run={...run,precision:undefined}
    assert.equal(rematch(i,v,crew,24,pick),undefined)
  }
})
