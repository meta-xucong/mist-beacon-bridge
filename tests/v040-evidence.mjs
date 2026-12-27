import {readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {havens} from '../src/domain/homeward.ts'
import {visitors,places} from '../src/domain/wild.ts'
const root='artifacts/v040/'
const file=(path)=>readFileSync(root+path)
const raw=(path)=>JSON.parse(file(path))
const sets=['shore-320','touch-fast','desktop-escort']
const rows=sets.map(s=>raw(s+'/wild.json'))
for(const group of rows)assert.deepEqual(group.map(r=>r.id),[1,2,3])
import {comparison as balances} from './v040-balance.mjs'
const view=(group,name,cap)=>'<figure><a href="#look"><img alt="'+cap+'" loading="lazy" src="data:image/png;base64,'+file(sets[group]+'/'+name+'.png').toString('base64')+'"></a><figcaption>'+cap+'</figcaption></figure>'
const badge=(r)=>r.saved?'护住 1 颗心':r.delta.map((d,i)=>d?['左','中','右'][i]+'列 +'+d:'').filter(Boolean).join('、')
const stories=[
 ['踩着倒影走过溪流','选错时，正确踏石和落点间会连出一条线。','如果盾已经挡住攻击，铃芽鹿会等下一次危险。','补路前','点错后的引线'],
 ['给贝壳送一束月光','从月亮接到贝壳。接对的弯管锁住，可以从任意一端开始。','第一次直接捞珠会反击浪头。和逐珠同一手用时，最多多打 3 格。','月光断开','管道接通'],
 ['先看哪根绳压在上面','点错时，压在上面的绳结会亮起。','直接击碎一列，霞翼鲸会把余波送到剩下的列。','被缆绳困住','移除最上层']
]
const body=stories.map(([name,story,effect,one,two],index)=>{
  const id=index+1
  return '<section id="pet'+id+'"><header><span>0'+id+'　'+places[index]+'</span><b>'+visitors[index]+'</b></header><h2>'+name+'</h2><p>'+story+effect+'</p><div class="grid">'+
  view(0,'wild-'+id,one)+view(0,['hint-1','touch-2','resumed-3'][index],two)+
  view(1,id===2?'wild-duo':'wild-sail-'+id,id===2?'逐珠的落点预览':'出航与落点预览')+
  view(1,'wild-photo-'+id,'首次立功 · '+havens[rows[1][index].i])+
  '</div><div class="stats">'+rows.map((a,i)=>{const r=a[index];return '<div><small>'+['窄屏模拟','手机触控新档','桌面鼠标新档'][i]+'</small><strong>第 '+r.turn+' 招　'+badge(r)+'</strong><small>'+r.turns+' 招胜利　'+r.stars+' 星　'+r.hearts+' 心</small></div>'}).join('')+'</div></section>'
}).join('')
const document='<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>星野寻访 · 试玩记录</title><style>'+
`*{box-sizing:border-box}body{margin:0;background:#071d30;color:#fff5df;font:16px/1.7 system-ui,"Microsoft YaHei",sans-serif}main{margin:0 auto;padding:40px 4vw 64px;max-width:1130px}header,nav{display:flex;gap:14px;flex-wrap:wrap;align-items:center}header{justify-content:space-between}h1{font:700 clamp(36px,6vw,68px)/1.18 serif;margin:24px 0;color:#ffdc90}span,small,figcaption{font-size:14px;color:#98d5df}h2{margin:14px 0;font-size:clamp(24px,4vw,33px);line-height:1.32}p{max-width:48em;color:#ccdfeb}b{color:#ffdc90}nav a{color:#8aefda;text-decoration:none;padding:6px 17px;border-radius:40px;border:1px solid #498591}section{border-top:1px solid #336482;margin-top:36px;padding-top:34px}.grid,.stats,.duo{display:grid;gap:14px;grid-template-columns:repeat(4,minmax(0,1fr))}figure{margin:0}img{width:100%;display:block;border-radius:12px;cursor:zoom-in}figcaption{text-align:center;margin-top:8px}.stats{grid-template-columns:repeat(3,minmax(0,1fr));margin-top:18px}.stats div{padding:14px 17px;background:#0f3049;border-radius:12px}strong{display:block;color:#ffdc90}.duo{grid-template-columns:1fr 1fr}dialog{padding:0;border:none;background:none;max-width:95vw;max-height:94vh}dialog img{max-width:95vw;max-height:92vh;width:auto;cursor:zoom-out}dialog::backdrop{background:#030d18dc}footer{font-size:14px;color:#8ba6b6;margin-top:42px} @media(max-width:680px){.grid{grid-template-columns:1fr 1fr}.stats,.duo{grid-template-columns:1fr}.stats div{padding:9px 15px}figcaption{font-size:12px}}`+
'</style><main><header><span>雾海灯塔队　/　V0.40</span><span>本地试玩记录　·　点图放大</span></header><h1>星野寻访</h1>'+
'<p>通过 4-1 后，从救船航图或伙伴寻访出发。三只伙伴各有一处需要帮忙的地方。碰爪结伴，带一只出航。胜利后，点头像看它第一次帮上忙的那一招。</p>'+
'<nav>'+visitors.map((s,i)=>'<a href="#pet'+(i+1)+'">'+s+'</a>').join('')+'<a href="#study">打法比较</a></nav>'+
body+'<section id="study"><header><span>复核　/　逐珠</span><b>月贝兔与八种合击</b></header><h2>什么时候值得把合击留给珍珠？</h2>'+
'<p>浪头还有三格、珍珠在另一列时，逐珠能同时捞珠和打浪头。用相同的首招、出手伙伴和落点比较 '+balances.table[0].total+' 组第二招。带月贝兔后，逐珠有 '+balances.strict+' 组独自领先，也有 '+balances.beats+' 组其他招更划算。只比较这一手的实际伤害、净体力和断缆，没有计算后续回合。</p>'+
'<div class="duo">'+view(2,'wild-duo','桌面 · 逐珠预览')+view(2,'wild-album','桌面 · 三张立功留影')+'</div></section>'+
'<section><h2>试玩判断</h2><p><b>初次上手</b>　踏石选错了能顺着线找回来，接光能看到月亮和贝壳连通。三处都可以半途退出再回来。解网需要看清哪根在最上方，仍值得让孩子独立试一次。</p><p><b>重玩</b>　留影把下一次出海变成一个具体目标。三只都立功后，选谁同行仍会改变战局，但栖息地本身只需解一次。普通拦浪依旧能通关。</p></section>'+
'<footer>自动化浏览器试玩。390 × 844 触控模拟、1366 × 768 桌面鼠标从新档完成两章。320 × 568 使用合法进度和上版中途存档复测。截图来自本机测试。没有真人儿童或青少年参与评分。</footer></main><dialog><img alt=""></dialog>'+
'<script>const d=document.querySelector("dialog");document.querySelectorAll("figure a").forEach(a=>a.onclick=e=>{e.preventDefault();d.firstChild.src=a.firstChild.src;d.firstChild.alt=a.firstChild.alt;d.showModal()});d.onclick=()=>d.close()</script></html>'
writeFileSync('dist/V0.40-星野寻访试玩记录.html',document)
console.log('V0.40 evidence',document.length)
