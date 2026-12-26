// Build an isolated, offline exercise with the same cells and renderer as the game.
import {build} from 'esbuild'
import {readFileSync,writeFileSync,existsSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('..',import.meta.url)))
const asset='dist/wechat-personal/craft/assets/enamel.png'
const art=readFileSync(existsSync(asset)?asset:'assets/enamel.png')
const {outputFiles}=await build({entryPoints:['scripts/twin-input.js'],write:false,format:'iife',bundle:true,
  target:'es2020',platform:'browser',minify:true,charset:'utf8'})
const code=outputFiles[0].text
if(/indexedDB|localStorage|XMLHttpRequest|fetch\(|<\/script/i.test(code))throw Error('unexpected persistence or resource')
const html=`<!doctype html>
<html lang="zh-CN">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; style-src 'unsafe-inline'; script-src 'unsafe-inline'">
<title>雾海灯塔队 · 双航线练习</title>
<style>
*{box-sizing:border-box}
html{background:#031227}
body{margin:0;min-height:100svh;background:radial-gradient(ellipse at 80% 35%,#275280aa,transparent 48%),radial-gradient(ellipse at 20% 63%,#054354cc,transparent 52%),linear-gradient(#040e25 0%,#0e274a 54%,#08192e 100%);display:grid;place-items:center;font:15px/1.55 system-ui,"Microsoft YaHei",sans-serif;color:#efffff}
body:before{content:"";position:fixed;inset:0;pointer-events:none;background-image:radial-gradient(1px 1px at 28px 66px,#c5f9fc,transparent),radial-gradient(1.5px 1.5px at 60px 10px,#ffe5a4,transparent);background-size:113px 97px,167px 139px;opacity:.67}
main{width:min(100%,520px);text-align:center;position:relative}
header{display:flex;align-items:center;justify-content:space-between;padding:12px 20px 2px}
strong{font-size:20px;letter-spacing:2px;color:#ffdc8b}
small{color:#b6d7ea;font-size:13px}
a{display:inline-block;color:#88f4e4;text-decoration:none;padding:12px}
#stage{width:100%;position:relative;margin:auto;touch-action:manipulation}
canvas{display:block;width:100%;height:100%}
button{position:absolute;border:0;background:none;cursor:pointer;padding:0;border-radius:12px;-webkit-tap-highlight-color:transparent}
button:focus-visible{outline:3px solid #feffc6}
footer{padding-bottom:9px}
img{display:none}
@media(max-height:650px){header{padding-block:0}strong{font-size:16px}footer{font-size:13px}}
</style>
<main><header><strong>✦ 双航线</strong><small>独立练习 · 刷新清空</small></header>
<div id="stage"><canvas aria-label="星鳐航行"></canvas></div>
<footer><a href="V0.30-实拍对照.html">查看实拍</a> · <a href="../../雾海灯塔队.html">进入正式游戏</a></footer></main>
<img src="data:image/png;base64,${art.toString('base64')}" alt="">
<script>${code}</script>
</html>`
writeFileSync('docs/下一阶段/V0.30-双航线试玩.html',html)
console.log('practice',html.length,'bytes')
