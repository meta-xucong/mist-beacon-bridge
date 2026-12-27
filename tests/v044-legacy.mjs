import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {launch} from './browser.mjs'
import {fleet} from './v039-crew.mjs'
import {island} from './v031-play.mjs'
import {perfect} from './v043-route.mjs'
import {chartFor} from '../src/domain/festival.ts'
import {openCup} from '../server/cup.ts'
import {archive} from '../src/platform/archive.ts'

const browser=await launch(),db=openCup(':memory:')
try{
  const t=await island(browser,320,568,'legacy')
  const g=fleet(),day=g.state.day,c=chartFor(day)
  for(const action of [0,1]){
    g.act('festival',{key:'start',area:c,action,option:day})
    for(const [step,option] of [...perfect(c,action)].entries()){
      const area=g.state.voyage.homeward.festival.run.id
      g.act('festival',{key:'shoot',action:step,area,option})
    }
  }
  g.act('festival',{key:'buy',action:2})
  await t.load(g.state,resolve('dist/雾海灯塔队-V0.43.html'))
  assert.match(await t.p.title(),/0\.43\.0/)
  await t.go('raceDoor','fairNext','race-0','aimHeat-0-0','fireHeat-0')
  const old=await t.read()
  assert.equal(old.voyage.homeward.festival.run.line,'0')
  assert.equal(old.voyage.homeward.festival.wins.length,2)
  // Same origin upgrade, user already has six local stars and an open practice heat.
  const requests=[]
  let response
  const latest=readFileSync('雾海灯塔队.html','utf8').replace('<head>','<head><meta name="mist-cup" content="'+db.room+'">')
  await t.p.route(t.base+'app',r=>r.fulfill({contentType:'text/html; charset=utf-8',body:latest}))
  await t.p.route(t.base+'api/cup',r=>{
    const order=r.request().postDataJSON()
    requests.push(order.op)
    response=db.request(order)
    return r.fulfill({json:response})
  })
  await t.reload()
  assert.match(await t.p.title(),/0\.44\.0/)
  await t.go('raceDoor')
  await t.snap('resuming')
  await t.go('cupDoor')
  assert.deepEqual(requests,[])
  await t.go('cupJoin')
  assert.equal(response.board.me.rank,0)
  assert.deepEqual(response.board.me.stars,[0,0])
  const token=response.token
  assert.ok(token&&!archive(old).includes(token))
  await t.go('cupStart-1','aimHeat-0-1','fireHeat-0','back','back')
  await t.snap('two-saves')
  await t.go('resumeHeat')
  const keep=await t.read()
  assert.equal(keep.rev,old.rev)
  assert.deepEqual(keep.voyage,old.voyage)
  assert.deepEqual(keep.growth,old.growth)
  assert.deepEqual(keep.study,old.study)
  assert.ok(!archive(keep).includes(token))
  assert.equal(response.board.run.line,'1')
  assert.deepEqual(requests,['join','start','shot'])
  await t.close()
  console.log('PASS V0.43 → V0.44, 6 local stars stayed local, two different live turns, wardrobe and wallet preserved')
}finally{db.close();await browser.close()}
