import type {Args,Game} from './model.ts'
import type {Crossing,Homeward,SeaBoard} from './homeward.ts'
import {fieldbook,isPath,type Path} from './footprints.ts'

export type Mood='brave'|'kind'
export type Pair={lead:number;mate:number;mood:Mood;path:Path}
type Page={pair:Pair;memory?:{i:number;run:Crossing}}
export type Training={pages:Record<string,Page>;active?:string}
export const keyOf=(p:Pick<Pair,'mate'|'mood'>)=>p.mate+'-'+p.mood
export const equipped=(v:Homeward)=>v.training?.pages[v.training.active??'']?.pair
export const samePair=(a:Pair|undefined,b:Pair)=>!!a&&keyOf(a)===keyOf(b)&&a.lead===b.lead&&a.path===b.path
export const pairName=(p:Pair)=>p.mood==='brave'?(p.path==='guard'?'撞浪':'破晶'):(p.path==='guard'?'护心':'双响')
export const nextPartner=(b:SeaBoard)=>b.pair&&!b.paired&&!b.end?(b.previous===b.pair.lead?b.pair.mate:b.pair.lead):undefined
export const atSeaPath=(pair:Pair|undefined,f:number,path?:Path)=>pair?.mate===f?pair.path:path
const id=(f:number)=>'F'+String(f+1).padStart(2,'0')
const shape=(o:object,keys:string[])=>!!o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).every(k=>keys.includes(k))
const index=(f:number)=>Number.isInteger(f)&&f>=0&&f<10
export function validPair(p:Pair,owned?:Record<string,number>){
  return shape(p,['lead','mate','mood','path'])&&index(p.lead)&&index(p.mate)&&p.lead!==p.mate&&
    (p.mood==='kind'||p.mood==='brave')&&isPath(p.path)&&(!owned||owned[id(p.lead)]>=1&&owned[id(p.mate)]>=2)
}
export function configure(s:Game,a:Args){
  const t=s.voyage!,g=s.growth
  if(g.clears.length<6||s.activity.issued)return false
  if(a.key==='rest'){
    const training=t.homeward?.training
    if(!training?.active||Object.keys(a).length!==1)return false
    delete training.active
    return true
  }
  if(typeof a.key!=='string'||typeof a.family!=='string'||typeof a.option!=='string'||
      !/^F(0[1-9]|10)$/.test(a.key)||!/^F(0[1-9]|10)$/.test(a.family)||
      Object.keys(a).length!==4||a.action!==g.families[a.family])return false
  const [mood,path]=a.option.split('-')
  const pair={lead:Number(a.key.slice(1))-1,mate:Number(a.family.slice(1))-1,mood,path} as Pair
  if(!validPair(pair,g.families)||a.option!==mood+'-'+path)return false
  const v=t.homeward??={nets:['',''],ports:{}}
  if(samePair(equipped(v),pair))return false
  const training:Training=v.training??={pages:{}}
  const k=keyOf(pair)
  training.pages[k]={...training.pages[k],pair}
  training.active=k
  fieldbook(s).paths[a.family]=pair.path
  return true
}
// Change the selected page only. An older ship's log can share the old pair object.
export function trainPath(s:Game,family:string,path:Path){
  fieldbook(s).paths[family]=path
  const v=s.voyage!.homeward,pair=v&&equipped(v)
  if(pair&&id(pair.mate)===family)v!.training!.pages[keyOf(pair)].pair={...pair,path}
}
export function validTraining(s:Game,proof:(i:number,r:Crossing)=>SeaBoard|undefined){
  const t=s.voyage!,training=t.homeward?.training
  if(training===undefined)return true
  if(!shape(training,['pages','active'])||!training.pages||typeof training.pages!=='object'||Array.isArray(training.pages)||
      !Object.keys(training.pages).length)return false
  for(const [k,page] of Object.entries(training.pages)){
    if(!shape(page,['pair','memory'])||!validPair(page.pair,s.growth.families)||k!==keyOf(page.pair))return false
    const m=page.memory
    if(m!==undefined){
      if(!shape(m,['i','run'])||!Number.isInteger(m.i)||m.i<0||m.i>=11)return false
      const b=proof(m.i,m.run)
      if(!b?.won||!b.paired||!b.pair||keyOf(b.pair)!==k)return false
    }
  }
  if(training.active===undefined)return true
  if(typeof training.active!=='string'||!Object.hasOwn(training.pages,training.active))return false
  const p=training.pages[training.active].pair
  return t.fieldbook?.paths[id(p.mate)]===p.path
}
