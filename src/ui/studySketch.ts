import {Paint,gold,mint,paper,white} from './paint.ts'

import {lessonCue} from '../domain/lessonCue.ts'

// V2.6 introduced these specific early-grade prompts after the original picture boards.
// Prefer the course's own art. Only a matching, verified lesson stem can use a fallback.
const practiceArt:Record<string,string>={
  '1a_rjb_practice_minusten_v27':'left',
  '1a_rjb_practice_minusten_v28':'depart',
  '1a_rjb_practice_minusten_v29':'twoMoves',
  '1a_rjb_practice_minusten_v30':'depart',
  '1a_rjb_practice_shells_v9':'bowStern',
  '1a_rjb_practice_tens_v11':'bundleCompare',
  '1a_rjb_practice_tens_v12':'tensBar',
  '1b_rjb_practice_back_v8':'left',
  '1b_rjb_practice_back_v9':'twoMoves',
  '1b_rjb_practice_back_v10':'leftReverse',
  '1b_rjb_practice_tendigit_v21':'exchange',
  '1b_rjb_practice_tendigit_v22':'bundles',
  '1b_rjb_practice_twod_v21':'fleets',
  '2a_rjb_practice_twod_v21':'tensSum',
  '2a_rjb_practice_table_v21':'rounds',
  '2a_rjb_practice_table_v22':'lamps',
  '2a_rjb_practice_table_v24':'both',
  '2a_rjb_practice_readclock_v20':'minuteWalk',
  '2a_rjb_practice_readclock_v21':'minutePair',
  '2b_rjb_practice_split_v22':'share',
  '2b_rjb_practice_split_v25':'inGroups',
  '2b_rjb_practice_dozens_v21':'nextTen',
  '2b_rjb_practice_dozens_v22':'bundles',
  '2b_rjb_practice_digitfour_v22':'places'
}
export function boardCue(id:string|undefined,prompt:string){
  const cue=lessonCue(id,prompt)
  if(!cue||cue.art||!id?.startsWith('Q_math_'))return cue
  const art=practiceArt[id.slice(7)]
  return typeof art==='string'?{...cue,art}:cue
}

// 248 × 64 design space. The renderer receives the conditions, never a key,
// option, hidden solution, or draft answer. These shapes add no hit targets.
export function studySketch(p:Paint,s:string,recipe:string,step:number,x:number,y:number,w:number,h:number){
  if(!recipe||h<43||w<175)return false
  const size=Math.min(w/248,h/64,1.57)
  p.pane(x+(w-248*size)/2,y+(h-64*size)/2,size,248,64,()=>draw(p,s,recipe,step))
  return true
}
function draw(p:Paint,s:string,recipe:string,step:number){
  const [tag,...params]=recipe.split(' '),[n,a=0,b=0]=params.map(Number)
  const hi=step?gold:mint,soft='#548598',bg='#0e3346',blue='#88c8ff',warm='#ffa68a'
  const t=(v:string|number,x:number,y:number,col=paper,limit=76)=>p.text(String(v),x,y,14,col,'center',limit)
  const l=(x:number,y:number,u:number,v:number,c=soft,k=2)=>p.line([x,y,u,v],c,k)
  const dot=(x:number,y:number,c=hi,r=4)=>p.circle(x,y,r,c)
  const arrow=(x:number,y:number,u:number,v:number,c=hi)=>{
    const z=Math.atan2(v-y,u-x)
    l(x,y,u,v,c)
    for(const side of [-.53,.53])l(u,v,u-7*Math.cos(z+side),v-7*Math.sin(z+side),c)
  }
  const nums:string[]=s.match(/[−-]?\d+(?:\.\d+)?/g)??[]
  const disc=(x:number,y:number,r:number,c=mint)=>p.circle(x,y,r,bg,c,2)
  // Only the givens are drawn. No operation sign is supplied on equation-choice cards.
  const rows=(a:number,b:number,one:string,two:string)=>{
    const gap=Math.min(15,166/Math.max(a,b))
    for(const [j,count] of [a,b].entries()){
      const y=17+j*30,c=j?gold:mint
      t(j?two:one,27,y,c,50)
      for(let i=0;i<count;i++)dot(65+i*gap,y,c,Math.min(5,gap*.35))
    }
  }
  const clusters=(groups:number,each:number,y:number,c:string)=>{
    const span=184/groups
    for(let i=0;i<groups;i++){
      const x=54+i*span
      p.box(x,y-12,span-4,24,6,bg,soft,1)
      for(let j=0;j<each;j++)dot(x+(span-4)*(j+1)/(each+1),y,c,Math.min(4,(span-4)/(each+1)*.35))
    }
  }
  const [first,second,third,fourth]=nums.map(Number)
  switch(tag){
    case 'left':case 'leftReverse':case 'depart':case 'bowStern':{
      if(tag==='leftReverse')rows(second,first,'原有','还剩')
      else if(tag==='bowStern')rows(first,second,'船头','船尾')
      else rows(first,second,'原有',tag==='depart'?'离开':'还剩')
      return
    }
    case 'twoMoves':{
      for(const [j,count] of [first,second,third].entries()){
        const y=11+j*21,c=j===0?mint:j===1?gold:blue
        t(['原有','一招','二招'][j],23,y,c,40)
        for(let i=0;i<count;i++)dot(53+i*12,y,c,4)
      }
      return
    }
    case 'bundles':case 'bundleCompare':case 'nextTen':{
      const compare=tag==='bundleCompare',next=tag==='nextTen'
      const bundles=next?Math.floor(first/10):compare?1:first
      const singles=next?first%10:second
      for(let i=0;i<bundles;i++){
        const x=6+i*23
        p.box(x,10,20,44,5,bg,mint,1.5)
        for(let j=0;j<10;j++)dot(x+6+8*(j%2),17+Math.floor(j/2)*7,mint,2.4)
      }
      const x=10+bundles*23
      for(let j=0;j<(next?10:singles);j++){
        const u=x+Math.floor(j/2)*14,y=24+16*(j%2)
        if(j<singles)dot(u,y,gold,5)
        else disc(u,y,5,soft)
      }
      if(compare){t('？',148,32,hi);p.box(181,11,56,42,7,bg,soft);t(third,209,32)}
      return
    }
    case 'exchange':case 'places':{
      const swap=tag==='exchange',labels=swap?['十','个']:['千','百','十','个']
      const digits=nums[0].padStart(labels.length,' ')
      const unit=swap?92:54
      for(let i=0;i<labels.length;i++){
        const x=124+(i-(labels.length-1)/2)*unit
        t(labels[i],x,12,paper)
        p.box(x-20,26,40,32,6,bg,soft);t(digits[i],x,42,hi)
      }
      if(swap){arrow(102,36,146,36);arrow(146,49,102,49)}
      return
    }
    case 'fleets':{
      for(const [j,v] of [[first,second],[third,fourth]].entries()){
        const y=17+j*30
        t(j?'乙':'甲',27,y);l(51,y+11,213,y+11,soft,2)
        for(const [k,count] of v.entries()){
          const x=55+k*82
          p.box(x,y-11,72,22,5,bg,k?gold:mint);t(count,x+36,y)
        }
      }
      return
    }
    case 'rounds':case 'lamps':case 'both':case 'share':case 'inGroups':{
      if(tag==='lamps')clusters(first,second,32,mint)
      else if(tag==='both'){
        t('甲',26,17);clusters(first,second,17,mint)
        t('乙',26,47);clusters(third,fourth,47,gold)
      }else if(tag==='rounds'){
        t('出招',25,17);clusters(second,first,17,mint)
        t('雾',25,47);for(let i=0;i<third;i++)dot(58+i*8.5,47,gold,3)
      }else{
        t('一共',25,17);for(let i=0;i<first;i++)dot(59+i*10,17,mint,3.6)
        if(tag==='share'){t('船',25,47);clusters(second,0,47,gold)}
        else{t('每招',25,47);clusters(1,second,47,gold)}
      }
      return
    }
    case 'minutePair':case 'minuteWalk':{
      const pair=tag==='minutePair'
      for(const [k,minute] of (pair?[second,15]:[0,second*5]).entries()){
        const x=k?184:64,c=k?gold:mint
        disc(x,32,29,c)
        for(let i=0;i<12;i++){
          const z=i*Math.PI/6
          dot(x+24*Math.sin(z),32-24*Math.cos(z),i===0?paper:soft,2)
        }
        const z=minute*Math.PI/30
        l(x,32,x+Math.sin(z)*21,32-Math.cos(z)*21,c,3);dot(x,32,c,3)
        if(pair)t(k?'蟹':'船',k?225:22,32,c)
      }
      if(pair)t('？',124,32)
      else arrow(101,32,147,32,hi)
      return
    }
    case 'diagonal':{
      p.line([99,7,149,7,149,57,99,57,99,7],mint,2.4)
      l(99,7,149,57,gold,step?3:1.5)
      dot(99,7,gold,3);dot(149,57,gold,3)
      if(step){arrow(83,15,95,8);arrow(165,49,153,56)}
      return
    }
    case 'birdsBack':case 'appleLeft':case 'stars':case 'tenSet':{
      const stars=tag==='stars',ten=tag==='tenSet'
      const a=ten?10:+nums[0],b=ten?+nums[0]:+nums[1],total=stars||ten?a+b:a
      const per=total>10?10:total
      for(let i=0;i<total;i++){
        const x=124+((i%per)-(per-1)/2)*22,y=total>10?(i<10?18:46):32
        const tint=ten||stars?(i<a?mint:gold):(step&&i<b?gold:mint)
        if(stars)p.star(x,y,8,tint)
        else if(tag==='birdsBack'){
          p.line([x-8,y-4,x-3,y-2,x,y+4,x+3,y-2,x+8,y-4],tint,2.8)
          if(i<b&&step)l(x-7,y+10,x+7,y+10,gold)
        }else if(ten)l(x,y-8,x,y+8,tint,5)
        else {dot(x,y,tint,6);l(x,y-6,x+2,y-10,hi)}
      }
      return
    }
    case 'hands':{
      disc(123,32,29)
      for(let i=0;i<12;i++){
        const z=i*Math.PI/6,dx=Math.sin(z),dy=-Math.cos(z)
        l(123+dx*23,32+dy*23,123+dx*28,32+dy*28,mint)
      }
      const z=Number(nums[1])*Math.PI/30
      l(123,32,123+Math.sin(z)*21,32-Math.cos(z)*21,gold,3)
      dot(123,32,gold,2.5)
      t(nums[0]+'点整',53,32);t('过'+nums[1]+'分',193,32)
      return
    }
    case 'array':case 'fair':{
      const fair=tag==='fair'
      const cols=fair?Math.min(10,Math.ceil(+nums[0]/5)):+nums[0]
      const rows=fair?Math.ceil(+nums[0]/cols):+nums[1]
      const dt=Math.min(14,54/rows,133/cols)
      for(let i=0;i<(fair?+nums[0]:cols*rows);i++){
        dot(80+((i%cols)-(cols-1)/2)*dt,32+(Math.floor(i/cols)-(rows-1)/2)*dt,!fair&&step&&i<cols?gold:mint,Math.min(4,dt*.32))
      }
      t(fair?'每船'+nums[1]+'人':nums[1]+'排',194,19)
      t(fair?'几艘？':'每排'+nums[0]+'盏',194,45,gold)
      return
    }
    case 'tensBar':case 'tensSum':{
      const pair=tag==='tensSum'
      for(const [j,v] of nums.slice(0,pair?2:1).entries()){
        const y=pair?(j?47:17):32
        t(v,20,y)
        for(let i=0;i<Math.floor(+v/10);i++)l(45+i*11,y-10,45+i*11,y+10,mint,6)
        for(let i=0;i<+v%10;i++)dot(161+(i%5)*15,y-5+Math.floor(i/5)*10,gold,3)
      }
      return
    }
    case 'known':{
      const key=params[0]??'',cap=params.slice(1).join(' ')
      const names:Record<string,string>={
        digitFour:'货单',equation:'灯数 运费 总价',percent:'总户数 已接通',dot:'横坐标 纵坐标',avg3:'第一份 第二份 第三份',trisum:'已知角 已知角',
        mirror:'横坐标 纵坐标',origin:'横坐标 纵坐标 转角',inv:'固定积 纵坐标',solute:'糖水 含糖率',massnum:'质子 中子',alkene:'碳数',heat:'每摩尔 摩尔数',alkane:'碳数',coord:'配位数 离子数',
        takeBack:'原有 下船 上船',shelf:'现有 运来 运走',leftTeam:'总数 留岸 每串',mixCalc:'待分 船数 原有',queue2:'一共 留用 每船',
        perimeter:'长 宽',sec:'分钟 秒',tile3:'长 宽 每罐',stack4:'每次 总箱数',travel4:'时速 小时',eq5:'剪去 剩下',crate:'每排 每层 层数',
        cubeEdge:'一条棱 棱数',part:'全长 份数',frac6:'全长 段数',off6:'原价 折数',arithmetic:'首排 每次多 排号',choose:'队员',permute:'队员',stopwatch:'相差 末读数',
        netF:cap==='反推阻力'?'拉力 合力':'力甲 力乙',wire:'电压 电流',volts:'电阻 电流',seriesR:'一段 另一段',current:'电荷量 秒',deltaV:cap==='反推初速度'?'增加 末速':'甲速 乙速',jet:'速度 路程',revolve:'秒 总圈数',field:'场强 电荷量',osc:'振幅',flux:'磁场 面积',thermo:cap==='气体做功'?'吸热 内能增':'吸热 做功',
        cellDiv:'起初 轮数',seedCount:'总数 每页',lenses:'目镜 物镜',breath:'每次 次数',blood:'红色 蓝色',sampleB:'甲 乙 丙',genotype:'AA Aa aa',cocoon:cap==='补齐观察表'?'总数 幼虫':'总数 已化蛹',pupae:'卵 幼虫 蛹',neuron2:'速度差 时间',birds:'面积 数量',rightsB:'组数 每组',labelB:'每份 份数'
      }
      if(key==='seedCount'&&cap==='求一组是多少')names[key]='总数 袋数'
      const labels=(names[key]??'').split(' ')
      const values=key==='spatial'?[nums.slice(0,3).join(','),nums.slice(3).join(',')]:nums
      if(key==='spatial')labels.splice(0,1,'位移','方向')
      const dx=230/(values.length+1)
      for(const [j,v] of [...values,'?'].entries()){
        const x=9+(j+.5)*dx,last=j===values.length
        p.box(x-dx*.46,6,dx*.92,52,7,bg,last?gold:soft,1.5)
        t(last?'求':labels[j]||'已知',x,20,last?gold:paper,dx*.84)
        t(v,x,43,last?gold:mint,dx*.86)
      }
      return
    }

    case 'elapsed':case 'ride':case 'ruler':case 'flash':{
      const clock=tag==='elapsed'||tag==='ride',ruler=tag==='ruler'
      const count=ruler?30:tag==='elapsed'?6:clock?12:4,unit=208/count
      const first=tag==='elapsed'?1:tag==='ride'?3:0,end=tag==='elapsed'?4:tag==='ride'?3:count
      const X=(i:number)=>20+i*unit
      l(20,33,228,33)
      if(!ruler||step)l(X(first),33,X(ruler?10:end),33,hi,4)
      for(let i=0;i<=count;i++){
        const x=X(i),major=ruler?i%10===0:true
        l(x,major?23:28,x,39,major?mint:soft,major?2:1)
        if(ruler&&major)t(i/10,x,51)
        if(clock&&(tag==='elapsed'||i%3===0||i===first||i===end))t(i*5,x,51,i===first||i===end?hi:paper)
        if(tag==='flash'){
          p.star(x,27,8,gold)
          if(i&&step)t('10秒',x-unit/2,51,hi)
        }
      }
      if(clock){
        dot(X(first),33);dot(X(end),33)
        if(end!==first){
          if(step>=2)for(let k=first;k<end;k++)arrow(X(k)+2,13,X(k+1)-3,13)
          else arrow(X(first),13,X(end),13)
          t('分',223,11,paper,26)
        }
        else{arrow(X(first),13,X(first)+19,13);t('+35 分',X(first)+49,12,hi)}
      }else if(ruler)t('厘米',202,12)
      break
    }
    case 'parts':case 'cut':case 'tiles':case 'flow':case 'grid':{
      if(tag==='grid'){
        for(let r=0;r<3;r++)for(let j=0;j<5;j++)p.box(78+j*19,4+r*19,18,18,2,r===0&&step?'#8b682a':'#1e676e',r===0?hi:mint)
        break
      }
      if(tag==='tiles'){
        for(let r=0;r<2;r++){
          t(r?'乙':'甲',41,17+30*r)
          for(let j=0;j<6;j++)p.box(64+j*25,6+r*30,r&&j>=4?11:22,22,2,r&&j>=4?'#995b2c':'#266979',r&&j>=4?gold:mint)
        }
        break
      }
      if(tag==='flow'){
        const [parts,per]:[number,string]=s.includes('值日')?[3,'4']:s.includes('跳棋')?[4,'8']:s.includes('毽子')?[6,'3']:s.includes('船')?[3,'6']:s.includes('篮球')?[3,'80']:s.includes('先买')?[6,'25']:s.includes('瓶')?[3,'9.5']:[3,'14']
        // In division problems the missing number of groups must stay hidden.
        if(s.includes('值日')||s.includes('毽子')){
          const groups=s.includes('值日')?3:6
          p.box(36,7,174,20,4,bg,mint);p.box(36,35,174/groups,20,4,bg,hi)
          t(Number(per)*groups,123,16);t(per,36+87/groups,44,hi)
          if(step>1)for(let j=1;j<groups;j++)l(36+j*174/groups,8,36+j*174/groups,26,hi)
        }else for(let j=0;j<parts;j++){
          p.box(20+j*208/parts,15,208/parts-3,34,6,bg,step&&j===0?gold:mint)
          t(per,18.5+(j+.5)*208/parts,31)
        }
        break
      }
      const count=tag==='cut'?7:n,span=212/count
      for(let i=0;i<count;i++){
        const marked=i<a+b
        p.box(18+i*span,15,span-3,33,3,marked?(i<a?'#227c7a':'#92532e'):bg,marked?(i<a?mint:gold):soft,1.6)
        if(i&&tag==='cut'&&step)l(16+i*span,9,16+i*span,54,gold)
      }
      if(step&&tag==='parts')l(18,53,15+span,53,gold,3)
      break
    }
    case 'venn':{
      for(const x of [101,147])p.circle(x,32,30,x===101?'#409cbd55':'#ffcd7040',x===101?blue:gold,2)
      l(45,32,70,32,blue);l(178,32,203,32,gold)
      t(nums[0],30,31,blue);t(nums[1],218,31,gold)
      if(step)dot(124,32,gold,11)
      t(nums[2],124,31,step?'#35240d':white);break
    }
    case 'overlap':{
      for(let i=0;i<4;i++)t(50+10*i,28+64*i,51)
      for(let j=0;j<2;j++){
        const x=28+64*j,c=j?gold:mint,y=13+17*j
        l(x,y,x+128,y,c,4)
        for(const u of [x,x+128])disc(u,y,4,c)
      }
      if(step)p.box(92,5,64,33,5,'#ffda761f',gold)
      break
    }
    case 'closed':case 'open':case 'ring':{
      const ring=tag==='ring',count=ring?12:tag==='open'?8:20
      if(ring)disc(124,32,25,soft)
      else l(14,35,234,35)
      for(let i=0;i<=(ring?count-1:count);i++){
        const edge=i===0||i===count,angle=2*Math.PI*i/count
        const x=ring?124+25*Math.sin(angle):14+i*220/count,y=ring?32-25*Math.cos(angle):35
        if(edge&&tag==='open')disc(x,y,5,hi)
        else dot(x,y,edge?gold:mint,edge?5:3.3)
      }
      if(ring){
        const x=124+25*Math.sin(Math.PI/6),y=32-25*Math.cos(Math.PI/6)
        p.line([124,7,x,y,163,9],hi,2)
        t('10米',180,9,hi)
      }else{
        const left=14+Math.floor((count-1)/2)*220/count,right=left+220/count
        p.line([left,28,left,22,right,22,right,28],hi,2)
        t(tag==='open'?'4米':'5米',(left+right)/2,9,hi)
      }
      break
    }
    case 'garden':case 'square':case 'rectangle':case 'parallel':case 'diamond':case 'tri':case 'sticks':{
      if(tag==='sticks'){
        for(const [i,v] of [2,3,5].entries())l(64,10+22*i,64+v*24,10+22*i,[gold,mint,blue][i],6)
      }else if(tag==='tri'){
        const iso=s.includes('等腰'),top=iso?124:138
        const left=top-48/Math.tan((iso?70:40)*Math.PI/180),right=top+48/Math.tan((iso?70:60)*Math.PI/180)
        p.line([left,55,top,7,right,55,left,55],mint,2)
        t(iso?'40°':'?',top+32,12,hi)
        t(iso?'?':'40°',left-15,46);t(iso?'?':'60°',right+15,46)
      }else if(tag==='parallel')p.line([50,55,84,9,160,9,198,55,50,55],hi,2)
      else if(tag==='diamond'){
        p.line([124,4,162,32,124,60,86,32,124,4],mint,2)
        l(124,4,124,60,hi);l(86,32,162,32,hi)
      }else{
        const square=tag==='square',width=square?43:88,X=124-width/2
        p.box(X,11,width,42,0,bg,mint,2)
        if(step){l(X,11,X+width,11,gold,3);l(X,11,X,53,gold,3)}
        const [wide,high]=s.includes('宽5厘米、长8')?['8','5']:nums
        const root=s.includes('√')?'√':''
        if(wide)t(root+wide,124,30,paper,45)
        if(high&&!square)t(root+high,X-26,31,paper,47)
      }
      break
    }
    case 'circ':{
      disc(124,32,27,mint);dot(124,32);l(s.includes('直径')?97:124,32,151,32,hi,3)
      if(step)t(s.includes('直径')?'直径':'半径',184,32,hi)
      break
    }
    case 'north':case 'mirror':case 'axis':case 'reflect':{
      if(tag==='reflect'){
        l(124,4,124,60,soft);l(52,32,124,32,hi)
        dot(52,32);t('A',52,14);t('3厘米',88,48);t('?',196,32,hi)
        if(step)l(124,32,196,32,hi)
      }else if(tag==='north'&&s.includes('熊猫')){
        arrow(82,50,82,12);arrow(82,12,164,12);dot(82,50);t('入口',53,49);t('飞禽',193,12)
      }else{
        const axes=tag==='axis'
        arrow(56,32,192,32,soft);arrow(124,60,124,4,hi)
        if(axes){
          t(s.includes('列')?'列':'x',206,31);t(s.includes('行')?'行':'y',107,11)
          const unit=23/Math.abs(a),px=124+n*unit,py=32-a*unit
          if(step){l(px,32,px,py,blue,1.5);l(124,py,px,py,blue,1.5)}
          dot(px,py,gold)
          if(s.includes('列')){t(n,px,45);t(a,87,10)}
          else t('('+n+','+a+')',px+30,py,paper,45)
        }
        else if(tag==='mirror'){dot(124,6);t('A',104,10);t('O',112,42)}
        else{t('北',146,10);if(s.includes('东'))t('东',205,32)}
      }
      break
    }
    case 'flat':case 'angle':case 'line':case 'ray':{
      if(tag==='line'){
        for(let i=0;i<3;i++){
          const y=12+i*20
          if(i<2)dot(56,y);else arrow(184,y,56,y)
          if(i>0)arrow(56,y,184,y)
          else{l(56,y,184,y,hi);dot(184,y)}
        }
      }else if(tag==='ray'){
        l(36,51,212,51,mint,4);l(124,4,124,51,soft);arrow(55,11,124,51);t('30°',84,40)
      }else{
        const y=tag==='angle'?49:43
        l(124,y,190,y,hi);l(124,y,tag==='angle'?110:58,tag==='angle'?6:y,hi);dot(124,y,gold)
        if(step>1&&tag==='flat')l(124,y,124,7,gold)
      }
      break
    }
    case 'negative':{
      const labels=(s.includes('出发')?['−3']:s.includes('绝对值小于')?['−14','14']:s.includes('基准')?['−4','4']:s.match(/[−-]?\d+(?:\/\d+)?/g)??[])
      const values=labels.map(v=>{const [a,b=1]=v.replace('−','-').split('/').map(Number);return a/b})
      const min=s.includes('出发')?-13:Math.min(-5,...values),max=Math.max(s.includes('向东')?18:2,...values),X=(v:number)=>22+200*(v-min)/(max-min)
      arrow(11,26,237,26,soft)
      for(let i=min;i<=max;i+=s.includes('向东')?10:1)l(X(i),i?22:17,X(i),31,i?soft:hi,i?1:3)
      t(0,X(0),45,hi)
      for(let j=0;j<labels.length;j++){
        const v=labels[j],u=values[j]
        if(!u)continue
        if(s.includes('＜')||s.includes('绝对值小于'))disc(X(u),26,4,mint)
        else dot(X(u),26,mint)
        t(v,X(u),v.includes('/')?47:10,mint,36)
      }
      break
    }
    case 'echo':case 'distance':{
      l(29,12,29,52,gold,4);l(218,12,218,52,mint,4)
      const back=tag==='echo'
      arrow(36,back?20:33,211,back?20:33,hi)
      if(back)arrow(211,44,36,44,step?blue:mint)
      if(back&&step)t('单程',124,31,paper)
      if(!back)t(s.includes('雪橇')?'3000米':s.includes('跨栏')?'110米':s.includes('扶梯')?'4.56米':'?',124,15,hi)
      break
    }
    case 'forces':{
      const face=s.includes('底面'),bridge=s.includes('凸桥'),lift=s.includes('电梯')
      p.box(93,24,62,16,5,bg,mint)
      if(face){
        arrow(109,6,109,23,warm);arrow(139,61,139,41,hi)
        t('5牛',85,12,warm);t('13牛',166,50,hi)
      }else{
        arrow(124,24,124,bridge?12:3,hi);arrow(124,40,124,lift?52:61,warm)
        if(lift||bridge)arrow(182,lift?49:15,182,lift?15:49,blue)
      }
      break
    }
    case 'dice':case 'mendel':{
      const dice=tag==='dice',cells=dice?6:2,unit=dice?9:22,top=dice?5:18
      for(let i=0;i<cells;i++)for(let j=0;j<cells;j++){
        const left=(248-unit*cells)/2
        p.box(left+i*unit,top+j*unit,unit-1,unit-1,2,step&&!j?'#82602a':bg,soft)
      }
      if(!dice){
        const m=s.includes('Aa')?'Aa':'Dd'
        for(let i=0;i<2;i++){t(m[i],113+i*22,8,hi);t(s.includes('与dd')?'d':m[i],88,28+22*i,mint)}
      }
      break
    }
    case 'acidity':{
      for(let j=0;j<15;j++){
        const x=19+15*j
        p.box(x-6,23,13,14,2,j<7?'#d37c69':j===7?mint:'#649bcd')
        if([0,7,14].includes(j))t(j,x,48)
      }
      if(!s.includes('试纸')&&!s.includes('中和')){
        const values=s.includes('酸雨')?[Number(nums.find(v=>v!=='5.6'))]:s.includes('分别为')?nums.map(Number):[Number(nums.at(-1))]
        for(const v of values)if(Number.isFinite(v))arrow(19+15*v,3,19+15*v,19,gold)
        if(s.includes('酸雨'))l(103,21,103,40,gold,2)
      }
      break
    }
    case 'energyDown':case 'energyUp':{
      const down=tag==='energyDown',left=down?14:48,right=62-left
      l(43,left,103,left,mint,4);l(145,right,205,right,hi,4)
      arrow(108,left,140,right,hi);t('反应前',73,62-left);t('反应后',175,62-right)
      break
    }
    case 'reaction':{
      const q=(x:number,c:string,v:string)=>{disc(x,32,16,c);t(v,x,31,c)}
      if(n===2){q(37,blue,'甲');t('+',65,31);q(92,mint,'乙');q(189,hi,'丙')}
      else{q(59,blue,'甲');q(156,mint,'乙');t('+',183,31);q(211,hi,'丙')}
      arrow(114,32,134,32,hi);break
    }
    case 'meal':{
      ;['玉米','蝗虫','蛙','蛇'].forEach((v,i)=>{
        const x=32+62*i
        t(v,x,31,step&&!i?gold:paper)
        if(i<3)arrow(x+17,32,x+41,32,mint)
      })
      break
    }
    case 'segment':{
      for(const [i,v] of ['O','N','M'].entries()){
        const x=[40,152,208][i]
        t(v,x,48);dot(x,28)
      }
      l(40,28,152,28,hi,4);l(152,28,208,28,blue,4)
      if(step)dot(96,28,gold);break
    }
    case 'gas':case 'water':{
      const water=tag==='water'
      for(const direction of [-1,1]){
        const x=124+direction*(water?42:55),y=water?44:32
        l(124,water?19:32,x,y,soft,5);disc(x,y,14,mint);t(water?'H':'O',x,y-1)
      }
      disc(124,water?19:32,17,hi);t(water?'O':'C',124,water?18:31,hi);break
    }
    case 'dilute':case 'transition':{
      const more=s.includes('加少量糖'),gas=tag==='transition'
      for(let i=0;i<2;i++){
        const x=60+i*128,y=i&&!more&&!gas?13:30
        p.box(x-25,gas?8:y,50,gas?48:56-y,4,gas?bg:'#205e78')
        p.line([x-25,8,x-25,56,x+25,56,x+25,8],mint,2)
        if(gas)l(x-25,8,x+25,8,mint)
        for(let j=0;j<(i&&(more||gas)?6:4);j++)dot(x-15+j%3*15,(gas?18:y+6)+Math.floor(j/3)*(gas?24:49-y),hi,3)
      }
      arrow(99,32,149,32,hi);break
    }
    case 'gene':{
      for(let j=0;j<5;j++){
        l(58+j*33,13,58+j*33,26,j===2?gold:soft,8)
        l(58+j*33,37,58+j*33,50,j===2?gold:soft,8)
      }
      l(50,10,198,10,mint,4);l(50,54,198,54,blue,4)
      if(step)t('?',160,31,gold)
      break
    }
  }
}
