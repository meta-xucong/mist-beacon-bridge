// Compare only observed actions. Do not turn a browser run into a participant.
import {readFileSync as read,existsSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const root='artifacts/v099/'
const get=key=>read(root+key,'utf8')
const meta=JSON.parse(get('review/summary.json'))
assert.equal(meta.version,'0.99.0')
assert.equal(meta.total,12650)
const page='雾海灯塔队-V0.99.0.html'
const binary=read('dist/'+page)
assert.ok(binary.equals(read('dist/account-game.html')))
const hash=createHash('sha256').update(binary).digest('hex')
const game='verified/release/'
const records={}
for(const [folder,file] of [['touch-fast','touchrelease'],['desktop-escort','deskrelease']]){
  const log=get(file+'.log')
  assert.ok(log.includes('PASS shipped HTML')&&log.includes('PASS T143'))
  if(file==='touchrelease')assert.ok(log.includes('PASS mini ')&&log.includes('PASS T149'))
  const dir=game+folder+'/'
  const data={},identical={}
  for(const k of ['route','items','controls','tidal','story']){
    const body=get(dir+k+'.ndjson')
    data[k]=body.trim().split('\n').map(s=>JSON.parse(s))
    const ref='artifacts/v098/verified/final/'+folder+'/'+k+'.ndjson'
    identical[k]=existsSync(ref)?body===read(ref,'utf8'):null
    assert.notEqual(identical[k],false,k+' changed')
  }
  const {route,items,tidal,story}=data
  const sum=(a,key)=>a.reduce((n,v)=>n+v[key],0)
  const detail={land:route.length,creatures:route.at(-1).fam,turns:sum(route,'turns'),questions:items.length,
    first:[route[0].turns,route[0].questions],story:story.length,ports:tidal.length,casts:sum(tidal,'step'),stars:sum(tidal,'stars'),
    trials:log.match(/^WAVE /gm)?.length,lamp:true,crowns:log.includes('PASS T149'),identical}
  assert.equal(new Set(route.map(r=>r.node)).size,24)
  assert.equal(new Set(tidal.map(r=>r.i)).size,11)
  assert.deepEqual([detail.land,detail.ports,detail.creatures,detail.trials,detail.questions],[24,11,10,9,35])
  records[folder]=detail
}
writeFileSync(root+'release-evidence.json',JSON.stringify({hash,records},null,2)+'\n')
console.log(hash,records)
const photo=(path,title)=>'<figure><img src="'+path+'.png" alt="'+title+'"><figcaption>'+title+'</figcaption></figure>'
const row=(key,label)=>{
 const r=records[key]
 return '<tr><th>'+label+'</th>'+[r.land,r.questions,r.creatures,r.ports,r.trials,r.casts,r.stars].map(x=>'<td>'+x+'</td>').join('')+'</tr>'
}
const compare=Object.values(records).every(r=>Object.values(r.identical).every(v=>v===true))
const previous=existsSync(root+'family/before-hub.png')&&existsSync(root+'family/before-settings.png')
writeFileSync(root+'index.html',`<!doctype html><html lang="zh-CN"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>雾海灯塔队 · V0.99 试玩与复验</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#f4f5ef;color:#143744;font:16px/1.65 system-ui,"Microsoft YaHei",sans-serif}
header{background:#0c3347;color:white;padding:32px 0;border-bottom:4px solid #deab59}
main,.wrap{width:min(1050px,92%);margin:auto}header small{color:#f7ce86;letter-spacing:.08em}
h1,h2,p,figure{margin:0}h1{font-size:clamp(24px,4.4vw,40px);margin:4px 0 16px}
a{color:#175864;text-decoration:none;border-bottom:1px solid #90b5ae}nav{display:flex;gap:10px;flex-wrap:wrap}
nav a{display:inline-flex;align-items:center;padding:9px 14px;min-height:44px;border-radius:9px;border:1px solid #9eb8bd;color:white}
nav a:first-child{background:#ffcf80;color:#163b48;font-weight:bold;border-color:#ffcf80}
section{margin:24px 0;padding:clamp(14px,3vw,32px);border:1px solid #d7e2dc;background:white;border-radius:16px}
h2{font-size:22px;margin-bottom:8px}.photos{display:grid;gap:16px;align-items:center;grid-template-columns:1fr 1fr;margin:18px auto}
img{display:block;width:100%;height:auto;border-radius:8px}.narrow{max-width:610px}figcaption{font-size:14px;color:#466669;padding-top:8px}
.journey{display:grid;gap:10px;grid-template-columns:repeat(4,minmax(0,1fr));margin-top:18px}
.table{overflow:auto}table{border-collapse:collapse;width:100%;font-variant-numeric:tabular-nums;text-align:center;margin:12px 0}
td,th{border-bottom:1px solid #dfe8e6;white-space:nowrap;padding:10px 8px}thead{background:#ecf4f0}p+p{margin-top:10px}
footer{overflow-wrap:anywhere;margin-bottom:30px;color:#4f6870;font-size:13px}
@media(max-width:650px){.photos:not(.narrow){grid-template-columns:1fr}.journey{grid-template-columns:1fr 1fr}}
</style>
<header><div class="wrap"><small>雾海灯塔队　/　V0.99.0　本地版</small><h1>试玩与复验</h1><nav>
<a href="../../dist/${page}">开始冒险　›</a><a href="../../docs/下一阶段/T129-匿名观察.html">家庭观察簿</a>
<a href="review/01-独立盲答.html">独立盲答</a><a href="review/02-图解复核.html">图解复核</a></nav></div></header>
<main><section><h2>家长入口</h2>
<p>海图上点「家长」就能换教材、看七天报告。从书架进入家庭设置时，常用项由五个减到两个。暂存、预约、恢复等动作在需要时出现。</p>
<div class="photos narrow">${previous?photo('family/before-settings','V0.98　换书、报告与书架重复'):''}${photo('family/settings-390','V0.99　只留练习设置和档案管理')}</div>
<p>短横屏把航线和管理功能排到两侧，家长入口和回到海图都能直接点到。</p>
<div class="photos">${previous?photo('family/before-hub','V0.98　港口下方需要滚动'):''}${photo('family/hub-844','V0.99　同一窗口中的港口')}</div></section>
<section><h2>两条新档走了多远</h2>
<p>隔离浏览器用实际画面控件操作。两条路线都从零进度开始，首战各 3 招 1 题，通关后都去过灯会两岸。触控还同步驱动了微信适配层模拟。</p>
<div class="table"><table><thead><tr><th>路线</th><th>关卡</th><th>作答</th><th>伙伴</th><th>港口</th><th>试招港</th><th>海战出招</th><th>海战星数</th></tr></thead><tbody>
${row('touch-fast','触控抢渡')}${row('desktop-escort','桌面护送')}</tbody></table></div>
<p>${compare?'同路线相较 V0.98，逐关记录、题目、答题控件、剧情和航迹五份日志均相同。':''}<a href="release-evidence.json">核对实测数字</a></p>
<div class="journey">${[['before-1-1','首次点灯'],['switch-1-3','伙伴选择'],['battle-4-6','第一章决战'],['two-report-10','第十一港结算']].map(([p,t])=>photo(game+'touch-fast/'+p,t)).join('')}</div></section>
<section><h2>哪些结论还不能下</h2>
<p>观察簿记录儿童、青少年和家长三组。未操作不能填完成。静音五秒定位、事前预判、独立操作、出错后恢复、陌生场景迁移分开统计。当前没有真实样本，无法从通关脚本推断孩子能独立玩懂。</p>
<p>学科审校按 48 册共 12,326 道题重新建档。先把独立盲答页交给审读者，收回盲答后再给图解复核页。题面或讲解改变，需要重新核对。真实教师审校仍待开展。<a href="review/books.csv">分册清单</a>　<a href="review/summary.json">题库核对结果</a></p>
<p>本次没有使用实体手机，没有发布公网。</p></section>
<footer>本地 HTML · SHA-256　${hash}</footer></main></html>`)
