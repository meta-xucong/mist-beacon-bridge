import {circuit} from '../src/domain/prism.ts'
import {marks} from './v025-fixtures.mjs'
import {play} from './seas-fixtures.mjs'
import {guest} from '../src/domain/debut.ts'
import {campaign} from '../src/domain/content.ts'
import {openings} from '../src/domain/firstWatch.ts'
import {exposed} from '../src/domain/reef.ts'
import {patternFor} from '../src/domain/feint.ts'
import {tell} from '../src/domain/duel.ts'
import {move} from './v070-fixtures.mjs'

export const nodes=campaign.filter(d=>/^(1-[345]|[234]-[1-5])$/.test(d.node)).map(t=>t.node)
export function normal(node,from=marks.get('story-'+node),option='coast76'){
 const g=play(from),extra=guest(from)
 g.act('land',{option,...extra?{family:extra.pet}:{}})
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
 const wire=a.roundsDone===2&&circuit(a,a.active)
 if(wire?.twin){
  const first=wire.paths.find(x=>x.skill===skill).start
  const secondary=wire.paths.filter(x=>x.start!==first)
  const other=secondary.find(x=>x.skill===patternFor(a).echo)??secondary[0]
  return {key:'twin75',family:a.active,action:2,option:''+first+other.start}
 }
 if(wire)return {key:'prism73',family:a.active,action:2,option:String(wire.paths.find(x=>x.skill===skill).start)}
 return {key:'read71',family:a.active,action:a.roundsDone,skill}
}

import {watch} from '../src/domain/pennants.ts'
import {play as fromGame} from './seas-fixtures.mjs'
export function use(g,actor,skill){
 const a=g.state.activity
 if(actor!==a.active)g.act('switch',{family:actor})
 g.act('attack',{skill})
 if(g.state.activity.issued)g.pick()
 clearObject(g)
}
export function beats(a,gold=true){
 const f=watch(a)
 if(!f)throw Error('No full crew in '+a.node)
 const lightFirst=(f.gold===f.light)===gold
 const first=[f.light,'light'],second=[f.guard,'guard']
 return lightFirst?[first,second]:[second,first]
}
export function race(g,gold=true,miss=false){
 const a=g.state.activity,f=watch(a)
 for(const [id,k] of beats(a,gold))use(g,id,k)
 const hero=f.back
 g.act('switch',{family:hero})
 const b=g.state.activity,lines=circuit(b,hero)
 const hit=tell(b)
 g.act('attack',readArg(b,miss?lines.exits.find(t=>t!==hit):hit));clearObject(g)
 if(miss){g.act('attack',readArg(g.state.activity,'light'));clearObject(g)}
 g.act('shoot',{key:'star',family:hero,action:miss?4:3})
 return g
}
export function next(s){
 const g=fromGame(s),node=s.activity.node
 g.act('claim');g.act('sail',{node})
 return normal(node,g.state)
}
export function full(node='2-1'){
 return race(normal(node)).state
}

export function purple(node='2-2'){
 let state=full(node)
 for(let i=0;i<6;i++)state=race(next(state)).state
 return state
}
export function drawn(s=full(),gold=true){
 const g=next(s),a=g.state.activity,f=watch(a)
 for(const pair of beats(a,gold))use(g,...pair)
 g.act('switch',{family:f.back})
 return g
}
