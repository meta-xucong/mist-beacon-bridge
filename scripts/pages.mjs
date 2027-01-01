// Rebuild Pages from the reviewed offline edition. No private build inputs needed.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {edition} from './edition.mjs'
import {build} from 'esbuild'
import {gzipSync} from 'node:zlib'
import {releaseLoader} from '../server/launch.mjs'
import {expand,columnEdition} from '../src/domain/compact.ts'
import {allQuestions,installLibrary} from '../src/domain/content.ts'
import {art,rescueSheets,voyageSheets,cabinetSheets} from '../src/ui/sheets.ts'

process.chdir(fileURLToPath(new URL('..',import.meta.url)))
const hash=b=>createHash('sha256').update(b).digest('hex')
const html=readFileSync('雾海灯塔队.html','utf8'),notice=readFileSync('题库来源与许可.txt')
const live=process.argv.includes('--public-game')
assert.equal(hash(html),'221d1547029803acb51cbc907f8b0dd6603a5b2364c0e74b5422aa4b9f59964a')
assert.equal(hash(notice),'87d92c40ce7d3f429eb13ac3dbd7a4b3135eb8af6cac52067fa7fe2bf3884d20')

const {bank,images}=edition(html)
assert.deepEqual(new Set(Object.keys(images)),new Set(art))
const library=expand(bank)
assert.equal(library.courses.length,48)
assert.equal(library.courses.flatMap(c=>c.points).length,149)
assert.equal(library.items.length,12596)
installLibrary(library)
assert.equal(allQuestions.filter(q=>q.ref).length,12650)

const files=new Map([['.nojekyll',''],['NOTICE.txt',notice]])
const embed={},small={},sketch={}
const {default:sharp}=await import('sharp')
for(const key of art){
  const [,type,data]=images[key].match(/^data:image\/(png|jpeg);base64,([\w+/]+=*)$/)
  const bytes=Buffer.from(data,'base64')
  assert.equal(bytes.toString('base64'),data)
  const path=key+'-'+hash(bytes).slice(0,12)+'.'+(type==='jpeg'?'jpg':'png')
  files.set(path,bytes)
  embed[key]=path
  // Preserve the source grid. Only small props and rarely enlarged sprites use thirds.
  const factor=cabinetSheets.includes(key)||rescueSheets.includes(key)||voyageSheets.includes(key)?1:['cove','legend','dockyard','vapour','forms','guardian','foundry','skills','charms','rescue'].includes(key)?3:2
  const {width,height}=await sharp(bytes).metadata()
  const right=(factor-width%factor)%factor,bottom=(factor-height%factor)%factor
  const grid=right||bottom?await sharp(bytes).extend({right,bottom,top:0,left:0,background:'#00000000'}).png().toBuffer():bytes
  const mobile=await sharp(grid).resize((width+right)/factor)
    .webp({quality:key==='enamel'?90:type==='jpeg'?70:78,alphaQuality:90,effort:5}).toBuffer()
  const name=key+'-'+hash(mobile).slice(0,12)+'.webp'
  small[key]=[name,factor]
  files.set(name,mobile)
  const scale=key==='enamel'||key==='friends'?6:9
  const edgeX=(scale-width%scale)%scale,edgeY=(scale-height%scale)%scale
  const padded=edgeX||edgeY?await sharp(bytes).extend({right:edgeX,bottom:edgeY,top:0,left:0,background:'#00000000'}).png().toBuffer():bytes
  const preview=await sharp(padded).resize((width+edgeX)/scale).webp({quality:46,alphaQuality:65,effort:5}).toBuffer()
  sketch[key]=['data:image/webp;base64,'+preview.toString('base64'),scale]
}

const boarding=['firstlight','cove','night','enamel','foundry','friends','dockyard','charms']
assert.ok(boarding.every(name=>name in embed))
const early=Object.fromEntries(boarding.map(k=>[k,sketch[k]]))
for(const key of boarding)delete sketch[key]
const lessons=JSON.stringify(columnEdition(bank))
const restored=expand(JSON.parse(lessons))
assert.deepEqual(restored,library,'Compressed edition changed a question or its metadata')
const catalog='lessons-'+hash(lessons).slice(0,12)+'.json'
files.set(catalog,lessons)
const app=await build({entryPoints:['src/platform/browser.ts'],bundle:true,minify:true,
  platform:'browser',charset:'utf8',format:'iife',target:'es2020',write:false,legalComments:'none',
  define:{WITH_WORKSHOP:'true',GITHUB_PAGES:'true',ONLINE_GAME:String(live),SCENE_SKETCH:JSON.stringify(sketch),EMBED:JSON.stringify(embed),SMALL_ART:JSON.stringify(small),
    COURSE_FILE:JSON.stringify(catalog),COURSE_DIGEST:JSON.stringify(hash(lessons)),PERSONAL_BANK:'undefined'}})
// On Pages there is no portal script. Carry the small atlases in the verified
// engine instead of making the browser wait for a large HTML response.
const game=(live?'':'document.getElementById("sketch").textContent='+JSON.stringify(JSON.stringify(early))+';\n')+app.outputFiles[0].text
for(const forbidden of ['/api/v1/adventure','/api/v1/race','/api/v1/account','/identity.js','/api/week','/api/cup','xgteacher-self-study-skills/data','id="source"']){
  assert.ok(!game.includes(forbidden),'Unexpected in Pages bundle: '+forbidden)
}
assert.deepEqual(new Set(restored.items.map(q=>q.id)),new Set(library.items.map(q=>q.id)))
const js='game-'+hash(game).slice(0,12)+'.js'
files.set(js,game)
const integrity='sha256-'+Buffer.from(hash(lessons),'hex').toString('base64')
const entry=live?null:releaseLoader([[js,game],[catalog,lessons]])
const head=entry?`<meta http-equiv="Content-Security-Policy" content="script-src${entry.csp}">`:
  `<link rel="preload" as="script" href="${js}">
<link rel="preload" href="${catalog}" as="fetch" crossorigin="anonymous" integrity="${integrity}">`
const startup=entry?`<script id="sketch" type="application/json"></script><script>${entry.loader}</script>`:
  `<script id="sketch" type="application/json">${JSON.stringify(early)}</script><script defer src="${js}"></script>`
const page=readFileSync('src/index.html','utf8')
  .replace('__COVE__','data:,')
  .replace('</head>',`<link rel="license" href="NOTICE.txt">
${head}
<style>
#loading{background:#09283bed;border-radius:18px;color:#ffda79;text-align:center}
body:before{background-image:linear-gradient(#092b40ad,#051d32e0),var(--sea,linear-gradient(#245c73,#092038));filter:none}
#loading progress{display:block;margin:12px auto 0;accent-color:#68efe1;height:10px;width:min(210px,65vw)}
${readFileSync('src/accounts/short-screen.css','utf8')}
</style></head>`)
  .replace('小船正在靠岸…','<span id="phase">小船正在靠岸…</span><progress aria-label="靠岸进度" max="3"></progress>')
  .replace('</progress>','</progress><a id="retryPort" href="./">重新靠岸</a>')
  .replace('<script>__APP__</script>',()=>startup)
  .replace(/\r\n?/g,'\n')
assert.ok(page.includes(js)&&page.includes(catalog)&&!page.includes('__COVE__'))
if(!live){
  assert.ok(gzipSync(page).length<=14*1024)
  assert.doesNotMatch(page,/data:image\/webp|identity\.js|\/api\//)
}
files.set('index.html',page)
assert.equal(files.size,art.length*2+5)
// A fresh content-addressed directory keeps stale assets and local artifacts out.
const dir=live?'dist/public-game':'dist/pages-'+hash(page).slice(0,12)
mkdirSync(dir,{recursive:true})
for(const [name,data] of files)writeFileSync(dir+'/'+name,data)
if(live){
  const manifest=Object.fromEntries([...files].filter(([name])=>name!=='.nojekyll').map(([name,body])=>[name,hash(body)]))
  writeFileSync(dir+'/manifest.json',JSON.stringify(manifest))
}
console.log(dir,files.size,'files, '+art.length+' image pairs, 48 courses, 149 topics, 12596 catalogue + 54 original cards')
