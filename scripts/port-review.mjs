// Compare screenshots from the two builds without exposing test fixtures or saves.
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync} from 'node:fs'
import sharp from 'sharp'

const dir='artifacts/v016/'
const labels={rope:'拉绳',road:'通桥',bridge:'落桥',mist:'雾中救援',lit:'点亮灯芯',one:'剩一招',win:'首领奖励',start:'启航',starters:'选伙伴',
  map:'海图',story:'剧情',question:'答题',retry:'订正',dialog:'暂停',books:'换教材',parent:'家长确认',crew:'伙伴',leaf:'托叶',bubble:'气泡',
  bell:'敲钟',anchor:'桥索',ferry:'渡船',skill:'接力',mirror:'镜中航标',kiln:'火炉',whale:'星图',quest:'救援站',end:'四岛通关'}
const frames=Array.from({length:18},(_,i)=>'../port-motion/span-'+i+'.png')
const sizes=[[390,844],[1440,900],[320,568]]
async function check(f,w,h){
  const img=await sharp(dir+f).metadata()
  assert.deepEqual([img.width,img.height],[w,h],f)
}
for(const [w,h] of sizes)for(const key of Object.keys(labels)){
  const name=w+'-'+key+'.png'
  for(const part of ['before','after'])await check(part+'/'+name,w,h)
  assert.ok(!readFileSync(dir+'before/'+name).equals(readFileSync(dir+'after/'+name)),name)
}
for(const file of frames)await check(file,390,198)
assert.ok(new Set(frames.map(f=>readFileSync(dir+f).toString('base64'))).size>=10)
const opt=Object.entries(labels).map(([v,s])=>'<option value="'+v+'">'+s+'</option>').join('')
writeFileSync(dir+'海港美术对照.html',`<!doctype html>
<html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>雾海灯塔队 · 海港美术对照</title>
<style>
*{box-sizing:border-box}body{margin:0;color:#e9f6eb;background:#051927;font:16px/1.4 "Microsoft YaHei",sans-serif}
header,nav,main,footer{margin:0 auto;max-width:1560px;text-align:center}
header{padding:20px 10px 10px;font-size:22px;letter-spacing:2px;color:#ffe1a3}
nav{display:flex;gap:8px;flex-wrap:wrap;justify-content:center;align-items:center;padding:5px}
select,button{border:1px solid #598a93;background:#0e3545;color:#f7eac9;padding:9px 14px;min-height:44px;font:inherit;border-radius:7px;cursor:pointer}
button:hover,select:focus{background:#16566b;border-color:#ffc475}main{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:14px;padding:0 10px;max-width:900px}
figure{margin:0;min-width:0}figcaption{padding:6px;color:#9bc7cd}figure+figure figcaption{color:#ffdb81}
img{display:block;width:100%;max-height:calc(100vh - 184px);object-fit:contain;margin:auto}
footer{padding:12px;color:#9bc7cd;font-size:14px}#movie{max-width:640px;margin:16px auto 0;padding:0 12px}#movie img{margin-bottom:14px}
@media(max-width:600px){main{gap:4px;padding:0 4px}select,button{padding:6px 10px}nav{gap:4px}header{font-size:18px}img{max-height:none}}
</style>
<header>雾海灯塔队 · 海港美术对照</header>
<nav><button id="prev" aria-label="上一项">‹</button><select id="stage" aria-label="场景">${opt}</select><button id="next" aria-label="下一项">›</button>
<select id="screen" aria-label="尺寸"><option value="390">手机</option><option value="1440">电脑</option><option value="320">小屏减动</option></select><button id="toggle">看吊桥动作</button></nav>
<main><figure><figcaption>V0.15</figcaption><a><img alt="升级前"></a></figure><figure><figcaption>V0.16</figcaption><a><img alt="升级后"></a></figure></main>
<footer>两版游戏同一进度的实拍。点画面查看原图。</footer>
<section id="movie" hidden><img alt="从拉紧桥索到小船过桥的连续画面"><nav><button id="play">播放</button><input aria-label="选帧" id="scrub" type="range" min="0" max="17" value="0"></nav></section>
<script>
const el=id=>document.getElementById(id)
const select=el('stage'),device=el('screen'),main=document.querySelector('main'),movie=el('movie'),range=el('scrub')
const frames=${JSON.stringify(frames)},images=frames.map(f=>{const i=new Image;i.src=f;return i})
let timer
function show(){
  main.style.maxWidth=device.value==='1440'?'1580px':'850px'
  main.querySelectorAll('a').forEach((a,i)=>{a.href=(i?'after/':'before/')+device.value+'-'+select.value+'.png';a.firstChild.src=a.href})
}
function frame(){movie.querySelector('img').src=images[+range.value].src}
function stop(){clearInterval(timer);timer=0;el('play').textContent='播放'}
function play(){timer=setInterval(()=>{range.value=(+range.value+1)%frames.length;frame()},100);el('play').textContent='暂停'}
function mode(motion){
  stop();movie.hidden=!motion;main.style.display=motion?'none':'grid'
  document.querySelector('footer').hidden=motion;el('toggle').textContent=motion?'看前后对照':'看吊桥动作'
  if(motion){range.value=0;frame();if(!matchMedia('(prefers-reduced-motion: reduce)').matches)play()}else show()
}
range.oninput=()=>{stop();frame()};el('play').onclick=()=>timer?stop():play();el('toggle').onclick=()=>mode(movie.hidden)
for(const [key,step] of [['prev',-1],['next',1]])el(key).onclick=()=>{select.selectedIndex=(select.selectedIndex+step+select.length)%select.length;mode(false)}
select.onchange=device.onchange=()=>mode(false);show()
</script></html>`)
console.log('PASS',Object.keys(labels).length*sizes.length,'pairs,',frames.length,'frames')
