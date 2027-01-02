import {build} from 'esbuild'
import {readFile} from 'node:fs/promises'
import {art} from '../src/ui/paint.ts'

export const opts={bundle:true,format:'iife',target:'es2020',platform:'browser',charset:'utf8',minify:true,legalComments:'none'}
// Both the local source build and the packaged account service use this game.
export async function offlinePage(embed,lessons){
  const personal=!!lessons
  const defs=personal?{PERSONAL_BANK:lessons}:{}
  const web=await build({...opts,entryPoints:['src/platform/browser.ts'],write:false,define:{...defs,STANDALONE_TRIAL:String(personal),WITH_WORKSHOP:JSON.stringify(personal),EMBED:JSON.stringify(Object.fromEntries(art.map(key=>[key,embed[key]])))}})
  const page=(await readFile('src/index.html','utf8')).replace('</style>',(await readFile('src/accounts/short-screen.css','utf8'))+'\n</style>').replace('__COVE__',embed.cove).replace('__APP__',()=>web.outputFiles[0].text.replace(/<\/script/gi,'<\\/script'))
  return personal?page.replace('</title>',' · 个人题库</title>'):page
}
