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
  ['math_xzxbx2',1,'series','sequence','等差数列首项为 3，公差为 4。按出现的先后排列这三项。','BCA','从 3 开始，每次增加 4。',['19','7','11'],'第 2、3、5 项依次是 7、11、19。'],
  ['math_xzxbx2',2,'slope','number','小车位移 s=t²（米），t 为秒数。求第 3 秒末的瞬时速度（米/秒）。','6','瞬时速度等于位移对时间的导数。',[],'s′(t)=2t，代入 3 得 6 米/秒。'],
  ['physics_bx2',1,'arc','match','水平抛出小球，忽略空气阻力。水平速度怎样变化？','BC','把水平和竖直方向分开。',['变大','不变','变小'],'只受竖直重力，水平加速度为零，水平速度不变。',['竖直分速度不变','小球没有受力','水平方向合力为零']],
  ['physics_bx2',2,'fall','sequence','同一小球下落。按重力势能从低到高排列各位置。','CAB','选同一零势能面，比较高度。',['离地 4 米','离地 7 米','离地 1 米'],'同一小球的重力势能随高度增加，顺序为 1、4、7 米。'],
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
  }).concat(workshop(courses))
}
