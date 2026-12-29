import {encounterEffect} from './encounter.ts'
import {currentEffect} from './currents.ts'
import {debutId,debut} from './debut.ts'
import {stage,type Skill} from './content.ts'

export type Style='signature'|'support'
export type Training={style:Style;level:number}
export type Loadout=Record<string,Training>
export type Context={
  id?:string
  reef?:{wing?:import('./starBow.ts').Wing;sync?:55|62|70|71;crew?:import('./relay.ts').Crew;sky?:number;power?:Record<string,number>}
  sea?:{wing?:import('./starBow.ts').Wing;sync?:55|62|70|71;crew?:import('./relay.ts').Crew;sky?:number;power?:Record<string,number>;link?:22;forms?:Record<string,number>;signal?:number;coast?:true}
  node?:string;energy?:number;balance?:number;fog?:number;startFog?:number
  turns?:{skill:Skill;active:string}[];training?:Loadout
}
type Effect={damage:number;heal:number;shield:number;energy:number}
export const towerArts=[
  '桥盾 · 重击时守击，额外抵挡 2 点',
  '破镜 · 轮换出手，消雾 +5 并抵挡 2 点',
  '炉心 · 后半程开大，消雾 +6 并回复 3 点',
  '连星 · 轻击和守击接大招，消雾 +6 并挡 4'
]
export const chain=(turns:{skill:Skill}[])=>{
  const a=turns[turns.length-1]?.skill,b=turns[turns.length-2]?.skill
  return a==='guard'&&b==='light'||a==='light'&&b==='guard'
}
export const gifts:Record<string,[string,string]>={
  F01:['叶帆','守击额外挡伤'],
  F02:['潮歌','轻击后开大额外回复'],
  F03:['晨钟','首次出手额外消雾'],
  F04:['根桥','守击后轻击额外消雾'],
  F05:['月影','接替队友出手时额外消雾'],
  F06:['热茶','轻击后守击时回复'],
  F07:['顺风','连续轻击额外消雾'],
  F08:['灯芯','每次大招额外抵挡'],
  F09:['星墨','守击后开大额外消雾'],
  F10:['松果','首次轻击额外消雾']
}
export function skillLabel(id:string,load:Training){
  if(load.style==='support')return '同舟 · 开大为队伍回复 '+load.level+' 点'
  const [name,tip]=gifts[id]
  return name+' · '+tip+' '+(load.level+1)+' 点'
}
// Evolution is a party property, distinct from earned mission training.
export const talentsAtSea:Record<string,[Skill,string,'damage'|'heal'|'shield'|'energy']>={
  F01:['light','叶舞','shield'], F02:['burst','潮愈','heal'],
  F03:['burst','焰羽','damage'], F04:['guard','蓄星','energy'],
  F05:['light','折光','damage'], F06:['guard','暖云','heal'],
  F07:['light','回旋','energy'], F08:['burst','焰甲','shield'],
  F09:['guard','星幕','shield'], F10:['light','松果','damage']
}
export function talentAtSea(id:string,form:number){
  const [skill,name,key]=talentsAtSea[id]
  const value=form<2?0:key==='energy'?form-1:key==='damage'?form*2:form+1
  return {name,skill,key,value}
}
export function linkAtSea(c:Context,id:string){
  const prev=c.turns?.at(-1)
  if(!c.sea?.link||!c.node||!prev||prev.active===id)return
  const skill=talentsAtSea[id][0]
  if(skill==='guard'&&prev.skill==='guard')return
  const area=Number(c.node[0])
  const name=['','','碎镜','暖流','星涌'][area]
  const talent=talentAtSea(id,c.sea.forms?.[id]??1)
  const overflow=area===4&&skill!=='burst'&&(c.energy??0)+(skill==='light'?1:0)+(talent.key==='energy'?talent.value:0)>=2
  if(name)return {skill,name:overflow?'星击':name,area,overflow,value:overflow?4:[0,0,4,3,1][area]}
}
// Forecast, resolution and save replay all use the same immutable opening loadout.
export function tactics(base:Effect,c:Context,active:string,skill:Skill,reef=false,wave?:number){
  const turns=c.turns??[],n=turns.length,prev=turns[n-1],guard=skill==='guard',big=skill==='burst'
  const info={...base,tech:''}
  if(c.balance!==5||!c.node)return info
  const d=stage(c.node),heavy=d.intent[n%d.intent.length]>=8
  if(guard&&prev?.skill==='guard'){
    if(c.sea)info.tech=encounterEffect(info,c,active,skill,wave??d.intent[n%d.intent.length])
    return info
  }
  const swap=!!prev&&prev.active!==active
  const bonus=(label:string,damage=0,shield=0,heal=0)=>{
    info.tech+=(info.tech?' · ':'')+label
    info.damage+=damage;info.shield+=shield;info.heal+=heal
  }
  const wing=(c.reef??c.sea)?.wing
  if(wing&&d.type==='守塔'&&n<=wing.level){
    if(wing.art==='ward')bonus('星盾',0,3)
    else if(reef){bonus('星火',0,0,2);info.energy++}
    else bonus('星火',3)
  }
  const growth=(c.reef??c.sea)?.power?.[active]
  if(big&&growth)bonus('强击',growth)
  const helper=!n&&debutId(c.id)
  if(helper){
    const a=debut(helper,c.node)
    bonus(a.name,a.damage,a.shield)
    info.energy+=a.energy
  }
  const route=currentEffect(c,skill)
  if(route)bonus(route.name,route.damage,route.shield)
  if(!reef&&c.node==='1-6'&&guard&&heavy)bonus('桥盾',0,2)
  if(c.node==='2-6'&&swap)bonus('破镜',5,2)
  if(c.node==='3-6'&&big&&2*(c.fog??d.initialFog)<=(c.startFog??d.initialFog))bonus('炉心',6,0,3)
  if(c.node==='4-6'&&big&&chain(turns))bonus('连星',6,4)
  const form=c.sea?.forms?.[active]??1
  if(c.sea?.forms&&swap)bonus('接力',2,3)
  const duo=linkAtSea(c,active)
  if(duo&&duo.skill===skill){
    if(duo.area===2)bonus(duo.name,duo.value)
    if(duo.area===3)bonus(duo.name,0,duo.value,duo.value)
    if(duo.area===4){
      if(duo.overflow)bonus(duo.name,duo.value)
      else{bonus(duo.name);info.energy+=duo.value}
    }
  }
  if(form>1){
    const t=talentAtSea(active,form)
    if(t.skill===skill){
      info[t.key]+=t.value
      bonus(t.name)
    }
  }
  const event=encounterEffect(info,c,active,skill,wave??d.intent[n%d.intent.length])
  if(event)bonus(event)
  const perk=c.training?.[active]
  if(!perk)return info
  if(perk.style==='support'){
    if(big)bonus('同舟',0,0,perk.level)
    return info
  }
  const x=perk.level+1,title=gifts[active][0]
  const light=skill==='light'
  switch(active){
    case 'F01':if(guard)bonus(title,0,x);break
    case 'F02':if(big&&prev?.skill==='light')bonus(title,0,0,x);break
    case 'F03':if(n===0)bonus(title,x);break
    case 'F04':if(light&&prev?.skill==='guard')bonus(title,x);break
    case 'F05':if(swap)bonus(title,x);break
    case 'F06':if(guard&&prev?.skill==='light')bonus(title,0,0,x);break
    case 'F07':if(light&&prev?.skill==='light')bonus(title,x);break
    case 'F08':if(big)bonus(title,0,x);break
    case 'F09':if(big&&prev?.skill==='guard')bonus(title,x);break
    case 'F10':if(light&&!turns.some(t=>t.active===active&&t.skill==='light'))bonus(title,x);break
  }
  return info
}
