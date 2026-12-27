// Run after v043-balance and the 320px browser journey. Uses no save files or live clock.
import {readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {survey} from './v043-balance.mjs'
import {replay,targets,rating,charts} from '../src/domain/festival.ts'

const read=k=>readFileSync('artifacts/v043/'+k)
const rows=JSON.parse(read('balance.json'))
assert.deepEqual(rows,survey())
const log=read(process.argv[2]||'ui320Layout.log').toString()
const m=log.match(/dual gold, wear, refund, reload (\d+) \[ '(\d+)', '(\d+)' \] 180 195/)
assert.ok(m&&log.includes('slow victory paid')&&log.includes('twelve double-perfect course pairs 320'))
const c=Number(m[1]),lines=m.slice(2)
const direction=k=>'左中右'[k]
const names=['金锤','双雷']
const route=s=>[...s].map(direction).join(' ')
const boss=c=>c%2?'风眼':'吞潮鳐'
const count=(k,n=3)=>rows.filter(x=>x[k]===n).length
const sum=k=>rows.reduce((n,x)=>n+x[k],0)
const picture=(key,caption)=>'<figure><img width="320" height="568" alt="'+caption+'" src="data:image/png;base64,'+
  read('festival-320/'+key+'.png').toString('base64')+'"><figcaption>'+caption+'</figcaption></figure>'
const first=(w)=>{
  const log=lines[w]
  assert.equal(rating(replay(c,w,log)),3)
  assert.equal(log,rows[c*2+w].sample)
  const {choices}=targets(replay(c,w,''))
  const a=choices[log[0]]
  const hit=a.damage.flatMap((d,j)=>d?[direction(j)+'晶 −'+d]:[]).join('，')
  return picture('fair-preview-'+w+'-0',names[w]+'点'+direction(log[0])+'晶。'+hit+'。'+(a.shield?'挡住浪':'失去一心')+(a.take?'，拿到一颗珠。':'。'))
}
const panels=[
  ['同图换武器',first(0)+first(1)],
  ['失败与慢赢',picture('lost','三颗心用完，没领灯贝，可以立即重来。')+picture('slow','超过六手仍能赢。首胜照领，亮起通关星。')],
  ['战果与星图',picture('fair-won-1','第二把武器拿到三星，再领 15 枚。')+picture('fair-gold','同一张图两把武器都满星，点亮第一对星。')],
  ['收集与船迹',picture('honor-6','六张双三星图，双星之间出现星环。')+picture('honor-12','十二张双三星图，鲸梦的金冠随小鲸起伏。')]
]
const chartRows=charts.map((_,c)=>{
  const modes=rows.slice(2*c,2*c+2)
  return '<details><summary><b>'+String(c+1).padStart(2,'0')+'　'+boss(c)+'</b><span>'+modes.map((r,k)=>names[k]+' '+r.three).join('　')+'</span></summary>'+
    modes.map(r=>{
      assert.equal(rating(replay(c,r.weapon,r.sample)),3)
      return '<div class="path"><b>'+names[r.weapon]+'</b><strong>'+route(r.sample.slice(0,3))+'　→　'+route(r.sample.slice(3))+'</strong><small>'+r.won+' 条胜局 · '+r.failed+' 条败局 · '+r.short+' 至 '+r.long+' 手能赢</small></div>'
    }).join('')+'</details>'
}).join('')
const page=`<!doctype html>
<html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>雾海灯塔队 · 双潮赛实测 V0.43</title>
<style>
*{box-sizing:border-box}body{margin:auto;background:#081828;color:#edf8ff;font:16px/1.7 system-ui,"Microsoft YaHei",sans-serif;max-width:840px;padding:24px 20px 64px}
header{color:#8bebdf;font-weight:700;letter-spacing:.05em}h1{font-size:clamp(26px,4vw,36px);line-height:1.28;margin:12px 0}h2{line-height:1.45;font-size:22px;margin:32px 0 10px}
p{margin:8px 0 18px;color:#c2d6e6}nav,.pair,.stats,.atlas{display:grid;gap:12px;grid-template-columns:repeat(2,1fr)}
nav{grid-template-columns:repeat(4,1fr);gap:6px;margin-bottom:14px}button,details,.stats div{font:inherit;color:inherit;border:1px solid #2b536e;background:#102b40;border-radius:12px}
button{min-height:46px;cursor:pointer;font-weight:650}button[aria-pressed=true]{color:#132438;background:#ffdc89;border-color:#ffdc89}
.pair{max-width:660px;margin:auto;gap:20px}[hidden]{display:none}figure{margin:0;max-width:320px;justify-self:center}
img{width:100%;height:auto;border-radius:16px;display:block}figcaption{margin:10px 4px;color:#e7f4ff}
.stats{grid-template-columns:repeat(3,1fr);gap:6px}.stats div{text-align:center;padding:14px 6px;font-size:14px}strong,.stats b{color:#ffdc89}.stats b{display:block;font-size:26px}
.atlas{align-items:start}summary{padding:12px 10px;cursor:pointer;font-size:15px}summary span{float:right;color:#91eadd;font-size:14px}
.path{border-top:1px solid #254862;padding:12px 16px}strong{margin-left:1em}small{display:block;color:#a6c1d8;font-size:14px}footer{border-top:1px solid #2d4c63;margin-top:32px;padding-top:16px}
@media(max-width:675px){body{padding:18px 14px 42px}.pair,.atlas{grid-template-columns:1fr}nav{grid-template-columns:repeat(2,1fr)}.stats div{font-size:13px}.stats b{font-size:21px}}
</style>
<header>雾海灯塔队　/　V0.43　双潮赛</header>
<h1>换武器还能照抄吗？</h1>
<p>第 ${c+1} 图 · ${boss(c)}。同一阵浪，两种起手。以下是 320 × 568 触控模拟的实战截图。</p>
<nav aria-label="实战截图">${panels.map(([title],i)=>'<button aria-pressed="'+!i+'">'+title+'</button>').join('')}</nav>
${panels.map(([,html],i)=>'<section class="pair"'+(i?' hidden':'')+'>'+html+'</section>').join('')}
<h2>求稳能过关，想拿满星需要试招</h2>
<p>12 张图，每图两种武器。所有 24 组都可以只打浪头通关。下面比较三种固定打法能在哪几组拿到三星。</p>
<div class="stats">${[['只拦浪','follow'],['先取珠再拦浪','pearl'],['先珠再盾再伤害','safe']].map(([name,k])=>'<div><b>'+count(k)+' / 24</b>'+name+'</div>').join('')}</div>
<p>每个落点都按游戏规则重放。共 ${sum('won')} 条胜局和 ${sum('failed')} 条败局，其中有 ${sum('three')} 条满心、双珠、六手的路线。没有一套三星点击顺序能跨图或换武器复用。</p>
<h2>每张图有几种满星走法？</h2>
<p>右侧数字是三星路线数量。展开一张图可以看一组解法，箭头分开前后两波。</p>
<div class="atlas">${chartRows}</div>
<footer><small>固定策略遇到同分时从左到右选。自动穷举统计合法路径，不能用来估算真人通关率。全程本地展示，未读取你的游戏进度。</small></footer>
<script>
const tabs=[...document.querySelectorAll('button')]
tabs.forEach((b,i)=>b.onclick=()=>{
  tabs.forEach((t,k)=>t.setAttribute('aria-pressed',String(k===i)))
  document.querySelectorAll('section').forEach((p,k)=>p.hidden=k!==i)
})
</script></html>`
writeFileSync('dist/V0.43-双潮赛实测.html',page)
console.log('PASS verified charts',c+1,lines,'wins, losses, perfect',sum('won'),sum('failed'),sum('three'),'fixed',count('follow'),count('pearl'),count('safe'))
