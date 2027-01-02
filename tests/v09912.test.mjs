import test from 'node:test'
import assert from 'node:assert/strict'
import sharp from 'sharp'
import {coastViews,cabinetSheets,galleryArt,voyageEdition} from '../src/ui/sheets.ts'
import {present} from '../src/ui/model.ts'
import {Paint,packDir,landscape} from '../src/ui/paint.ts'
import {stillLife,objectArt} from '../src/ui/harborArt.ts'
import {emptyMark} from '../src/ui/locks.ts'
import {seating} from '../src/ui/souvenirs.ts'
import {harbor,revisit} from '../src/ui/harbor.ts'
import {archive,inspectArchive} from '../src/platform/archive.ts'
import {album,champ} from './v025-fixtures.mjs'

test('海报与透明实物分包，二十件物品取景与缩放',async()=>{
  assert.equal(voyageEdition.length,32)
  assert.equal(galleryArt.length,8)
  for(const id of galleryArt){
    assert.equal(packDir(id),'gallery/')
    assert.equal(landscape(id),coastViews.includes(id))
    const pic=sharp('assets/'+id+'.png')
    const {width,height,hasAlpha}=await pic.metadata()
    if(!cabinetSheets.includes(id)){
      assert.equal(width/height,1.5)
      continue
    }
    assert.deepEqual([width,height,hasAlpha],[1254,1254,true])
    const a=await pic.raw().toBuffer()
    const parts=Object.entries(stillLife).filter(([,v])=>v[0]===id)
    assert.equal(parts.length,4)
    for(const [name,[,x,y,w,h]] of parts){
      assert.ok(x>=0&&y>=0&&x+w<=width&&y+h<=height)
      let occupied=0
      for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)occupied+=Number(a[4*(j*width+i)+3]>100)
      assert.ok(occupied>w*h*.14&&occupied<w*h*.99,name)
      let box
      objectArt({images:{[id]:id},crop:(...args)=>{box=args}},name,19,33,28)
      assert.equal(box[0],id)
      assert.ok(Math.abs(Math.max(box[7],box[8])-28)<.001)
      assert.equal(box[5]+box[7]/2,19)
      assert.equal(box[6]+box[8]/2,33)
    }
  }
})
test('四个未得勋章槽，包括超过贴图阈值的大号槽都只压印，不读取彩色贴图',()=>{
  const noop=()=>{}
  const p={c:{save:noop,restore:noop,translate:noop,scale:noop,beginPath:noop,arc:noop,fill:noop,closePath:noop},circle:noop,line:noop,star:noop,
    crop:()=>assert.fail('unearned art'),images:{}}
  for(const radius of [7,10,16,23])for(let k=0;k<4;k++)emptyMark(p,k,50,60,radius)
})
test('合影每行居中，头顶留出星路，单人到满队都不出画、不挡同伴',()=>{
  for(const [w,h] of [[258,276],[272,312],[342,360],[540,472],[480,360],[300,206]]){
    for(let n=0;n<=10;n++){
      const seats=seating(n,w,h)
      assert.equal(seats.length,n)
      for(const [i,{x,y,size}] of seats.entries()){
        assert.ok(x-size/2>=0&&x+size/2<=w&&y<h&&y-size>=Math.min(40,h*.15)+15)
        for(const other of seats.slice(0,i))
          assert.ok(Math.abs(x-other.x)+.001>=size||Math.abs(y-other.y)>=size)
        const row=seats.filter(a=>a.y===y)
        assert.ok(Math.abs(row[0].x+row.at(-1).x-w)<.001)
      }
    }
  }
})
test('回访只标本岛真实未接回的小船。未通关、暂离、旧档缺项不推荐',()=>{
  const m={all:true,allCleared:true,eligible:true,suspended:false,scheduled:false,homeward:{ports:{10:{best:1}}},area:1,
    fleet:{'2-2':2,'2-3':1,'2-4':1},island:[1,2,3,4,5,6].map(i=>({node:'2-'+i}))}
  assert.equal(revisit(m),2)
  for(const edit of [{fleet:{}},{fleet:{'2-4':2}},{area:0},{area:0,docking:{route:'escort'}},{all:false},{allCleared:false},{eligible:false},{suspended:true},{scheduled:true},{homeward:{ports:{}}}])
    assert.equal(revisit({...m,...edit}),-1)
  assert.equal(revisit({...m,area:0,docking:{route:'fast'}}),5)
})
test('上一版导出直接恢复，不能混入将来版或无题库的档案',()=>{
  const v=JSON.parse(archive(album))
  assert.equal(v.version,'0.99.13')
  for(const version of ['0.99.11','0.99.12'])assert.ok(inspectArchive(JSON.stringify({...v,version}),album.mode))
  for(const edit of [{version:'0.99.120'},{version:'0.99.14'},{catalog:undefined}])
    assert.throws(()=>inspectArchive(JSON.stringify({...v,...edit}),album.mode))
})
test('十级回访时，航程、船组和灯贝各用独立宽度，试算不写档',()=>{
  const source=present(champ)
  for(const [w,h] of [[320,568],[390,844],[640,360],[844,390],[1245,700]]){
    for(const area of [0,1,2,3])for(const shells of [0,30,9999]){
      const p=new Paint(new Proxy({},{get:()=>()=>({addColorStop(){}})}),{keepsake:'album'})
      const rows=[],coins=[]
      p.text=(...a)=>rows.push(a)
      p.crop=(atlas,l,t,sw,sh,x,y,d)=>{if(atlas==='album')coins.push([x,d])}
      const model={...source,screen:'map',rank:10,shells,area}
      harbor(p,{model,reduced:true,panel:'play',stack:[],pressed:'',hover:''},w,h,500)
      const [,left,y,,,,length]=rows.find(a=>/^航程\s*10\s*级$/.test(a[0]))
      const [,right,,,,,digits]=rows.find(a=>a[2]===y&&a[5]==='right'&&a[0]===String(shells))
      const [coin,edge]=coins[0],mid=(left+right)/2
      const radius=h>=530&&w>=835?44:63
      assert.ok(left+length<=mid-radius)
      assert.ok(coin>=mid+radius)
      assert.ok(coin+edge+4<=right-digits)
      if(area)assert.ok(rows.some(a=>a[2]===y&&/^\d\/6$/.test(a[0])&&a[1]+a[6]/2<coin))
    }
  }
})
