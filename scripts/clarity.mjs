// Only the local, adapted library passes through this step. Identities and answer keys stay stable.
const wordings={
  math_3a_rjb_exe15:'小安踢了18下毽子，小文踢了3下。小安踢的次数是小文的几倍？',
  math_4a_rjb_exe20:'三组分别有6、12、24人。选哪种每格人数画条形图，三组都刚好用整格？',
  math_1b_rjb_practice_v7p2t1:'两个两位数的十位都是5，个位分别是2和7。这两个数相差几？',
  math_7a_rjb_practice_v6p1t1:'海平面为0米，向上为正。潜水器在海平面下8米，又下潜5米。现在的高度是多少米？',
  math_6a_rjb_practice_v6p4t4:'用整圆表示全部时间。运动占40%，阅读占35%，其余用来休息。休息对应的圆心角是多少度？',
  chemistry_bx2_rjb_practice_v7p4t1:'反应结束时生成物的总能量高于反应物。按吸热和放热来分，属于哪一类反应？',
  math_5a_rjb_practice_reserve1n1:'两个正数相乘。一个因数变为原来的10倍，另一个变为原来的百分之一。积变为原来的多少？',
  math_1a_rjb_exe23:'有8只小鸭。先走了2只，又走了2只。还剩几只？',
  math_1a_rjb_exe16:'把8个圆分成两堆，哪两个数加起来正好是8？',
  math_1a_rjb_exe6:'在●左边放▲，在●上面放■，在●下面放◆。●左边是什么？',
  math_1b_rjb_exe5:'小文套中12个圈，小安套中7个圈。小文多套中几个？',
  math_1b_rjb_exe7:'有8个大人和6个孩子。谁多？多几个？',
  math_1b_rjb_exe22:'每行从左到右写10个数，从1接着往下写。第7行从右数第5个数是几？',
  math_2a_rjb_exe23:'一张床长1（ ）90（ ）。两个空依次填什么单位？',
  math_2b_rjb_exe1:'把12个竹笋平均放在4只盘子里，每盘几个？',
  math_2b_rjb_exe10:'1020 ○ 999，圆圈里应该填什么符号？',
  math_2b_rjb_exe14:'语文、数学、道德与法治各有一本，三人各拿一本。小雨拿语文，小雪没拿数学。小刚拿了哪本？',
  math_2b_rjb_exe18:'12人喜欢跳绳，8人喜欢跑步。喜欢跳绳的多几人？',
  math_1a_rjb_practice_v7p4t2:'算出每张卡上的和，再把三张卡从大到小排好。',
  math_2b_rjb_practice_reserve3n2:'梨、桃、苹果各一个，甲乙丙各拿一个。甲拿梨，乙没拿桃。谁拿了桃？',
  math_2b_rjb_practice_reserve3n3:'三个盒子排成一行。钥匙在其中一个盒子里，左边和中间都没有。它在哪个盒子里？',
  math_4a_rjb_practice_v6p4t4:'一格代表5箱。甲有7格，乙有4格。甲比乙多几箱？',
  math_4a_rjb_practice_v7p4t2:'前三周分别卖了20、35、30件。要让四周平均每周卖30件，第四周要卖几件？',
  math_6a_rjb_practice_v7p4t2:'一个整圆代表所有被调查的人。喜欢阅读的15人占90°的扇形。共有多少人参加调查？',
  biology_7a_rjb_exe3:'同一窝小猪长得各不相同。说这种差异是遗传现象，对吗？',
  physics_9_rjb_practice_v6p4t2:'电动机的通电线圈在磁场中受力转动。使线圈转动的力来自什么作用？'
}
export function clarify(q){
  const r=q.ref
  q.prompt=wordings[r.raw]??q.prompt
  q.explanation=q.explanation.replace(/原键[A-D]?已修订。/g,'')
  if(r.raw==='math_3a_rjb_exe25')q.choices[0].label='3/5'
  q.prompt=q.prompt
    .replace(/体积扩大(\d+)倍，压强/,'体积变为原来的$1倍，压强')
    .replace(/^同一标本放大(\d+)倍后图宽(\d+)毫米，实际宽几毫米？$/,'标本图的宽是实际宽度的$1倍。图宽$2毫米，标本实际宽几毫米？')
    .replace(/^初次反应峰值(\d+)单位，再次(\d+)单位，后者是前者几倍？$/,'初次免疫反应的峰值为$1单位，再次为$2单位。再次反应的峰值是初次的几倍？')
    .replace(/^班级有(\d+)人，今天女生(\d+)人，男生(\d+)人到场，没到几人？$/,'全班$1人。今天来了$2名女生和$3名男生。有几人没来？')
    .replace(/^一支笔(\d+)角，一个本(\d+)角，付(\d+)元找回几角？$/,'买一支$1角的笔和一本$2角的本子。付$3元，找回几角？')
    .replace(/^有(\d+)元，买(\d+)本书，每本(\d+)元，找回几元？$/,'买$2本书，每本$3元。付$1元，找回几元？')
    .replace(/^每袋(\d+)颗，(\d+)袋外还有(\d+)颗/,'每袋有$1颗糖。有$2袋，另有$3颗')
    .replace(/^每份有(\d+)个果子，(\d+)份比一份多多少个/,'每份有$1个果子。$2份比1份多几个')
    .replace(/^先放(\d+)颗，再放(\d+)颗/,'先放$1颗珠子，再放$2颗')
    .replace(/^蓝船从左数第(\d+)，右边还有(\d+)只，共几只/,'小船排成一行。蓝船从左数第$1只，右边还有$2只。共有几只船')
    .replace(/^数字(\d+、\d+、\d+、\d+)各用一次，已有/,'数卡$1各有一张。拿走了')
    .replace(/(拿走了\d+、\d+、\d+)，缺几？/,'$1，还剩哪张？')
    .replace(/^按相同的间隔填数，/,'每次加同一个数。空格里填几？')
    .replace(/^血液模型图中红色标记/,'血液模型上有红色标记')
    .replace(/^图册把叶片放大(\d+)倍，原长(\d+)厘米，图中几厘米？/,'叶片原长$2厘米。放大后的长度是原来的$1倍，放大后长几厘米？')
    .replace(/^两人同向，前者每分走/,'两人同时同向出发。前面的人每分走')
    .replace(/^相距(\d+)米，前者每秒/,'两人同时同向出发，相距$1米，前面的人每秒')
    .replace('，后者每分走','，后面的人每分走').replace('，后者要在','，后面的人要在')
  if(q.ref.recipe==='timeSum')q.prompt=q.prompt.replace(/^早上/,'上午').replace('分开始，过','分出发，过')
  if(q.ref.recipe==='takeBack'&&q.prompt.includes('又收到0张'))q.prompt=q.prompt.replace('又收到0张','没有再收到贴画')
}

// Keys refer to the adapted exercise or generator. No solution or answer position is available here.
const figures={
  '1a':{
    exe28:'□ + □ = 8',exe18:'8 − 3 = ?',exe20:'10 − 3 = ?',exe22:'5 + 2 + 1 = ?',exe23:'8 − 2 − 2 = ?',
    exe24:'4 + 5 − 7 = ?',exe27:'7 + 2 − 5 = ?',exe17:'3     4     5   →   □ + □ = 9',exe29:'●●   ●●   ●●   ●●',
    exe15:'1 + 6   →   2 + □   →   …',exe16:'□ + □ = 8',exe21:'□ + □ = 10',exe35:'1 × 10 + 2 = ?',exe37:'[ 1 ]  1',
    exe4:'前  ←  华   军   玉   刚',exe5:'前  ←  刚   军   雨   玉   华',exe7:'△      ↑      ○',exe31:'@clock 5 0',exe39:'@solids',
    exe6:'@sides',exe11:'@can',exe12:'@cubes',exe33:'8 + ? = 10',exe34:'? − 8 = 5',exe36:'8 + 7 = ?',exe30:'7:00   →   8:00'
  },
  '1b':{
    exe3:'15 − 9 = ?',exe5:'12 − 7 = ?',exe19:'12 − ( 5 + 4 ) = ?',exe10:'35 = □ 个十 + □ 个一',exe11:'41   ○   45',
    exe12:'58   →   10   10   …',exe13:'42   ○   37',exe18:'26 + 2 = ?',exe20:'1 → 5 → 9 → 13 → ?',exe21:'42 → 32 → 22 → 12 → ?',
    exe15:'5    6    8    7   →   □ + □ = 13',exe2:'@diagonal',exe1:'@rect',exe6:'●●●   ▲▲   ▰▰▰',exe7:'8   ○   6    8 − 6 = ?',
    exe9:'△ 4      ○ 4 + 3',exe22:'@row',reserve1n1:'15 − □ = 8 + 1',reserve3n2:'10 角 − 4 角 − 4 角',
    reserve4n2:'@triangle',reserve4n3:'@twins',reserve4n4:'@stamp',reserve4n5:'@cross',reserve4n6:'@grid'
  },
  '2a':{
    exe3:'35 + 2 = ?',exe4:'35 + 37 = ?',exe5:'36 − 19 = ?',exe6:'47 − 15 + 18 = ?',exe21:'28 + 59 = ?',exe10:'3 + 3 + 3 + 3 + 3',
    exe11:'4 × 5 = ?',exe16:'3 × 8 = ?',exe20:'□ 个 2   →   □ × 2',exe2:'13 cm    /    13 m',exe18:'@clock 7 15',
    exe19:'@half',exe23:'1 □   90 □',exe1:'@ruler 2 12',exe8:'@angle',exe13:'红   →    车头 | 车尾    ←   明'
  },
  '2b':{
    exe1:'12 ÷ 4 = ?',exe2:'3 × □ = 12',exe5:'□ × 8 = 56',exe7:'53 − 24 + 38 = ?',exe16:'24 ÷ 5 = □ … □',
    exe10:'1020   ○   999',exe12:'2 kg   ○   2000 g',exe13:'1500 g = □ kg + □ g',exe17:'2000 + 700 + 8 = ?',
    exe14:'雨＝语文    雪≠数学    刚＝？',exe4:'@shift',exe11:'2 个 ≈ 1 g     4 个 ≈ ? g',exe15:'2    4    □    3',exe18:'12 − 8 = ?',
    reserve3n1:'前   ←   黄   蓝   红',reserve3n2:'甲＝梨    乙≠桃    丙＝？',reserve3n3:'@boxes'
  }
}
export function aid({ref:r,prompt}){
  if(!/^math_[12][ab]_/.test(r.book)||!(r.rank>6))return
  const key=r.recipe??r.raw.split('_').at(-1)
  const custom=figures[r.book.slice(5,7)][key]
  if(custom)return custom
  const [a,b,c,d,e,f,g]=prompt.match(/\d+/g)??[]
  switch(key){
    case 'takeBack':case 'shelf':return a+' − '+b+' + '+(c??0)+' = ?'
    case 'carry':return a+' + ? = '+b
    case 'boatCount':return a+' + '+b+' − '+c+' = ?'
    case 'lineUp':return '@line '+a+' '+b
    case 'firstRight':return '@boats '+a+' '+b
    case 'bell':return '@clock '+a+' 0 '+b+' 时'
    case 'makeTen':return a+' + '+b+' = ?'
    case 'change10':case 'back2':case 'classCnt':return a+' − '+b+' − '+c+' = ?'
    case 'shop':return c+' 元 − '+a+' 角 − '+b+' 角'
    case 'series':return [a,b,c,'?'].join('  →  ')
    case 'tag2':return b+' + '+a+' = ?'
    case 'coins10':return a+' 元 + '+b+' 角 = ? 角'
    case 'shop2':return c+' − '+a+' × '+b+' = ?'
    case 'timeSum':return '@clock '+a+' '+b+' '+c+' 分'
    case 'timesPlus':return a+' × '+b+' + '+c+' = ?'
    case 'measure':return '@ruler '+a+' '+b
    case 'leftTeam':case 'queue2':return '( '+a+' − '+b+' ) ÷ '+c+' = ?'
    case 'blocks':return [a,b,c,d].map(v=>[e,f,g].includes(v)?'× '+v:v).join('    ')
    case 'mixCalc':return a+' ÷ '+b+' + '+c+' = ?'
    case 'chicken3':return a+' × '+b+' − '+a+' = ?'
    case 'weight':return a+' × '+b+' = ?'
    case 'split':return a+' ÷ '+b+' = ?'
  }
}
