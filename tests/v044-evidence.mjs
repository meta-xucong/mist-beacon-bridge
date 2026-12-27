import {readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const from=name=>readFileSync('artifacts/v044/'+name)
const log=from('duelFinal.log').toString()
for(const item of ['no traffic before joining','PASS disconnect before and after commit','PASS two weapons, tie then lead','PASS pages and personal row','PASS confirmed withdrawal'])assert.ok(log.includes(item),item)
const data=[
  ['两人并列','各赢一场，都是第一','320-first','手机端 · 金锤三星','1366-tie','电脑端 · 双雷三星，手数相同。两艘船并列第一。'],
  ['换招反超','同一张图，换武器追到六星','320-both','手机端 · 两把武器各得三星','1366-behind','电脑端 · 刷新后排第二。自己的船只显示一次。'],
  ['断线恢复','最后一击断线，还算数吗？','320-offline','主动拦下网络请求，客户端等待重连。','320-first','网络恢复后读取裁判的记录。已确认的最后一击无需重打。'],
  ['退出撤榜','没收到确认，先保留待办','320-pending','手机端 · 退出时断线，刷新仍可重试。','1366-remaining','电脑端 · 裁判收到删除请求后，另一艘船留下并升到第一。']
]
const used=new Set()
function image(name,text){
  const w=Number(name.split('-')[0]),h=w===320?568:768
  used.add(name)
  return '<figure><img width="'+w+'" height="'+h+'" src="data:image/png;base64,'+from('package/'+name+'.png').toString('base64')+'" alt="'+text+'"><figcaption>'+text+'</figcaption></figure>'
}
const page=`<!doctype html>
<html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>雾海灯塔队 · 双潮联赛双端实测</title>
<style>
*{box-sizing:border-box}body{max-width:1150px;margin:auto;padding:28px 24px 48px;color:#eefaff;background:#081929;font:16px/1.65 system-ui,"Microsoft YaHei",sans-serif}header{color:#8aebdb;font-weight:750}
h1,h2{margin:12px 0;line-height:1.45}h1{font-size:clamp(24px,4vw,32px)}h2{font-size:21px;color:#ffe09a}
p{color:#c4d9e4;margin:6px 0 20px}nav{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:24px 0 16px}
button{height:48px;background:#153650;border:1px solid #41638a;border-radius:12px;font:inherit;font-weight:650;color:#fff;cursor:pointer}
button[aria-pressed=true]{background:#ffdb89;color:#173044;border-color:#ffe9b8}
.pair{display:grid;grid-template-columns:275px minmax(0,1fr);gap:18px;align-items:center}
.tall{grid-template-columns:repeat(2,minmax(0,300px));justify-content:center}
figure{margin:0}img{display:block;width:100%;height:auto;border-radius:15px}figcaption{margin-top:10px;font-size:15px}
aside{margin-top:26px;padding:16px 18px;border:1px solid #325775;background:#102e44;border-radius:14px}
aside p{margin:4px 0}small{display:block;color:#9bb6ca;margin-top:16px}
@media(max-width:790px){body{padding:18px 14px}nav{grid-template-columns:1fr 1fr}.pair{grid-template-columns:1fr}figure{max-width:100%;justify-self:center}img[width="320"]{max-width:320px;margin:auto}}
</style>
<header>雾海灯塔队　/　V0.44</header>
<h1>双潮联赛 · 同场追星</h1>
<p>同一台电脑上的两个独立 Chrome 进程，分别模拟 320 × 568 触屏和 1366 × 768 鼠标操作。两端连接同一个本地裁判。</p>
<nav>${data.map(([n],i)=>'<button aria-pressed="'+(i===0)+'">'+n+'</button>').join('')}</nav>
${data.map(([,title,x,a,y,b],i)=>'<section'+(i?' hidden':'')+'><h2>'+title+'</h2><div class="pair'+(y.startsWith('320-')?' tall':'')+'">'+image(x,a)+image(y,b)+'</div></section>').join('')}
<aside><strong>在家里一起玩</strong>
<p>电脑装好 Node.js 24，解压试玩包，双击「启动联赛.cmd」。让手机和电脑连同一个可信的家庭 Wi-Fi，分别打开窗口里的网址，进「港口 → 双潮联赛」。</p>
<p>每种武器保留当天的最佳成绩。先比总星，再比赢过几种武器，仍相同就比手数。暂离保留成绩，撤下自己的船会删除联赛记录。</p></aside>
<small>使用解压包、临时数据库与真实游戏操作。断网环节主动丢弃请求和回执。尚未在两台实体设备间实测。场内只显示船号与战绩，主线与学习档案不会参加排名。</small>
<script>
const buttons=[...document.querySelectorAll('button')]
buttons.forEach((b,i)=>b.onclick=()=>{
  buttons.forEach((v,j)=>v.setAttribute('aria-pressed',String(i===j)))
  document.querySelectorAll('section').forEach((v,j)=>v.hidden=i!==j)
})
</script></html>`
writeFileSync('dist/V0.44-联赛双端实测.html',page)
console.log('PASS',data.length,'paired moments,',used.size,'unique screenshots')
