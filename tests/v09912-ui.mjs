import {launch} from './browser.mjs'
import {island} from './v031-play.mjs'
import {champ} from './v025-fixtures.mjs'
import {outfit} from '../src/domain/outfits.ts'
import {readFileSync,mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import sharp from 'sharp'

process.argv.push('--visual12')
const base='artifacts/v09912'
const state=(id,which='touch-fast')=>JSON.parse(readFileSync((process.env.PREV12??base)+'/'+which+'/'+id+'.json','utf8'))
const b=await launch()
const only=process.argv.find(s=>s.startsWith('--only='))?.slice(7),run=k=>!only||only.includes(k)
const size=async (p,width,height)=>{await p.setViewportSize({width,height});await p.waitForTimeout(370)}
const enabled=async(s,id)=>assert.equal(await s.btn(id).isEnabled(),true,id)
const blocked=async(s,id)=>assert.equal(await s.p.locator('button[data-action="'+id+'"]:enabled').count(),0,id)
const same=async(s,was)=>{
  const now=await s.read()
  assert.equal(now.rev,was.rev)
  assert.deepEqual(now.growth,was.growth)
  assert.deepEqual(now.voyage,was.voyage)
  assert.deepEqual(now.study,was.study)
}
const check=async(s,id)=>{
  await s.snap(id)
  const a=await s.p.locator('button[data-action]:enabled').evaluateAll(xs=>xs.map(x=>[x.dataset.action,x.getBoundingClientRect().toJSON()]))
  for(const [i,[k,t]] of a.entries())for(const [l,z] of a.slice(i+1)){
    const w=Math.min(t.right,z.right)-Math.max(t.left,z.left),h=Math.min(t.bottom,z.bottom)-Math.max(t.top,z.top)
    assert.ok(w<2||h<2,id+' '+k+' '+l+' '+w+'x'+h)
  }
}
try{
 if(run('a')){
  const s=await island(b,390,844,'gallery'),{p,load,go,hit,read}=s
  await load()
  for(const [width,height] of [[390,844],[320,568],[568,320],[844,390],[1366,768]]){
    await size(p,width,height);await check(s,'start-'+width);await enabled(s,'start')
  }
  await size(p,390,844)
  await hit('profiles');await check(s,'profiles')
  await load(state('before-1-6-claim'))
  const initial=await read()
  await check(s,'first-loot')
  await hit('showLoot');await check(s,'loot-open');await hit('foldBack')
  await same(s,initial)
  await hit('claim');await check(s,'first-home')
  const got=await read()
  assert.equal(got.rev,initial.rev+1)
  await blocked(s,'claim')
  await hit('shop')
  const funds=await read(),price=outfit('flag').price
  await go('page-3','tryOn-comet')
  await check(s,'comet-locked');await blocked(s,'buy-comet');await same(s,funds)
  await go('takeOff','page-0','tryOn-flag','takeOff','tryOn-flag')
  await check(s,'flag-try');await same(s,funds)
  await hit('buy-flag',540);await blocked(s,'buy-flag')
  const bought=await read()
  assert.equal(bought.growth.shells,funds.growth.shells-price)
  assert.equal(bought.growth.purchased.filter(id=>id==='flag').length,1)
  await check(s,'flag-worn')
  await hit('tryOn-fern');await check(s,'flag-swap');await same(s,bought)
  await p.keyboard.press('Escape');await p.waitForTimeout(370)
  await go('tryOn-flag','returnItem')
  await check(s,'flag-return');await hit('keepItem');await same(s,bought)
  await blocked(s,'giveBack')
  await go('returnItem','giveBack')
  await blocked(s,'giveBack')
  assert.equal((await read()).growth.shells,funds.growth.shells)
  await s.reload()
  assert.ok(!(await read()).growth.purchased.includes('flag'))
  await load(state('before-1-6-harbor'))
  const worn=await read()
  await check(s,'two-guides')
  await hit('tryOn-fern');await check(s,'short');await blocked(s,'buy-fern')
  await same(s,worn)
  await s.reload()
  await blocked(s,'buy-fern');await same(s,worn)
  await size(p,568,320);await check(s,'guides-side')
  await hit('coatRoom');await check(s,'coats-side')
  await hit('stream-2');await check(s,'wake-locked');await same(s,worn)
  await s.close()
  console.log('PASS A 新档五种构图，领取、未解锁、差贝、替换、退回与重载')
 }
 if(run('b')){
  const s=await island(b,390,844,'gallery'),{p,load,go,hit,read}=s
  await load(champ)
  const first=await read()
  await go('hub','collection');await check(s,'medals')
  await hit('go-photo');await check(s,'group')
  const plain=await p.screenshot({scale:'css'})
  await hit('weave');await check(s,'woven')
  assert.ok(!plain.equals(await p.screenshot({scale:'css'})))
  await hit('weave');await same(s,first)
  await hit('newLap');await check(s,'ask-lap');await hit('back')
  await same(s,first)
  await enabled(s,'closePhoto')
  for(const [w,h] of [[320,568],[568,320],[844,390],[1366,768]]){
    await size(p,w,h);await check(s,'photo-'+w)
    await hit('closePhoto');await check(s,'shelf-'+w);await hit('go-photo')
  }
  await size(p,390,844)
  await go('closePhoto','ending')
  await check(s,'last-home')
  await hit('keepsakes');await check(s,'last-album')
  await hit('photo');await check(s,'last-photo');await hit('closePhoto')
  await enabled(s,'harbor')
  await load(champ)
  await size(p,568,320);await go('shop','coatRoom');await check(s,'coats')
  await hit('coat-2',450);await check(s,'coats-new')
  const changed=await read()
  await hit('coat-2');await same(s,changed)
  await go('stream-3','close');await check(s,'coat-shop')
  await s.close()
  console.log('PASS B 收藏、合影和织星路，撤回新周目，终章纪念册及装扮')
 }
 if(run('c')){
  const s=await island(b,390,844,'gallery'),{p,load,go,hit,read}=s
  await load(state('harbor-save'))
  await check(s,'return');await hit('dest-2-6');await check(s,'to-rescue')
  await go('harbor','hub','collection','go-photo');await check(s,'real-photo')
  await go('closePhoto','back')
  await load(state('six-save'));await hit('shop')
  await check(s,'whale');const before=await read()
  await hit('tryOn-whale');await check(s,'whale-try');await same(s,before)
  await hit('buy-whale');await check(s,'whale-worn')
  assert.equal((await read()).growth.shells,before.growth.shells-9)
  await s.reload();await check(s,'whale-saved')
  await go('tryOn-whale','returnItem','giveBack')
  assert.equal((await read()).growth.shells,before.growth.shells)
  for(let i=0;i<4;i++){await hit('page-'+i);await check(s,'rack-'+i)}
  await size(p,320,568);await check(s,'rack-320')
  await hit('tryOn-comet');await check(s,'comet-320')
  await size(p,568,320);await check(s,'comet-side')
  await hit('takeOff');await check(s,'rack-side')
  await s.close()
  console.log('PASS C 回访真实港口、当局合影、星鲸帆折扣与重载、四岛船饰')
 }
 if(run('d')){
  const s=await island(b,390,844,'gallery',false),{p,load,go,hit,read}=s
  const frame=async()=>p.screenshot({scale:'css'})
  const diff=async(a,b,top,height)=>{
    const raw=buf=>sharp(buf).extract({left:0,top,width:390,height}).removeAlpha().raw().toBuffer()
    const x=await raw(a),y=await raw(b)
    let n=0
    for(let j=0;j<x.length;j+=3)if(Math.abs(x[j]-y[j])+Math.abs(x[j+1]-y[j+1])+Math.abs(x[j+2]-y[j+2])>30)n++
    return n
  }
  await load()
  const light=await frame()
  await p.waitForTimeout(1380)
  const beam=await diff(light,await frame(),182,114)
  assert.ok(beam>50,beam)
  await load(champ)
  const was=await read()
  await go('hub','collection','go-photo')
  const folder=base+'/motion/'
  mkdirSync(folder,{recursive:true})
  const times=[],frames=[]
  await hit('weave',10)
  const start=Date.now()
  for(let i=0;i<16;i++){
    if(i)await p.waitForTimeout(Math.max(0,112*i-(Date.now()-start)))
    const shot=await frame()
    times.push(Date.now()-start);frames.push(shot)
    writeFileSync(folder+'frame-'+i+'.png',shot)
  }
  const changes=await Promise.all(frames.map(q=>diff(q,frames[0],185,84)))
  assert.ok(Math.max(...changes)>75,JSON.stringify(changes))
  await same(s,was)
  await go('weave','closePhoto');await same(s,was)
  await s.close()
  console.log('PASS D 有动效，灯塔和织星路变化像素及帧时间',JSON.stringify({beam,changes,times}))
 }
 if(run('e')){
  // In a wide layout the painted backdrop used to lose its tint abruptly
  // 18 logical pixels below the upper edge of the result card.
  const s=await island(b,1366,768,'gallery'),{load,read,p,hit}=s
  async function edge(path){
    const {data,info}=await sharp(path).removeAlpha().raw().toBuffer({resolveWithObject:true})
    const {width:w,height:h}=info,span=Math.round(w*.146)
    let peak=0
    for(let y=Math.floor(h*.54);y<h*.75;y++){
      let n=0
      for(const start of [0,w-span]){
        for(let i=0;i<span*3;i++){
          const k=(y*w+start)*3+i
          n+=Math.abs(data[k]-data[k-3*w])
        }
      }
      peak=Math.max(peak,n/(span*6))
    }
    return +peak.toFixed(2)
  }
  for(const [id,name] of [['before-1-6-claim','first'],['scene-4-6-7-claim','last']]){
    await size(p,1366,768)
    await load(state(id,'desktop-escort'));await hit('claim');await check(s,name+'-sea')
    const v=await edge(base+'/gallery/'+name+'-sea.png')
    console.log('peak per channel',name,v)
    assert.ok(v<15,'abrupt waterline '+name+' '+v)
    const won=await read()
    for(const [w,h] of [[568,320],[390,844],[1366,768]]){
      await size(p,w,h)
      await check(s,name+'-sea-'+w)
      await same(s,won)
    }
    await s.reload()
    await same(s,won)
  }
  await s.close()
  console.log('PASS E 海面连续，转屏、重载与靠岸状态')
 }
 if(run('f')){
  const s=await island(b,1280,720,'gallery'),{p,load,hit,go,read}=s
  await load(state('before-1-1-sail-1-2'))
  const one=await read()
  await go('hub','collection');await check(s,'empty')
  await blocked(s,'ending')
  await hit('go-photo');await check(s,'new-pair')
  await blocked(s,'newLap');await blocked(s,'weave')
  await go('closePhoto','go-photo','closePhoto','back','close')
  await same(s,one)
  await size(p,320,568)
  await load(state('before-2-1-sail-2-2'))
  await go('hub','collection');await check(s,'first-medal')
  await hit('go-photo');await check(s,'first-portrait')
  await blocked(s,'weave')
  await s.close()
  console.log('PASS F 首关合影与一枚勋章，未获奖不亮，不可越权开结局、织路或重开')
 }
 if(run('g')){
  for(const reduced of [true,false]){
    const s=await island(b,390,844,'gallery',reduced),{load,read,p,go,hit}=s
    const testRim=async(name,left,top,w,h)=>{
      const saved=await read()
      const strip=async k=>{
        const path=base+'/gallery/'+name+'-'+(reduced?'still':'moving')+'-'+k+'.png'
        const image=await p.screenshot({path,scale:'css'})
        const edge=at=>sharp(image).extract({left,top:at,width:w,height:5}).removeAlpha().raw().toBuffer()
        return Buffer.concat(await Promise.all([edge(top-2),edge(top+h-2)]))
      }
      await p.waitForTimeout(450)
      const a=await strip(0)
      await p.waitForTimeout(770)
      const z=await strip(1)
      let n=0
      for(let i=0;i<z.length;i+=3)if(Math.abs(a[i]-z[i])+Math.abs(a[i+1]-z[i+1])+Math.abs(a[i+2]-z[i+2])>30)n++
      console.log('edge pixels',name,reduced?'reduced':'motion',n)
      assert.ok(reduced?n===0:n>8)
      if(name==='frame'&&!reduced){
        await p.waitForTimeout(3450)
        const settled=await strip(2)
        await p.waitForTimeout(550)
        assert.deepEqual(await strip(3),settled)
      }
      await same(s,saved)
    }
    await load(state('before-1-6-harbor'));await hit('tryOn-fern')
    await testRim('preview',222,585,76,76)
    await load(champ);await go('hub','collection','go-photo')
    await testRim('frame',24,185,342,360)
    await s.close()
  }
  console.log('PASS G 试装与相框边缘，静态和动态分别验证')
 }
 if(run('h')){
  const s=await island(b,390,844,'gallery'),{p,load,go,hit,read}=s
  for(const route of ['touch-fast','desktop-escort']){
    await load(state('harbor-save',route))
    const before=await read()
    assert.equal(before.growth.xp,280)
    for(const [w,h] of [[390,844],[320,568],[568,320],[844,390],[1366,768]]){
      await size(p,w,h);await check(s,'level10-'+route+'-'+w)
      await enabled(s,'hub')
      await enabled(s,'go-homeward')
    }
    await go('hub','collection','go-photo','weave','closePhoto','back','close','go-homeward')
    await enabled(s,'close');await hit('close');await same(s,before)
  }
  await s.close()
  console.log('PASS H 满级两种船况，五种画幅，织路返回，进度不变')
 }
}finally{await b.close()}
