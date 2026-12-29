import {campaign,rankOf,stage,rules,family,home,question,type Skill} from './content.ts'
import type {Game} from './model.ts'
import type {Turn} from './records.ts'
import {resolve,type Fighter} from './battle.ts'
import {chain,type Loadout,type Style} from './tactics.ts'

// id, destination, title, opening dialogue, objective, ending, keepsake
const routes=[
  ['F01','1-3','风里的巢','叶帆上挂着一只雏鸟。风来时，替我护住它！','守击后立刻轻击','风小了。你听，树梢上也有一声啾。','绒叶风哨'],
  ['F02','1-4','听见回声','小獭潜进水洞。用两声轻响引它游回来。','连续轻击两次','它叼回一枚螺壳，里面藏着我们的回声。','浅湾海螺'],
  ['F03','1-5','迟到的钟','钟摆锈住了。让最后一艘船听见报时声吧。','发动一次大招','船上传来三声汽笛。我们赶上了！','铜羽时针'],
  ['F04','1-2','松动的木钉','桥板又松了。帮我敲一下，再撑住桥板。','轻击后立刻守击','小蟹把最后一颗钉子留在了你的掌心。','榕木桥钉'],
  ['F05','2-1','月亮的背面','浅滩困住了小鱼群。先帮我挡住浪头！','重击时用有效守击','一千片银鳞游过船底，拼出完整的月亮。','月光鱼鳞'],
  ['F06','2-3','一杯热茶','漂流的茶摊需要靠岸。请在大招前护住茶壶。','守击后立刻开大','第一杯送给你。壶嘴里冒出一只白云羊。','暖云茶盏'],
  ['F07','2-5','无字的信','这封信遇水褪色了。轻敲两次，再用风吹干。','连续两次轻击后开大','原来信纸上画着一条从你家到我家的路。','蒲绒信封'],
  ['F08','3-1','长夜换班','我守灯到天亮，能帮我挡下两次浪吗？','两次有效守击，中间换招','另一盏灯从水面升起。夜班结束了。','夜航灯罩'],
  ['F09','3-3','落在海里的星','我找不到北星了。用三种不同的光叫醒它。','轻击、守击、大招都用过','北星眨眼了！我把它标在你的手帐上。','墨蓝星笔'],
  ['F10','4-1','林间电报','松林那头还有人在等。短、长、短，回个信吧。','依次轻击、守击、轻击','山那边传来一样的节奏。大家都平安。','金色松果'],
  ['R1','1-6','护住末班渡船','吊桥下还有一条小艇。盯住巨蟹举钳的那一刻。','预告重击时有效守击一次','小艇贴着桥墩靠岸，孩子们向你挥手。','护桥灯'],
  ['R2','2-6','两岸引航','水中月影晃动。两位伙伴轮流照亮浅滩吧。','相邻回合由不同伙伴出手','邮船辨清真航线，信箱里多了张明信片。','双月灯'],
  ['R3','3-6','留火过冬','烟雾退到一半时，窑底才露出火种。为它留个大招。','后半程发动大招','灯火沿着屋檐一盏盏亮到海角。','余烬灯'],
  ['R4','4-6','星港接力','鲸背上有三道星纹。攒好能量，让三种光接起来。','轻、守各一次后紧接大招，轻守可交换','星纹连接，最后一条航路也亮起来了。','星纹灯'],
  ['T1','1-6','风暴值守','两道巨浪将至。看见重击再举盾。','两次重击时有效守击','桥没有动。灯火从风暴深处平安回来。','榕桥星章'],
  ['T2','2-6','重叠的航线','镜塔映出两条假航线。交替掌舵，再用大招照亮出口。','换手出招两次，至少开大一次','两道倒影合在一起，照见了真实的帆。','望月星章'],
  ['T3','3-6','双炉齐鸣','主炉和副炉必须都点着。别把大招全留在前半程。','两次大招，至少一次在后半程','陶伯打开窑门，一整排灯盏映出海色。','窑火星章'],
  ['T4','4-6','黎明领航','回到我们最初出海的地方。再为两队归船连起星图。','两次连星，轻守各一次后紧接大招','最后两艘帆船追上晨光，向你升起星帆。','归航星章']
] as const
export const missions=routes.map(([id,node,title,story,goal,end,prize])=>({
  id,node,title,story,goal,end,prize,pet:id[0]==='F'?String(id):'',elite:id[0]==='T',
  fog:id[0]==='F'?92:(id[0]==='T'?[132,144,154,178]:[80,96,106,120])[home(node)]
}))
export type Mission=typeof missions[number]
export const mission=(id?:string)=>missions.find(m=>m.id===id)
export type Proof={id:string;node:string;rank:number;limit:number;party:string[];turns:Turn[];training:Loadout;startFog:number;balance:5}
export interface Rescue{
  prizes:Record<string,Proof>
  styles:Record<string,Style>
}
export function unlocked(s:Game,m:Mission){
  const g=s.growth
  if(m.pet&&!g.families[m.pet])return '先结伴 · '+family(m.pet).forms[0]
  if(!g.clears.includes(m.node))return '先完成 '+m.node+' '+stage(m.node).name
  if(m.elite&&g.clears.length!==campaign.length)return '点亮四座灯塔后开放'
  if(m.elite&&!s.voyage?.rescue?.prizes['R'+m.id[1]])return '先完成本岛灯塔救援'
  if(m.id[1]==='2'&&!m.pet&&g.squad.length<2)return '请先再邀请一位伙伴'
  return ''
}
export function team(s:Game,m?:Mission){
  const squad=s.growth.squad
  return m?.pet?[m.pet]:squad.slice()
}
export function loadout(s:Game,party:string[]){
  const result:Loadout={},r=s.voyage?.rescue
  for(const k of party)if(r?.prizes[k])result[k]={style:r.styles[k]??'signature',level:s.growth.families[k]}
  return result
}
function measures(m:Mission,turns:Turn[]){
  const moves=turns.map(t=>({light:'L',guard:'G',burst:'B'})[t.skill]).join('')
  const shield=turns.filter((t,i)=>t.skill==='guard'&&turns[i-1]?.skill!=='guard')
  const heavy=shield.filter(t=>t.incoming>=8).length
  const swaps=turns.filter((t,i)=>i>0&&t.active!==turns[i-1].active).length
  const bursts=turns.filter(t=>t.skill==='burst').length
  const late=turns.some((t,i)=>t.skill==='burst'&&i>0&&turns[i-1].fog*2<=m.fog)
  const combos=turns.filter((t,i)=>t.skill==='burst'&&chain(turns.slice(0,i))).length
  return {moves,shield,heavy,swaps,bursts,late,combos}
}
export function nextTactic(m:Mission,turns:Turn[]){
  const {heavy,swaps,bursts,late,combos}=measures(m,turns)
  switch(m.id){
    case 'T1':return heavy<2?'挡重击 '+heavy+'/2':''
    case 'T2':return swaps<2?'换位 '+swaps+'/2':!bursts?'再开大招':''
    case 'T3':return bursts<2?'大招 '+bursts+'/2':!late?'后半程开大':''
    case 'T4':return combos<2?'连星 '+combos+'/2':''
    default:return ''
  }
}
export function goalMet(m:Mission,turns:Turn[]){
  if(m.elite)return turns.filter(t=>t.independent).length>=2&&!nextTactic(m,turns)
  const {moves,shield,heavy,swaps,bursts,late,combos}=measures(m,turns)
  switch(m.id){
    case 'F01':return moves.includes('GL')
    case 'F02':return moves.includes('LL')
    case 'F03':return bursts>0
    case 'F04':return moves.includes('LG')
    case 'F05':case 'R1':return heavy>0
    case 'F06':return moves.includes('GB')
    case 'F07':return moves.includes('LLB')
    case 'F08':return shield.length>=2
    case 'F09':return moves.includes('L')&&!!shield.length&&bursts>0
    case 'F10':return moves.includes('LGL')
    case 'R2':return swaps>0
    case 'R3':return late
    case 'R4':return combos>0
    default:return false
  }
}

export const paired=(a:{id:string})=>a.id.endsWith('/pair14')||a.id.endsWith('/sea15')
export const echoReady=(a:Game['activity'])=>paired(a)&&(a.sea?.sync===71?a.roundsDone>0&&a.roundsDone<4:a.roundsDone%2===1)
export const taskHP=(rank:number)=>rules.startHp+rules.hpGain*(rank-1)+18
export function award(s:Game){
  const a=s.activity,t=s.voyage!,m=mission(a.mission)
  if(!m||!goalMet(m,a.turns!))return
  const book:Rescue=t.rescue??={prizes:{},styles:{}}
  if(book.prizes[m.id])return
  const {id,node,rank,limit,party}=a
  book.prizes[m.id]={id,node,rank,limit,party,training:a.training!,turns:a.turns!,startFog:m.fog,balance:5}
  a.keepsake=true
}
type Run=Pick<Game['activity'],'id'|'rank'|'limit'|'party'|'turns'|'node'|'training'|'startFog'|'balance'>
// Keep old pair14 battles replayable. In a new errand, the skill sequence
// determines completion. The final forecast still matters to the tide rescue.
export function errand(a:{id:string}){
  const code=a.id.match(/\/work32\/(F\d\d)\/pair14$/)?.[1]
  return code?mission(code):undefined
}
function validWork(a:{id:string},m?:Mission){
  if(!a.id.includes('/work32'))return true
  return !!m?.pet&&errand(a)===m&&a.id.split('/work32').length===2
}
export function playTurn(a:Run,f:Fighter,skill:Skill,incoming:number,steps:Turn[]){
  const state=resolve(f,skill,incoming,stage(a.node).element,{...a,fog:f.fog,energy:f.energy,turns:steps})
  const job=errand(a)
  if(job){
    const done=goalMet(job,[...steps,{...state,active:f.active,skill,incoming}])
    state.fog=done?0:job.fog
    if(done)state.health=f.health
  }
  return {state,forecast:state.fog||job?incoming:0}
}
export const plans:Readonly<Record<string,string>>={F01:'GL',F02:'LL',F03:'LLB',F04:'LG',F05:'LG',F06:'LLGB',F07:'LLB',F08:'GLG',F09:'GLLB',F10:'LGL'}
export function workPlan(m:Mission,steps:Turn[],energy:number,incoming:number){
  const {moves,shield}=measures(m,steps)
  const ready=energy===rules.burstEnergy,done=goalMet(m,steps),tired=moves.endsWith('G')
  const path=plans[m.id]
  let at=0
  for(let i=1;i<=path.length;i++)if(moves.endsWith(path.slice(0,i)))at=i
  if(m.id==='F05')at=incoming>=8&&!tired?1:0
  if(m.id==='F08')at=shield.length?tired?1:2:0
  if(m.id==='F03')at=energy
  if(m.id==='F06')at=ready&&tired?3:energy
  if(m.id==='F09')at=!shield.length?0:!moves.includes('L')?1:!ready?2:3
  if(done)at=path.length
  const lights=m.id==='F09'?Number(!!shield.length)+Number(moves.includes('L'))+Number(moves.includes('B')):undefined
  return {path,at,tired,next:path[at]??'',done,lights}
}
export function replay(a:Run){
  const d=stage(a.node),played=a.turns!
  let state={health:a.limit,fog:a.startFog??d.initialFog,roundsDone:0,energy:0}
  for(const step of played){
    if(step.skill==='burst'&&state.energy<rules.burstEnergy)return
    if(!state.health||!state.fog||!a.party.includes(step.active)||!['light','guard','burst'].includes(step.skill))return
    const incoming=d.intent[state.roundsDone%d.intent.length]
    const move=playTurn(a,{...state,limit:a.limit,rank:a.rank,active:step.active},step.skill,incoming,played.slice(0,state.roundsDone))
    state=move.state
    if(step.fog!==state.fog||step.health!==state.health||step.incoming!==move.forecast)return
  }
  return state
}
function checkPerks(s:Game,a:Run){
  if(a.balance!==5)return !a.training&&!a.startFog
  if(!a.training)return false
  return Object.entries(a.training).every(([id,t])=>a.party.includes(id)&&s.voyage?.rescue?.prizes[id]&&
    [1,2,3].includes(t.level)&&t.level<=s.growth.families[id]&&['signature','support'].includes(t.style))
}
export function validRescue(s:Game){
  const t=s.voyage!,r=t.rescue,a=s.activity,m=mission(a.mission)
  if(!validWork(a,m))return false
  if((!a.mission&&a.id.endsWith('/pair14'))||echoReady(a)&&a.issued?.skill||
    !a.mission&&!a.sea&&a.turns?.some(t=>t.echo!==undefined))return false
  if(!a.mission&&!r)return !a.keepsake&&a.mission===undefined&&!a.startFog&&checkPerks(s,a)
  const records=new Map(s.study.history.map(h=>[h.issue,h]))
  const used=new Set<number>()
  function firstAnswers(run:Run){
    const dual=paired(run)
    let last=0
    for(const [n,z] of run.turns!.entries()){
      const {issue,item,independent}=z
      if(dual&&n%2){
        if(z.echo!==true||issue!==undefined||item!==undefined||independent!==undefined)return false
        continue
      }
      if(z.echo!==undefined)return false
      if(typeof issue!=='number'||!Number.isSafeInteger(issue)||issue<=last||issue>=s.nextIssue||
        used.has(issue)||!item||typeof independent!=='boolean')return false
      last=issue
      used.add(issue)
      const row=records.get(issue),q=question(item)
      if(!q)return false
      // A withdrawn answer can be removed from study history without revoking an earned keepsake.
      if(!row&&s.withdrawn?.[item]===q.revision)continue
      if(!row||dual&&row.battleRun!==run.id||row.id!==item||!row.done||row.kind==='invite'||(row.first==='right')!==independent)return false
    }
    return true
  }
  if(!checkPerks(s,a)||a.balance!==5&&a.mission!==undefined)return false
  if(a.mission!==undefined){
    if(!m||unlocked(s,m)||m.node!==a.node||m.fog!==a.startFog||a.limit!==taskHP(a.rank)||
      a.joined||a.reward||a.phase==='invite'||m.pet&&(m.pet!==a.party[0]||a.party.length!==1))return false
    const proof=r?.prizes[m.id]
    if(a.keepsake){
      if(!a.outcome||proof?.id!==a.id||JSON.stringify(proof.turns)!==JSON.stringify(a.turns)||!goalMet(m,a.turns!))return false
    }else if(!firstAnswers(a))return false
  }else if(a.startFog!==undefined||a.keepsake)return false
  if(a.balance===5&&!a.outcome&&(t.suspended||['story','fight'].includes(t.screen))&&
     JSON.stringify(a.training)!==JSON.stringify(loadout(s,a.party)))return false
  if(!r)return true
  for(const [id,key] of Object.entries(r.styles))if(!r.prizes[id]||!family(id)||!['signature','support'].includes(key))return false
  const seen=new Set<string>()
  for(const [id,b] of Object.entries(r.prizes)){
    const quest=mission(id)
    if(!quest||!validWork(b,quest)||unlocked(s,quest)||b.node!==quest.node||b.balance!==5||b.startFog!==quest.fog||
      !b.id.startsWith(s.profile+'/'+b.node+'/')||seen.has(b.id)||b.rank>rankOf(s.growth.xp)||b.rank<1||!Number.isInteger(b.rank)||
      b.limit!==taskHP(b.rank)||!Array.isArray(b.turns)||!Array.isArray(b.party)||!b.party.length||b.party.length>rules.maxTeam||
      new Set(b.party).size!==b.party.length||b.party.some(k=>!s.growth.families[k])||
      quest.pet&&(quest.pet!==b.party[0]||b.party.length!==1||b.training[quest.pet])||!checkPerks(s,b)||
      !goalMet(quest,b.turns)||replay(b)?.fog!==0)return false
    if(!firstAnswers(b))return false
    seen.add(b.id)
  }
  return true
}
