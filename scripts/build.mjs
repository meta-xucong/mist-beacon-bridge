import {notes} from '../src/platform/chimes.ts'
import assert from 'node:assert/strict'
import {expand} from '../src/domain/compact.ts'
import {art,packDir,landscape} from '../src/ui/paint.ts'
import {build} from 'esbuild'
import sharp from 'sharp'
import {mkdir,writeFile,readFile} from 'node:fs/promises'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('..',import.meta.url)))
const personal=process.argv.includes('--personal')
const bank=personal?JSON.parse(await readFile('.local-bank/bank.json','utf8')):null
let lessons
if(personal){
  const {items,...header}=bank
  const pts=header.courses.flatMap(c=>c.points)
  const rows=items.map(q=>{
    const idx=pts.findIndex(p=>p.id===q.point),r=q.ref
    return [q.id,idx,q.revision,q.evidenceId,q.kind,q.family===q.point?'':q.family,q.priority,q.mailOrder,q.difficulty,
      q.choices.map(c=>c.label),q.prompt,q.answer,q.explanation,q.hint===pts[idx].guide?'':q.hint,
      r.chapter.slice(r.book.length+1),r.rank??0,r.recipe??'',r.variant??0,q.format==='single'?'':q.format,q.reasons??null,...r.aid?[r.aid]:[]]
  })
  lessons=JSON.stringify({...header,rows})
  assert.deepEqual(expand(JSON.parse(lessons)),bank)
}
const defs=personal?{PERSONAL_BANK:lessons}:{}
const html=personal?'dist/雾海灯塔队-个人题库.html':'dist/雾海灯塔队.html'
const out=personal?'dist/wechat-personal':'dist/wechat'
if(process.env.CHANNEL && process.env.CHANNEL!=='internal-test')throw Error('仅支持内部试玩渠道')
await mkdir(out+'/assets',{recursive:true})
await mkdir(out+'/expansion/assets',{recursive:true})
await mkdir(out+'/craft/assets',{recursive:true})
const embed={}
const dimensions={lagoon:[1774,887],foundry:[1254,1254],enamel:[1024,1536],dockyard:[1254,1254],
  vapour:[1254,1254],charms:[1254,1254],vista:[1536,1024]}
assert.deepEqual(art.filter(key=>packDir(key)==='craft/').sort(),Object.keys(dimensions).sort())
let craftSize=0
await Promise.all(art.map(async name=>{
  const bg=landscape(name),ext=bg?'jpg':'png'
  const src=sharp('assets/'+name+'.png')
  if(dimensions[name]){
    const {width,height,hasAlpha}=await src.metadata()
    assert.deepEqual([width,height],dimensions[name],name+' 图集尺寸与绘制坐标不一致')
    if(!bg)assert.ok(hasAlpha,name+' 缺少透明通道')
  }
  const bytes=await (bg?src.jpeg({quality:87,mozjpeg:true}):src.png({palette:true,colours:256,dither:.28})).toBuffer()
  embed[name]='data:image/'+(bg?'jpeg':'png')+';base64,'+bytes.toString('base64')
  const folder=packDir(name,personal)
  if(folder==='craft/')craftSize+=bytes.length
  await writeFile(out+'/'+folder+'assets/'+name+'.'+ext,bytes)
}))
// Original short chimes for the offline mini-game.

for(const [name,sequence] of Object.entries(notes)){
  const rate=16000,n=Math.ceil(rate*(sequence.length*.095+.22)),data=Buffer.alloc(44+n*2)
  data.write('RIFF');data.writeUInt32LE(data.length-8,4);data.write('WAVEfmt ',8);data.writeUInt32LE(16,16)
  data.writeUInt16LE(1,20);data.writeUInt16LE(1,22);data.writeUInt32LE(rate,24);data.writeUInt32LE(rate*2,28)
  data.writeUInt16LE(2,32);data.writeUInt16LE(16,34);data.write('data',36);data.writeUInt32LE(n*2,40)
  for(let i=0;i<n;i++){
    let val=0
    sequence.forEach((hz,k)=>{
      const t=i/rate-k*.095
      if(t>=0)val+=Math.sin(hz*2*Math.PI*t)*Math.exp(-t*19)*Math.min(1,t*140)
    })
    data.writeInt16LE(Math.round(4800*val),44+i*2)
  }
  await writeFile(out+'/assets/'+name+'.wav',data)
}
const opts={bundle:true,format:'iife',target:'es2020',platform:'browser',charset:'utf8',minify:true,legalComments:'none'}
const web=await build({...opts,entryPoints:['src/platform/browser.ts'],write:false,define:{...defs,WITH_WORKSHOP:JSON.stringify(personal),EMBED:JSON.stringify(Object.fromEntries(art.map(key=>[key,embed[key]])))}})
const page=(await readFile('src/index.html','utf8')).replace('</style>',(await readFile('src/accounts/short-screen.css','utf8'))+'\n</style>').replace('__COVE__',embed.cove).replace('__APP__',()=>web.outputFiles[0].text.replace(/<\/script/gi,'<\\/script'))
await writeFile(html,personal?page.replace('</title>',' · 个人题库</title>'):page)
if(!personal){
  await writeFile('dist/桥洞救援.html',page)
  await writeFile('dist/苔桥港.html',page)
}else await writeFile(out+'/NOTICE.txt',await readFile('dist/题库来源与许可.txt'))
const endpoint=process.env.WX_WEEK_URL||''
if(endpoint&&!endpoint.startsWith('https://'))throw Error('微信周榜需要 HTTPS 地址')
await writeFile(out+'/expansion/game.js','// 四岛资源包')
const entry='// 海港美术'
await writeFile(out+'/craft/game.js',entry)
craftSize+=Buffer.byteLength(entry)
assert.ok(craftSize<4*1024*1024,'美术分包超限')
console.log('美术分包',Math.ceil(craftSize/1024),'KiB')
if(personal){
  const lesson='GameGlobal.lessonData='+lessons+';'
  assert.ok(Buffer.byteLength(lesson)<4*1024*1024,'题卡分包超限')
  await mkdir(out+'/lessons',{recursive:true})
  await writeFile(out+'/lessons/game.js',lesson)
  console.log('题卡分包',Math.ceil(Buffer.byteLength(lesson)/1024),'KiB')
}
await build({...opts,define:{WITH_WORKSHOP:JSON.stringify(personal),WX_LESSONS:JSON.stringify(personal),WX_WEEK_URL:JSON.stringify(endpoint)},entryPoints:['src/platform/mini.ts'],outfile:out+'/game.js'})
await writeFile(out+'/game.json',JSON.stringify({deviceOrientation:'portrait',showStatusBar:false,subpackages:[{name:'craft',root:'craft'},{name:'expansion',root:'expansion'},...(personal?[{name:'lessons',root:'lessons'}]:[])]},null,2))
await writeFile(out+'/project.config.json',JSON.stringify({projectname:'雾海灯塔队-四岛归航',description:'内部试玩',compileType:'game',appid:'touristappid',setting:{es6:true,minified:true,urlCheck:true}},null,2))
console.log('单文件试玩',path.resolve(html),Math.ceil(Buffer.byteLength(page)/1024),'KiB')
