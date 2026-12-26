// Independent of the game. Only the auditor can score a picture.
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {test} from 'node:test'
import sharp from 'sharp'
import {series} from '../scripts/clarity-score.mjs'

const root='artifacts/v0381/'
const json=name=>JSON.parse(readFileSync(name,'utf8'))
const rows=name=>readFileSync(root+name+'.ndjson','utf8').trim().split(/\r?\n/).map(s=>JSON.parse(s))
const groups=[
  ['scene-1-6-0','scene-1-6-1','scene-1-6-2','ready-1-6'],
  ['scene-3-5-0','ready-3-5'],
  ['scene-3-6-0','ready-3-6'],
  ['anchor','mooring',['fork',1],['held',1],['held-again',1]],
  ['plot-3-6','lock-3-6','wrong-3-6',['kiln-1',1],['kiln-again',1],['kiln-2',2],['kiln-3',3]],
  ['sea-10-1',['sea-10-late',1],['wind3',1],['wind3-again',1],['wind-drag',1],['wind-cancel',1],['wind-next',2]]
]
function timeline(steps){
  for(const group of groups){
    const base=steps[group[0]]?.rev
    assert.ok(Number.isSafeInteger(base),group[0])
    for(const row of group){
      const [id,delta=0]=Array.isArray(row)?row:[row]
      assert.equal(steps[id]?.rev,base+delta,id)
    }
  }
  const has=(id,prefix)=>steps[id].buttons.some(([k])=>k.startsWith(prefix))
  assert.ok(has('mooring','secure-anchor'))
  assert.ok(!has('held-again','secure-anchor'))
  assert.ok(has('lock-3-6','knot-二'))
  assert.ok(has('kiln-again','knot-一'))
  assert.ok(has('kiln-2','knot-三'))
  assert.ok(!has('kiln-3','knot-'))
  assert.ok(has('wind-cancel','crystal-'))
}
function size(meta,w,h){
  assert.deepEqual([meta.width,meta.height],[w,h])
}
for(const [w,h] of [[320,568],[390,844],[1366,768]]){
  test(w+' 像素，比较触发前后状态、帧尺寸与实际按钮',async()=>{
    const dir=root+'final-'+w+'/',steps=json(dir+'steps-handoff.json')
    timeline(steps)
    if(w===1366){
      assert.equal(steps['fork-early'].rev,steps.fork.rev)
      assert.equal(steps['early-0'].rev,steps['scene-3-6-0'].rev)
    }
    for(const [name,step] of Object.entries(steps)){
      assert.match(name,/^[a-z0-9-]+$/)
      size(await sharp(dir+name+'.png').metadata(),w,h)
      assert.ok(step.buttons.length)
      for(const [id,,rect] of step.buttons){
        assert.ok(rect.x>=-1&&rect.y>=-1&&rect.right<=w+1&&rect.bottom<=h+1,name+' '+id)
      }
    }
    console.log(w,Object.keys(steps).length,'frames')
  })
}
test('缺帧、额外提交和错误尺寸均须报错',()=>{
  const steps=json(root+'final-320/steps-handoff.json')
  const missing=structuredClone(steps)
  delete missing['wind-cancel']
  assert.throws(()=>timeline(missing),/wind-cancel/)
  const duplicate=structuredClone(steps)
  duplicate['kiln-again'].rev++
  assert.throws(()=>timeline(duplicate),/kiln-again/)
  assert.throws(()=>size({width:320,height:844},320,568))
})
test('评分沿用 V0.38 冻结分尺与六次原始记录',()=>{
  const was=json('docs/下一阶段/V0.38-评分记录.json')
  const now=json('docs/下一阶段/V0.38.1-评分记录.json')
  assert.deepEqual(now.slice(0,was.length),was)
  series(now)
})
if(!process.argv.includes('--local-frames')){
  test('两条隔离路线完成四岛、十一港，得到不同的过桥和救艇结果',()=>{
    const ships=[],moves=[]
    for(const name of ['touch-fast','desktop-escort']){
      const trip=rows(name+'/route'),sea=rows(name+'/tidal')
      assert.deepEqual(trip.map(s=>s.node),Array.from({length:24},(_,i)=>(1+Math.floor(i/6))+'-'+(1+i%6)))
      assert.deepEqual(sea.map(s=>s.i),Array.from({length:11},(_,i)=>i))
      for(const s of sea){
        assert.ok(s.stars>0&&s.hearts>0)
        assert.equal(s.log.length,3*(s.steps??s.step))
      }
      const fire=trip.find(s=>s.node==='3-6')
      assert.ok(fire.hp>0)
      ships.push(fire.boats)
      moves.push(trip.find(s=>s.node==='1-6').shots)
    }
    assert.notEqual(...moves)
    assert.deepEqual(ships.sort(),[1,2])
  })
}
