// Only in-repository test outputs and UI captures. No profiles or save snapshots in the viewer.
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {results} from './v067-paths.mjs'
const dir='artifacts/v067/',root='dist/雾海灯塔队-V0.67.0'
const text=f=>readFileSync(f,'utf8')
const hash=createHash('sha256').update(readFileSync(root+'.html')).digest('hex')
assert.ok(text('scripts/pack-play.py').includes(hash))
assert.ok(text(dir+'pack.log').includes(hash))
assert.ok(text(dir+'finalui.log').includes('PASS T143 browser'))
const rows=f=>text(f+'.ndjson').trim().split(/\r?\n/).map(s=>JSON.parse(s))
const rehearsal=process.argv.includes('--first')
for(const side of ['touch-fast','desktop-escort']){
  const touch=side==='touch-fast'
  const log=text(dir+(rehearsal?'':'new')+(touch?'touch':'desktop')+'.log')
  assert.match(log,/PASS .*四岛、全收集、重访/)
  assert.ok(log.includes('PASS T143 on same fresh save '+(touch?'touch fast':'desktop escort')))
  if(touch)assert.match(log,/PASS played ninth duet after fresh save/)
  const target=(touch?'final/':'release/')+side
  const current=(touch!==rehearsal?'final/':'release/')+side
  for(const [name,n] of Object.entries({route:24,story:66,items:39,controls:39,flow:14,tidal:11,...(touch?{night:51}:{})})){
    const actual=rows(dir+current+'/'+name)
    assert.equal(actual.length,n)
    assert.deepEqual(actual,rows('artifacts/v066/'+target+'/'+name),side+' '+name)
    if(name==='items')assert.equal(new Set(actual.map(row=>row[2])).size,39)
    console.log('MATCH',side,name,n)
  }
}


const scenes=[
  ['回到苔桥港','还记得那艘小艇吗？','同一个港口，换条渡桥路线看看。两次大灯塔都亮了。桥上的小灯和运油艇的位置，留下了上次选择的痕迹。',[
    ['抢渡','festival67/fast','小艇系在左岸。大船先过桥，用存油点亮灯塔。'],
    ['护送','festival67/escort','两艘船都过了桥。运来的灯油也点亮了桥上的小灯。'],
    ['入口','festival67/entry','第一岛通关后回港，在小游戏里找到苔桥灯会。']
  ]],
  ['和谁捞灯','不经过那盏灯，也能把它捞起','同样是向右划一格。先看两位伙伴的金色虚线连到哪里，再看看星伴帮了什么忙。',[
    ['芽绒鼠','festival67/first','芽绒鼠能捞上方和右上方的河灯。向右划一格，右上角的灯也能收进来。'],
    ['炉铃雀','still67/start','换炉铃雀，同一格可以捞下方的灯。即使开启减弱动画，金色虚线依然可见。'],
    ['星伴助攻','festival67/assist','这一趟捞到了两盏。靠岸时星伴帮忙补上蓝色那盏，成绩里能看出来。']
  ]],
  ['两岸的变化','一趟开花，一趟放船','这两趟用同一份新档从头走完两章，再回到灯会。第一次去树下，换位伙伴后把灯交给纸船。',[
    ['榕树','final/touch-fast/lights-end-0','第一片水面，炉铃雀已经进化为赤羽鸣钟鸟。它四步点亮老榕树。'],
    ['纸船','final/touch-fast/lights-end-1','第三片水面，花冠翼鼯四步放出纸船。之前开花的树仍然亮着。'],
    ['回到海图','festival67/harbor','另一份第一岛测试档。码头旁的花灯树和下游的纸船同时保留，点关卡的方式照旧。']
  ]],
  ['再少一步','能全捞，还能更快吗？','三片水面各有两个目的地，分开记录最佳走法。按送到的盏数、亲手捞的盏数和步数依次比较。',[
    ['看路线','festival67/route-390','刚捞起左上角的灯。现在往右可以收灯，往下也能捞到另一盏。'],
    ['看纪录','festival67/both','换搭档可再走同一片水面。每片水面都为榕树和纸船各留一份最好成绩。'],
    ['换伙伴','festival67/choose-390','换喜欢的搭档捞灯，不改主线阵容。三片水面都可以直接选。']
  ]]
]
const seen=new Set()
for(const [, , ,steps] of scenes)for(const s of steps){
  const data=readFileSync(dir+s[1]+'.png')
  assert.equal(data.readUInt32BE(1),0x504e470d)
  assert.ok(!seen.has(s[1]));seen.add(s[1])
  s[1]='data:image/png;base64,'+data.toString('base64')
}
const matrix=results.map(r=>'<tr><th>'+r.shore+'</th>'+r.actors.map(a=>'<td>'+a.best.join(' · ')+'</td>').join('')+'</tr>').join('')
const html=`<!doctype html>
<html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>苔桥灯会 · V0.67 试玩记录</title>
<style>
*{box-sizing:border-box}body{margin:0;background:radial-gradient(ellipse at 75% 32%,#124158 0,transparent 51%),#071624;color:#edf7fc;font:16px/1.72 system-ui,"Microsoft YaHei",sans-serif}header,main,footer{width:min(1100px,92vw);margin:auto}
header{display:flex;align-items:center;justify-content:space-between;gap:16px;border-bottom:1px solid #305365;padding:20px 0}header b{color:#ffdc95;letter-spacing:.06em}header small{margin-left:10px;font-weight:500}
nav,#steps{display:flex;gap:6px;flex-wrap:wrap}button{font:inherit;font-size:15px;line-height:1.45;cursor:pointer;background:none;color:#bfdce8;border:1px solid transparent;border-radius:11px;padding:10px 15px;min-height:44px}button:hover{background:#23415b}button[aria-pressed=true]{color:#122536;background:#ffdb93;font-weight:750}button:focus-visible{outline:3px solid #80f1ec;outline-offset:2px}
main{display:grid;grid-template-columns:minmax(0,1.3fr) minmax(300px,.95fr);align-items:center;gap:6%;padding-block:24px}
article{padding:16px 0}small,#index{font-size:14px;color:#90dacf}h1{font-size:clamp(26px,3.15vw,39px);margin:13px 0 15px;font-weight:730;line-height:1.36;letter-spacing:-.02em}p{color:#bdd5e2;margin:0 0 25px}#steps button{border-color:#557e91;min-width:84px}#note{font-size:16px;min-height:3.6em;margin-top:18px;color:#fff1d4;padding-left:16px;border-left:3px solid #fdca81}
figure{margin:0;display:grid;place-items:center}img{display:block;max-width:100%;height:auto;max-height:min(77vh,844px);border-radius:16px;box-shadow:0 22px 50px #020e1e77}
aside{border-top:1px solid #34596a;padding-top:20px;display:grid;grid-template-columns:1fr 1fr 1fr;gap:12px;color:#b3ccd9;font-size:14px}aside b{display:block;font-size:25px;color:#97eddd}footer{font-size:13px;color:#a8c7d4;border-top:1px solid #315365;padding:18px 0 24px}
table{border-collapse:collapse;width:100%;font-size:14px;margin-top:13px;color:#ebf4ff}td,th{padding:7px 3px;border-bottom:1px solid #315365;text-align:center}#detail p{font-size:14px;margin-block:10px}#detail small{color:#b4e4da}
@media(max-width:850px){header{display:block;padding:12px 0}nav{margin-top:8px}button{font-size:14px;padding:8px 9px}main{grid-template-columns:1fr;gap:12px;padding-block:10px}article{padding:4px 0}h1{font-size:25px;margin:4px 0 9px}p,#note{font-size:15px;margin-bottom:12px}#note{min-height:0;margin-top:10px}img{max-height:80vh}aside{display:none}nav,#steps{gap:4px}footer{margin-top:10px}}
</style>
<header><b>雾海灯塔队 <small>V0.67 试玩记录</small></b><nav aria-label="选择主题"></nav></header>
<main><article><div id="index"></div><h1></h1><p id="intro"></p><div id="steps" aria-label="选择截图"></div><p id="note" aria-live="polite"></p>
<aside><div><b>24 站</b>四岛主线</div><div><b>39 题</b>两份新档各自完成</div><div><b>11 港</b>第二章航程</div></aside>
<div id="detail" hidden><table><caption>亲手捞齐三盏的最少步数</caption><thead><tr><th>目的地</th><th>芽</th><th>潮</th><th>焰</th></tr></thead><tbody>${matrix}</tbody></table>
<p>每格按第一、第二、第三片水面排列。焰系有条八步的通用走法。想在不同水面刷新纪录，需要再看灯的位置。</p></div></article>
<figure><img alt=""></figure></main>
<footer>画面来自本地 Chromium 试玩。两条新档分别用触控模拟和鼠标完成。最短步数来自每片水面的 38 条路线。真人理解和次日回访仍待观察。</footer>
<script>
const scenes=${JSON.stringify(scenes)},get=s=>document.querySelector(s)
function buttons(selector,items,n,fn){
 const bar=get(selector)
 bar.replaceChildren(...items.map(([name],k)=>{
  const e=document.createElement('button')
  e.textContent=name
  e.setAttribute('aria-pressed',String(n===k))
  e.onclick=()=>{fn(k);bar.children[k].focus({preventScroll:true})}
  return e
 }))
}
function show(i,j){
 const [name,title,info,list]=scenes[i], [step,src,note]=list[j]
 get('h1').textContent=title;get('#intro').textContent=info;get('#note').textContent=note
 get('#index').textContent='0'+(i+1)+' / 04　'+name
 get('#detail').hidden=i!==3
 get('img').src=src;get('img').alt=step+'。'+note
 buttons('nav',scenes,i,n=>show(n,0));buttons('#steps',list,j,n=>show(i,n))
}
show(0,0)
</script></html>`
writeFileSync(rehearsal?dir+'report-proof.html':root+'-试玩记录.html',html)
console.log('PASS 12 offline captures, two routes, no game saves')
