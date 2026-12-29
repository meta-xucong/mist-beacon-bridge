import {circuit} from '../src/domain/prism.ts'
import {marks} from './v025-fixtures.mjs'
import {play} from './seas-fixtures.mjs'
import {guest} from '../src/domain/debut.ts'
import {campaign} from '../src/domain/content.ts'
import {openings} from '../src/domain/firstWatch.ts'
import {exposed} from '../src/domain/reef.ts'
import {tell} from '../src/domain/duel.ts'
import {move} from './v070-fixtures.mjs'

export const nodes=campaign.filter(d=>/^(1-[345]|[234]-[1-5])$/.test(d.node)).map(t=>t.node)
export function normal(node,from=marks.get('story-'+node)){
 const g=play(from),extra=guest(from)
 g.act('land',{option:'coast73',...extra?{family:extra.pet}:{}})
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
 if(wire)return {key:'prism73',family:a.active,action:2,option:String(wire.paths.find(x=>x.skill===skill).start)}
 return {key:'read71',family:a.active,action:a.roundsDone,skill}
}
