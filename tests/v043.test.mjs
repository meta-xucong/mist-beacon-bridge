import {priceOf} from '../src/domain/outfits.ts'
import test from 'node:test'
import assert from 'node:assert/strict'
import {fleet,album} from './v039-crew.mjs'
import {play} from './seas-fixtures.mjs'
import {perfect} from './v043-route.mjs'
import {survey} from './v043-balance.mjs'
import {apply,valid} from '../src/domain/game.ts'
import {command,newLap} from '../src/domain/model.ts'
import {after} from '../src/domain/study.ts'
import {archive,inspectArchive} from '../src/platform/archive.ts'
import {wardrobe} from '../src/domain/outfits.ts'
import {achieved,chartFor,charts,personal,rating,targets,strike,replay,prices} from '../src/domain/festival.ts'

const seed=fleet().state,day=seed.day,today=chartFor(day)
const book=g=>g.state.voyage.homeward.festival
const open=(c=today,w=0,d=day)=>({key:'start',area:c,action:w,option:d})
const shoot=(g,k)=>({key:'shoot',area:book(g).run.id,action:book(g).run.line.length,option:String(k)})
const sail=(g,line)=>{for(const k of line)g.act('festival',shoot(g,k))}
function startOn(g,d,w,c=chartFor(d)){
  const result=apply(g.state,command(g.state,'festival',open(c,w,d)),d)
  assert.ok(result.ok,result.reason)
  return play(result.state)
}
function won(g,d,w,c=chartFor(d)){
  const t=startOn(g,d,w,c)
  sail(t,perfect(c,w))
  return t
}

test('所有赛图可慢赢、快赢和落败，双武器的三星输入逐一判重',()=>{
  const rows=survey()
  assert.equal(rows.length,24)
  for(const r of rows)assert.ok(r.follow>0&&r.follow<=2)
})

test('旧档通关后参赛，未通关不能提前买，练习只改最佳，重打保留最好成绩',()=>{
  const locked=play(album)
  locked.no('festival',open())
  locked.no('festival',{key:'buy',action:0})
  const g=play(seed)
  g.reload()
  assert.equal(book(g),undefined)
  const c=(today+1)%charts.length,t=won(g,day,0,c)
  assert.equal(book(t).run.day,'')
  assert.equal(book(t).wins.length,0)
  assert.equal(rating(personal(book(t),c,0)),3)
  assert.deepEqual(t.state.growth,seed.growth)
  assert.deepEqual(t.state.study,seed.study)
  assert.deepEqual(t.state.voyage.homeward.ports,seed.voyage.homeward.ports)
  t.act('festival',open(c))
  let b=replay(c,0,'')
  while(!b.end){
    const j=targets(b).hot
    t.act('festival',shoot(t,j))
    b=strike(b,j)
  }
  assert.ok(b.won&&rating(b)<3)
  t.reload()
  assert.equal(rating(personal(book(t),c,0)),3)
  assert.equal(t.state.growth.shells,180)
})

test('跨年跨夜续打用开局日，重复末招不再给钱，昨日图不能冒领今日',()=>{
  const year=Number(day.slice(0,4))
  const d=year+'-12-31',next=after(d,1)
  let g=startOn(play(seed),d,0)
  // Long absences require the existing calendar confirmation before a paid run.
  g.act('festival',{key:'abandon',area:book(g).run.id,action:0})
  if(g.state.dateHold)g.act('settings',{key:'calendar',point:d})
  g=startOn(g,d,0)
  const c=chartFor(d),line=perfect(c,0)
  sail(g,line.slice(0,-1));g.reload()
  const last=command(g.state,'festival',shoot(g,line.at(-1)))
  const end=apply(g.state,last,next)
  assert.ok(end.ok)
  assert.equal(apply(end.state,last,next).ok,false)
  g=play(end.state)
  g.reload()
  assert.deepEqual(book(g).wins,[{day:d,weapon:0,line}])
  assert.equal(g.state.growth.shells,195)
  g.no('festival',open(c,0,d))
  g=won(g,next,0,c)
  assert.equal(g.state.growth.shells,195)
  g=won(won(g,next,0),next,0)
  assert.equal(g.state.growth.shells,210)
  g=won(g,next,1)
  assert.equal(g.state.growth.shells,225)
  g=won(g,d,1)
  assert.equal(book(g).run.day,'')
  assert.ok(g.state.dateHold)
  g.act('settings',{key:'calendar',point:d})
  g=won(g,d,1)
  assert.equal(g.state.growth.shells,225)
  assert.equal(book(g).wins.length,3)
})

test('跳过日期不扣进度，异常日期只能练，当天确认后两武器可正常参加',()=>{
  let g=won(play(seed),day,1)
  const later=after(day,100)
  g=won(g,later,0)
  assert.ok(g.state.dateHold)
  assert.equal(book(g).wins.length,1)
  assert.equal(book(g).run.day,'')
  g.act('settings',{key:'calendar',point:later})
  g=won(won(g,later,0),later,1)
  assert.equal(book(g).wins.length,3)
  assert.equal(g.state.growth.shells,225)
  assert.equal(rating(personal(book(g),today,1)),3)
})

test('十二轮满星后凑齐全部船饰与船迹，封顶后仍可玩，可退可换，档案和新轮隔离',()=>{
  let g=play(seed)
  for(let i=0;i<12;i++){
    const d=after(day,i)
    g=won(g,d,0);g=won(g,d,1);g.reload()
    assert.equal(g.state.growth.shells,180+(i+1)*30)
    assert.equal(achieved(book(g)),i+1)
  }
  g=won(g,after(day,12),1)
  assert.equal(book(g).wins.length,24)
  assert.equal(Object.keys(book(g).best).length,24)
  assert.equal(g.state.growth.shells,540)
  assert.equal(wardrobe.reduce((n,item)=>n+item.price,0),435)
  assert.equal(wardrobe.length,17)
  g.act('shop')
  for(const {id:key} of wardrobe)g.act('buy',{key})
  for(const action of [0,1,2]){
    g.act('festival',{key:'buy',action})
    assert.equal(book(g).wear,action)
    g.no('festival',{key:'buy',action})
  }
  assert.equal(g.state.growth.shells,75-priceOf(g.state,'whale'))
  g.act('festival',{key:'off',action:2})
  g.no('festival',{key:'off',action:2})
  g.act('festival',{key:'wear',action:1})
  g.reload()
  const restored=inspectArchive(archive(g.state),g.state.mode)
  assert.deepEqual(restored.voyage.homeward.festival,book(g))
  g.act('harbor')
  const next=newLap(g.state,g.state.day)
  assert.ok(valid(next))
  assert.equal(next.growth.shells,0)
  assert.equal(next.voyage.homeward?.festival,undefined)
  g.act('shop')
  for(const action of [0,1,2]){
    g.act('festival',{key:'refund',action})
    g.no('festival',{key:'refund',action})
    g.no('festival',{key:'wear',action})
  }
  assert.equal(g.state.growth.shells,75-priceOf(g.state,'whale')+prices.reduce((x,y)=>x+y,0))
  assert.equal(book(g).wear,undefined)
  for(const {id:key} of wardrobe)g.act('refund',{key})
  assert.equal(g.state.growth.shells,540)
  assert.equal(achieved(book(g)),12)
})

test('灯贝不足、跳步、重复回调、旧局串入新局、失败或放弃后均不发钱',()=>{
  const g=play(seed)
  g.act('shop')
  for(const {id:key,price} of wardrobe)if(g.state.growth.shells>=price)g.act('buy',{key})
  assert.ok(g.state.growth.shells<prices[2])
  g.no('festival',{key:'buy',action:2})
  g.act('harbor')
  for(const a of [open(-1),open(12),open(1,2),open(2.5),{...open(),point:'x'},open(today,0,after(day,1))])g.no('festival',a)
  g.act('festival',open())
  g.no('festival',open())
  const arg=shoot(g,0)
  for(const option of [-1,0,null,'01','3','-1',''])g.no('festival',{...arg,option})
  g.no('festival',{...arg,action:1})
  g.act('festival',arg)
  g.no('festival',arg)
  g.act('festival',{key:'abandon',area:arg.area,action:1})
  g.no('festival',arg)
  g.act('festival',open())
  g.no('festival',arg)
  function lose(b){
    if(b.end)return b.won?undefined:''
    for(const j of [0,1,2]){
      const n=strike(b,j)
      if(!n)continue
      const line=lose(n)
      if(line!==undefined)return j+line
    }
  }
  const before=g.state.growth.shells
  sail(g,lose(replay(today,0,'')))
  g.reload()
  assert.equal(g.state.growth.shells,before)
  assert.deepEqual(book(g).best,{})
  assert.equal(book(g).wins.length,0)
  g.no('festival',shoot(g,0))
  const t=won(g,day,0)
  assert.equal(t.state.growth.shells,before+15)
})

test('拒绝不完整胜局、伪造记录、重复奖励、越界装备和不平账的存档',()=>{
  const g=won(won(play(seed),day,0),day,1)
  const key=today*2
  for(const change of [
    f=>{f.best[key]=''},
    f=>{f.best[key]=f.best[key+1]+'012012012012'},
    f=>{f.best['01']=f.best[key]},
    f=>{f.best[24]=f.best[key]},
    f=>{delete f.best[key]},
    f=>{f.wins[0].line='0'},
    f=>{f.wins[0].day='2026-02-29'},
    f=>{f.wins[1]=f.wins[0]},
    (f,s)=>{f.wins.push(f.wins[0]);s.growth.shells+=15},
    f=>{f.owned=[1,1]},
    f=>{f.owned=[3]},
    f=>{f.wear=0},
    f=>{f.run.id=0},
    f=>{f.run.line+='2'},
    f=>{f.run.chart=-1},
    f=>{f.run.day=after(day,1)},
    f=>{f.run.bonus=1},
    (_,s)=>{s.growth.shells++}
  ]){
    const copy=structuredClone(g.state)
    change(copy.voyage.homeward.festival,copy)
    assert.equal(valid(copy),false,String(change))
  }
})
