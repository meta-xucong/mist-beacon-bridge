import assert from 'node:assert/strict'
import {mkdirSync,writeFileSync} from 'node:fs'
import {charts,targets,strike,rating,replay} from '../src/domain/festival.ts'

export function survey(){
  const rows=[],perfect=new Set()
  for(let c=0;c<charts.length;c++){
    const lines=[new Set(),new Set()]
    for(let w=0;w<2;w++){
      const row={chart:c+1,weapon:w,failed:0,won:0,three:0,short:99,long:0,follow:0}
      function visit(b,line){
        assert.deepEqual(replay(c,w,line),b)
        if(b.end){
          assert.equal(strike(b,0),undefined)
          assert.equal(replay(c,w,line+'1'),undefined)
          if(!b.won){row.failed++;return}
          row.won++
          row.short=Math.min(row.short,b.steps);row.long=Math.max(row.long,b.steps)
          if(rating(b)===3){
            row.three++
            assert.ok(!perfect.has(line),'shared route '+line)
            perfect.add(line)
            lines[w].add(line)
            row.sample??=line
          }
          return
        }
        const {hot,gem,choices}=targets(b)
        assert.ok(hot>=0&&b.left[hot]>0)
        assert.notEqual(hot,gem)
        for(let j=0;j<3;j++){
          const a=choices[j],n=strike(b,j)
          if(!a){assert.ok(!n&&!b.left[j]);continue}
          assert.ok(a.damage.every((d,i)=>d>=0&&d<=b.left[i]))
          assert.ok(a.damage.reduce((n,d)=>n+d,0)<=4)
          assert.equal(a.damage[j],Math.min(b.left[j],w?2:4))
          if(a.link!==j)assert.equal(a.damage[a.link],Math.min(b.left[a.link],w?2:Number(b.left[j]<4)))
          assert.equal(n.hearts,b.hearts-Number(!a.shield))
          assert.equal(n.pearls,b.pearls+Number(j===gem))
          if(n.phase===b.phase)assert.deepEqual(n.left,b.left.map((x,i)=>x-a.damage[i]))
          visit(n,line+j)
        }
      }
      let b=replay(c,w,'')
      visit(b,'')
      while(!b.end)b=strike(b,targets(b).hot)
      row.follow=rating(b)
      for(const policy of ['pearl','safe']){
        let state=replay(c,w,'')
        while(!state.end){
          const {gem,hot,choices}=targets(state)
          const value=a=>Number(a.take)*30+Number(a.shield)*12+a.damage.reduce((n,d)=>n+d,0)
          const safe=[0,1,2].filter(j=>choices[j]).sort((i,j)=>value(choices[j])-value(choices[i]))[0]
          state=strike(state,policy==='safe'?safe:gem>=0?gem:hot)
        }
        row[policy]=rating(state)
      }
      assert.ok(row.three>0&&row.follow<3&&row.long<=12)
      assert.ok(row.short===6&&row.long>6&&row.failed>0,JSON.stringify(row))
      rows.push(row)
    }
    assert.equal([...lines[0]].some(line=>lines[1].has(line)),false,'same perfect line '+c)
  }
  for(const key of ['pearl','safe'])assert.ok(rows.filter(r=>r[key]===3).length<rows.length/4)
  return rows
}
if(process.argv[1]?.endsWith('v043-balance.mjs')){
  const rows=survey()
  mkdirSync('artifacts/v043',{recursive:true})
  writeFileSync('artifacts/v043/balance.json',JSON.stringify(rows,null,2))
  const totals=rows.reduce((sum,r)=>sum.map((n,i)=>n+[r.won,r.failed,r.three][i]),[0,0,0])
  console.log('PASS',rows.length,'weapons and charts, won / lost / perfect',totals,'longest',Math.max(...rows.map(r=>r.long)),'zero shared perfect scripts')
}
