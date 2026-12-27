// Local-only, self-contained viewer for the raw V0.41 evidence.
import {readFileSync,writeFileSync} from 'node:fs'
const root='artifacts/v041/'
const {report,summary}=JSON.parse(readFileSync(root+'books.json'))
const shots=[
  ['restore','错答后重新打开','错点留在原处。空框和数字 0 有不同含义。'],
  ['beads','把 18 拨出来','一颗十位珠和八颗个位珠。提交前可以继续改。'],
  ['force-draft','比较两股力','左右箭头按力的大小绘制。可在数线上定位或用键盘。'],
  ['H41_enzyme-draft','看山峰，再选理由','同一反应，两个不同高度的能垒。判断后还要选出原因。']
].map(([file,title,desc])=>'<figure><img alt="'+title+'" width="320" height="568" src="data:image/png;base64,'+readFileSync(root+'counter-320/'+file+'.png').toString('base64')+'"><figcaption><b>'+title+'</b>'+desc+'</figcaption></figure>').join('')
const html=`<!doctype html><html lang="zh-CN"><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>雾海灯塔队 · 48 册答题复测</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#f3f5ee;color:#142e37;font-family:"Microsoft Yahei",system-ui,sans-serif;font-variant-numeric:tabular-nums}header{background:#0d3344;color:#fffdf7;border-bottom:5px solid #e5b343}main,.inner{max-width:1140px;margin:auto;padding:30px 20px}header .inner{padding-top:44px}
h1{font-size:clamp(26px,4.1vw,46px);letter-spacing:-.04em;margin:12px 0}h2{font-size:23px;margin:36px 0 12px}p,figcaption{line-height:1.72;font-size:14px;color:#425d63;margin:6px 0 14px}header p{color:#d8ebe9}header strong{color:#ffdb7b;letter-spacing:2px;font-size:14px}button,select{font:inherit;font-size:15px;border-radius:9px;padding:10px 15px;border:1px solid #93afac;background:#fff;color:#163943;cursor:pointer}button[aria-pressed=true]{background:#0d655e;color:white;border-color:#0d655e}nav{display:flex;align-items:center;gap:8px;flex-wrap:wrap}nav select{margin-left:auto;max-width:100%}
.summary,.gallery{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px}.summary{margin:20px 0}.summary section,figure,.card{border-radius:12px;background:#fffefa;border:1px solid #d4dcd4;overflow:hidden;margin:0}.summary section{padding:18px}.summary b{display:block;font-size:clamp(24px,3vw,35px);font-weight:650;letter-spacing:-.03em}.summary span{font-size:13px;color:#43606b}.summary small{color:#0a776c;display:block;margin-top:4px}.card{padding:20px}.bar{display:flex;gap:15px;align-items:center;margin:8px 0;font-size:14px}.bar i{height:20px;background:#118277;border-radius:4px}.bar:first-child i{background:#92a9b5}.bar>div{flex:1;display:flex;background:#ebf1f0;border-radius:4px}.bar b{width:64px;text-align:right}.bar span{width:53px}
img{display:block;width:100%;height:auto}figcaption{padding:12px 16px;margin:0}figcaption b{display:block;color:#163943;font-size:16px}.table{overflow:auto;max-height:610px;border:1px solid #d4dcd4;border-radius:10px;margin:16px 0 12px}table{width:100%;border-collapse:separate;border-spacing:0;background:#fffefa;font-size:14px;text-align:right;white-space:nowrap}th,td{padding:12px;border-bottom:1px solid #d6e0db}th{background:#193d4b;color:white;position:sticky;top:0;z-index:2}th:first-child,td:first-child{text-align:left;left:0;position:sticky}td:first-child{background:#fffefa;z-index:1}th:first-child{z-index:3}tr[data-now=true] td{background:#dcf5e8}td button{padding:4px 0;background:none;color:#126762;border:none;font-weight:bold}.end{border-top:1px solid #c4d2cd;margin-top:26px;padding-top:16px}
@media(max-width:760px){.gallery,.summary{grid-template-columns:1fr 1fr;gap:8px}.inner,main{padding:16px 12px}.summary section,.card{padding:12px}figcaption{font-size:13px;padding:9px}figcaption b{font-size:14px}nav select{margin:0;width:100%}th,td{padding:10px;font-size:13px}.bar{gap:5px}h2{font-size:21px}.bar b{width:54px}}@media print{.table{max-height:none;overflow:visible}table{font-size:9px}td,th{padding:3px}figure{break-inside:avoid}}
</style>
<header><div class="inner"><strong>雾海灯塔队　/　V0.41</strong><h1>48 册教材，孩子怎样作答？</h1><p>两种起手，每册各从新档走完四岛 24 站。统计 5,184 次已完成作答，结伴环节另计。</p></div></header>
<main><nav><button data-route="F02" aria-pressed="true">F02 起手</button><button data-route="F01" aria-pressed="false">F01 起手</button><select aria-label="教材"><option value="">全部 48 册</option></select></nav>
<div id="metrics" aria-live="polite"></div>
<h2>从答错到改对</h2><p>320 × 568 窄屏试玩实录，各图取自不同场次。图上的操作只修改草稿，点提交才结算。</p>
<div class="gallery">${shots}</div>
<h2>逐册复测</h2><p>点教材名可在页首查看单册结果。表内每一行都是同一路线的前后对照。</p>
<div class="table" tabindex="0"><table><thead><tr><th>教材</th><th>单选占比</th><th>最长连续单选</th><th>数线 / 串珠 / 新填数</th><th>重复题号</th><th>通用提示 / 题数</th><th>配图或教具</th></tr></thead><tbody></tbody></table></div>
<p><b>题号不重复，同类题仍会重遇。</b>按 F02 路线把数字换成占位符，逐册合计的不同题干结构从 1,668 种降到 1,642 种。14 册减少，31 册持平，3 册增加。九上化学从 51 种降至 46 种。切换到单册可以看具体差异。</p>
<p class="end">复测以游戏实际发题为准。单选仍适用于概念辨别或依赖给定选项的题。原有填数、排序和判断理由单列，题意图、求助和重试不多算作答。重复指同册同次首通再次出现相同题号，同一解法可以换一道题复核。</p>
<p>通用提示和配图按整册题库统计。配图或教具是题卡具备的资源，实际显示还受帮助层级、题长和屏幕空间影响。96 次订正是从相应的新档独立分支模拟错误后再读档。没有用真人儿童或独立教师的评价替代测试数据。</p></main>
<script>
const rows=${JSON.stringify(report)},all=${JSON.stringify(summary)},select=document.querySelector('select')
for(const r of rows)select.add(new Option(r.book,r.id))
let mode='F02'
const pct=(n,total)=>(n*100/total).toFixed(1)+'%'
function update(){
 const book=rows.find(r=>r.id===select.value),q=book?book[mode]:all[mode]
 const block=(label,v,description)=>'<section><span>'+label+'</span><b>'+v+'</b><small>'+description+'</small></section>'
 const bar=(label,n)=>'<div class="bar"><span>'+label+'</span><div><i style="width:'+pct(n,q.total)+'"></i></div><b>'+pct(n,q.total)+'</b></div>'
 const detail=(book?'四岛平均复杂度　'+q.diff.join(' → ')+'（1 至 24 级）<br>全册 '+book.cards+' 题，'+book.eligible+' 题可独立写数，'+book.method+' 题有专门方法，'+book.diagrams+' 题有图或教具。':'两套路线中，每一册的四岛平均复杂度都逐岛上升。96 次首错经保存和恢复后都能改对，且首错记录保留。')+(mode==='F02'&&book?'<br>题干去掉数字后，结构数从 '+book.previousShapes+' 变为 '+q.shapes+'。':book?'<br>题干去掉数字后，有 '+q.shapes+' 种结构。':'')
 document.querySelector('#metrics').innerHTML='<div class="summary">'+block('实际作答',q.total,'每册 24 站')+block('连续单选最长',q.max+' 次','原来 '+q.streak+' 次')+block('题号重复',q.repeats+' 次','题干重复 '+q.repeatText+' 次')+block('首错恢复',q.checked+' / '+(book?1:48),'保留原学习记录')+'</div><div class="card">'+bar('V0.40',q.old)+bar('V0.41',q.single)+'<p>单选从 '+q.old+' 次降至 '+q.single+' 次。数线 '+q.axis+' 次，珠串 '+q.rods+' 次，新填数 '+q.write+' 次。原有填数 '+q.number+' 次，判断理由 '+q.match+' 次，排序 '+q.sequence+' 次。</p><p>'+detail+'</p></div>'
 document.querySelector('tbody').innerHTML=rows.map(r=>{const t=r[mode];return '<tr data-now="'+(book===r)+'"><td><button data-id="'+r.id+'">'+r.book+'</button></td><td>'+pct(t.old,t.total)+' → '+pct(t.single,t.total)+'</td><td>'+t.streak+' → '+t.max+'</td><td>'+[t.axis,t.rods,t.write].join(' / ')+'</td><td>'+t.repeats+'</td><td>'+(r.cards-r.method)+' / '+r.cards+'</td><td>'+r.diagrams+'</td></tr>'}).join('')
 for(const b of document.querySelectorAll('nav button'))b.setAttribute('aria-pressed',String(mode===b.dataset.route))
}
document.addEventListener('click',e=>{
 const el=e.target.closest('button');if(!el)return
 if(el.dataset.route)mode=el.dataset.route
 if(el.dataset.id){select.value=el.dataset.id;window.scrollTo(0,0)}
 update()
})
select.addEventListener('change',update);update()
</script></html>`
writeFileSync('dist/雾海灯塔队-V0.41-逐册复测.html',html)
