import type {Frame} from './model.ts'
import {havens,goal,pearlGoal,source} from '../domain/homeward.ts'

type View=Frame['model']
export type Shot='red'|'green'|'lamps'|'storm'|'fleet'|'stage'|'anchor'|'sail'|'road'|'fork'|'password'|'signal'|'tide'|'lock'|'clue'|'home'|'shoal'|'reunion'
type Line=[Shot,string,string,string,string,string]
export type Chapter={key:string;part:number;manual?:boolean;at:number}
const intro:Line[]=[
  ['red','小星','最后一班船','我叫小星。红旗客船载我们回家。','妈妈在第四座灯塔下等我。','看看旁边的油艇'],
  ['green','油船长','为什么有两艘船？','客船坐满了，油桶装不下。','我的绿星油艇给岸边的小灯送油。','听见风声了吗'],
  ['storm','禾禾','桥要塌了！','暴风吹灭四座灯塔，又扯断了桥绳！','巨蟹用树根撑着桥。两艘船都停了。','看看桥下'],
  ['lamps','禾禾','四座塔都熄了','队长，带我们修桥，送小星回家吧！','每点亮一座塔，客船就能再走一程。','听，桥下有声音'],
  ['signal','禾禾','雾怪抓住了小蟹','小蟹还抓着桥绳！紫条是雾怪的力气。','出招打跑雾怪，抛圈接小蟹上船！','怎么让灯亮'],
  ['signal','小星','小蟹在雾里！','灯上的题是暗号。答对，亮两团火。','两团火出两招。攒满闪电，放大招！','让伙伴来帮忙']
]
function bridge(m:View):Line[]{
  if(m.index===0)return [
    ['signal','小星','先救桥下的小蟹','暴风吹灭四座灯塔，妈妈还在等我回家。','答对出两招，救出小蟹一起修桥！','去救小蟹']
  ]
  if(m.index===5)return [
    ['anchor','禾禾','巨蟹快撑不住了','先让锚撑住桥，替巨蟹接力。','客船坐满了。油桶在绿星艇上。','看看桥下'],
    ['fleet','油船长','先让船走','桥一放就堵住水路。塔里有存油。','把油艇也拖过去，还能点亮岸灯。','去接过桥绳']
  ]
  if(m.index===1&&m.owned)return [['clue','小星','小蟹来帮忙啦','大浪卷走了绳头。','挡住浪，小蟹就能夹住绳头。','去接绳头']]
  const tasks:Line[]=[
    ['clue','禾禾','短桥也断了','去大吊桥得先过这座短桥。','大浪把绳头卷走了，小蟹够不到！','去接绳头'],
    ['clue','小星','少了一枚铜扣','没有铜扣，绳子就挂不上大桥。','那片叶子下面在闪光！','掀开叶子看看'],
    ['clue','禾禾','还差另一头','铜扣有了，绳子的另一头却沉了。','泡盔獭在水下吐泡泡，标出了位置。','去泡泡那里'],
    ['clue','油船长','客船动了！','绳子接上了，可锚还没扣紧。','船长又要开船了！快敲停船钟。','赶到钟楼']
  ]
  return [tasks[m.index-1]]
}

function coast(m:View):Line[]{
  const a=m.area,i=m.index,from:Line[]=[]
  if(!i){
    if(a===1){
      const both=m.docking?.route==='escort'
      from.push(['home','小星','给妈妈寄封信',!m.docking?'客船过桥了，我们到了镜潮湾。':both?'送来的油点亮岸灯，客船过了桥。':'油艇在左岸避风。塔里的存油点亮了灯。','每个码头都有小艇。这里的绿星艇送信。','找回吹散的信'])
    }else if(a===2){
      from.push(['home','小星','炉火岬结冰了',m.fleet['2-6']===2?'家书送到了，妈妈知道我平安。':'邮船在避风，信由我亲手带回家。','灯塔螺护住了火种。快点燃窑火化冰！','去找火种'])
    }else{
      from.push(['home','澄澄','最后一段路','窑火化开了冰，客船到了星帆屿。','风吹碎了星图。拼好它就能回家！','找回航线'])
    }
  }
  if(m.boss){
    const bosses:Line[]=[
      ['stage','风岚','是谁托住了航标','飞鳐一直替我们举着歪倒的航标。','雾散一半，才看得见水里的镜子。','找回灯的倒影'],
      ['stage','陶伯','把余火送进窑里','灯塔螺的船灯里，藏着最后一粒火星！','雾散一半，照着炉口添火化冰。','接过余火'],
      ['stage','小星','妈妈就在对岸','长须鲸的歌声让前三座塔一起发光。','雾散一半就能看清星图，接上回家的路！','把四座塔连起来']
    ]
    from.push(bosses[a-1])
  }else{
    const why:Line[]=[
      ['password','风岚','把光送给邮船','先选招，答对暗号就出手。','跟着亮起的招式送两次光，邮船就跟上。','去找散落的信'],
      ['signal','陶伯',m.route?.armored?'厚冰冻住了小艇':'小艇被薄冰困住了',m.route?.armored?'轻击两次生火，再用大招破冰。':'轻击生火，再用守击护住小艇。','雾散了客船能走，冰破了小艇能送火。','去开路'],
      ['signal','澄澄','看风向','顺风出两招，送航图的小艇就跟上。','也可沿岸点灯，再轻击引它靠岸。','选一条航线']
    ]
    if(m.route&&(!i||a===2&&i===1))from.push(why[a-1])
    // Continue the previous discovery instead of repeating a tutorial at every stop.
    else if(i){
      const next:Line[][]=[
        [
          ['clue','小星','那条线通向哪儿','雨点鳍帮我们找到了岸边的线。','是绑信袋的麻线！潮水又要把它卷走了。','追上这条线'],
          ['clue','风岚','船桨上的记号','退潮露出的旧船桨上刻着绿星。','邮差一定来过这里。看看线缠住了什么。','去找信袋'],
          ['clue','小星','少了我的那一封','信袋找到了，可里面没有我的信！','瞧，水面上漂着一张纸，越转越快。','去追那张纸'],
          ['clue','小星','星星邮戳','捞到啦！我的信上也有一颗星。','地址被海水泡花了。谁还认得这枚邮戳？','问问老邮差']
        ],
        [
          ['clue','陶伯','冰里有响声','灯芯找到了。得把它送进窑里去。','窑门被冰封住了。','赶去开门'],
          ['clue','陶伯','门开了一条缝','炭球羊顶开窑门，黑烟直往外冒。','先让炉口通气，灯芯才能烧起来。','看看谁被困住了'],
          ['clue','小星','灯芯点不着','烟散了。火星一闪就灭，炉子里没有风。','上次帮我们守铜扣的朋友有把叶子扇！','找芽绒鼠帮忙'],
          ['clue','陶伯','还差一盏引火灯','炉子通风了。灯塔螺护着余火赶来。','可它的船在雾中迷路了。','去给它带路']
        ],
        [
          ['clue','小星','松果里的碎片','第一角上有一截彩线，另一头飞上天了。','那只纸鸢上也有同样的颜色！','抬头找线'],
          ['clue','澄澄','图上没有路','彩线指着北星，可图上怎么只有小孔？','让月光穿过小孔，试试能照出什么。','谁会借月光'],
          ['clue','小星','航线出现了','月光穿过小孔，银线正指着我家。','糟了！浪把星图从船头掀起来了！','快护住星图'],
          ['clue','小星','在家门口迷了路','星图缝好了。最后一座塔还黑着。','我认得妈妈窗前的小灯。找找那扇窗！','去看最后一座塔']
        ]
      ]
      from.push(next[a-1][i-1])
    }
  }
  return from
}
export function departure(m:View):Line[]{
  if(m.job||!m.isVoyage)return []
  return m.area?coast(m):bridge(m)
}
function turningPoint(m:View,key:string):Line[]{
  if(key==='fork')return [
    ['fork','油船长','先送客船，还是一起走？','抢渡要满蓄力，油艇留在左岸避风。','护送要挡住大浪，油艇过岸能点亮岸灯。','去选航线']
  ]
  if(key==='road')return [['sail','小星','轮到岸上的人了',m.reef?.current?.route==='fast'?'客船过去了，油艇在左岸安全避风。':'我们拉着油艇过来了，岸灯也有油了！','桥下清空了。转动两边的绞盘放下桥。','让大家过桥']]
  if(key==='lock'){
    const why:Line[]=[
      ['lock','风岚','水面露出三面镜',m.sea?.boats===2?'邮船带着家书出发了！':m.sea?.carried?'小星抱紧了家书。':'小星的家书，交给谁带回家？',m.sea?.available?'选好谁带信，再照着倒影点灯。':'照着倒影，点亮一样的图案。',m.sea?.available?'给妈妈送信':'去照镜子'],
      ['lock','陶伯','别让火漏出去','从船灯接火，炉口缺几团就填进几团。','补好三处，接着清雾把火送进窑里。','看炉口的空格'],
      ['lock','澄澄','星图在指路','船停在哪个图案，就点下面相同的图案。','四座塔连起来，再清掉最后的雾。','跟着船走']
    ]
    return [why[m.area-1]]
  }
  return []
}

export function offshore(m:View,i:number):Line[]{
  const first=!Object.keys(m.homeward.ports).length,lines:Line[]=[]
  if(first)lines.push(['tide','禾禾','外海的求救声',m.total===24?'小星到家了，可外海还有四艘船被困。':'第一座塔亮后，我们听见外海的求救。','逆潮卷起晶石，缠住了船上的三根绳。','出海解绳'])
  const boss=i===4||i===10
  const text=[
    '用榕根锤敲珍珠，回弹能替你挡浪。','照着浪头迎击，给渡船让出航道。','厚冰封住了绳扣，先敲开晶石。','风向在变，跟住浪头保护小船。',
    '吞潮鳐掀起两波浪，每波解三根绳！',
    m.homeward.ports[4]?.best?'吞潮鳐退了，海底还在打旋。':'金色船队找到了通向风眼的暗流。',
    '月影把浪分成两道，认准浪头。','碎冰压住了绳子，先护住小船。','借风换个落点，别让浪打中小船。','水面有倒影，盯住真正的浪头。','逆潮从风眼涌出，得撑过两波浪。'
  ]
  lines.push(['tide','禾禾',havens[i],text[i],boss?i===4?'第二波，打断拖船绳，借船挡浪！':'每波解三根绳。第二波看盾牌，躲进风眼！':'敲碎三颗晶石就能解绳。拦住浪才安全。','看看浪头'])
  if(first){
    const pearls=pearlGoal(source(i,0,33))
    lines.push(['tide','禾禾','先救船，再争星','浪撞船才掉心。救船一星，满心再加一星。',
      goal(i)+' 招内'+(pearls?'捞齐 '+pearls+' 颗珍珠，':'')+'救出船，再得一星。','去救船'])
  }
  return lines
}
// Use the same conditions as the boarding screen. Story replay, route choices,
// optional support and repeat races must never select a crew or a lane.
export function directDeparture(m:View){
  if(cue(m)!=='start'||m.skyPort||m.area===3||m.reef?.target||m.reef?.pattern&&m.all)return false
  return !m.guest||m.stage.node==='1-2'&&m.guest.pet==='F04'
}
export function cue(m:View){
  if(m.job||!m.isVoyage||m.index!==m.cleared)return ''
  if(m.screen==='story')return 'start'
  if(m.screen!=='fight'||m.phase!=='choose'||m.task)return ''
  const r=m.reef
  if(r?.current&&r.done===1&&!r.current.route)return 'fork'
  if(r?.current&&r.done===2&&!r.current.gate)return 'road'
  if(m.area&&m.sea&&m.lighting&&!m.knots)return 'lock'
  return ''
}
export function sequenceFor(m:View,key:string):Line[]{
  if(key==='start')return departure(m)
  if(key==='harbor-lights'&&m.area===0&&m.docking){
    const both=m.docking.route==='escort'
    return [['shoal','禾禾','第一座塔亮了！','巨蟹松开了钳子。塔里的存油点亮了大灯。',
      both?'油艇也到了！送来的油照亮了浅滩。':'油艇留在左岸。浅滩的灯还得等等。','看看下一段路']]
  }
  if(key==='homecoming'&&m.area===3&&m.total===24){
    const letter=m.fleet['2-6']===2
    return [
      ['reunion','小星','妈妈，我回来了！',letter?'妈妈，你收到我从镜潮湾寄的信了吗？':'邮船躲风去了。这封信，我自己送来啦！','队长带我们点亮了四座塔！','听妈妈说'],
      ['reunion','妈妈','我一直在这里等你',letter?'早就收到啦！信上说，你要回家了。':'第一封信和小邮差一起到家了！',
        m.homeward.ports[10]?.best?'风眼也平静了。今晚一起数星星吧。':
        m.homeward.ports[4]?.best?'外海的船也回来了。远处还有一道旋涡。':
        [0,1,2,3].every(i=>m.homeward.ports[i]?.best)?'四艘船已脱困，港外却有大浪追来。':
        '你听，外海还有船在喊救命。让灯塔来带路！','看看四座灯塔']
    ]
  }
  if(key==='retell'){
    if(!m.area&&!m.index)return intro
    const then:Line=['fleet','小星','为什么有两艘船？','客船坐满了，红旗船送我们回家。',m.area?'每个港口另派绿星艇，负责运送'+['灯油','邮件','火种','航图'][m.area]+'。':'绿星油艇给岸灯送油。大塔里有存油。','回到这一站']
    return [intro[0],then,...departure(m)]
  }
  if(key.startsWith('sea-'))return offshore(m,Number(key.slice(4)))
  return turningPoint(m,key)
}
export function currentPage(u:Frame){
  const c=u.chapter
  if(!c||!['play','breakers','recap'].includes(u.panel))return
  const lines=sequenceFor(u.model,c.key)
  const beat=lines[c.part]
  if(beat)return {c,beat,count:lines.length}
}
