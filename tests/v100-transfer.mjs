// V0.67.0 was the last public build. Move an unfinished lamp course between real HTML files.
import {launch} from './browser.mjs'
import {island} from './v031-play.mjs'
import {marks} from './v025-fixtures.mjs'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
const browser=await launch()
try{
 const {p,load,reload,read,go,btn,close}=await island(browser,390,844,'published-save',true)
 await load(marks.get('map-2-1'),resolve('dist/雾海灯塔队-V0.67.0.html'))
 assert.match(await p.title(),/V0\.67\.0/)
 await go('arcade','lampNight','oar-F03','pool-0','lightLaunch','paddle-0--5','paddle-0-5-1','paddle-0-51-2')
 const before=await read()
 assert.equal(await btn('paddle-0-512-3').count(),1)
 const v93=process.argv.includes('--v093')
 const latest=process.argv.includes('--v099')||process.argv.includes('--v098')
 const candidate=resolve(latest?'dist/雾海灯塔队-个人题库.html':v93?'dist/雾海灯塔队-V0.93.0.html':'dist/雾海灯塔队-V1.0.0-rc.1.html')
 await reload(candidate)
 assert.match(await p.title(),process.argv.includes('--v099')?/V0\.99\.12/:latest?/V0\.98\.0/:v93?/V0\.93\.0/:/V1\.0\.0-rc\.1/)
 assert.deepEqual((await read()).voyage.lanterns,before.voyage.lanterns)
 if(!await btn('paddle-0-512-3').count())await go('arcade','lampNight')
 await go('paddle-0-512-3')
 const result=await read()
 assert.equal(result.rev,before.rev+1)
 assert.equal(result.voyage.lanterns.last.path,'5123')
 await reload(candidate)
 const restored=await read()
 assert.deepEqual(restored.voyage.lanterns,result.voyage.lanterns)
 assert.deepEqual(restored.growth,before.growth)
 assert.deepEqual(restored.study,before.study)
 await close()
 console.log('PASS V0.67 first three strokes, reload candidate, one last stroke, landing once and save')
}finally{await browser.close()}
