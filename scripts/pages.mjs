// Rebuild Pages from the reviewed offline edition. No private build inputs needed.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {edition} from './edition.mjs'
import {build} from 'esbuild'
import {expand} from '../src/domain/compact.ts'
import {allQuestions,installLibrary} from '../src/domain/content.ts'
import {art} from '../src/ui/paint.ts'

process.chdir(fileURLToPath(new URL('..',import.meta.url)))
const hash=b=>createHash('sha256').update(b).digest('hex')
const html=readFileSync('雾海灯塔队.html','utf8'),notice=readFileSync('题库来源与许可.txt')
const live=process.argv.includes('--public-game')
assert.equal(hash(html),'9d080d959029222e016e53c03d3f0a337fc278a35863b217b0283f46c21f516c')
assert.equal(hash(notice),'87d92c40ce7d3f429eb13ac3dbd7a4b3135eb8af6cac52067fa7fe2bf3884d20')

const {bank,images}=edition(html)
assert.deepEqual(new Set(Object.keys(images)),new Set(art))
const library=expand(bank)
assert.equal(library.courses.length,48)
assert.equal(library.courses.flatMap(c=>c.points).length,149)
assert.equal(library.items.length,12272)
installLibrary(library)
assert.equal(allQuestions.filter(q=>q.ref).length,12326)

const files=new Map([['.nojekyll',''],['NOTICE.txt',notice]])
const embed={}
for(const key of art){
  const [,type,data]=images[key].match(/^data:image\/(png|jpeg);base64,([\w+/]+=*)$/)
  const bytes=Buffer.from(data,'base64')
  assert.equal(bytes.toString('base64'),data)
  const path=key+'-'+hash(bytes).slice(0,12)+'.'+(type==='jpeg'?'jpg':'png')
  files.set(path,bytes)
  embed[key]=path
}

const boarding=['cove','night','enamel','foundry','friends','dockyard','charms']
assert.ok(boarding.every(name=>name in embed))
const app=await build({entryPoints:['src/platform/browser.ts'],bundle:true,minify:true,
  platform:'browser',charset:'utf8',format:'iife',target:'es2020',write:false,legalComments:'none',
  define:{WITH_WORKSHOP:'true',GITHUB_PAGES:'true',ONLINE_GAME:String(live),BOARDING_ART:JSON.stringify(live?boarding:[]),EMBED:JSON.stringify(embed),PERSONAL_BANK:JSON.stringify(bank)}})
const game=app.outputFiles[0].text
for(const forbidden of ['/api/v1/adventure','/api/v1/race','/api/v1/account','/identity.js','/api/week','/api/cup','xgteacher-self-study-skills/data','id="source"']){
  assert.ok(!game.includes(forbidden),'Unexpected in Pages bundle: '+forbidden)
}
assert.deepEqual(new Set(game.match(/Q_[a-z0-9_]+_rjb_[a-z0-9_]+/g)),new Set(library.items.map(q=>q.id)))
const js='game-'+hash(game).slice(0,12)+'.js'
files.set(js,game)
const preload=(live?boarding.map(k=>embed[k]):Object.values(embed)).map(path=>'<link rel="preload" as="image" href="'+path+'">').join('\n')
const page=readFileSync('src/index.html','utf8')
  .replace('__COVE__',embed.cove)
  .replace('</head>',`<link rel="license" href="NOTICE.txt">
<link rel="preload" as="script" href="${js}">
${preload}
<style>
#loading{background:#09283bed;border-radius:18px;color:#ffda79;text-align:center}
#loading progress{display:block;margin:12px auto 0;accent-color:#68efe1;height:10px;width:min(210px,65vw)}${live?'\n'+readFileSync('src/accounts/short-screen.css','utf8'):''}
</style></head>`)
  .replace('小船正在靠岸…','小船正在靠岸…<progress aria-label="靠岸进度" value="0" max="'+art.length+'"></progress>')
  .replace('<script>__APP__</script>',live?`<script defer src="${js}"></script>`:`<script defer src="${js}" onerror="const el=document.getElementById('loading');el.textContent='点这里重新加载';el.onclick=()=>location.reload()"></script>`)
assert.ok(page.includes('src="'+js+'"')&&!page.includes('__COVE__'))
files.set('index.html',page)
assert.equal(files.size,art.length+4)
// A fresh content-addressed directory keeps stale assets and local artifacts out.
const dir=live?'dist/public-game':'dist/pages-'+hash(page).slice(0,12)
mkdirSync(dir,{recursive:true})
for(const [name,data] of files)writeFileSync(dir+'/'+name,data)
if(live){
  const manifest=Object.fromEntries([...files].filter(([name])=>name!=='.nojekyll').map(([name,body])=>[name,hash(body)]))
  writeFileSync(dir+'/manifest.json',JSON.stringify(manifest))
}
console.log(dir,files.size,'files, '+art.length+' images, 48 courses, 149 topics, 12272 catalogue + 54 original cards')
