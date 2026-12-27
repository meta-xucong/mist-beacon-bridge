// Regenerate the offline comparison from the two browser runs and domain audit.
import {readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {board,stars} from '../src/domain/homeward.ts'

const read=name=>readFileSync('artifacts/v042/'+name)
const {count,rows}=JSON.parse(read('balance.json'))
const pairs=JSON.parse(read('duel.json'))
assert.equal(count,139680)
assert.deepEqual(pairs.map(x=>x.mood),['brave','kind'])
for(const x of pairs)for(const r of [x,x.retry]){
  const b=board(7,r.run)
  assert.ok(b?.won&&b.paired)
  assert.deepEqual([b.step,b.hearts,b.pearls,stars(b)],[r.step,r.hearts,r.pearls,r.stars])
}
const phases=[['rehearse','试招'],['result','第一次通关'],['smart-replay','重打时的接力'],['smart','三星战果'],['photo','保留的首胜']]
const image=(name,alt)=>'<img loading="lazy" width="390" height="844" alt="'+alt+'" src="data:image/png;base64,'+read(name+'.png').toString('base64')+'">'
function route(x){
  const line=x.retry.run.log.match(/.../g)
  return line.map(([f,j],n)=>'<li'+(n+1===x.retry.paired?' class="lit"':'')+'><small>第 '+(n+1)+' 手</small><b>'+(f==='3'?'苔帽蟹':'听潮獭')+'</b>'+['左','中','右'][+j]+'晶</li>').join('')
}
const describe=x=>x.step+' 手　'+x.hearts+' 心　'+x.pearls+' 珠　'+x.stars+' 星'
const cards=pairs.map((x,k)=>{
  const title=k?'贴心 · 护航':'勇敢 · 追浪'
  const shots=phases.map(([file,label],j)=>'<figure'+(j?' hidden':'')+'>'+image('twice-'+x.mood+'/'+file,title+'，'+label)+'</figure>').join('')
  return '<article class="'+x.mood+'"><h3>'+title+'</h3><div class="record" data-first="'+describe(x)+'" data-retry="'+describe(x.retry)+'">'+describe(x)+'</div>'+shots+'</article>'
}).join('')
const styles=['brave-guard','brave-chase','kind-guard','kind-chase']
const table=styles.map((style,i)=>{
  const data=rows.filter(r=>r.style===style)
  assert.equal(data.length,11)
  const sum=k=>data.reduce((n,r)=>n+r[k],0).toLocaleString('zh-CN')
  return '<tr><th>'+['撞浪','破晶','护心','双响'][i]+'</th>'+['tries','used','faster','protected'].map(k=>'<td>'+sum(k)+'</td>').join('')+'</tr>'
}).join('')
const page=`<!doctype html><html lang="zh-CN"><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>碎冰雨的两条三星路线 · 雾海灯塔队 V0.42</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#f5f5ec;color:#143542;font:16px/1.68 system-ui,"Microsoft YaHei",sans-serif}
main{max-width:960px;margin:auto;padding:36px 32px 56px}header{display:flex;gap:16px;align-items:center;justify-content:space-between;color:#176562;font-weight:650;font-size:14px}
a{color:inherit;text-underline-offset:5px}h1,h2,h3,p{margin:0}h1,h2{letter-spacing:-.035em;line-height:1.3}h1{font-size:clamp(28px,5vw,48px);margin:40px 0 18px}h2{font-size:clamp(23px,3.6vw,32px);margin:42px 0 12px}h3{font-size:20px}
p{max-width:44em;color:#3c5962}nav{display:flex;gap:6px;flex-wrap:wrap;margin:22px 0 14px}button{font:inherit;font-weight:600;border:none;cursor:pointer;padding:9px 15px;border-radius:9px;background:#dfebe5;color:#124849}button[aria-pressed=true]{background:#125452;color:white}
#summary{min-height:54px;color:#154c50;font-weight:580}.compare{display:grid;grid-template-columns:1fr 1fr;gap:16px;max-width:704px;margin:15px auto 24px}
article{border-radius:19px;padding:14px;background:#0d2b43;color:#ffdb75;text-align:center}article.kind{color:#8bf7d1}figure{margin:10px 0 0}img{display:block;width:100%;height:auto;border-radius:9px}.record{font-size:15px;color:#fcf9f0}
.line{margin:20px 0 26px}ol{margin:10px 0;padding:0;list-style:none;display:flex;gap:6px}
li{flex:1;background:#e1ebe4;text-align:center;padding:11px 0;border-radius:10px}li b,small{display:block}li.lit{background:#185961;color:white}
table{border-collapse:collapse;width:100%;text-align:right;font-variant-numeric:tabular-nums;margin:16px 0}td,th{padding:10px 4px;border-bottom:1px solid #b8ccc4}th:first-child{text-align:left}
footer{border-top:1px solid #b8ccc4;color:#4c6a70;margin-top:35px;padding-top:16px;font-size:14px}
@media(max-width:570px){main{padding:18px 10px 32px}header{font-size:12px}h1{margin-top:28px}body{font-size:15px}nav{gap:4px}button{font-size:14px;padding:9px}article{padding:6px;border-radius:12px}.compare{gap:5px}.record{font-size:12px}article h3{font-size:15px}li{font-size:13px}table{font-size:13px}ol{gap:3px}#summary{min-height:78px}}
</style>
<main>
<header><span>雾海灯塔队　/　V0.42</span><a href="../雾海灯塔队.html">打开本地游戏 ↗</a></header>
<h1>碎冰雨的两条三星路线</h1>
<p>同一个港口，同一对苔帽蟹和听潮獭。第一次都先点左晶，再点中晶，之后只让听潮獭拦浪。重打时换了出手顺序和落点，两队都用五手救下了船。</p>
<nav aria-label="切换对照画面">${phases.map(([,label],i)=>'<button aria-pressed="'+(!i)+'">'+label+'</button>').join('')}</nav>
<p id="summary" aria-live="polite"></p>
<section class="compare">${cards}</section>
<h2>试试这五手</h2>
<p>深色那一手是搭档真正出力的时刻。两条路线只用普通攻击，都没有带打捞帮手和星野伙伴。</p>
<section class="line"><h3>勇敢追浪　·　先打穿中晶</h3><ol>${route(pairs[0])}</ol><p>第二手破晶，第三手拿珠，第四手回血，最后换蟹破冰。</p></section>
<section class="line"><h3>贴心护航　·　留到取珠再挡浪</h3><ol>${route(pairs[1])}</ol><p>第二手听潮獭自己就能回血，护心留到了第四手。取珠时由搭档挡浪，最后让苔帽蟹收尾。</p></section>
<h2>接力到底帮了多少次</h2>
<p>规则层对照覆盖 11 港、90 种先后搭配、4 种随行状态和全部合法的前两手普通落点。每组对照只改变是否带搭档。更快按后续只拦浪的完整航程比较，保心只看第二手后的心数。</p>
<table><thead><tr><th>招式</th><th>对照</th><th>触发</th><th>更快</th><th>保心</th></tr></thead><tbody>${table}</tbody></table>
<p>护心能让玩家放心离开浪头取珠。一直只打浪头时，它对速度没有帮助。不同招式的收益不能直接用触发次数排名。</p>
<footer>画面来自 390 × 844 触屏模拟，两套路线各从同一份已解锁存档开始。全新存档的两章流程另行复测。规则组合数不代表玩家人数或胜率。</footer>
</main>
<script>
const notes=['两只伙伴各打一手。勇敢把中晶打碎，贴心把损失的心补回来。','同样的落点，快了三手也可能少一星。勇敢没能满心，两组都没捞到珠。','换个顺序再来。勇敢第二手破晶，贴心第四手取珠时才用掉护心。','两组都在五手内满心取珠，拿到三星。','重打后，伙伴页里还能看见第一次获胜时的接力。']
const tabs=[...document.querySelectorAll('button')]
function show(i){
tabs.forEach((tab,k)=>tab.setAttribute('aria-pressed',String(i===k)))
document.querySelectorAll('article').forEach(card=>card.querySelectorAll('figure').forEach((fig,k)=>{fig.hidden=k!==i}))
document.querySelector('#summary').textContent=notes[i]
document.querySelectorAll('.record').forEach((line,k)=>{line.textContent=i===2||i===3?line.dataset.retry:line.dataset.first})
}
tabs.forEach((b,i)=>b.onclick=()=>show(i))
show(0)
</script></html>`
writeFileSync('dist/V0.42-搭档接力实测.html',page)
console.log('PASS five moments, two presets, four wins',count)
