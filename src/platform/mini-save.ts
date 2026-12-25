import {firstSave,pack,unpack,checked,type Saves,type Snapshot} from './save.ts'
import {lapSuffix,type Game} from '../domain/model.ts'
import {courses,type Profile} from '../domain/content.ts'

export interface SyncKV {getStorageSync(key:string):unknown; setStorageSync(key:string,value:unknown):void}
export function miniSaves(api:SyncKV):Saves {
  const key=(m:Profile,lap=1)=>(courses.length?'mist-personal-1-':'mist-bridge-1-')+m+lapSuffix(lap)+(lap===1?'':'-')
  function read(mode:Profile,source=key(mode)) {
    const mark=api.getStorageSync(source) as {slot:number;rev:number;previous:number|null;deleting?:Snapshot}
    if(!mark)return null
    if(mark.deleting){
      const clean=unpack(mark.deleting,mode)
      if(!clean||clean.generation!==clean.rev)throw new Error('BAD_SAVE')
      if(source===key(mode,clean.lap))clear(clean)
      return {game:clean,slot:0,recovered:true}
    }
    const from=(slot:number)=>unpack(api.getStorageSync(source+slot) as Snapshot,mode)
    const curr=from(mark.slot)
    if(curr && curr.rev===mark.rev)return {slot:mark.slot,game:curr,recovered:false}
    const old=from(1-mark.slot)
    if(old && old.rev===mark.previous)return {slot:1-mark.slot,game:old,recovered:true}
    throw new Error('BAD_SAVE')
  }
  function clear(s:Game){
    const k=key(s.mode,s.lap)
    api.setStorageSync(k+1,null)
    commit(s,0,null)
  }
  function commit(s:Game,slot:number,previous:number|null){
    const k=key(s.mode,s.lap)
    const snap=pack(s)
    api.setStorageSync(k+slot,snap)
    const stored=api.getStorageSync(k+slot) as Snapshot
    if(stored?.body!==snap.body || !unpack(stored,s.mode))throw new Error('SAVE_FAILED')
    api.setStorageSync(k,{slot,rev:s.rev,previous})
  }
  return {
    async open(mode,day,_force,lap=1,fresh) {
      const data=read(mode,key(mode,lap))
      if(data&&(data.game.lap??1)!==lap)throw new Error('BAD_SAVE')
      if(data)return {game:data.game,readonly:false,recovered:data.recovered}
      const s=(lap===1&&courses.length?read(mode,'mist-bridge-1-'+mode)?.game:null)??firstSave(mode,day,lap,fresh)
      commit(s,0,null)
      return {game:s,readonly:false}
    },
    async write(s) {
      const prev=read(s.mode,key(s.mode,s.lap))
      if(checked(prev?.game??null,s)==='reset'){
        // This marker contains only the new empty profile. Recovery finishes wiping both old slots.
        api.setStorageSync(key(s.mode,s.lap),{deleting:pack(s)})
        clear(s)
        return
      }
      commit(s,1-prev!.slot,prev!.game.rev)
    }
  }
}
