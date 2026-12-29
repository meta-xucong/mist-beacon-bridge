import type {Course,Question} from './content.ts'

// Original practice cards have permanent identities separate from the source
// catalogue. Only an installed personal course can activate its supplements.
type Card=[string,number,string,string,string,string,string,string[],string,string[]?]
const rows:Card[]=[
  ['math_1b',3,'coins1','single','一张 1 元能换几张 5 角？','B','把元都换成角。',['1 张','2 张','5 张'],'1 元是 10 角，两个 5 角正好。'],
  ['math_1b',3,'coins2','single','用 1 元买 6 角的笔，找回几角？','C','先看 1 元里有几个角。',['2 角','6 角','4 角'],'10 角减 6 角，找回 4 角。'],
  ['math_2a',2,'groups1','single','3 只小船上各有 4 人，一共几人？','A','三组一样多。',['12','7','16'],'4＋4＋4＝12，也可以算 3×4。'],
  ['math_2a',2,'groups2','single','每排 6 盏灯，4 排一共几盏？','C','一排有 6 盏。',['10','18','24'],'4 个 6 相加，4×6＝24。'],
  ['math_2b',2,'mass1','single','1 千克和几克一样重？','B','想一想千克和克的关系。',['100','1000','10'],'1 千克就是 1000 克。'],
  ['math_2b',2,'mass2','single','1 千克面粉分成 2 等份，每份几克？','A','换成克，再平分。',['500','200','50'],'1000 克分成两份，每份 500 克。'],
  ['math_xzxbx2',1,'series','sequence','等差数列首项为 3，公差为 4。按出现的先后排列这三项。','BCA','从 3 开始，每次增加 4。',['19','7','11'],'按每次加 4 排列。第 2、3、5 项是 7 → 11 → 19。'],
  ['math_xzxbx2',2,'slope','number','小车位移 s=t²（米），t 为秒数。求第 3 秒末的瞬时速度（米/秒）。','6','瞬时速度等于位移对时间的导数。',[],'s′(t)=2t，代入 3 得 6 米/秒。'],
  ['physics_bx2',1,'arc','match','水平抛出小球，忽略空气阻力。水平速度怎样变化？','BC','把水平和竖直方向分开。',['变大','不变','变小'],'水平方向合力为零，所以水平速度不变。',['竖直分速度不变','小球没有受力','水平方向合力为零']],
  ['physics_bx2',2,'fall','sequence','同一小球下落。按重力势能从低到高排列各位置。','CAB','选同一零势能面，比较高度。',['离地 4 米','离地 7 米','离地 1 米'],'高度越高，重力势能越大。离地 1 米 → 离地 4 米 → 离地 7 米。'],
  ['physics_xzxbx3',1,'heat','number','气体吸热 90 焦，对外做功 35 焦。内能增加多少焦？','55','从吸收的热量中扣掉对外做的功。',[],'内能增加量为 90−35＝55 焦。'],
  ['physics_xzxbx3',2,'photon','match','光子能量 5 eV，金属逸出功 3 eV。光电子最大初动能是多少？','CA','光子能量先用于逸出。',['8 eV','5 eV','2 eV'],'最大初动能等于光子能量减去逸出功，为 2 eV。',['光子能量减去逸出功','光子能量全部变成动能','光子能量加上逸出功']]
]
// Each pair is one independent solution method, whatever its two numeric answers.
type Workshop=[string,number,string,number,string,string,string,string]
const pairs:Workshop[]=[
  ['math_4a',2,'angle',4,'直角分成 3 个相等的角，每个几度？','30','看相同的小扇形。','90° ÷ 3 = 30°。'],
  ['math_4a',2,'angle',12,'平角分成 4 个相等的角，每个几度？','45','一个平角是两个直角。','180° ÷ 4 = 45°。'],
  ['math_5a',3,'scale',5,'3x＋4＝x＋16，x 是多少？','6','两边各拿走一个 x。','两边去掉 x 和 4，2x＝12，所以 x＝6。'],
  ['math_5a',3,'scale',15,'4x＋3＝2x＋17，x 是多少？','7','两边各拿走两个 x。','两边减去 2x 和 3，2x＝14，所以 x＝7。'],
  ['physics_8b',3,'beam',8,'轻杆左 4 格挂 3 牛、左 2 格挂 2 牛。右 2 格挂几牛能平衡？','8','左侧两处分别用力乘格数。','(3×4＋2×2)÷2＝8 牛。'],
  ['physics_8b',3,'beam',18,'轻杆左 4 格挂 4 牛、左 2 格挂 2 牛。右 4 格挂几牛能平衡？','5','先合并同向的转动效果。','(4×4＋2×2)÷4＝5 牛。'],
  ['math_xzxbx2',1,'split',9,'求和 1/[n(n＋1)]，n 从 1 到 4。和为 □/5，填 □。','4','每一项拆成两个分数之差。','中间项相消，留下 1−1/5＝4/5。'],
  ['math_xzxbx2',1,'split',17,'求和 1/[n(n＋1)]，n 从 2 到 5。和为 □/6，填 □。','2','从 1/2 开始逐项相消。','首尾相减，1/2−1/6＝2/6。']
]
function workshop(courses:Course[]):Question[]{
  return pairs.flatMap(([book,part,key,rank,prompt,answer,hint,explanation],i)=>{
    const course=courses.find(c=>c.id===book+'_rjb'),p=course?.points[part-1],variant=1+i%2
    if(!p||!course)return []
    const tag=key+variant
    return [{id:'H26_'+tag,point:p.id,unit:p.unit,subject:p.subject,revision:1,evidenceId:'H26-'+key,
      kind:'base',changedContext:false,family:p.id,priority:rank,mailOrder:0,difficulty:rank<=6?1:rank<=15?2:3,
      choices:[],prompt,answer,hint,explanation,format:'number',requires:[],mustHave:[],source:'harbour-26/'+tag,
      diagram:'text',voice:'instructions-only',status:'personal',
      ref:{book:course.id,chapter:course.id+'_harbour',raw:'harbour26_'+key,tag:course.title,score:rank,rank,adapted:true,recipe:'harbour26'+key,variant}} as Question]
  })
}
export function extras(courses:Course[]):Question[]{
  return rows.flatMap(([name,no,key,format,prompt,answer,hint,labels,explanation,reasons])=>{
    const c=courses.find(v=>v.id===name+'_rjb'),p=c?.points[no-1]
    if(!p||!c)return []
    const check=format==='single',rank=check?1:no===1?2:5
    return [{id:'H20_'+key,point:p.id,unit:p.unit,subject:p.subject,revision:1,evidenceId:'H20-'+key,
      kind:check?'diagnostic':'base',changedContext:false,family:p.id,priority:rank,mailOrder:0,difficulty:check||rank===2?1:2,
      choices:labels.map((label,j)=>({id:'ABC'[j],label})),prompt,answer,hint,explanation,format,
      ...(reasons?{reasons}:{}),requires:[],mustHave:[],source:'harbour-20/'+key,diagram:'text',voice:'instructions-only',status:'personal',
      ref:{book:c.id,chapter:c.id+'_harbour',raw:'harbour_'+key,tag:c.title,score:rank,rank,adapted:true,recipe:'harbour'+key,variant:1}} as Question]
  }).concat(workshop(courses),harborCards(courses),towerCards(courses))
}

// Each puzzle is an original, independently scored base card, never a reskin
// of an existing transfer, diagnostic or scheduled letter.
type Puzzle=[string,number,number,string,'number'|'match'|'sequence',string,string,string,string,string[],string[]?]
const dockside:Puzzle[]=[
  ['2b',1,1,'oars','number','两艘船各有3支桨，一共几支？','6','把两排一样长的桨合起来。','3＋3＝6，一共6支。',[]],
  ['2b',2,1,'buoys','sequence','把浮标上的数从小到大排。','BCA','先比百位，再比十位。','109 → 190 → 901。',['901','109','190']],
  ['2b',1,2,'pairs','match','8人分坐两船，怎样坐才一样多？','BC','看看两船人数是否相同。','4和4。两边都是4人。',['3和5','4和4','6和2'],['左边多1人','右边有5人','两边都是4人']],
  ['2b',2,2,'rope','number','绳上有5串贝壳，每串10颗。共有几颗？','50','每串是一个十。','5个十就是50颗。',[]],
  ['2b',1,3,'oil','sequence','按油壶数量从少到多排。','CAB','先算每组一共有几壶。','3×2 → 4×2 → 3×3。',['4×2','3×3','3×2']],
  ['2b',2,3,'places','match','302里，3表示多少？','CA','从个位向左数到第三格。','300。3在百位。',['3','30','300'],['3在百位','3在十位','3在个位']],
  ['2b',2,4,'bell','number','从98开始，每敲一次钟就加1。敲3次是几？','101','先数到整百，还差几声？','99、100、101。',[]],
  ['2b',1,4,'seats','number','15人要过河，每船坐满5人。要几艘船？','3','每次圈出一船的人。','15÷5＝3，正好3艘。',[]],
  ['2b',2,5,'channel','sequence','沿着航标从大到小排。','ACB','千位一样，比较百位和十位。','2310 → 2301 → 2031。',['2310','2031','2301']],
  ['2b',1,5,'wrong','match','哪一行算式错了？','AB','用乘法口诀逐一试算。','18÷3＝5。3×5不是18。',['18÷3＝5','12÷4＝3','16÷2＝8'],['4×3正好是12','3×5不是18','2×8正好是16']],
  ['2b',1,6,'lamps','number','18盏灯，每6盏照一段桥。能照几段？','3','数数能凑出几组6盏灯。','18÷6＝3，能照3段。',[]],
  ['2b',2,6,'anchor','sequence','把三块锚牌从小到大排。','CBA','位数少的数在前。','99 → 100 → 1000。',['1000','100','99']],
  ['2b',2,9,'mail','sequence','从轻到重装船。','BAC','1千克等于1000克。','800克 → 1千克 → 1200克。',['1千克','800克','1200克']],
  ['2b',2,10,'ballast','match','每包盐200克。几包正好1千克？','CA','把1千克换成克。','5包。5×200＝1000（克），正好1千克。',['2包','4包','5包'],['5×200＝1000','4×200＝800','2×200＝400']],
  ['2b',3,11,'pier','number','从第2根桥柱走到第8根，要跨过几段？','6','从第2根到第3根只跨一段。','8−2＝6。数柱子之间的空当。',[]],
  ['2b',1,13,'thaw','sequence','算一算，按融冰块数从多到少排。','BCA','每组先算除法。','30÷5 → 28÷7 → 18÷6。依次是6、4、3块。',['18÷6','30÷5','28÷7']],
  ['2b',2,15,'crate','number','一箱炭连箱重1千克。空箱重150克，炭重几克？','850','把箱子和炭的总重换成克。','1000−150＝850（克）。',[]],
  ['2b',1,17,'furnace','match','23块炭，每炉装5块。最多装满几炉？','BC','只数装满的炉子。','4炉用20块，还剩3块，装不满下一炉。',['3炉','4炉','5炉'],['再有8块才够3炉','5炉只要23块','用20块，还剩3块']],
  ['2b',1,19,'nets','sequence','按每艘船分到的鱼从少到多排。','ACB','每一组都要先减去留在岸上的鱼。','(16−4)÷4 → (28−8)÷4 → (25−4)÷3。依次是3、5、7条。',['(16−4)÷4','(25−4)÷3','(28−8)÷4']],
  ['2b',2,21,'cipher','number','把0、3、8各用一次，拼成最小的三位数。','308','百位不能是0。','308。百位选3，再把0放在十位，个位是8。',[]],
  ['2b',3,22,'berth','match','红、蓝、黄船各停一处。蓝船居中，红船不在左边。谁在左边？','CA','先把蓝船停好。','蓝在中，红在右，左边只能是黄船。',['红船','蓝船','黄船'],['蓝在中，红在右','红在中，蓝在右','黄在中，红在右']],
  ['2b',1,12,'mirror','number','水边有4排灯，每排3盏。只数真灯，有几盏？','12','只看水面上方的四排。','4×3＝12，倒影不算灯。',[]],
  ['2b',1,16,'ice','number','24块冰先运走6块，剩下的装3箱。每箱一样多，装几块？','6','先减去运走的，再分箱。','（24−6）÷3＝6。',[]],
  ['2b',3,20,'arrival','sequence','红船比蓝船早到，黄船最后。按到达先后排。','BCA','把最后到的船放到最右边。','红船 → 蓝船 → 黄船。',['黄船','红船','蓝船']],
  ['2b',1,23,'signal','match','27颗星留3颗，其余每6颗连一串。算几串该用哪一式？','CB','先分清留下的和要串的。','（27−3）÷6。先减去3颗。',['27−3÷6','（27＋3）÷6','（27−3）÷6'],['先把3颗分组','先减去3颗','再添3颗']],
  ['2b',3,24,'starmap','sequence','月亮紧跟在星星后面。太阳在星星前面。排出星图。','ACB','先把星星和月亮连成一对。','太阳 → 星星 → 月亮。',['太阳','月亮','星星']],
  ['1a',2,4,'step','sequence','从小到大摆好桥板。','BAC','从最小的数开始摆。','2 → 5 → 8。',['5','2','8']],
  ['1a',4,20,'sky','number','天上有9颗星，又亮起4颗。现在几颗？','13','先凑成十。','9＋4＝13。',[]],
  ['1b',1,3,'gulls','number','桥上有13只海鸥，飞走6只。还剩几只？','7','可以先从十只里减。','13−6＝7。',[]],
  ['1b',2,10,'port','sequence','按门牌号从小到大排。','CAB','先比十位。','29 → 39 → 93。',['39','93','29']],
  ['2a',1,5,'sails','number','白帆36面，蓝帆比白帆少8面。蓝帆几面？','28','从白帆的数量里减。','36−8＝28。',[]],
  ['2a',2,15,'boats','sequence','每排坐满，按人数从少到多排。','BCA','先算出每条船的人数。','3×4 → 5×3 → 4×5。',['4×5','3×4','5×3']]
]
function harborCards(courses:Course[]):Question[]{
  return dockside.flatMap(([book,part,rank,key,format,prompt,answer,hint,explanation,labels,reasons])=>{
    const c=courses.find(course=>course.id==='math_'+book+'_rjb'),p=c?.points[part-1]
    if(!p||!c)return []
    return [{id:'H33_'+key,point:p.id,unit:p.unit,subject:p.subject,revision:1,evidenceId:'H33-'+key,
      kind:'base',changedContext:false,family:p.id,priority:1000+rank,mailOrder:0,difficulty:rank<=6?1:rank<=15?2:3,
      choices:labels.map((label,j)=>({id:'ABC'[j],label})),prompt,answer,hint,explanation,format,
      ...(reasons?{reasons}:{}),requires:[],mustHave:[],source:'harbour-33/'+key,
      diagram:'text',voice:'instructions-only',status:'personal',
      ref:{book:c.id,chapter:c.id+'_harbour',raw:'harbour33_'+key,tag:c.title,score:rank,rank,adapted:true,recipe:'harbour33'+key,variant:1}} as Question]
  })
}

// A different question at review time, never a second mastery credit.
function towerCards(courses:Course[]):Question[]{
  return (['physics_8b_rjb','biology_bx1_rjb'] as const).flatMap(book=>{
    const c=courses.find(v=>v.id===book),lever=book==='physics_8b_rjb',p=c?.points[lever?2:1]
    if(!c||!p)return []
    const rank=lever?12:6,key=lever?'distance':'enzyme'
    return [{id:'H41_'+key,point:p.id,unit:p.unit,subject:p.subject,revision:1,
      evidenceId:lever?'H26-beam':'E-biology_bx1_rjb_exe27',kind:'base',changedContext:false,family:p.id,
      priority:rank,mailOrder:0,difficulty:2,requires:[],mustHave:[],status:'personal',
      source:'harbour-41/'+key,diagram:'text',voice:'instructions-only',
      ref:{book:c.id,chapter:c.id+'_harbour',raw:'harbour41_'+key,tag:c.title,score:rank,rank,adapted:true,recipe:'harbour41'+key,variant:1},
      ...lever?{prompt:'轻杆水平平衡。左边离支点 2 格挂 6 牛，右边挂 3 牛，离支点几格？',
        format:'number',choices:[],answer:'4',hint:'先算左边的力乘格数，再除以右边的力。',explanation:'两侧力矩相等，6 × 2 = 3 × 4，右边挂在第 4 格。'}:
        {prompt:'同一反应有两条路径。加入合适的酶，反应更容易沿哪条路径进行？',
        format:'match',choices:['能垒较低','能垒较高','两条一样'].map((label,i)=>({id:'ABC'[i],label})),
        reasons:['酶使反应放热更多','酶给反应提供能量','酶降低反应活化能'],answer:'AC',
        hint:'起点相同，山峰离起点越近，越容易跨过。',explanation:'酶降低反应活化能，提供能垒较低的反应路径，不改变反应热。'}}
    ] as Question[]
  })
}
