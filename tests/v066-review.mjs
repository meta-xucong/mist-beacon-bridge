// Offline only. The reader receives screenshots, never a browser profile or a game save.
import {readFileSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const dir='artifacts/v066/'
const load=f=>readFileSync(f,'utf8')
const root='dist/雾海灯塔队-V0.66.0'
const sum=createHash('sha256').update(readFileSync(root+'.html')).digest('hex')
assert.ok(load('scripts/pack-play.py').includes(sum))
assert.ok(load(dir+'release66.log').includes(sum))
const readRows=file=>load(file+'.ndjson').trim().split(/\r?\n/).map(s=>JSON.parse(s))
const {count}=JSON.parse(load(dir+'policy.json'))
const {totals}=JSON.parse(load('artifacts/v065/bank.json'))
assert.equal(count.ports,243)
assert.equal(count.linked,81)
assert.equal(count.fixed,0)
assert.equal(totals.repeat,0)
assert.match(load(dir+'latest.log'),/PASS set out, reload/)
assert.match(load(dir+'reg65.log'),/saved run unchanged after reload/)
if(!process.argv.includes('--preview')){
  for(const side of ['touch-fast','desktop-escort']){
    const touch=side.startsWith('touch')
    const names=['route','items','controls','flow','tidal',...touch?['night']:[]]
    for(const name of names){
      const fresh=readRows(dir+(touch?'final/':'release/')+side+'/'+name)
      const prior=readRows('artifacts/v065/'+(touch?'verified/':'final/')+side+'/'+name)
      assert.deepEqual(fresh,prior,side+' '+name)
      console.log('MATCH',side,name,fresh.length)
    }
    const log=load(dir+(touch?'verify66':'desk66')+'.log')
    assert.match(log,/PASS .*四岛、全收集、重访/)
    if(touch)assert.match(log,/PASS played ninth duet after fresh save/)
  }
}
const groups=[
 ['普通战','同样打掉两格雾，谁能受益？','1-4 新伙伴芽绒鼠可以直接出手。两次都接着射爪印，原有招数与题量相同。',[
  ['选伙伴','check65/pilot-390','选定芽绒鼠，左边是需要保护的苔帽蟹，右边是能追上的星光。'],
  ['护住伙伴','check65/after-guard','左路保住爪印，苔帽蟹多一次历练。原本的四格雾只剩两格。'],
  ['追星光','check65/after-chase','右路先收星光，接下来仍可射爪印，争取两种收获。']]],
 ['题图','一张图里只数一次','48 册共 '+totals.items.toLocaleString('en-US')+' 道，四种显示条件。筛查后改画了 6 张有重复风险的题图。',[
  ['做题时','study/quiz-0','六张实测题卡拼在一起便于比较。小棒按左右摆，图形对齐，多出来的一个一眼能看到。'],
  ['放大看','study/quiz-4','放大时保留同一组物件。题干只问问题，不重复排一行图案。']]],
 ['试航','已经满星，还能试另一招','点普通港结算的星星，回到同一回合。两条船分别表示原来的行动和正在尝试的行动。',[
  ['选一颗星','check65/full','原来满星的港口也可以复盘。'],
  ['第一条路','check65/compare-390-0','两条船的心、晶石和收获并排显示。'],
  ['换一条路','check65/compare-390-2','换落点只算这一招。退出复盘后，原成绩和奖励保持不变。']]],
 ['搭档','谁给了机会，谁接住了？','原三项仍然授予星冠。搭档挑战允许复用默契的伙伴。另测 90 对固定搭档，都在第二招侧击、后面再补入口时，最好拿满 20 趟。',[
  ['选目标','replay66/choose-390','加号表示可试的搭档。箭头和金色成绩代表已经配合成功。'],
  ['借盾','replay66/use-shield-390','第一港的第二招，换蒲绒兔借用上一只刚攒下的盾。'],
  ['收冠','replay66/use-crown-390','第三港的第五招，苔帽蟹借上一次留下的一格王冠安全收尾。'],
  ['逐港对照','replay66/compare-390','同一趟从一港成功变成三港成功。用的招数更多，配合却更完整。']]],
 ['星冠','第十趟换收藏，第九趟还能找回来','“最近”回到刚玩完的航程，“星图”保留代表成绩。新档第 9 趟结束时，飞鱼里还是第 2 趟。下图展示第 9 趟拿到星冠之后的变化。',[
  ['换收藏','replay66/replace-390','对照港口、首发、原局招数和徽记。此时第九趟还在重赛位。'],
  ['从船上找','replay66/kept','第十趟也开始重赛，刷新后点飞鱼，仍能找到第九趟的星冠和搭档记录。'],
  ['回看原局','replay66/saved-route','第九趟和第十趟各用自己的局面，成绩不混排，奖励只发一次。']]]
]
const data=groups.map(([tab,title,about,items])=>[tab,title,about,items.map(([name,file,desc])=>[name,'data:image/png;base64,'+readFileSync(dir+file+'.png').toString('base64'),desc])])
const html=`<!doctype html><html lang="zh-CN"><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; style-src 'unsafe-inline'; script-src 'unsafe-inline'">
<title>雾海灯塔队 · V0.66 试玩对照</title>
<style>
*{box-sizing:border-box}body{margin:0;background:radial-gradient(ellipse at 80% 17%,#143552,#091829 62%);color:#eef7ff;font:16px/1.7 system-ui,"Microsoft YaHei",sans-serif;min-height:100vh}
header,main,footer{max-width:1030px;margin:auto;padding:0 28px}header{display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #294058;padding-block:18px;gap:10px;flex-wrap:wrap}strong{letter-spacing:.08em}small{font-size:13px;color:#8ee3da}
main{display:grid;grid-template-columns:1.15fr 1fr;gap:48px;align-items:center;padding-block:22px}
h1{font-size:clamp(25px,3.1vw,39px);line-height:1.35;letter-spacing:.01em;margin:18px 0 12px}p{color:#c0d3e3;margin:10px 0 22px}
nav,section{display:flex;flex-wrap:wrap;gap:6px}button{min-height:44px;cursor:pointer;border-radius:10px;border:1px solid transparent;background:none;color:#c4d9e9;font:inherit;font-size:15px;padding:7px 11px}
button:hover,button:focus-visible{border-color:#83e5d5;color:white}button[aria-pressed=true]{background:#214d63;color:#8cf6e6;font-weight:700}section button{border-color:#3e596f}section button[aria-pressed=true]{background:#ffd483;color:#13293c;border-color:#ffd483}
figure{margin:0;text-align:center}img{vertical-align:top;max-width:100%;max-height:77vh;border-radius:15px;box-shadow:0 12px 33px #01091660}#note{min-height:4.3em;border-left:2px solid #efbd67;padding-left:15px;color:#fbe8cb}
aside{display:grid;grid-template-columns:repeat(3,1fr);border-top:1px solid #294058;gap:14px;padding-top:17px;margin-top:30px;color:#afc5d8;font-size:13px}b{display:block;font-size:24px;line-height:1.45;color:#ffda86}
footer{color:#93aec4;font-size:13px;padding-bottom:24px}
@media(max-width:780px){main{display:block;padding-block:12px}header,main,footer{padding-inline:15px}header{padding-block:11px}aside{margin-top:10px;padding:8px 0 20px;gap:6px}b{font-size:19px}h1{margin:8px 0}#note{min-height:0}nav,section{gap:4px}button{padding-inline:7px;font-size:14px}p{margin:6px 0 14px;font-size:15px}}
</style>
<header><strong>雾海灯塔队　<small>V0.66 试玩对照</small></strong><nav aria-label="试玩片段"></nav></header>
<main><article><small id="step"></small><h1></h1><p id="about"></p><section aria-label="切换实际截图"></section><p aria-live="polite" id="note"></p>
<aside><div><b>14 → 2</b>快攻两招到星弓<br>共 18 场普通战</div><div><b>39 道</b>每条路线答题量<br>与上版一致</div><div><b>0 与 81</b>只换首发与逐港配合<br>搭档满分趟数</div></aside></article>
<figure><img alt=""></figure></main>
<footer>浏览器触控模拟与桌面鼠标试玩。搭档成绩来自同一组 81 趟航程的规则复演。年龄视角为设计评估，尚无真实儿童试玩数据。</footer>
<script>
const data=${JSON.stringify(data)},get=q=>document.querySelector(q);
function buttons(q,items,chosen,select){
 const row=get(q);row.replaceChildren(...items.map(([name],i)=>{const b=document.createElement('button');b.textContent=name;b.setAttribute('aria-pressed',String(i===chosen));b.onclick=()=>{select(i);row.children[i].focus({preventScroll:true})};return b}))
}
function view(i,j){
 const [tab,title,about,items]=data[i],[name,url,note]=items[j];
 buttons('nav',data,i,n=>view(n,0));buttons('section',items,j,n=>view(i,n));
 get('#step').textContent='0'+(i+1)+' / 05　'+tab+'　·　'+(j+1)+' / '+items.length;
 get('h1').textContent=title;get('#about').textContent=about;get('#note').textContent=note;
 get('img').alt=tab+' · '+name;get('img').src=url
}
view(0,0)
</script></html>`
writeFileSync(root+'-试玩记录.html',html)
console.log('album',data.length,'sections',data.flatMap(g=>g[3]).length,'frames')
