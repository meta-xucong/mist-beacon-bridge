import assert from 'node:assert/strict'
import {test} from 'node:test'
import {present} from '../src/ui/model.ts'
import {Paint} from '../src/ui/paint.ts'
import {menu} from '../src/ui/menu.ts'
import {champ} from './v025-fixtures.mjs'
import {games} from '../src/ui/arcade.ts'

const screen=present(champ)
const sizes=[[320,530],[390,844],[640,221],[771,320],[730,400],[1100,700]]
test('首页菜单在横竖屏同名，主路径无演练、重复切档或交叉热区',()=>{
  for(const trial of [true,false])for(const panel of ['pause','settingsMenu','hub','lapCheck','leaveTrial']){
    for(const state of ['map','fight','starter','finish'])for(const total of [0,6,24]){
      const u={model:{...screen,screen:state,total,hasLibrary:true,afterWin:false,phase:'choose',suspended:false},panel,cloud:!trial,trial,honor:!trial}
      let same
      for(const [w,h] of sizes){
        const p=new Paint(new Proxy({},{get:()=>()=>({addColorStop(){}})}),{})
        menu(p,u,w,h)
        const keys=p.buttons.map(b=>b.id+':'+b.label)
        if(same)assert.deepEqual(keys,same)
        same=keys
        assert.equal(new Set(keys).size,keys.length)
        for(const [index,b] of p.buttons.entries()){
          assert.ok(b.label&&b.w>=44&&b.h>=44&&b.x>=0&&b.x+b.w<=w&&b.y>=0&&b.y+b.h<=h,JSON.stringify({w,h,panel,b}))
          for(const c of p.buttons.slice(index+1))
            assert.ok(b.x+b.w<=c.x||c.x+c.w<=b.x||b.y+b.h<=c.y||c.y+c.h<=b.y,JSON.stringify({w,h,panel,b,c}))
        }
        if(panel==='pause'){
          for(const id of ['newLap:从头开始','account:回首页','continueGame:继续游戏'])assert.ok(keys.includes(id))
          if(state==='fight')assert.ok(keys.includes('restart:重打本关'))
          assert.equal(keys.some(k=>k.startsWith('hub:')),state==='map'&&total>0)
        }
        assert.ok(keys.every(k=>!/^profiles|mode-|prevLap|nextLap|reset:/.test(k)))
      }
    }
  }
})
test('双潮练习只在正式游戏的小游戏中开放，试玩没有成绩或账号入口',()=>{
  for(const cloud of [false,true]){
    const u={model:screen,cloud}
    assert.equal(games(u,2).some(c=>c.id==='practiceRoom'),cloud)
  }
})
