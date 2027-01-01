// Build a local side-by-side reader from unmodified browser captures.
import {readFileSync,writeFileSync,existsSync} from 'node:fs'
const dir='artifacts/v097/'
const img=path=>'data:image/png;base64,'+readFileSync(dir+path+'.png').toString('base64')
const groups=[
 ['读懂时间','先看 5 和 20，再数中间几段','同一份存档从 V0.96 续到 V0.97。看完第二步仍能自己作答。','guide/prior-method','guide/continued','V0.96','V0.97'],
 ['选教材','看例题与选起点，各少打开一层','换书仍需家长确认。预览不改变进度，战斗中只预约下一场。','../v096/after/preview','after/preview','V0.96','V0.97'],
 ['横屏暂存','不必向下翻找继续和换书','在同一短练暂存、横屏撤销再重约。修订后能同时看到原题、继续、结束和家长入口。','scheduled/initial-bookmark','scheduled/bookmark','V0.97 复测发现的问题','修正后'],
 ['看报告','先看进展，再看需要练的那一题','两版都只答错并订正过一次。首答和求助统计移入详细进展。','../v096/after/week','after/week','V0.96','V0.97'],
 ['重做原题','同一个入口，这次回到拼块','之前按主题抽到数球。现在发回那道拼块题，独立做对后才推荐同一主题。','../v096/after/practice','after/practice','V0.96','V0.97'],
 ['看端点','直线两头留空，绕一圈只算一次起点','比较两道植树题的第二步。金线只标一段的长度。','guide/walk-method','guide/loop-method','走廊两头空着','绕池边一圈'],
 ['实战','战斗中只露出当前一步','三年级上册从第 13 站开始，地图仍从第一关出发。用同一条提示区看间隔、找重合。','third-grade-13/1-1-Q_math_3a_rjb_exe2-method','third-grade-13/1-2-Q_math_3a_rjb_exe23-method','1-1　时间','1-2　共有范围'],
 ['分数','同一个西瓜，分母没变','两人分别吃掉两块和一块。两种颜色代表两个人，八个格子始终属于同一个整体。','third-grade-13/1-5-Q_math_3a_rjb_exe20-start','third-grade-13/1-5-Q_math_3a_rjb_exe20-method','1-5　开始作答','第二步'],
 ['循序提示','先找重复的人，再决定怎么算','同一题的两次求助。指向整个圈的线表示每个馆的人数，亮点是两边都去过的人。','guide/count-look','guide/count-method','第一步','第二步']
].filter(v=>v.slice(3,5).every(p=>existsSync(dir+p+'.png')))
const page=`<!doctype html><html lang="zh-Hans"><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>雾海灯塔队 · 学习体验对照</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#f3f2ea;color:#163840;font:16px/1.6 "Microsoft Yahei",sans-serif}
main{max-width:1020px;margin:auto;padding:22px 3%}header,nav{display:flex;align-items:center;flex-wrap:wrap;gap:9px}
header{justify-content:space-between;border-bottom:1px solid #ccdbd5;margin-bottom:18px;padding:0 0 12px;font-size:15px}
button{font:inherit;border:1px solid #9dbbb8;border-radius:40px;background:#fffef8;color:#17434b;padding:7px 18px;cursor:pointer;min-height:44px}
button[aria-pressed=true]{background:#0c5356;border-color:#0c5356;color:white}
a{color:#05685e}h1{font-size:clamp(21px,3vw,30px);margin:20px 0 2px;line-height:1.4}
p{margin:6px 0 10px}section{display:flex;gap:18px;justify-content:center;align-items:flex-start}
figure{margin:0;max-width:425px;width:49%;text-align:center}figcaption{font-weight:bold;margin:5px 0 8px;font-size:15px;color:#326b70}
img{width:auto;max-width:100%;height:auto;max-height:74vh;border-radius:12px;box-shadow:0 3px 11px #00222b25}
section.wide{display:block}section.wide figure{width:100%;max-width:765px;margin:auto}section.wide img{max-height:36vh}
@media(max-width:620px){nav,section{gap:6px}button{padding:6px 12px}img{border-radius:7px}}
</style><main>
<header><b>雾海灯塔队　·　V0.97　学习体验对照</b><a href="逐题复核.html">查看逐题复核 ↗</a></header>
<nav aria-label="场景">${groups.map(([name])=>'<button>'+name+'</button>').join('')}</nav>
${groups.map(([name,title,line,a,b,l,r])=>'<div hidden><h1>'+title+'</h1><p>'+line+'</p><section class="'+(name==='横屏暂存'?'wide':'')+'">'+[a,b].map((p,i)=>'<figure><figcaption>'+(i?r:l)+'</figcaption><img alt="'+name+(i?r:l)+'" src="'+img(p)+'"></figure>').join('')+'</section></div>').join('')}
</main>
<script>
const buttons=Array.from(document.querySelectorAll('button'))
buttons.forEach((b,i)=>b.onclick=()=>{
 buttons.forEach(n=>n.setAttribute('aria-pressed',String(b===n)))
 document.querySelectorAll('main>div').forEach((d,j)=>d.hidden=i!==j)
})
buttons[0].click()
</script></html>`
writeFileSync(dir+'学习体验对照.html',page)
console.log('Scenes',groups.map(v=>v[0]))
