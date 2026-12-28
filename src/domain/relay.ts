import type {Skill} from './content.ts'
import type {Path} from './footprints.ts'
import type {Game} from './model.ts'

export type Crew=Record<string,Path>
type Step={active:string;skill:Skill}
type Field={crew?:Crew;sync?:55|62;forms?:Record<string,number>}
type Run={node?:string;party?:string[];reef?:Field;sea?:Field&{coast?:true;signal?:number};turns?:Step[];energy?:number}

export const nativePath=(id:string):Path=>['F01','F02','F06','F08','F09'].includes(id)?'guard':'chase'
export function rosterFor(s:Game){
  const paths=s.voyage?.fieldbook?.paths
  return Object.fromEntries(s.activity.party.map(id=>[id,paths?.[id]??nativePath(id)])) as Crew
}
export function launchCrew(s:Game){
  const a=s.activity,v=s.voyage!,b=a.reef??a.sea
  if(v.relay62&&b?.sync===55&&a.volley){
    b.sync=62
    b.crew=rosterFor(s)
  }
}
export const crewOf=(a:Run)=>(a.reef??a.sea)?.crew
export function validCrew(a:Run){
  const field=a.reef??a.sea,c=field?.crew
  if(field?.sync!==62)return c===undefined
  const team=a.party,forms=field.forms
  return !!team?.length&&!!forms&&!!c&&typeof c==='object'&&!Array.isArray(c)&&
    Object.keys(c).length===team.length&&team.every(id=>Object.hasOwn(c,id)&&
      (c[id]==='guard'||c[id]==='chase')&&(forms[id]>1||c[id]===nativePath(id)))
}
// Threats are properties of the scene. Armoured furnaces need the
// offensive branch even when the beast in front of them carries a flame.
const threats:Record<string,[Path,string]>={
  '1-3':['chase','夹扣'],'1-4':['guard','托绳'],'1-5':['guard','护钟'],
  '2-1':['guard','挡冰'],'2-2':['chase','碎镜'],'2-3':['chase','破冰'],'2-4':['guard','截火'],'2-5':['chase','碎镜'],
  '3-1':['guard','挡火'],'3-2':['chase','破炉'],'3-3':['chase','碎镜'],'3-4':['chase','破炉'],'3-5':['guard','挡火'],
  '4-1':['chase','破风'],'4-2':['chase','破壳'],'4-3':['guard','挡浪'],'4-4':['guard','截火'],'4-5':['chase','破壳']
}
export function targetFor(a:Run){
  if(!crewOf(a)||!a.node)return
  const pair=threats[a.node]
  if(pair)return {path:pair[0],name:pair[1]}
}
export function mirrorAt(level:number,signal:number|undefined,i:number):'guard'|'light'{
  return (i+level+Number(signal!==undefined&&i>=signal))%2?'light':'guard'
}
export function windAt(level:number,coast?:boolean){
  const winds:('guard'|'light')[][]=[['guard','light'],['light','light'],['light','guard'],['guard','light'],['light','light']]
  return coast?winds[level-1].reverse():winds[level-1]
}
export function opener(a:Run):Skill{
  const node=a.node!
  if(node[0]==='2')return mirrorAt(+node[2],a.sea?.signal,0)
  if(node[0]==='4')return windAt(+node[2],a.sea?.coast)[0]
  return 'light'
}
const furnace=(a:Run)=>a.node==='3-2'||a.node==='3-4'
// The first two actual strokes are the only opening. Selecting another
// pet, selecting the bow archer or saving a preview never counts as a stroke.
export function intercept(a:Run,turns=a.turns){
  const goal=targetFor(a)
  if(!goal||!turns||turns.length<2)return
  const [one,two]=turns
  if(one.skill!==opener(a)||one.active===two.active||crewOf(a)![two.active]!==goal.path)return
  if(furnace(a)&&two.skill!=='burst'&&turns[2]?.skill!=='burst')return
  const valid=a.node?.[0]==='4'?two.skill===windAt(+a.node[2],a.sea?.coast)[1]:goal.path==='guard'?one.skill==='light'&&two.skill==='guard'||one.skill==='guard'&&two.skill==='light':
    two.skill==='light'||two.skill==='burst'
  if(valid)return {...goal,from:one.active,to:two.active,skill:two.skill}
}
export function nextTrick(a:Run,id:string){
  const turns=a.turns??[],path=crewOf(a)?.[id],goal=targetFor(a)
  if(!path||!goal)return
  if(!turns.length){
    const first=opener(a)
    return {path,skill:first,name:first==='guard'?(a.node![0]==='4'?'迎风':'折返'):path==='guard'?'护航':'追浪',relay:false}
  }
  const first=turns[0].skill
  if(first!==opener(a))return
  if(turns.length===2&&furnace(a)&&a.energy===2&&intercept(a,[...turns,{active:id,skill:'burst'}]))
    return {path,skill:'burst' as Skill,name:goal.name,relay:true}
  if(turns.length!==1)return
  const skill:Skill=a.node?.[0]==='4'?windAt(+a.node[2],a.sea?.coast)[1]:
    furnace(a)&&a.energy===2?'burst':goal.path==='guard'&&first==='light'?'guard':'light'
  const trial=[...turns,{active:id,skill}]
  const heat=furnace(a)&&skill==='light'
  if(heat)trial.push({active:id,skill:'burst'})
  if(intercept(a,trial))return {path,skill,name:heat?'加火':goal.name,relay:true}
}
// Light still costs exactly one action. Shields cover the current wave,
// chase fills only the missing charge, never an extra turn.
export function opening(path:Path,hit:number){
  return path==='guard'?{shield:hit,energy:1}:{shield:0,energy:2}
}
