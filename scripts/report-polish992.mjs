// Rebuild the local V0.99.2 evidence sheet from the accepted games.
// The HTML uses relative links, and makes no network requests.
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync,existsSync} from 'node:fs'
import {createHash} from 'node:crypto'
const root='artifacts/v0992/',run='verified/'
const read=k=>readFileSync(root+k,'utf8').replace(/\r/g,'')
const get=k=>JSON.parse(read(k))
const nd=k=>read(k+'.ndjson').trim().split('\n').map(l=>JSON.parse(l))
const total=(rows,key)=>rows.reduce((s,r)=>s+(Number(r[key])||0),0)
const pack='雾海灯塔队-V0.99.2.html'
const digest=k=>createHash('sha256').update(readFileSync('dist/'+k)).digest('hex')
assert.equal(digest(pack),digest('雾海灯塔队-个人题库.html'))
assert.equal(digest(pack),digest('account-game.html'))
const old=get('experience/legacy.json'),game=get('experience/rules.json')
const original=get('../v0991/experience/rules.json')
const data={digest:digest(pack),land:{},sea:{},routes:{}}
for(const [k,source] of [['old',old],['new',game]]){
 const land=source.land,sea=source.sea
 const groups=(rows,key,calc)=>Object.fromEntries([...new Set(rows.map(r=>r[key]))].map(x=>[x,calc(rows.filter(r=>r[key]===x))]))
 assert.ok(land.every(r=>r.win))
 assert.ok(sea.every(r=>r.won))
 data.land[k]=groups(land,'method',r=>({count:r.length,quick:r.filter(q=>q.turns===3).length,damage:total(r,'damage'),gains:total(r,'gain'),bench:r.filter(q=>q.target).length}))
 data.sea[k]=groups(sea,'m',r=>({count:r.length,steps:total(r,'steps'),full:r.filter(q=>q.hearts===3).length,stars:total(r,'stars'),pearls:total(r,'pearls')}))
 for(const a of ['sweep','flexible'])data.land[k][a]=Math.max(...Object.values(source[a]).map(x=>x.length))
}
for(const r of original.land){
 const copy=old.land.find(v=>v.node===r.node&&v.method===r.method)
 for(const k of ['win','gain','turns','damage'])assert.equal(copy[k],r[k])
}
for(const r of original.sea)assert.deepEqual(old.sea.find(q=>q.i===r.i&&q.m===r.m&&q.starter===r.starter),r)
assert.equal(game.land.length,17*8)
assert.equal(game.sea.length,110*4)
assert.ok(game.land.every((v,i)=>v.questions===old.land[i].questions))
assert.ok(data.land.new.sweep<17&&data.land.new.flexible<17)
assert.equal(data.land.new.team.quick,17)
assert.ok(data.sea.new.aim.stars>data.sea.new.anyone.stars)
for(const name of ['touch-fast','desktop-escort']){
 const dir=run+name+'/',before='../v0991/accepted/'+name+'/'
 const land=nd(dir+'route'),sea=nd(dir+'tidal'),items=nd(dir+'items'),story=nd(dir+'story')
 const prev=nd(before+'route'),priorItems=nd(before+'items')
 const log=read(name.split('-')[0]+'-verified.log')
 assert.match(log,/PASS shipped HTML from new game to all 24 island battles, 10 pets and 11 ports/)
 assert.match(log,/PASS T143/)
 assert.equal((log.match(/^WAVE /gm)||[]).length,9)
 if(name==='touch-fast')assert.match(log,/PASS T149/)
 assert.equal(new Set(land.map(r=>r.node)).size,24)
 assert.equal(land.at(-1).fam,10)
 assert.equal(new Set(sea.map(r=>r.i)).size,11)
 assert.deepEqual(land.map(r=>r.questions),prev.map(r=>r.questions))
 assert.equal(total(land,'questions'),35)
 assert.equal(items.length,35)
 assert.equal(story.filter(r=>r.id==='1-1'&&r.key.startsWith('plot-next-start')).length,4)
 data.routes[name]={fights:land.length,turns:total(land,'turns'),pets:land.at(-1).fam,questions:items.length,
 sameItems:items.filter((q,i)=>q[2]===priorItems[i]?.[2]).length,ports:sea.length,stars:total(sea,'stars'),pearls:total(sea,'pearls'),
 full:sea.filter(r=>r.hearts===3).length,first:land.slice(0,6).map(({node,actors,questions,turns})=>({node,actors,questions,turns}))}
}
const sample=(path,title,note)=>{
 assert.ok(existsSync(root+path+'.png'),path)
 return '<figure><a href="'+path+'.png" target="_blank"><img loading="lazy" alt="'+title+'" src="'+path+'.png"></a><figcaption><b>'+title+'</b>'+note+'</figcaption></figure>'
}
const land=data.land.new,prior=data.land.old,sea=data.sea.new
const profiles=['touch-fast','desktop-escort']
const fight=(name,file)=>run+name+'/'+file
const f=file=>fight('touch-fast',file)
const grid=items=>'<div class="grid">'+items.map(x=>sample(...x)).join('')+'</div>'
const table=(headers,rows)=>'<div class="scroll"><table><thead><tr>'+headers.map(q=>'<th>'+q+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(t=>'<td>'+t+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
const opening=grid([[f('act-1-1-plot-next-start-2'),'风暴与断桥','两条船都被阻住，巨蟹暂时托住桥。'],[f('act-1-1-plot-next-start-3'),'先救小蟹','第四幕把镜头转回桥绳和灯，保留四屏首播。'],['experience/09-quiz','第一题仍在现场','两艘船仍能认出来。绿星艇系在岸边，红旗船在前。此帧为隔离画布复现。']])
const island=grid([[f('joined-1-1'),'1-1　救下小蟹','桥绳挂在小蟹钳下，脱困后成为队友。'],[f('play-1-2-2'),'1-2　接回断绳','挡浪后，刚入队的小蟹在短桥下接住绳头。'],[f('watch-1-3-1'),'1-3　找铜扣','两头断开的铜环指向盖住铜扣的叶子。'],[f('choose-1-4-0'),'1-4　托起绳头','气泡和下垂的缆绳把水下目标连起来。'],[f('response-1-5-2'),'1-5　敲停船钟','钟两侧的声波对应旁边的客船。第三手看火球决定如何反制。'],[f('win-1-6'),'1-6　放下大桥','这一局选择先送客船。另一局护送两艘船一起到岸。']])
const result=table(['打法','旧版三手','本版三手','体力损失合计','灯贝合计','带练机会'],[
 ['ignore','同一人一直轻击'],['match','固定三人和轻守，第三手看招'],['catcher','固定轻守，第三手找接应位'],['mentor','按阵形前两手，第二人留下'],['team','按阵形前两手，第三人接弓']
].map(([k,t])=>[t,prior[k].quick+' / 17',land[k].quick+' / 17',land[k].damage,land[k].gains,land[k].bench]))
const ports=table(['换人策略','满心过港','旧版星数','本版星数','总出手','捞珠'],[
 ['safe','只按强制换舵'],['anyone','遇险换首位可用伙伴'],['switch','遇险选最高伤害'],['aim','先保心，再比较伤害']
].map(([k,t])=>[t,sea[k].full+' / 110',data.sea.old[k].stars,sea[k].stars,sea[k].steps,sea[k].pearls]))
const caption=['触控 · 抢先过桥','桌面 · 双船护送']
const games=table(['新档','主线','伙伴','题目','过港','星','珍珠'],profiles.map((k,i)=>{
 const q=data.routes[k];return [caption[i],q.fights,q.pets,q.questions,q.ports,q.stars,q.pearls]
}))
const scenes=grid([['experience/fixed-2','错过了两手','三人都需要追击时，只出现一组盾和剑。'],['experience/fixed-3','还有一次免费追击','没有再次答题。'],['experience/fixed-4','接回原来的收尾','星箭、捕捉仍可选。以上为 1-4 隔离画布。']])
const watchGrid=grid([['focus/mentor-390','留场带练','只展开当前能带的伙伴和成长格。'],['focus/relay-390','换人接弓','主画面切换到双箭和灯贝，候补位只留小标记。'],['focus/result','射出星箭','浏览器复核了 3-3 的成长记录，仅授予一次。']])
const seaGrid=grid([['experience/46-port-2','先看浪往哪儿走','浪沿绳子靠近船，晶石下预告这一击的结果。画布复现。'],['focus/preview-390','第一手实线，第二手虚线','确认键带着真正出手的伙伴和序号。'],['focus/baton-390','第二手还可以改','接棒位保留同一个序号，继续或换打法都行。']])
const source=readFileSync('scripts/polish992.html','utf8')
const fragments={opening,island,result,ports,games,scenes,watchGrid,seaGrid,complete:String(land.team.gains),usual:String(land.match.gains),best:String(land.sweep),flex:String(land.flexible),short:String(land.match.quick),covered:String(land.catcher.quick),solid:String(sea.aim.full),loose:String(sea.anyone.full)}
const html=source.replace(/\{\{(\w+)\}\}/g,(_,x)=>{assert.ok(x in fragments,x);return fragments[x]})
writeFileSync(root+'index.html',html)
writeFileSync(root+'summary.json',JSON.stringify(data,null,2)+'\n')
console.log(JSON.stringify(data.routes))
