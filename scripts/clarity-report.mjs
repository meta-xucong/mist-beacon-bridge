// Run after the baseline, the final 320 px checkpoint suite and the full touch trip.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import sharp from 'sharp'
import {questions,gates,series} from './clarity-score.mjs'

const patch=process.argv.includes('--v0381')
const version=patch?'V0.38.1':'V0.38'
const rounds=JSON.parse(readFileSync('docs/下一阶段/'+version+'-评分记录.json','utf8'))
const results=series(rounds)
const pairs=patch?[
  ['01','巨蟹托着什么','S04','铜环被放大到桥外，桥板和钳子之间看不见受力点。','把目光放在两块桥板的上端。两支树根从巨蟹两边托住板头，中间的绳子还松着。','scene-1-6-0'],
  ['02','扣锚后谁撑桥','S04','只剩两艘船和一根绳，刚才那座桥消失了。','同一个机位看见铜扣合上、绳索绷紧、巨蟹退到右岸。桥仍然抬着，船才有路。','fork'],
  ['03','读档后的桥','S04','桥板还抬着，看不到刚装好的锚。','退出再回来，沿两座桥塔上方的弧架看。中间的铜扣拉住两侧的绳，船从下面过。','held-again'],
  ['04','哪盏灯要进窑','S07','挂在船头的是一盏普通青灯。','没挂旗的帆船上，铜框红穗的灯里还有小火。看看下一幕它停在哪里。','scene-3-5-0'],
  ['05','从船头到炉口','S07','旧画面只见螺、窑门和两艘过关船。','左边是空灯架，沿弧线看过去，灯已停在右边的窑门上。下方的螺把灯送到了。','scene-3-6-0'],
  ['06','漏接小艇也能点炉','S07','炉门左边的图案和绿旗艇的火光容易混淆。','船灯已经在门边，绿旗艇仍在水里。接不接到额外的艇，不影响点炉。','ready-3-6'],
  ['07','二、一、三怎么填','S07','三盏吊灯的外形一样。','炉口从左到右分别留了两个、一个和三个孔。第一个炉口下有金色指针。','lock-3-6'],
  ['08','添火后还差哪一处','S07','点了两盏灯，哪一盏还要几团火得看下方。','上一处已亮，指针移到三个空孔下。三个炉口都离开了螺壳的光束。','kiln-2'],
  ['09','灯熄了，浪在哪','G10','左边的减号来自上一次攻击，读档仍挂着。','这一手没有避风盾。浪指着中间，另两列的心形图标提示风险。','sea-10-late'],
  ['10','点灯后看哪三格','G10','上回合的数字和预报线压在盾边，本次的每一列伤害难对应。','白色尖角夹住主目标，斜线标出波及的两处。逐列对照下方的 3＋1＋1。','wind3']
]:[
  ['01','第一战，谁需要救','S03','出发页只见托桥的巨蟹。','小蟹抓着短绳困在雾里。救出它，绳子跟到下一幕。','ready-1-1'],
  ['02','短桥断在哪里','S02','短桥和主桥用同一张图。','小蟹递绳，短桥平伸，两段绳头隔水相对。主桥的桥板仍竖起。','scene-1-2-0'],
  ['03','第三次出手挡大浪','G03','出发图把轻击画成最后一步。','轻击两次，大浪到时举盾，捞出泡泡里的绳头。','ready-1-4'],
  ['04','敲响停船钟','G03','钟藏在角色背后，出发图没有大招。','挡浪攒满两格，敲钟前客船开始动。下一站再扣锚。','ready-1-5'],
  ['05','镜湾起手会换边','G05','第二站仍画轻击，实际先守击。','盾、书、轻击依次出现。一支桨对应一次出手。','ready-2-2'],
  ['06','哪封信丢了','S06','重复月亮背景，信袋和掉落的信都在对白里。','普通信有爱心封印，小星的星星信被旋涡带走。','scene-2-4-0'],
  ['07','为什么要通风','S07','冰锥无法解释烟从哪里来。','冰封的窑门打开后，浓烟挡住炉口。下一站接上扇风。','scene-3-3-0'],
  ['08','从哪一头读星图','G07','沿岸路线在剧情里仍从左读。','船、起点和箭头沿用解谜盘的位置，从右侧的星起航。','plot-4-6'],
  ['09','先护图，再见到家','S08','看不到缝好的星图与妈妈的窗口。','缝线在左，妈妈的窗灯在右。家到了，最后一座塔还没亮。','scene-4-5-0'],
  ['10','锤子敲哪里','S10','示意晶石的形状与战场不同。','真实的珍珠、锤子和浪头同框。回弹箭头从珠子指回浪头。','talk-0-0-1'],
  ['11','谁在拖走小船','S10','两波的图与普通港相同。','吞潮鳐拖着小船。沿绳找到晶石，敲断后船反撞浪头。','talk-4-0-0'],
  ['12','绿盾保护哪一列','G10','波数和三条绳的进度难以分辨。','波数在标题，绳数在小船旁。看灯照到的绿盾，同时看满心、步数和取珠。','sea-10-1'],
  ['13','灯灭以后','G10','斜线太暗，容易继续点上一列。','灯上出现清楚的斜线，安全区撤回，冒险取珠会显示掉心。','sea-10-late'],
  ['14','补完火之后','G06','半条紫雾上出现勾，像是过关了。','完成标记跟着火走。雾条上只留消减方向，还能继续清雾。','fire-3',true],
  ['15','小蟹带来什么','S03','小蟹获救，绳头只在台词里。','胜利画面留住绳头，衔接下一关递绳。','after-1-1',true],
  ['16','护送之后做什么','G04','要读出下招挡浪。','护送卡上出现和战斗按钮相同的盾。抢渡卡仍然展示小艇留岸。','route-fork',true],
  ['17','待改 · 巨蟹何时松手','S04','扣锚前，看起来像锚已扣在桥上。','S04.5 扣分。空位、铜扣和锚分开了。只看小屏画面，仍难推断重量如何从钳子移到锚上。','ready-1-6'],
  ['18','待改 · 余火从哪里来','S07','冰锥与火球重复出现，看不到炉门。','S07.4 扣分。两站能认出同一盏灯，但船上的灯怎样送到炉口仍缺少交接动作。','ready-3-6'],
  ['19','待改 · 避风与预报','G10','重新亮灯后，重叠的预报线会抢走注意力。','G10.5 扣分。绿盾和危险列已有区别。上回合的数字、多条工具连线和本回合落点仍有短暂重叠。','wind3']
]
const base=patch?'artifacts/v0381/':'artifacts/v038/'
const images=[]
for(const [num,title,key,was,now,file,full] of pairs){
  const frames=[]
  for(const dir of patch?['old-320','final-320']:full?['start/touch-fast','touch-fast']:['base-320','r5-320']){
    const png=base+dir+'/'+file+'.png'
    const data=await sharp(png).webp({quality:93}).toBuffer()
    frames.push('data:image/webp;base64,'+data.toString('base64'))
  }
  images.push({num,title,key,was,now,frames})
}
// Use exactly the same binary gate and point calculation in the offline form.
const impl=readFileSync('scripts/clarity-score.mjs','utf8')
const code=impl.slice(impl.indexOf('function requireThat'),impl.indexOf('export function verifyTable'))+
  impl.slice(impl.indexOf('function shape'),impl.indexOf('export function series')).replace('export function score','function score')
const input=JSON.stringify({patch,version,questions,gates,rounds,results,images}).replaceAll('<','\\u003c')
const out=readFileSync('scripts/clarity-view.html','utf8').replace('/* scoring */',()=>code).replace('/* bundle */',()=>input)
mkdirSync('dist',{recursive:true})
writeFileSync('dist/'+version+'-可懂性复测.html',out)
console.log(images.length,'pairs',results.at(-1))
