import {firstSave,pack,unpack,checked,type Saves,type Snapshot} from './save.ts'
import {lapSuffix,type Game} from '../domain/model.ts'
import {courses,type Profile} from '../domain/content.ts'

export interface SyncKV {getStorageSync(key:string):unknown; setStorageSync(key:string,value:unknown):void}
export function miniSaves(api:SyncKV):Saves {
  const key=(m:Profile,lap=1)=>(courses.length?'mist-personal-1-':'mist-bridge-1-')+m+lapSuffix(lap)+(lap===1?'':'-')
  function markSlot(k:string,slot:number,rev:number,previous:number|null){
    api.setStorageSync(k,{slot,rev,previous})
    const m=api.getStorageSync(k) as {slot:number;rev:number;previous:number|null;deleting?:Snapshot;creating?:Snapshot}
    if(!m||m.deleting||m.creating||m.slot!==slot||m.rev!==rev||m.previous!==previous)throw Error('SAVE_FAILED')
  }
  function begin(s:Game,kind:'creating'|'deleting'){
    const k=key(s.mode,s.lap),snap=pack(s)
    api.setStorageSync(k,{[kind]:snap})
    const copy=(api.getStorageSync(k) as Record<string,Snapshot>)?.[kind]
    if(copy?.body!==snap.body||copy.sum!==snap.sum)throw Error('SAVE_FAILED')
  }
  function read(mode:Profile,source=key(mode),lap=1) {
    const mark=api.getStorageSync(source) as {slot:number;rev:number;previous:number|null;deleting?:Snapshot;creating?:Snapshot}
    if(!mark){
      if(api.getStorageSync(source+0)||api.getStorageSync(source+1))throw Error('BAD_SAVE')
      return null
    }
    if(mark.creating){
      const seed=unpack(mark.creating,mode)
      if(!seed||mark.deleting||(seed.lap??1)!==lap||api.getStorageSync(source+1))throw Error('BAD_SAVE')
      const prior=api.getStorageSync(source+0) as Snapshot
      if(prior&&prior.body!==mark.creating.body)throw Error('BAD_SAVE')
      if(source===key(mode,lap))commit(seed,0,null)
      return {game:seed,slot:0,recovered:true}
    }
    if(mark.deleting){
      const clean=unpack(mark.deleting,mode)
      if(!clean||(clean.lap??1)!==lap||clean.generation!==clean.rev)throw new Error('BAD_SAVE')
      if(source===key(mode,clean.lap))clear(clean)
      return {game:clean,slot:0,recovered:true}
    }
    if((mark.slot!==0&&mark.slot!==1)||!Number.isSafeInteger(mark.rev)||mark.rev<0||
        mark.previous!=null&&(mark.previous!==mark.rev-1||mark.previous<0))throw Error('BAD_SAVE')
    const from=(slot:number)=>{
      const g=unpack(api.getStorageSync(source+slot) as Snapshot,mode)
      return g&&(g.lap??1)===lap?g:null
    }
    const curr=from(mark.slot)
    if(curr && curr.rev===mark.rev)return {slot:mark.slot,game:curr,recovered:false}
    const old=from(1-mark.slot)
    if(old&&old.rev===mark.previous){
      const slot=1-mark.slot
      // Repair before reusing the failed slot. Otherwise its next uncommitted write
      // could match the old marker and appear to have succeeded after a restart.
      if(source===key(mode,lap))markSlot(source,slot,old.rev,null)
      return {slot,game:old,recovered:true}
    }
    throw new Error('BAD_SAVE')
  }
  function clear(s:Game){
    const k=key(s.mode,s.lap)
    api.setStorageSync(k+1,null)
    if(api.getStorageSync(k+1))throw Error('SAVE_FAILED')
    commit(s,0,null)
  }
  function commit(s:Game,slot:number,previous:number|null){
    const k=key(s.mode,s.lap)
    const snap=pack(s)
    api.setStorageSync(k+slot,snap)
    const stored=api.getStorageSync(k+slot) as Snapshot
    if(stored?.body!==snap.body || !unpack(stored,s.mode))throw new Error('SAVE_FAILED')
    markSlot(k,slot,s.rev,previous)
  }
  return {
    async open(mode,day,_force,lap=1,fresh) {
      const data=read(mode,key(mode,lap),lap)
      if(data&&(data.game.lap??1)!==lap)throw new Error('BAD_SAVE')
      if(data)return {game:data.game,readonly:false,recovered:data.recovered}
      const s=(lap===1&&courses.length?read(mode,'mist-bridge-1-'+mode)?.game:null)??firstSave(mode,day,lap,fresh)
      begin(s,'creating')
      commit(s,0,null)
      return {game:s,readonly:false}
    },
    async write(s) {
      const prev=read(s.mode,key(s.mode,s.lap),s.lap)
      if(checked(prev?.game??null,s)==='reset'){
        // This marker contains only the new empty profile. Recovery finishes wiping both old slots.
        begin(s,'deleting')
        clear(s)
        return
      }
      commit(s,1-prev!.slot,prev!.game.rev)
    }
  }
}
