import {build} from 'esbuild'
import {readFile,mkdir,writeFile} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
import {edition} from './edition.mjs'
import {createHash} from 'node:crypto'

process.chdir(fileURLToPath(new URL('..',import.meta.url)))
const ui=await build({entryPoints:['src/accounts/portal.js'],bundle:true,platform:'browser',
  target:'es2021',charset:'utf8',minify:true,write:false})
const css=await readFile('src/accounts/portal.css','utf8')
const {bank}=edition(await readFile('雾海灯塔队.html','utf8'))
const js=ui.outputFiles[0].text
const source=await readFile('src/accounts/worker.js','utf8')
const id=createHash('sha256').update(js+css+source+bank.version+'0.50.2').digest('hex').slice(0,16)
const sw=source.replace('EDITION',JSON.stringify(id))
const service=await build({stdin:{contents:'import {listen} from "./server/account-site.mjs";await listen(CLIENT,STYLE,WORKER)',resolveDir:process.cwd()},
  platform:'node',format:'esm',target:'node24',bundle:true,write:false,charset:'utf8',minify:true,
  define:{PERSONAL_BANK:JSON.stringify(bank),CLIENT:JSON.stringify(js),STYLE:JSON.stringify(css),WORKER:JSON.stringify(sw)}})
await mkdir('dist',{recursive:true})
await writeFile('dist/accounts.mjs',service.outputFiles[0].contents)
if(!process.argv.includes('--build'))await import('../dist/accounts.mjs')
