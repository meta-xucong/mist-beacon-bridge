import {album,marks} from './v025-fixtures.mjs'
import {play,voyage14} from './seas-fixtures.mjs'
import {guest} from '../src/domain/debut.ts'
import {campaign} from '../src/domain/content.ts'
import {openings} from '../src/domain/firstWatch.ts'
import {exposed} from '../src/domain/reef.ts'
import {tell} from '../src/domain/duel.ts'
import {move} from './v070-fixtures.mjs'

export const nodes=campaign.filter(d=>/^(1-[345]|[234]-[1-5])$/.test(d.node)).map(t=>t.node)
export function normal(node,from=marks.get('story-'+node)){
 const g=play(from),extra=guest(from)
 g.act('land',{option:'coast72',...extra?{family:extra.pet}:{}})
 if(g.state.activity.reef)g.act('charge')
 if(g.state.activity.issued)g.pick()
 return g
}
export function clearObject(g){
 const a=g.state.activity
 const key=a.reef&&exposed(a)
 if(key)g.act('secure',{key})
}
export function paired(node,k=0,from){
 const g=normal(node,from)
 const card=openings(g.state.activity)[k]
 if(!card)throw Error('no route '+node+' '+k)
 g.act('attack',move(card))
 if(g.state.activity.issued)g.pick()
 clearObject(g)
 const other=openings(g.state.activity).find(t=>t.mate===card.mate&&t.reply===card.reply)
 if(!other)throw Error('no follower '+node+' '+card.id)
 g.act('attack',move(other))
 clearObject(g)
 return g
}
export function readArg(a,skill=tell(a)){
 return {key:'read71',family:a.active,action:a.roundsDone,skill}
}

import {board,surge,emptyRun} from '../src/domain/homeward.ts'
function twoPets(){
 const g=play(marks.get('story-1-3'))
 for(let i=2;i<24;i++){
   if(i%6===0)g.act('travel',{area:i/6})
   if(i>2)g.act('sail',{node:campaign[i].node})
   g.act('land',i>=18?{key:'coast'}:{})
   g.fight();g.act('claim')
 }
 g.act('harbor')
 return g.state
}
export function outer(small=false){
 const g=play(small===2?twoPets():small?voyage14('F02',true,()=>{},false):album)
 for(let i=0;i<5;i++){
   let r=emptyRun(g.state.voyage.homeward??{ports:{},nets:['','']}),b=board(i,r)
   while(!b.end){
     g.act('expedition',{area:i,key:'cast',action:b.step,family:'F02',option:surge(b)+'0'})
     r=g.state.voyage.homeward.ports[i].run
     b=board(i,r)
   }
   if(!b.won)throw Error('first home crossing '+i)
 }
 return g.state
}
