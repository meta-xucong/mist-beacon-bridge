import {champ,challenge,official} from './v025-fixtures.mjs'
import {play} from './seas-fixtures.mjs'
import {chart} from '../src/domain/starlight.ts'
import {initial} from '../src/domain/model.ts'
import {today} from '../src/platform/save.ts'
import {allQuestions} from '../src/domain/content.ts'

export function twelve(){
  const g=play(champ)
  for(const kind of ['solo','bare'])for(let i=5;i<11;i++)official(g,i,challenge(i,kind))
  return g.state
}
export function lesson(q){
  const g=play(initial('island',today()))
  g.act('start');g.act('adopt',{family:'F02'})
  g.act('settings',{key:'chooseBook',point:q.ref.book,option:'keep'})
  for(let i=0;i<4;i++){
    g.act('lesson',{key:'hands',point:q.point})
    const id=g.state.voyage.school.card.item
    if(id===q.id)return g
    g.act('lessonPick',{option:allQuestions.find(v=>v.id===id).answer})
    g.act('leaveLesson')
  }
  throw Error(q.id)
}
// Walk the painted grid independently. No generator witness or engine move selector.
export function solve(id){
  const rows=chart(id)
  let live=[{col:2,path:'',jump:0,total:0,stars:0}]
  let blocked=0
  for(const row of rows){
    const next=[]
    for(const p of live){
      const size=next.length
      for(let j=0;j<5;j++){
        const d=Math.abs(j-p.col)
        if(row[j]==='rock'||d>2||p.jump&&d>1)continue
        next.push({col:j,path:p.path+j,jump:p.jump+Number(d===2),total:p.total+Number(row[j]!=='water'),stars:p.stars+Number(row[j]==='star')})
      }
      if(next.length===size)blocked++
    }
    live=next
  }
  const full=live.filter(p=>p.total===6)
  const simple=live.find(p=>p.stars===1&&p.total<5)
  return {full,drift:live.find(p=>!p.jump&&p.stars===3),blocked,simple,zero:live.find(p=>p.stars===0),count:live.length}
}

// Replay already opened V0.26 charts, including an unsolved classic chart on the frontier.
export function classic(game,count=0){
  const old=structuredClone(game)
  const log=Array.from({length:count},(_,i)=>solve(i).simple.path)
  old.voyage.homeward.sky={at:0,line:'',log,drift:{},skin:0,...(count?{}:{from:1})}
  old.rev+=6*count
  return old
}
