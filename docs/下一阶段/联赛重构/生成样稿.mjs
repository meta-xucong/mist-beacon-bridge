import {readFile,writeFile,mkdir} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
import {build} from 'esbuild'
import sharp from 'sharp'
import {resolve} from 'node:path'

const here=fileURLToPath(new URL('.',import.meta.url))
process.chdir(fileURLToPath(new URL('../../../',import.meta.url)))
const {outputFiles,metafile}=await build({entryPoints:[here+'样稿.js'],bundle:true,format:'iife',target:'es2021',minify:true,metafile:true,write:false,
  plugins:[{name:'only-art-and-round-rules',setup(b){
    b.onResolve({filter:/^\..*\.ts$/},a=>({path:resolve(a.resolveDir,a.path),sideEffects:false}))
  }}]})
const bytes=Object.entries(Object.values(metafile.outputs)[0].inputs).filter(([,v])=>v.bytesInOutput).map(([k])=>k)
if(bytes.some(f=>f.includes('reference/')||f.includes('src/platform/')||f.endsWith('.json')))throw Error(bytes.join(','))
const assets={}
for(const key of ['cove','night','enamel','foundry','dockyard','charms','friends']){
  const bytes=await sharp('assets/'+key+'.png').webp({quality:88}).toBuffer()
  assets[key]='data:image/webp;base64,'+bytes.toString('base64')
}
const template=await readFile(here+'样稿模板.html','utf8')
const result=template.replace('/*EXHIBIT*/',()=> 'const assetData='+JSON.stringify(assets)+';\n'+outputFiles[0].text.replace(/<\/script/gi,'<\\/script'))
await mkdir('dist',{recursive:true})
await writeFile('dist/远洋联赛-交互设计.html',result)
console.log('仅设计样稿',Buffer.byteLength(result),'bytes',bytes.join(', '))
