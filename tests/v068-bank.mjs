// T144. Check the actual rendered hit boxes including the four aid levels.
import './v065-bank.mjs'
import assert from 'node:assert/strict'
import {mkdirSync,writeFileSync} from 'node:fs'
import {courses,cardsFor} from '../src/domain/content.ts'
import {coach} from '../src/domain/coaching.ts'
import {apparatus,blankSlate} from '../src/domain/manipulatives.ts'
import {Paint} from '../src/ui/paint.ts'
import {figure} from '../src/ui/figure.ts'
import {originalTask} from '../src/ui/quiz.ts'
import {picture} from '../src/ui/pictures.ts'
const canvas=new Proxy({},{get:(obj,k)=>obj[k]??(()=>({addColorStop(){},width:10}))})
const p=new Paint(canvas,{})
p.text=()=>{}
const all=courses.flatMap(c=>cardsFor(c.id))
const groups=all.filter(q=>/左边.+右边/.test(q.prompt)),checked=[]
assert.equal(groups.length,39)
let rows=0,other=0
for(const q of groups){
 const pic=picture(q.prompt)
 if(!pic){
   const m=q.prompt.match(/左边(\d+)人，右边(\d+)人/)
   if(!m){other++;continue}
   const a=+m[1],b=+m[2],aid=q.ref?.aid
   assert.equal(aid,'@line '+a+' '+b)
   const heads=[]
   figure({...p,c:canvas,text(){},circle(x,y,r,color){heads.push([x,color])},line(){},box(){}},aid,167,80,334,144)
   assert.equal(heads.length,a+1+b)
   assert.ok(heads.every(([x,c],i)=>(i===a||c!==heads[a][1])&&(i===0||x>heads[i-1][0])))
   rows++;continue
 }
 assert.ok(pic.sides)
 for(const w of [298,334,363,422])for(const level of [0,1,2,3]){
  const task={...q,kit:apparatus(q),hintLevel:level}
  const u={model:{task},sketch:blankSlate(),marks:[],reduced:true,since:0}
  const paint=(width,height)=>{
    p.buttons=[]
    originalTask(p,u,q.prompt,coach(q,level),level,0,0,width,height)
    const m=p.buttons.filter(b=>b.id.startsWith('mark-'))
    assert.equal(m.length,pic.a+pic.b)
    const left=m.slice(0,pic.a),right=m.slice(pic.a)
    assert.ok(Math.max(...left.map(b=>b.x+b.w))<Math.min(...right.map(b=>b.x)),q.id)
    for(const [i,b] of m.entries()){
      assert.equal(b.id,'mark-'+i)
      assert.ok(b.label.includes(i<pic.a?'左边':'右边'))
      assert.ok(b.x>=0&&b.x+b.w<=width+.01&&b.y>=-.01&&b.y+b.h<=height+.01)
      assert.equal(b.disabled,u.marks.includes(i))
      for(const z of m.slice(i+1))assert.ok(Math.min(b.x+b.w,z.x+z.w)-Math.max(b.x,z.x)<.01||
        Math.min(b.y+b.h,z.y+z.h)-Math.max(b.y,z.y)<.01)
    }
    return m.map(({x,y,w,h})=>[x,y,w,h])
  }
  const before=paint(w,185)
  u.marks=[0,pic.a]
  assert.deepEqual(paint(w,185),before)
  paint(545,359)
  checked.push([q.id,w,level])
 }
}
assert.equal(checked.length,144)
assert.equal(rows,27)
assert.equal(other,3)
const spatial=all.filter(q=>/上边.+下边|上面.+下面|上排.+下排|左组.+右组|左边.+右边|先.+再|前面.+后面/.test(q.prompt))
const groupTypes={}
for(const q of spatial){
 const k=picture(q.prompt)?.kind||q.ref?.aid?.split(' ')[0]||q.format||'other'
 groupTypes[k]=(groupTypes[k]??0)+1
}
const data={directional:groups.length,layouts:checked.length,rows,other,spatial:spatial.length,groupTypes}
mkdirSync('artifacts/v068',{recursive:true})
writeFileSync('artifacts/v068/spatial.json',JSON.stringify({data,checked},null,2))
console.log('T144 grouping, counting, expanded view, seated row',data)
