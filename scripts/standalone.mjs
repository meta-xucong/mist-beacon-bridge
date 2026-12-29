import {build} from 'esbuild'
import {copyFile,mkdir,writeFile} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('..',import.meta.url)))
const dir='dist/本机周榜版'
await mkdir(dir+'/dist',{recursive:true})
await build({entryPoints:['scripts/serve.mjs'],platform:'node',target:'node24',format:'esm',bundle:true,charset:'utf8',outfile:dir+'/scripts/serve.mjs'})
await copyFile('dist/雾海灯塔队.html',dir+'/dist/雾海灯塔队.html')
await writeFile(dir+'/启动服务.cmd',[
  '@echo off','cd /d "%~dp0"','set "PORT=4173"','set "WEEK_DB="','node scripts/serve.mjs','pause',''
].join('\r\n'))
await writeFile(dir+'/开始试玩.txt',[
  '雾海灯塔队 · 逆潮归航 1.0.0-rc.1 内部试玩','',
  '含周榜的玩法需要 Node.js 24。先把整个压缩包解压到可写的固定目录。',
  '在 Windows 双击“启动服务.cmd”。出现网址后，在浏览器中打开 http://127.0.0.1:4173/ 。',
  '其他系统可在这个目录执行 node scripts/serve.mjs 。试玩时保留窗口，按 Ctrl+C 可关闭。',
  '在冒险海图进入“港口 → 周挑战”。用同一台电脑的不同浏览器档案可以体验多人周榜。',
  '主线存档在浏览器，周榜保存在服务目录 .runtime 中。不要把自己的数据目录发给其他人。',
  '如果已有相同端口服务运行，请沿用原服务，避免不同周榜数据库混用。',
  '直接打开 dist 内的网页可以离线玩完整四岛，离线与网址存档分开。仅使用自编样题。'
].join('\r\n'))
console.log(dir)
