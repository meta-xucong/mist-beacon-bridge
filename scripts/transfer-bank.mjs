import assert from 'node:assert/strict'
import fs from 'node:fs'

const formats=['math','physics','chemistry','biology']
const ids='ABC'
const permutations=['ABC','ACB','BAC','BCA','CAB','CBA']
function shuffle(labels,seed){
  return Array.from(permutations[seed%6],k=>labels[ids.indexOf(k)])
}
function format(rows,index,seed,tip){
  const [prompt,solution,why]=rows[index]
  assert.ok(prompt&&solution&&why&&rows[index].length===3,prompt)
  const options=labels=>labels.map((label,j)=>({id:ids[j],label}))
  if(/^-?\d+(\.\d+)?$/.test(solution)){
    return {format:'number',choices:[],answer:solution,hint:why,explanation:why+' 结果为 '+solution+'。'}
  }
  if(solution.includes('>')){
    const ordered=solution.split('>')
    assert.equal(new Set(ordered).size,3)
    const labels=shuffle(ordered,1+seed%5)
    return {format:'sequence',choices:options(labels),answer:ordered.map(k=>ids[labels.indexOf(k)]).join(''),
      hint:why,explanation:why+' '+ordered.join(' → ')}
  }
  const others=rows.filter((_,i)=>i!==index)
  others.splice(seed%3,1)
  const three=[rows[index],...others]
  const labels=shuffle(three.map(r=>r[1]),seed)
  const reasons=shuffle(three.map(r=>r[2]),Math.floor(seed/7)+index*5)
  return {format:'match',choices:options(labels),reasons,answer:ids[labels.indexOf(solution)]+ids[reasons.indexOf(why)],
    hint:tip,explanation:solution+'。'+why+'。'}
}

// Optional same-book stepping stones for a short lesson. Never prerequisites for campaign access.
const links=new Map([
  ['10以内加减','数与组成'],['20以内加法','10以内加减'],['认识人民币','两位数与规律'],
  ['乘法口诀','两位数加减'],['周长和分数','加减与倍数'],['集合与重叠','加减与倍数'],
  ['面积与小数','多位数乘除'],['搭配与计数','多位数乘除'],['数据与安排','乘除与数量关系'],
  ['平均数','运算定律'],['分数计算','因数与倍数'],['比和比例分配','分数与方向'],
  ['百分数与统计','比和比例分配'],['代数式和方程','有理数'],['不等式','实数与方程'],
  ['勾股与四边形','根式'],['二次函数','一元二次方程'],['投影与视图','相似与三角函数'],
  ['三角函数','集合与函数'],['指数与对数','集合与函数'],['圆锥曲线','直线与圆'],
  ['随机变量','计数原理'],['统计分析','随机变量'],['压强与浮力','力和运动'],
  ['功与机械','力和运动'],['电路与功率','电荷'],['电磁与信息','电路与功率'],
  ['力与运动','运动描述'],['引力与能量','曲线运动'],['电路','电场'],['电磁现象','电路'],
  ['光学','振动与波'],['交流电与传感','磁场与感应'],['反应和材料','原子和元素'],
  ['能量与环境','物质与变化'],['酸碱与盐','溶液与物质'],['金属与氧化还原','物质的量与分类'],
  ['水溶液','平衡与反应方向'],['分子间作用','原子结构'],['晶体','分子间作用'],
  ['反应与性质','有机物的结构'],['糖类与蛋白质','有机物的结构'],['高分子','反应与性质'],
  ['绿色植物','细胞与层次'],['排泄与稳态','人体与健康'],['细胞历程','细胞结构'],
  ['进化与适应','遗传与变异'],['免疫','稳态与调节'],['遗传与伦理','生物科学与社会']
])
function prerequisites(courses){
  const filled=new Set()
  for(const {points} of courses){
    for(const p of points){
      const prior=points.find(v=>v.name===links.get(p.name))
      if(prior){p.prerequisites=[prior.id];filled.add(p.name)}
    }
    for(const p of points){
      const seen=new Set()
      for(let item=p;item;item=points.find(v=>v.id===item.prerequisites[0])){
        assert.ok(!seen.has(item.id),'补习环路 '+p.id);seen.add(item.id)
      }
    }
  }
  assert.equal(filled.size,links.size)
}

// Author files hold a worked model plus four stand-alone challenges per new topic.
export function extendTransfer(bank){
  prerequisites(bank.courses)
  const points=bank.courses.flatMap(c=>c.points)
  const byPoint=new Map(points.map(p=>[p.id,p]))
  const filled=new Set(),prompts=new Set(bank.items.map(q=>q.prompt))
  const original=bank.items.length
  const additions=new Map()
  for(const entry of fs.readFileSync('personal/transfer-07.psv','utf8').split(/^#/m).filter(v=>v.trim())){
    const [head,...lines]=entry.trim().split(/\r?\n/)
    const [id,name]=head.split('|')
    assert.ok(!additions.has(id)&&byPoint.get(id)?.name===name&&lines.length===2,head)
    additions.set(id,lines.map(line=>line.replaceAll('−','-').split('|')))
  }
  assert.equal(additions.size,points.length)
  const reserve=[]
  for(const subject of formats){
    const file=fs.readFileSync('personal/transfer-'+subject+'.psv','utf8')
    for(const entry of file.split(/^#/m).filter(t=>t.trim())){
      const [head,...lines]=entry.trim().split(/\r?\n/)
      const [key,name,visual,tip,example,worked]=head.split('|')
      const p=byPoint.get(key)
      assert.ok(p&&!filled.has(key)&&p.name===name&&visual&&tip,head)
      filled.add(key)
      assert.ok(example&&worked&&example.length<=40&&worked.length<=40&&head.split('|').length===6,key)
      Object.assign(p,{visual,tip,example,worked})
      const current=bank.items.filter(q=>q.point===key&&q.kind==='transfer')
      assert.equal(current.length+lines.length,4,key)
      const model=bank.items.find(q=>q.point===key&&q.kind==='base')
      const {book,tag}=model.ref,rows=lines.map(line=>line.replaceAll('−','-').split('|'))
      const combined=rows.concat(additions.get(key))
      for(const [index,entry] of combined.entries()){
        const more=index>=rows.length
        const i=more?index-rows.length:index
        const recipe=(more?'v7p':'v6p')+p.order+'t'+(i+1)
        const raw=book+'_practice_'+recipe
        const [prompt,solution]=entry,score=more?21+i*2:[13,16,19,22][i]
        const choices=more?[entry,...rows.filter(r=>r[1]!==solution)]:rows
        if(more&&!/^-?\d+(\.\d+)?$/.test(solution)&&!solution.includes('>')){
          assert.ok(choices.length===4&&rows.some(r=>r[1]===solution),head+' '+prompt)
        }
        assert.ok(!prompts.has(prompt),'重复 '+prompt)
        prompts.add(prompt)
        const seed=Array.from(raw).reduce((h,c)=>(h*31+c.charCodeAt(0))%104729,7)
        const q={...model,id:'Q_'+raw+'_v1',revision:1,evidenceId:'E-'+p.id+'-'+recipe,
          kind:'transfer',family:p.id+'-'+recipe,changedContext:true,priority:score,mailOrder:0,difficulty:2,
          prompt,...format(choices,more?0:i,seed,tip),source:'personal/practice/'+raw,
          ref:{raw,book,chapter:book+'_practice',tag,score,adapted:true,recipe,variant:1}}
        if(more)reserve.push(q)
        else bank.items.push(q)
        current.push(q)
      }
      assert.equal(new Set(current.map(q=>q.family)).size,6,key)
      assert.equal(new Set(current.map(q=>q.evidenceId)).size,6,key)
      Object.assign(p.capacity,{transfer:6,families:6,stars:3})
    }
  }
  assert.equal(filled.size,149)
  assert.equal(bank.items.length-original,564)
  assert.equal(reserve.length,298)
  bank.items.push(...reserve)
  console.log('迁移',Object.fromEntries(['single','number','sequence','match'].map(k=>[k,bank.items.filter(q=>q.kind==='transfer'&&q.format===k).length])))
}
