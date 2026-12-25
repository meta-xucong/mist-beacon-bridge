import mix from '../personal/mix.mjs'
import ecology from '../personal/ecology.mjs'
import elementary from '../personal/elementary.mjs'
import advanced from '../personal/advanced.mjs'
import biology from '../personal/biology.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import rational from '../personal/rational.mjs'
import linear from '../personal/linear.mjs'
import geometry from '../personal/geometry.mjs'
import curves from '../personal/curves.mjs'
import functions from '../personal/functions.mjs'
import vectors from '../personal/vectors.mjs'
import chemistry from '../personal/chemistry.mjs'

// Chapter number offset, topic slot by chapter (0 means supplemental only), additional topics after the archived slots.
const scope=[
  '1 231313344','1 41223222','1 313232313','1 1111122333','1 1212223341','1 121231342','1 112323443','1 11122233','1 13123343','1 21232344','1 11123444','1 11234',
  '1 1223','5 212134 平行线与坐标 不等式 统计调查','11 11122','16 12234 一次函数 数据分析','21 13224 二次函数 概率初步','26 1223 投影与视图',
  '1 13142 不等式 指数与对数','6 31242 向量 统计','1 123 空间向量 直线与圆 圆锥曲线','4 12 数列 导数','6 123 计数原理 随机变量 统计分析',
  '1 111112','7 112233 压强与浮力 功与机械','13 1123333441 电路与功率 电磁与信息',
  '1 1122 运动描述 力与运动','5 1122 曲线运动 引力与能量','9 11223 电场 电路 电磁现象','1 1223 动量 振动与波 光学',
  '1 11222 磁场与感应 交流电与传感','1 11122 热学 近代物理',
  '1 1122334','8 21334 金属 酸碱与盐 化学与生活','1 1223','5 1423 反应与能量','1 3142 热效应 水溶液','1 123','1 11234 高分子',
  '1 132 细胞与层次','4 2 人体与健康','5 12 多样性保护','7 11','1 121223 细胞历程','1 111112','1 11123 植物调节','1 1111','1 1122 生物科学与社会 遗传与伦理'
]
const hints=['读清题意，标出已知量和目标量。','先确定研究对象，再统一单位。','辨清物质组成、变化条件和守恒关系。','先区分结构、功能和观察证据。']
const normalized=s=>s.normalize('NFKC').replace(/[\s.,，。？?！!：:（）()]/g,'').replace(/[−–]/g,'-')
const seedOf=s=>[...s].reduce((v,c)=>Math.imul(v^c.charCodeAt(0),16777619)>>>0,2166136261)
const variable=(key,seed)=>{
  const [tag,params]=key.split(':')
  const [a,b]=params?.split(',').map(Number)??[]
  const rand=m=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return Math.floor(seed/2**32*m)}
  const values={a:a??2+rand(17),b:b??2+rand(14),c:2+rand(7),d:2+rand(8),k:rand(10),u:[2,3,4,5,6,9,10][rand(7)],n:3+rand(12)}
  if(tag==='logN'||tag==='logInv'){
    values.a=2+rand(6);values.c=2+rand(4);values.d=2+rand(5)
  }
  if(tag==='sci'&&a===undefined)values.a=3+rand(7)
  if(tag==='lost')values.c=2+rand(4)
  if(tag==='val')values.c=2+rand(6)
  const generate=generators.get(tag)
  assert.ok(generate,'未定义 '+tag)
  return generate(values)[tag]()
}
const generators=new Map()
for(const mod of [rational,linear,geometry,curves,functions,vectors,chemistry,elementary,advanced,biology,mix,ecology]){
  for(const tag of Object.keys(mod({}))){
    assert.ok(!generators.has(tag),'重复规则 '+tag)
    generators.set(tag,mod)
  }
}
const dec=x=>String(Number(x.toFixed(4)))
const format=(id,data,tag)=>{
  const [tier,prompt,answer,explanation,foils]=data
  let right=answer,wrong=foils?.split('~')
  if(!wrong){
    assert.ok(Number.isFinite(answer),id+' '+answer)
    right=dec(answer)
    const delta=Number.isInteger(answer)?(Math.abs(answer)>100?10:1):0.1
    // The correct choice must not systematically be the median value.
    const offsets=[[-1,1],[-1,-2],[2,1],[-2,1],[3,-1],[1,3],[-3,-1]]
    const possible=offsets.filter(pair=>answer<0||pair.every(d=>answer+d*delta>=0))
    const pair=possible[seedOf('foil:'+id)%possible.length]
    wrong=pair.map(k=>dec(answer+k*delta))
  }
  const labels=seedOf('order:'+id)%2?wrong.reverse():wrong
  const seed=seedOf(id),at=seed%(1+wrong.length)
  labels.splice(at,0,right)
  const score=1+(tier-1)*6+Math.min(5,Math.floor(prompt.length/11)+(labels.length===3?1:0))
  return {tier,prompt,labels,answer:'ABCD'[at],explanation,score,tag}
}
const guide=new Map(),seen=new Set()
function generateCard(id,source){
  let key=source.slice(1).split(':')[0],tag=source.startsWith('@')?key:''
  for(let j=0;j<400;j++){
    const [q,right,wrong,why]=source.slice(1).split('|')
    const data=tag?variable(source.slice(1),seedOf(id+'-'+j)):[+source[0],q,right,why,wrong]
    const card=format(id,data,tag)
    const canon=normalized(card.prompt)
    if(!seen.has(canon)){seen.add(canon);return card}
    if(!tag)break
  }
  throw Error('题面重复 '+id+' '+source)
}
export function extend({rows,books,byId,courses,addCard}){
  const files=['junior','science',...Array.from({length:8},(_,i)=>'map-'+(12+i)),...Array.from({length:7},(_,i)=>'chem-'+(32+i))]
  const assignments=new Map()
  for(const f of files){
    let book
    for(const line of fs.readFileSync('personal/'+f+'.psv','utf8').trim().split(/\r?\n/)){
      if(line.startsWith('#')){book=line.slice(1);continue}
      const id=line.split(' ')[0],r=byId.get(id)
      assert.ok(r&&r.bookId===book&&!r.card&&!assignments.has(id),'审查表重复或跨册 '+id)
      assignments.set(id,line.slice(id.length+1))
    }
  }
  assert.equal(assignments.size,2788)
  for(const r of rows)if(r.card)seen.add(normalized(r.card.prompt))
  for(const [index,b] of books.entries()){
    const [start,slots,...names]=scope[index].split(' ')
    const points=courses.get(b.id)?.points??[]
    const topics=[...points.map(p=>p.name),...names]
    for(const p of points)guide.set(p.name,p.guide)
    for(const r of rows.filter(r=>r.bookId===b.id&&!r.card)){
      const entry=assignments.get(r.id)
      assert.ok(entry,r.id)
      if(entry[0]==='!'){
        const into=entry.slice(1)
        if(into==='omit'){r.status='不纳入';r.reason='不适合本项目的练习范围，仅留定位';continue}
        assert.ok(byId.get(into)?.bookId===b.id&&byId.get(into).card,r.id+' 合并目标无效')
        r.status='合并';r.reason='与 '+into+' 同一考核任务，保留一次';r.mergedInto=into;continue
      }
      const slot=+slots[Number(r.chapterId.split('_ch').pop())-Number(start)]
      const topic=topics[slot-1]
      assert.ok(topic,[r.id,slot,topics].join(' '))
      const hint=guide.get(topic)??hints['MPCB'.indexOf(b.subject)]
      const card=generateCard(r.id,entry)
      const note=entry.split('|')[4]
      r.method=card.tag?'同考点重新设题，按新条件计算或判定':'独立改写短问，核对所选知识关系和答案'
      addCard(r,topic,hint,'',card,note||r.method)
    }
  }
  assert.equal(rows.filter(r=>r.card).length,3196)
}
// Within each volume, groups follow the archived theme order. New exercises have their own IDs.
// Repeated numerical instantiations never create extra first-answer credit.
const training=[
  'shells minusTen takeBack boatCount/tens/firstRight bell lineUp/makeTen carry',
  'back back2 change10/tenDigit series twoD shelf tag2/coins10 shop',
  'twoD shelf shop2 classCnt/table timesPlus/measure timeSum readClock',
  'split mixCalc leftTeam queue2 chicken3/weight digitFour dozens/blocks',
  'sec readClock roundTime/threePlus timesA/perimeter frame3/meetSet setInv',
  'time24 timeSum/multLong divLong tickets3/tile3 perimeter/pair3',
  'big bigunit/angle4/travel4 stack4 trip4/wait4',
  'assoc right4 dist4 mixCalc/inner trisum angleInv/avgInv avg3',
  'decimal5 decShop/marbles/eq5 equation eqparen/plant5 plantBack',
  'multi5/crate boxInv cube cubeEdge rectEdge/frac5 fracBack/balance5',
  'frac6 unitDiv part/ratio6 ratioBack ratioDiff/circle6 radius arc/percent revPct',
  'off6 loss/cylinder coneV cylInv/scale6 direct/pigeon6 drawer',
  'opposite/equation/inner','root/parallel/ineq/avg3','inner/diffNum','likeRoot/pyth/intersect/avg3','qr/origin/vertex/urn',
  'inv invK invcross invApp/sim simArea shade sine sinLen towerH/scale net', 'fn/sineSin/qineq/logN','modZ/pairP/dotV/weighted',
  'spatial unitV spaceD dotV/rCircle chordH fitline mid/ellipse hyp',
  'term arithmetic geometric sumn/diff1 diff2 diff3 diff4',
  'choose permute pairP choose3 diceCnt/trials expValue trialVar/regress weighted variance',
  'lens echo unitDiv avgSpeed loud stopwatch/density rho pitch',
  'gravity netF/pressure buoy/lever powerW workR liftP',
  'heatP saveE/current/volts wire joule seriesR',
  'deltaV acc kin jet/netF force slide brake',
  'horiz circleP centri revolve orbit/grav ekin fall planet',
  'field potential capacitor/terminal volts current/emf',
  'moment impulse crash/wave waveback osc oscPath/reflectA glass',
  'magnet motor emf flux/turns ac wire sineI sense currentAC powerAC',
  'thermo gas heatP heatWork/photon halfLife massnum atomB proton',
  'air/atomic massnum/mass carbon carbonate waterMass/formula',
  'solute percentSol dilute sat blendSol/ironMass mgMass/acid alkali carbonate/percentN',
  'moles conc stoich/ferrous alE/ionE massnum',
  'val/alkene alkane/ore atomUse/heat rateC',
  'eqK convert rateC/battery znE/heatScale hess bondHeat/pH pOH titrate',
  'ionE atomic shell/orbital pi sigma/cell coord',
  'alkane empirical/ester aldehyde/peptide/polymer',
  'oneTest lightB/seed leaf leafNet groupLeaf stomata vein seedCount germinate/lenses widthB cellDiv',
  'balanceWater renal waterLoss/pulseRest breath dietB pulseChange breathCompare foodEnergy lung blood',
  'legsB limbsB behavior animalCtrl animalRate behaveC wings/diversity shared sampleB decline habitat species',
  'frog survive genotype mendel probGene geneTwo familyB pairsB cocoon pupae hybrid hybridF',
  'cellRatio lenses cellCount/cellWater cellNet cellArea dry/cellDiv cellT cellCycle mitosis',
  'chrom genotype mendel geneTwo geneA hybrid hybridF geneT doubleB dnaShare/geneF evolution diffB',
  'nerveSpeed tempRange response neuron neuron2 tissue balanceB/immune/plantB ctrlB plantRate',
  'birds eco sampleB food ecoEnergy catchB energyB areaB migrate trophic',
  'labelB evidenceB claimB ratioB verifyB costB studyB/reportB privacyB surveyB biasB consent rightsB voteB percentB'
]
const demand=[3,4,4,4,4,7,4,4,4,4,4,7,5,5,5,5,5,7,5,5,5,5,5,8]
const size=demand.reduce((s,n)=>s+n,0)
const sum=(list,f)=>list.reduce((n,v)=>n+f(v),0)
const order=(a,b)=>a.priority-b.priority||a.id.localeCompare(b.id,'en')
function diversify(list) {
  // Split the tail as well as the head. A large block of one formula at either end
  // would otherwise be consumed in consecutive fights even with unseen-card priority.
  const ordered=[]
  for(let start=1;start<=24;start+=6){
    const band=list.filter(q=>q.priority>=start&&q.priority<start+6)
    const bins=Object.values(Object.groupBy(band,q=>q.evidenceId))
    // Disperse families inside the same difficulty tier. Singletons retain their relative order.
    const ranked=bins.flatMap(group=>group.map((q,i)=>({
      q,pos:group.length===1?band.indexOf(q)/band.length:(i+.5)/group.length
    })))
    ranked.sort((a,b)=>a.pos-b.pos||order(a.q,b.q))
    ordered.push(...ranked.map(r=>r.q))
  }
  return ordered
}
export function supply({items,books,courses}){
  const later=[],exercises=new Map(),prompts=new Set()
  for(const line of fs.readFileSync('personal/second-chance.psv','utf8').split(/\r?\n/)){
    if(!line||line.startsWith('#'))continue
    const transfer=line.startsWith('*')
    const [name,prompt,key,x,y,why]=line.slice(transfer?1:0).split('|')
    assert.ok(why&&key&&x&&y&&new Set([key,x,y]).size===3,line)
    if(!exercises.has(name))exercises.set(name,[])
    exercises.get(name).push({transfer,prompt,key,x,y,why})
  }
  for(const [index,b] of books.entries()){
    const course=courses.get(b.id)
    assert.ok(course&&course.points.length<=4,b.id)
    const names={
      math_2a_rjb:{3:'测量与图形'},
      math_2b_rjb:{1:'运算与图形变化'},
      math_3b_rjb:{1:'时间、方向与统计'},
      math_4b_rjb:{2:'图形与三角形'},
      math_5a_rjb:{3:'位置与方程'},
      math_5b_rjb:{4:'统计与推理'},
      math_6a_rjb:{1:'分数与方向',4:'百分数与统计'},
      math_8a_rjb:{2:'整式与分式'},
      math_9a_rjb:{2:'旋转与圆'},
      math_9b_rjb:{2:'相似与三角函数'},
      biology_8b_rjb:{1:'遗传、演化与健康'},
      biology_bx1_rjb:{2:'细胞物质与功能'},
      biology_xzxbx1_rjb:{1:'稳态与调节'}
    }[b.id]
    if(names)for(const p of course.points)if(names[p.order])p.name=names[p.order]
    const base=items.filter(q=>q.ref.book===b.id&&q.kind==='base').sort(order)
    const params=training[index].split('/').flatMap((group,i)=>group.split(' ').map(tag=>({point:course.points[i],tag})))
    for(const {point,tag} of params)assert.ok(point&&generators.has(tag),b.id+' '+tag)
    for(const q of base)if(q.ref.recipe)q.evidenceId='E-'+q.point+'-'+q.ref.recipe
    for(const p of course.points){
      const rows=base.filter(q=>q.point===p.id)
      const groups=Object.groupBy(rows,q=>q.evidenceId)
      const single=rows.filter(q=>groups[q.evidenceId].length===1&&!params.some(t=>t.point===p&&t.tag===q.ref.recipe))
      const keep=Math.min(3,single.length,Math.max(0,Object.keys(groups).length-4))
      for(let i=0;i<keep;i++)single[Math.floor((i+.5)*single.length/keep)].mailOrder=i+1
    }
    const active=base.filter(q=>!q.mailOrder)
    const tier=score=>Math.floor((score-1)/6)
    const bin=Array.from({length:4},(_,i)=>active.filter(q=>tier(q.priority)===i).length)
    for(const option of params){
      option.band=variable(option.tag,42)[0]-1
      option.count=0
    }
    const fill=limit=>{while(active.length<limit){
      const option=params.filter(x=>!x.full).sort((x,y)=>(bin[x.band]/[26,27,32,33][x.band]+x.count/10)-(bin[y.band]/[26,27,32,33][y.band]+y.count/10))[0]
      if(!option)break
      const {tag,point}=option,raw=b.id+'_practice_'+tag.toLowerCase(),id='Q_'+raw+'_v'+(++option.count)
      if(/^(oneTest|lightB|limbsB|animalCtrl|probGene|familyB|frog|cellRatio|neuron|ctrlB|privacyB|reportB|claimB|surveyB|breathCompare)$/.test(tag))option.full=true
      const model=base.find(q=>q.point===point.id)
      let card
      try{card=generateCard(id,'@'+tag)}catch(e){if(!e.message.startsWith('题面重复'))throw e;option.full=true;continue}
      const {prompt,labels,answer,explanation,score}=card
      const q={...model,id,revision:1,evidenceId:'E-'+point.id+'-'+tag,priority:score,mailOrder:0,difficulty:score<=8?1:score<=16?2:3,
        choices:labels.map((label,j)=>({id:'ABCD'[j],label})),prompt,answer,explanation,hint:point.guide,source:'personal/practice/'+raw,
        ref:{...model.ref,raw,chapter:b.id+'_practice',score,adapted:true,recipe:tag,variant:option.count}}
      items.push(q);active.push(q);bin[tier(score)]++
    }
    }
    fill(size)
    assert.ok(active.length>=size,b.id+' 无可用补练')
    // Allocate the original identities before extending any volume.
    later.push(()=>{
      base.push(...active.filter(q=>q.ref.variant))
      for(const q of base)q.mailOrder=0
      for(const p of course.points){
        const list=base.filter(q=>q.point===p.id)
        const tasks=exercises.get(p.name)??[]
        for(const [i,line] of tasks.entries()){
          const {transfer,prompt,key,x,y,why}=line
          const recipe='reserve'+p.order+'n'+(i+1)
          const raw=b.id+'_practice_'+recipe,id='Q_'+raw+'_v1'
          const score=transfer?16:Math.min(15,4+i*2)
          const card=format(id,[2,prompt,key,why,x+'~'+y],recipe)
          const q={...list[0],id,revision:1,evidenceId:'E-'+p.id+'-'+recipe,kind:transfer?'transfer':'base',changedContext:transfer,
            family:transfer?p.id+'-'+recipe:p.id,priority:score,mailOrder:0,difficulty:score<=8?1:2,
            choices:card.labels.map((label,j)=>({id:'ABCD'[j],label})),prompt,answer:card.answer,explanation:why,
            hint:'把条件逐条对照，想一想哪一项符合。',source:'personal/practice/'+raw,
            ref:{raw,book:b.id,tag:list[0].ref.tag,chapter:b.id+'_practice',score,adapted:true,recipe,variant:1}}
          assert.ok(!seen.has(normalized(prompt)),prompt)
          seen.add(normalized(prompt))
          items.push(q)
          if(!transfer){base.push(q);list.push(q)}
        }
        const groups=Object.groupBy(list,q=>q.evidenceId)
        const single=list.filter(q=>groups[q.evidenceId].length===1&&!params.some(t=>t.point===p&&t.tag===q.ref.recipe))
        const keep=Math.min(3,single.length,Object.keys(groups).length-6)
        assert.ok(keep>=2,p.id+' 来信不足 '+keep)
        for(let i=0;i<keep;i++)single[Math.floor((i+.5)*single.length/keep)].mailOrder=i+1
      }
      active.splice(0,active.length,...base.filter(q=>!q.mailOrder))
      fill(226)
      const arranged=diversify(active.sort(order))
      let offset=0
      for(let j=0;j<24;j++){
        const end=Math.floor(active.length*sum(demand.slice(0,j+1),n=>n)/size)
        assert.ok(end-offset>=demand[j])
        for(const q of arranged.slice(offset,end))q.ref.rank=j+1
        offset=end
      }
      // A transition between stages must offer a choice of at least two solution families.
      // Exchange within the nearest complexity range without changing either station's supply.
      const stages=demand.map((_,i)=>active.filter(q=>q.ref.rank===i+1))
      for(const group of stages){
        const a=group[0]
        if(group.some(q=>q.evidenceId!==a.evidenceId))continue
        const other=stages.flatMap(set=>set.filter(q=>q.evidenceId!==a.evidenceId&&set.some(j=>j!==q&&j.evidenceId!==a.evidenceId)))
        const distance=q=>Math.abs(a.priority-q.priority)*3+Math.abs(a.ref.rank-q.ref.rank)
        const b=other.sort((q,r)=>distance(q)-distance(r))[0]
        assert.ok(b,a.id)
        const peer=stages[b.ref.rank-1]
        peer[peer.indexOf(b)]=a;group[0]=b
        const rank=a.ref.rank;a.ref.rank=b.ref.rank;b.ref.rank=rank
      }
      for(const group of stages)assert.ok(new Set(group.map(q=>q.evidenceId)).size>=2,b.id)
      for(const q of base.filter(q=>q.mailOrder))q.ref.rank=arranged.find(i=>i.priority>=q.priority)?.ref.rank??24
      for(const p of course.points){
        const qs=items.filter(q=>q.point===p.id)
        const pool=qs.filter(q=>q.kind==='base'),transfers=qs.filter(q=>q.kind==='transfer')
        const count=new Set(pool.map(q=>q.evidenceId)).size,families=new Set(transfers.map(q=>q.family)).size
        p.capacity={base:count,extra:pool.length-count,transfer:transfers.length,families,diagnostic:qs.filter(q=>q.kind==='diagnostic').length,
          reserve:pool.filter(q=>q.mailOrder).length,stars:count<4?1:families>=2&&transfers.some(q=>q.changedContext)?3:2}
      }
    })
  }
  for(const name of exercises.keys()){
    assert.equal([...courses.values()].flatMap(c=>c.points).filter(p=>p.name===name).length,1,name)
  }
  for(const run of later)run()
  const cues=[
    [/隔音|噪声|消声/,'区分发声处、传播路上和听者耳边。'],
    [/回声/,'声音走了去和回两段路。'],
    [/振动|赫兹|音调|声带/,'先分清振动的快慢和振幅的大小。'],
    [/光轴|凸透镜|凹透镜/,'回想平行光线通过透镜后的方向。'],
    [/反射角|平面镜/,'先找法线，留意角是从哪里量起。'],
    [/平均速度/,'用总路程除以总时间。'],
    [/密度/,'先比较质量与体积的比值。'],
    [/正方形|长方形|三角形/,'想一想图形的边和角，试着画一画。'],
    [/分钟|时刻|时整/,'一小时是60分钟，先统一时间单位。'],
    [/阴影|摸出|硬币|等可能/,'先列出所有可能的情况，再比较机会。'],
    [/间隔|锯成|闪一次/,'画点表示位置，数一数相邻的空隙。'],
    [/电荷|电子转移/,'分清带电的正负与电荷的相互作用。'],
    [/呼气|排尿|肾小管/,'想想物质经过了哪些器官，最后去了哪里。']
  ]
  for(const q of items){
    const cue=cues.find(([pattern])=>pattern.test(q.prompt))
    if(cue&&((q.subject==='P'&&cues.slice(0,7).includes(cue))||
        q.subject==='M'&&cues.slice(7,11).includes(cue)||cues.slice(11).includes(cue)))q.hint=cue[1]
    const k=normalized(q.prompt)
    assert.ok(!prompts.has(k),'重复题面 '+q.id+' '+q.prompt)
    prompts.add(k)
    assert.ok(q.prompt.length<=56&&q.explanation.length<=65&&!q.prompt.includes('undefined'),q.prompt)
  }
}
