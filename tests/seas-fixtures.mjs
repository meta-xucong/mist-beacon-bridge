// Generated solely by legal commands. This helper never reads a live profile.
import fs from 'node:fs'
import {createHash} from 'node:crypto'
import {expand} from '../src/domain/compact.ts'
import assert from 'node:assert/strict'
import {installLibrary,campaign,courses,question} from '../src/domain/content.ts'
import {initial,command} from '../src/domain/model.ts'
import {apply,canInvite,valid} from '../src/domain/game.ts'
import {present} from '../src/ui/model.ts'
import {greet} from './hello.ts'
import {pack,unpack,today} from '../src/platform/save.ts'

if(fs.existsSync('.local-bank/bank.json'))installLibrary(JSON.parse(fs.readFileSync('.local-bank/bank.json','utf8')))
else if(fs.existsSync('dist/public-game/manifest.json')){
  // Clean checkouts use the same verified course bundle as the published game.
  const manifest=JSON.parse(fs.readFileSync('dist/public-game/manifest.json','utf8'))
  const books=Object.keys(manifest).filter(k=>/^lessons-[0-9a-f]{12}\.json$/.test(k))
  assert.equal(books.length,1)
  const data=fs.readFileSync('dist/public-game/'+books[0])
  const digest=createHash('sha256').update(data).digest('hex')
  assert.equal(digest,manifest[books[0]])
  assert.equal(books[0],'lessons-'+digest.slice(0,12)+'.json')
  installLibrary(expand(JSON.parse(data.toString('utf8'))))
}
export function play(from){
  let s=from
  const act=(op,args={})=>{
    const c=command(s,op,args),d=apply(s,c)
    assert.ok(d.ok,[op,JSON.stringify(args),s.activity.node,s.activity.phase,d.reason].join(' '))
    s=d.state
    return s
  }
  const pick=()=>act('pick',{option:question(s.activity.issued.item).answer})
  const reload=()=>{s=unpack(pack(s),s.mode);assert.ok(s)}
  const no=(op,args={})=>assert.equal(apply(s,command(s,op,args)).ok,false,op)
  const fight=(visit=()=>{},join=false,secureChoice=()=>undefined)=>{
    for(let i=0;i<60;i++){
      const m=present(s),a=s.activity
      assert.notEqual(m.phase,'lost',a.node+' '+m.moves)
      visit(s,m)
      if(a.issued){pick();continue}
      if(m.phase==='won'){
        if(join&&canInvite(s)){greet(()=>s,act);continue}
        return s
      }
      if(m.reef){
        if(m.reef.ready){const option=secureChoice(s);act('secure',{key:m.reef.ready,...(option?{option}:{})})}
        else if(m.reef.left)act('attack',{skill:m.reef.hint})
        else act('charge')
      }else if(m.sea?.available&&(m.area!==1||!join||!m.index)){
        const old=s
        act('signal');no('signal')
        assert.deepEqual(old.study,s.study)
        assert.equal(old.activity.roundsDone,s.activity.roundsDone)
        reload()
      }else if(m.lighting){
        no('knot',{key:m.land.order[(m.knots+1)%m.land.order.length]})
        act('knot',{key:m.land.order[m.knots]})
      }else if(m.partner)act('switch',{family:m.partner.id})
      else if(join&&m.area===1&&!m.boss&&m.round===2&&!a.swapped)act('switch',{family:a.party.find(k=>k!==a.active)})
      else act('attack',{skill:m.suggestion==='invite'?'light':m.suggestion})
    }
    assert.fail(s.activity.node+' unfinished')
  }
  return {act,pick,fight,no,reload,get state(){return s}}
}
export function voyage14(family,coast,keep=()=>{},join=coast,book='math_1a_rjb',inspect,secureChoice){
  const game=play(initial('island',today()))
  const {act,no,fight,reload}=game
  act('start');act('adopt',{family})
  if(courses.length)act('settings',{key:'chooseBook',point:book,option:'keep'})
  for(const [i,d] of campaign.entries()){
    if(i&&i%6===0)act('travel',{area:i/6})
    keep('map-'+d.node,game.state)
    act('sail',{node:d.node})
    keep('story-'+d.node,game.state)
    if(i<18)no('land',{key:'coast'})
    act('land',i>=18&&coast?{key:'coast'}:{})
    let lock=false
    const end=fight((s,m)=>{
      if(s.activity.issued)inspect?.(s)
      if(m.lighting&&!lock){lock=true;keep('lock-'+d.node,s)}
      if(!s.activity.issued&&!m.lighting&&m.phase==='choose')keep(d.node+'-'+s.activity.roundsDone,s)
    },join&&i!==0,secureChoice) // Preserve the historical bridge recruitment route.
    if(i>=6){
      assert.ok(end.voyage.fleet[d.node])
      if(i>=18)assert.equal(present(end).sea.coast,coast)
    }
    act('claim');no('claim');reload()
  }
  assert.deepEqual([game.state.growth.xp,game.state.growth.shells,game.state.growth.clears.length],[280,180,24])
  assert.equal(game.state.voyage.screen,'finish')
  assert.ok(valid(game.state))
  keep('ending',game.state)
  act('harbor');keep('album',game.state)
  return game.state
}
export function fullBoard(from){
  const game=play(from),{act,no,fight}=game
  for(const key of ['A','B'])for(const option of ['fast','escort']){
    if(present(game.state).lights<4)no('sail',{node:'1-6',option:'night'})
    act('sail',{node:'1-6',key,option});act('land');fight();act('claim')
  }
  assert.equal(present(game.state).lights,4)
  return game.state
}
if(process.argv.includes('--snapshots')){
  const save=(id,s)=>{
    fs.mkdirSync('artifacts/014-checkpoints',{recursive:true})
    fs.writeFileSync('artifacts/014-checkpoints/'+id+'.json',JSON.stringify({current:pack(s),owner:'isolated',epoch:s.writerEpoch}))
  }
  let first
  voyage14('F02',true,(id,s)=>{if(id==='map-2-1')first=s;save(id,s)})
  voyage14('F01',false,(id,s)=>{if(id==='lock-2-6'||id==='ending')save('solo-'+id,s)})
  const c=play(first)
  c.act('travel',{area:0});save('harbor',c.state)
  save('night',fullBoard(c.state))
}
