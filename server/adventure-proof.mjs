import {trail,goldGoal} from '../src/domain/cove.ts'
import {campaign,rankOf,maxForm,rules} from '../src/domain/content.ts'
import {lowFog} from '../src/domain/battle.ts'
import {replay} from '../src/domain/rescue.ts'
import {strike,touch,exposed,tide} from '../src/domain/reef.ts'
import {passage,possible} from '../src/domain/seas.ts'
import {marks,pathOK,lockOrder} from '../src/domain/achievements.ts'
import {codeOf,board,stars} from '../src/domain/homeward.ts'
import {validSky,starOf} from '../src/domain/encounter.ts'
import {validPower} from '../src/domain/partnerLevel.ts'
import {debutId} from '../src/domain/debut.ts'
import {twinRun} from '../src/domain/twins.ts'
import {current} from '../src/domain/shoals.ts'
import {trails} from '../src/domain/trails.ts'

const int=(v,hi,lo=0)=>Number.isSafeInteger(v)&&v>=lo&&v<=hi
const shape=(o,keys)=>o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).every(k=>keys.includes(k))
const family=n=>'F'+String(n+1).padStart(2,'0')
const xp=(known,through=-1)=>campaign.reduce((n,d,j)=>n+(j<=through||known['R'+j]?d.xp:0),0)
const modes=['light','burst','guard']
const forms=(o,party)=>shape(o,party)&&party.every(k=>int(o[k],3,1))
const suffixOK=/^(?:\/pets12)?(?:\/(?:buoy15|dawn15|root|wake15|c13|night14-\d{1,10}|goal-[AB]-(?:fast|escort)|r11-(?:shore|[AB])|wake24|link22|coast|sea1[45]))*$/

// Parse only closed, bounded replay records. No lesson payload or action from the old network games.
function shore(p,known,result){
  const [,i,rank,limit,suffix,party,r,sea,training,keys,join,rows]=p
  if(typeof suffix!=='string'||suffix.length>128)return false
  const helper=debutId(suffix)
  const plain=helper&&suffix.startsWith('/pal52-'+helper+'/')?suffix.slice(('/pal52-'+helper).length):suffix
  const winch=i===5&&r?.pattern==='A'&&r.relay===13&&r.root===undefined&&r.moor===undefined&&
    r.target===undefined&&r.night===undefined&&/^\/(?:pets12\/)?winch51\/c13\/r11-A$/.test(plain)
  if(p.length!==12||!int(i,23)||(!winch&&!suffixOK.test(plain))||
    !int(rank,rules.rankCap,1)||!int(limit,10000,1)||!rules.failureBonus.includes(limit-rules.startHp-rules.hpGain*(rank-1))||
    !Array.isArray(party)||!int(party.length,3,1)||new Set(party).size!==party.length||
    !party.every(k=>typeof k==='string'&&/^F(0[1-9]|10)$/.test(k))||!shape(training,party)||
    !Object.values(training).every(t=>shape(t,['style','level'])&&int(t.level,3,1)&&['signature','support'].includes(t.style))||
    !int(join,1)||!Array.isArray(rows)||!int(rows.length,128,1))return false
  const d=campaign[i],boss=i%6===5,area=Math.floor(i/6)
  // A starter alone is not a recruit. Assistance can only precede the first clear,
  // on the current story rules, after a station that offers the helper.
  if(helper){
    const expected=!area?boss?'/pets12/winch51/c13/r11-A':'/pets12/buoy15/r11-shore':
      '/pets12'+(boss?'':'/wake24')+'/link22'+(area===3&&sea?.coast?'/coast':'')+'/sea15'
    if(plain!==expected||!campaign.some((n,j)=>j<i&&(n.invite||j===0)&&n.family===helper))return false
  }
  const a={id:'s/'+d.node+'/1'+suffix,node:d.node,rank,limit,party,training,balance:5,turns:[],phase:'choose',
    energy:0,health:limit,fog:d.initialFog,roundsDone:0,active:party[0]}
  if(keys!==(boss&&area?lockOrder(area,!!sea?.coast):''))return false
  if(!area){
    if(sea!==null||!shape(r,['wing','forms','power','sky','sync','crew','hunt','edition','start','pattern','moor','relay','root','night','target'])||
      r.hunt!==undefined&&(r.hunt!==true||i!==0||plain!=='/pets12/dawn15/r11-shore')||r.start!==1||!forms(r.forms,party)||r.edition!==11||!suffix.endsWith('/r11-'+(r.pattern??'shore'))||
      (boss?!['A','B'].includes(r.pattern):r.pattern!==undefined)||
      r.moor!==undefined&&!int(r.moor,rows.length)||r.night!==undefined&&!int(r.night,1e9)||
      r.relay!==undefined&&r.relay!==13||r.root!==undefined&&r.root!==true||
      r.target!==undefined&&!['fast','escort'].includes(r.target))return false
    a.reef={...r,bulbs:[]}
    if(r.pattern)a.fog=3
  }else{
    if(r!==null||!shape(sea,['wing','power','sky','sync','crew','link','coast','signal','carry','forms'])||
      sea.forms!==undefined&&!forms(sea.forms,party))return false
    a.sea=sea
  }
  const wing=(a.reef??a.sea)?.wing
  if(wing!==undefined){
    if(!boss||!shape(wing,['art','id','level'])||!int(wing.id,4,1)||!int(wing.level,3,1)||!['ward','bolt'].includes(wing.art))return false
    if(![2,3,4].some(j=>known['R'+(6*(wing.id-1)+j)]))return null
  }
  if(!validPower(a)||!validSky(a))return false
  for(const z of rows){
    if(!Array.isArray(z)||z.length!==8)return false
    const [f,m,incoming,health,fog,key,act,surge]=z,active=family(f),skill=modes[m]
    if(!int(f,9)||!int(m,2)||!int(surge,1)||!party.includes(active)||!int(incoming,10000)||
      !int(health,limit,1)||!int(fog,10000)||typeof key!=='string'||typeof act!=='string')return false
    if(area){
      if(key||act||surge)return false
      a.turns.push({active,skill,incoming,health,fog})
    }else{
      if(!a.fog||exposed(a)||m===1&&a.energy!==2)return false
      a.active=active
      strike(a,skill,!!surge)
      if(act&&!touch(a,key,act))return false
      const t=a.turns.at(-1)
      if((t.exposed||'')!==key||(t.secured||'')!==act||t.health!==health||t.fog!==fog||t.incoming!==incoming)return false
    }
  }
  if(area&&!possible(a))return false
  const end=area?replay(a):a
  if(!end?.health||(join?!d.invite||!lowFog(end.fog,d.initialFog):end.fog!==0)||
    !area&&(exposed(a)||tide(a).object||boss&&a.turns.at(-1).exposed!=='bridge'))return false
  if(area&&passage(a).boats===2)result['A'+area]=1
  // A completed tower also certifies its own island. Previous islands still need their seal.
  const need=boss?i-6:i-1
  const companion=starOf(a)
  if(companion&&![2,3,4].some(j=>known['R'+(6*(companion-1)+j)]))return null
  if(!validPower(a,campaign.filter((_,j)=>known['R'+j]).length))return null
  if(helper&&!known['P'+codeOf(helper)]||need>=0&&!known['R'+need]||rank>rankOf(xp(known,boss?23:-1))||
    !party.every(k=>known['P'+codeOf(k)]||boss&&rank>1&&campaign.some((n,j)=>j<i&&n.invite&&n.family===k)))return null
  return true
}

// false = bad evidence. null = valid shape awaiting another milestone, e.g. a different device.
export function judge(p,past,known){
  try{
    if(!Array.isArray(p)||!int(p[1],23))return false
    const [kind,i,x,y,z]=p
    let ok=false
    const extra={}
    switch(kind){
      case 'shore':ok=shore(p,known,extra);break
      case 'pet':{
        if(p.length!==4||!int(i,9)||!int(x,3,1)||!int(y,23,-1)||
          (y===-1?i>=3:!campaign[y].invite&&y!==0||campaign[y].family!==family(i)))return false
        ok=(y===-1||known['R'+y])&&x<=maxForm(xp(known))?true:null
        break
      }
      case 'coat':{
        if(!i){
          if(p.length!==5||!int(x,1e9,1)||!int(y,2)||z!==1+(x%3+y+1)%3)return false
          ok=known.P3&&known['P'+y]&&known['R'+[1,2,4][z-1]]?true:null
        }else{
          const t=trails[i-1]
          if(!t||p.length!==3||x!==t.path)return false
          ok=known['P'+codeOf(t.family)]&&known['A'+i]?true:null
        }
        break
      }
      case 'bond':
        if(p.length!==4||!int(i,2)||!pathOK(i,x,y))return false
        ok=known[['R18','R28','R34'][i]]?true:null
        break
      case 'chart':
        if(past||p.length!==3||!int(i,11)||typeof x!=='string'||!/^[A-E]{1,16}$/.test(x)||!twinRun(i,x)?.win)return false
        ok=known['R'+(6*Math.floor(i/3))]?true:null
        break
      case 'net':
        if(past||p.length!==5||!int(i,1)||!int(x,2502)||!int(y,1e9)||
          z!==[0,1,2].map(j=>current(i,x,y,j).lane).join(''))return false
        ok=known['R'+(25+i*2)]?true:null
        break
      case 'port':{
        if(!int(i,10)||!int(y,1)||!shape(x,['wing','pair','aid','friend','edition','log']))return false
        const shortcut=i===5&&p.length===5&&Array.isArray(z)&&z.length===3&&z.every((runs,k)=>
          Array.isArray(runs)&&runs.length===6&&runs.every((path,j)=>typeof path==='string'&&/^[012]{6}$/.test(path)&&
            trail(k,j,path).win&&trail(k,j,path).strokes<=goldGoal(k,j)))
        if(p.length!==4&&!shortcut)return false
        const b=board(i,x)
        if(!b?.won)return false
        if(i<4?!known['R'+(5+i*6)]:i===4?![24,25,26,27].every(n=>known['R'+n]):shortcut?!known.R5:!known['R'+(i+23)])return null
        if(x.wing&&![2,3,4].some(j=>known['R'+(6*(x.wing.id-1)+j)]))return null
        if(x.aid&1&&!known.R25||x.aid&2&&!known.R27)return null
        if(x.friend&&!known['B'+(x.friend-1)]||x.pair&&(!known['P'+x.pair.lead]||!known['P'+x.pair.mate]))return null
        for(let j=0;j<x.log.length;j+=3)if(!known['P'+x.log[j]])return null
        if(y&&!past&&i>=5&&![5,6,7,8,9,10].every(k=>known['T'+k]===3))return null
        extra['T'+i]=stars(b)
        ok=true
        break
      }
    }
    if(ok!==true)return ok
    return {...marks(p,past),...extra}
  }catch{return false}
}
