// From the repository root, run node docs/下一阶段/联赛重构/生成冒险榜样稿.mjs
import {build} from 'esbuild'
import {readFile,mkdir,writeFile} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
import {resolve} from 'node:path'
import sharp from 'sharp'
process.chdir(fileURLToPath(new URL('../../../',import.meta.url)))
const here=fileURLToPath(new URL('.',import.meta.url))
const out=await build({entryPoints:[here+'冒险榜样稿.js'],bundle:true,format:'iife',target:'es2021',minify:true,
  write:false,metafile:true,plugins:[{name:'art',setup(b){
    b.onResolve({filter:/^\..*\.ts$/},a=>({path:resolve(a.resolveDir,a.path),sideEffects:false}))
  }}]})
for(const [f,o] of Object.entries(Object.values(out.metafile.outputs)[0].inputs))
  if(o.bytesInOutput&&(/\.json$|reference\/|platform\/|server\//.test(f)))throw Error(f)
const atlas={}
for(const name of ['cove','night','charms','foundry','dockyard']){
  const image=await sharp('assets/'+name+'.png').webp({quality:87}).toBuffer()
  atlas[name]='data:image/webp;base64,'+image.toString('base64')
}
const page=(await readFile(here+'冒险榜样稿.html','utf8')).replace('/*APP*/',()=>
  'const atlas='+JSON.stringify(atlas)+';'+out.outputFiles[0].text.replace(/<\/script/gi,'<\\/script'))
await mkdir('dist',{recursive:true})
await writeFile('dist/全服冒险榜-设计样稿.html',page)
console.log('Saved offline prototype',Buffer.byteLength(page))
