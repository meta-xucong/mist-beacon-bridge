// Repack only the homepage in a verified case-publish export. Never copy the game,
// account responses or player data into the gallery.
import {readFile,writeFile} from 'node:fs/promises'
import {join} from 'node:path'
import {gzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
import sharp from 'sharp'
import {transform} from 'esbuild'

function once(source,pattern,replacement){
  let hits=0
  const text=source.replace(pattern,()=>{hits++;return replacement})
  assert.equal(hits,1,'Gallery template changed: '+String(pattern))
  return text
}
const data=(type,body)=>'data:image/'+type+';base64,'+Buffer.from(body).toString('base64')
const marker='<script id="case-previews">'
const bytes=html=>gzipSync(html,{level:1}).length

export async function packGallery(root){
  const text=async name=>(await readFile(join(root,name),'utf8')).replace(/\r\n?/g,'\n')
  let html=await text('index.html')
  const css=await text('gallery.css'), js=await text('gallery.js'), svg=await text('mark.svg')
  assert(!/<\/style|url\s*\(|@import/i.test(css)&&!/<\/script/i.test(js))
  assert.equal(html.match(/href="\/game\/"/g)?.length,1)
  // Keep the site files as the source of truth on subsequent publishes.
  const mark=data('svg+xml',svg)
  html=once(html,/<link rel="icon" href="(?:mark\.svg|data:image\/svg\+xml;base64,[^"]+)">/g,'<link rel="icon" href="'+mark+'">')
  html=once(html,/<img src="(?:mark\.svg|data:image\/svg\+xml;base64,[^"]+)" alt="" width="36" height="34">/g,
    '<img src="'+mark+'" alt="" width="36" height="34">')
  html=once(html,/<link rel="stylesheet" href="gallery.css">|<style id="case-styles">[\s\S]*?<\/style>/g,
    '<style id="case-styles">\n'+css.trimEnd()+'\n  </style>')
  if(html.includes(marker)){
    html=once(html,/  <script id="case-actions">[\s\S]*?<\/script>\n  <script id="case-previews">[\s\S]*?<\/script>\n/g,'')
  }else html=once(html,/  <script defer src="gallery\.js"><\/script>\n/g,'')

  for(const [slug,file,small] of [
    ['ai-business','cover.webp',112],
    ['mist-beacon','case-cover.webp',134]
  ]){
    const original=sharp(join(root,slug,file))
    const render=async (size,q)=>data('webp',await original.clone().resize({width:size,withoutEnlargement:true})
      .webp({quality:q,effort:6}).toBuffer())
    const matches=[...html.matchAll(/^      <article class="case">[\s\S]*?^      <\/article>/gm)]
      .map(m=>m[0]).filter(card=>card.includes('href="'+slug+'/"'))
    assert.equal(matches.length,1,slug)
    const card=matches[0], img=card.match(/<img [^>]+>/g)
    assert.equal(img?.length,1)
    assert(img[0].includes('src="'+slug+'/'+file+'"')||img[0].includes('src="data:image/webp;base64,'))
    const thumb=await render(small,34)
    const tag=img[0].replace(/ (?:fetchpriority|sizes|srcset|loading|decoding)="[^"]*"/g,'')
      .replace(/ src="[^"]*"/,' decoding="async" src="'+thumb+'"')
    html=html.replace(card,()=>card.replace(img[0],()=>tag))
  }
  const source=await readFile(new URL('./gallery-art.js',import.meta.url),'utf8')
  const runtime=await transform(source,{target:'es2018',minify:true,charset:'utf8'})
  assert(!/<\/script/i.test(runtime.code))
  const swap=[
    '  <script id="case-actions">',js.trimEnd(),'  </script>',
    '  '+marker,runtime.code.trimEnd(),'  </script>','</body>'
  ].join('\n')
  html=once(html,/<\/body>/g,swap)
  const critical=bytes(html.slice(0,html.indexOf(marker)))
  const total=bytes(html)
  assert(critical<=14*1024 && total<=14*1024,'Compressed gallery exceeds budget '+critical+' / '+total)
  return {html,critical,total}
}
if(import.meta.main){
  const [root,out]=process.argv.slice(2)
  assert(root&&out,'Provide a public/ export and a new destination HTML file')
  const {html,total,critical}=await packGallery(root)
  await writeFile(out,html,{flag:'wx'})
  console.log({critical,total})
}
