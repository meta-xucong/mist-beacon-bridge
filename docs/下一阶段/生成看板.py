"""从同目录的 CSV 和蓝图生成离线阅读页。只用 Python 标准库。"""
import csv
import re
from collections import Counter
from datetime import date, timedelta
from html import escape
from pathlib import Path

root = Path(__file__).resolve().parent
start = date(2026, 12, 28)
with (root / "优化清单.csv").open(encoding="utf-8-sig", newline="") as f:
    tasks = list(csv.DictReader(f))

weeks = [f"W{i:02d}" for i in range(1, 23)] + ["待排"]
goals = [
    "冻结对照，修复连答和空反馈", "让桨、蓄力和浪头一眼分清",
    "把浪序、换手和恢复写在同一份记录里", "让两条航路带来不同结果",
    "把伙伴接力带进六站", "让伙伴记住共同做成的第一件事",
    "试一次稀有相遇，带走巨蟹的本领", "把重战、换队和奖品放到眼前",
    "观察第一次独玩，核对家庭和设备", "看第 11 天表现，决定是否扩岛",
    "镜潮湾 · 倒影与换位", "炉火岬 · 留火与爆发", "星帆屿 · 判断航线",
    "串起重逢、合影和四岛回归", "补摸底与薄弱题组样例", "做独立复核和长档回归",
    "战斗、伙伴和结伴道具", "收集与成长", "四岛机关和航行",
    "家长备份与周赛换队", "接续船号和桥下奇遇", "三条试航与船尾的灯",
    "另排"
]
effort, known = Counter(), {}
for row in tasks:
    tid, week = row["编号"], row["周次"]
    assert tid not in known and re.fullmatch(r"T\d{2}", tid), tid
    assert week in weeks and row["优先级"] in ("P0", "P1", "P2"), tid
    assert None not in row and all(v and v.strip() for k,v in row.items() if k != "证据或阻塞"), tid
    if row["状态"] == "已完成":
        assert row["证据或阻塞"].strip(), tid + " 缺验收证据"
    for dep in row["依赖"].split():
        if dep != "无":
            assert dep in known and weeks.index(known[dep]) <= weeks.index(week), (tid, dep)
    known[tid] = week
    if week != "待排":
        days = int(row["估算人日"])
        assert days > 0
        effort[week] += days
        assert effort[week] <= 4, week + " 超过本周净容量"
    else:
        assert row["估算人日"] == "待估"

def inline(s):
    s = escape(s)
    def link(m):
        href = m[2]
        if href != "排班看板.html":
            assert not (':' in href or href.startswith('/')) and (root / href).is_file(), href
        return f'<a href="{href}">{m[1]}</a>'
    s = re.sub(r'\[([^\]]+)\]\(([^)]+)\)', link, s)
    s = re.sub(r'\*\*(.+?)\*\*',r'<strong>\1</strong>',s)
    return re.sub(chr(96) + '(.+?)' + chr(96),r'<code>\1</code>',s)

def read_article(name):
    lines=(root / name).read_text(encoding="utf-8").splitlines()
    result=[]
    in_table=False
    for line in lines+['']:
        if line.startswith('|'):
            if line.startswith('|---'):
                continue
            tag = 'td' if in_table else 'th'
            if not in_table:
                in_table=True
                result.append('<div class="tablebox"><table>')
            cells = ''.join(f'<{tag}>{inline(s.strip())}</{tag}>' for s in line.strip('|').split('|'))
            result.append(f'<tr>{cells}</tr>')
            continue
        if in_table:
            result.append('</table></div>')
            in_table=False
        if not line.strip() or line.startswith('# '):
            continue
        level = 'h2' if line.startswith('## ') else 'h3' if line.startswith('### ') else 'p'
        result.append(f'<{level}>{inline(line.lstrip("# ").rstrip())}</{level}>')
    return '\n'.join(result)

def option(key):
    return ''.join(f'<option>{escape(v)}</option>' for v in dict.fromkeys(t[key] for t in tasks))

def task(t):
    t={k:escape(v) for k,v in t.items()}
    dep=' '.join(f'<button class="jump" data-id="{i}">{i}</button>' for i in t["依赖"].split() if i!='无') or '可先启动'
    note=f'<div><b>证据或阻塞</b>{t["证据或阻塞"]}</div>' if t["证据或阻塞"] else ''
    estimate=t["估算人日"]+(' 人日' if t["周次"]!='待排' else '')
    return f'''<details data-p="{t["优先级"]}" data-mod="{t["模块"]}" data-ver="{t["版本"]}" id="{t["编号"]}">
      <summary><span class="id">{t["编号"]}</span><span class="rank {t["优先级"]}">{t["优先级"]}</span><strong>{t["标题"]}</strong><span class="mod">{t["模块"]}</span><span class="eff">{estimate}</span><span class="toggle"></span></summary>
      <div class="detail"><div class="meta">{t["状态"]}　·　{t["来源"]}　·　{t["主责"]}　·　依赖 {dep}</div>
      <div><b>问题</b>{t["问题"]}</div><div><b>改法</b>{t["具体改法"]}</div>
      <div><b>验收</b>{t["验收条件"]}</div>{note}</div></details>'''

def week_block(idx):
    w=weeks[idx]
    rows=[t for t in tasks if t["周次"]==w]
    if not rows:
        return ''
    dt=start+timedelta(weeks=idx)
    when=dt.strftime('%m/%d')+' – '+(dt+timedelta(days=6)).strftime('%m/%d') if w!='待排' else '时机待定'
    ver=' · '.join(dict.fromkeys(t['版本'] for t in rows))
    label='已完成' if all(t['状态']=='已完成' for t in rows) else '待补证据' if any(t["状态"] in ('待家庭观察','待真机','待学科复核','缺证','待双机验证') for t in rows) else '条件排班' if 10<=idx<14 else '暂缓' if w=="待排" else '计划'
    return f'''<section class="week"><aside><span>{w}</span><time>{when}</time><small>{ver} · {label}</small></aside>
    <div class="block"><h3>{goals[idx]}</h3>{''.join(task(t) for t in rows)}</div></section>'''

def periods():
    ranges=[(1,2,'先修误导'),(3,5,'战斗与巨蟹'),(6,7,'收宠和成长'),(8,10,'重玩与验证'),(11,14,'四岛与夜航'),(15,16,'补教学缺口'),(17,17,'战斗与角色'),(18,18,'奖励与进化'),(19,19,'四岛场景'),(20,22,'备份与奇遇')]
    result=[]
    for a,b,label in ranges:
        v=next(t['版本'] for t in tasks if t['周次']==f'W{a:02d}')
        result.append(f'<button class="period" data-name="{v}"><small>W{a:02d} – {b:02d}</small><b>{label}</b><span>{v}</span></button>')
    return ''.join(result)

count=Counter(row['优先级'] for row in tasks)
board=''.join(week_block(i) for i in range(len(weeks)))

html = r'''<!doctype html>
<html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>雾海灯塔队 · 主线优化排班</title>
<style>
*{box-sizing:border-box}
:root{--ink:#152f3c;--a:#08685f;--muted:#586e78;--line:#d8e2e1;--paper:#f5f7f5}
body{margin:0;background:var(--paper);color:var(--ink);font:15px/1.72 "Microsoft YaHei UI","PingFang SC",system-ui,sans-serif}
main,header>div{max-width:1130px;margin:auto;padding:0 30px}
header{background:#102f3e;color:white;border-top:5px solid #eead51}
.top{padding-top:20px;display:flex;align-items:center;justify-content:space-between;color:#c5dbde;gap:14px;font-size:14px}
.top b{letter-spacing:.13em;color:#ffda90}
h1{text-wrap:balance;margin:20px 0 3px;font-size:clamp(26px,3.3vw,39px);line-height:1.42;letter-spacing:.015em}
header p{color:#c5dbde;margin:7px 0 19px}
nav{display:flex;gap:27px;align-items:stretch}
button,input,select{font:inherit;color:inherit}
button,select,summary{cursor:pointer}
button{border:0;background:none;padding:0}
nav button{font-size:16px;color:#bbd4d8;border-bottom:4px solid transparent;padding:10px 0}
nav button[aria-pressed=true]{color:white;border-color:#ffca68;font-weight:700}
nav a{margin-left:auto;align-self:center;font-size:14px;color:#ffe2ae;text-decoration:none}
main{padding-bottom:52px}
.periods{display:grid;grid-template-columns:repeat(6,1fr);gap:8px;margin:25px 0 15px}
.period{background:white;text-align:left;padding:10px 14px;border:1px solid var(--line);border-top:4px solid #16847b;border-radius:6px}
.period:nth-child(n+5){border-top-color:#7990a1}
.period:is(:hover,[aria-pressed=true]){background:#e1f3ec;border-color:var(--a)}
.period>*{display:block}.period b{font-size:16px;margin:1px 0}.period span,.period small{color:var(--muted);font-size:13px;font-variant-numeric:tabular-nums}
.hint{font-size:14px;color:var(--muted);margin:13px 0 20px}
.hint b{color:var(--a)}
.filters{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
input,select,.filters button{padding:8px 12px;border-radius:6px;background:white;border:1px solid #bdcdcc;font-size:14px;min-height:42px}
input{flex:1;min-width:174px}
.filters button{color:var(--a)}#all{background:var(--a);color:white}
#amount{margin:12px 0 0;color:var(--muted);font-size:14px}
.week{display:grid;grid-template-columns:176px 1fr;gap:18px;margin:17px 0 23px}
aside{border-left:3px solid #82bdb2;padding:2px 0 0 14px;align-self:start}
aside span{display:block;font-weight:bold;font-size:23px;line-height:1.35;color:var(--a)}
aside time,aside small{display:block;color:var(--muted);font-size:13px}
.block{background:white;border:1px solid var(--line);border-radius:9px;overflow:hidden}
.block h3{margin:0;padding:12px 18px;background:#e5efed;color:#154c4e;font-size:16px;line-height:1.6}
details{border-top:1px solid var(--line);scroll-margin-top:20px}
summary{padding:12px 16px;display:grid;grid-template-columns:39px 37px 1fr 40px 60px 16px;gap:10px;align-items:center;list-style:none}
summary::-webkit-details-marker{display:none}
summary:hover,details[open] summary{background:#f5faf9}
.id,.mod,.eff{font-size:13px;color:var(--muted)}.id{font-family:Consolas,monospace;font-size:14px}
.rank{font-size:12px;text-align:center;font-weight:bold;color:#58697e;background:#ecf1f6;border-radius:4px;line-height:23px}
.P0{color:#8a3417;background:#ffebdd}.P1{color:#126252;background:#dcf2eb}
.toggle:after{content:"+";font-size:21px;color:var(--a)}details[open] .toggle:after{content:"−"}
.detail{padding:3px 24px 19px;background:#f5faf9}
.detail>div{margin:7px 0;line-height:1.85}.detail b{color:var(--a);margin-right:16px}
.meta{font-size:13px;color:var(--muted)}.jump{color:var(--a);text-decoration:underline;min-width:40px}
article{max-width:960px;margin:18px auto;padding:12px 28px 44px;background:white;border-radius:12px;border:1px solid var(--line)}
article h2{font-size:22px;margin-top:30px;line-height:1.45;color:#0a5d54}article h3{font-size:17px;margin:25px 0 8px}article p{margin:12px 0}
article a{color:#02675d;text-underline-offset:4px}code{color:#8b4424;background:#f8efe4;overflow-wrap:anywhere}
.tablebox{overflow:auto}table{border-collapse:collapse;font-size:14px;width:100%}td,th{border:1px solid var(--line);padding:10px 12px;text-align:left;vertical-align:top;min-width:95px}th{background:#e5efed}
[hidden]{display:none!important}
@media(max-width:800px){.periods{grid-template-columns:repeat(3,1fr)}.week{grid-template-columns:1fr;gap:8px}aside{display:flex;align-items:center;gap:12px}aside span{font-size:18px}.top{font-size:12px}main,header>div{padding-left:14px;padding-right:14px}article{padding:5px 14px 25px}}
@media(max-width:560px){nav{gap:14px}nav button{font-size:14px}nav a{font-size:12px}.period{padding:6px 8px}.period b{font-size:14px}.period small,.period span{font-size:12px}.periods{gap:5px;margin-top:16px}header p,.hint{font-size:13px}summary{padding:11px 9px;grid-template-columns:31px 27px 1fr 14px;gap:6px;font-size:14px}.mod,.eff{display:none}.detail{font-size:14px;padding:4px 13px 12px}.filters input{flex-basis:100%}.filters select,.filters button{flex:1;font-size:13px;padding:5px 6px}article{font-size:14px}.block h3{padding:10px 12px}article h2{font-size:19px}.top{flex-wrap:wrap;gap:3px}.period:nth-child(5) b{font-size:13px}}
@media print{.filters,.periods,nav{display:none}.week,details,figure{break-inside:avoid}body{background:white}header{background:white;color:#123}header p,.top,.top b{color:#123}article{padding:0;border:0}}
</style>
<header><div><div class="top"><b>雾海灯塔队　/　优化蓝图 V3.1</b><span>V0.20　·　三轮试玩复验</span></div>
<h1><span style="white-space:nowrap">让孩子想换只伙伴，</span><wbr><span style="white-space:nowrap">再救一次船</span></h1>
<p>T40–48 覆盖伙伴、战斗、成长与四岛场景。T20–24 仍需家庭观察、手机实机和独立学科复核。</p>
<nav><button data-page="agenda" aria-pressed="true">按周排班</button><button data-page="plan" aria-pressed="false">融合蓝图</button><button data-page="audit" aria-pressed="false">三轮审计</button><a href="V0.20-验收与三次试玩迭代.md">V0.20 验收</a><a href="../../artifacts/playthrough-014-personal/六夜归航试玩手记.html">六夜归航</a><a href="V0.14-验收记录.md">V0.14 验收</a><a href="V0.13-观察任务卡.md">观察任务卡</a><a href="优化清单.csv" download>清单 CSV ↓</a></nav>
</div></header>
<main><div id="agenda" class="pane">
<div class="periods">__periods__</div>
<div class="hint"><b>__total__ 项　·　__scheduled__ 项已排期，__later__ 项暂缓</b>　每周 4 个净人日，另留 1 日审计返工。W01 从 2026 年 12 月 28 日起算，日期为原排期估算。点版本筛选，点任务查看改法和验收。</div>
<div class="filters"><input id="query" placeholder="搜索编号、问题或改法" aria-label="搜索"><select id="priority" aria-label="优先级"><option value="">全部优先级</option>__p__</select><select id="mod" aria-label="模块"><option value="">全部模块</option>__mod__</select><select id="ver" aria-label="版本"><option value="">全部版本</option>__ver__</select><button id="reset">重置</button><button id="all">展开全部</button></div>
<div id="amount" role="status"></div>__board__
</div>
<article id="plan" class="pane" hidden>__plan__</article>
<article id="audit" class="pane" hidden>__audit__</article>
</main>
<script>
const one=s=>document.querySelector(s), many=s=>Array.from(document.querySelectorAll(s))
const list=many('details'), q=one('#query'), p=one('#priority'), m=one('#mod'), v=one('#ver')
function switchPage(page){
  many('.pane').forEach(n=>n.hidden=n.id!==page)
  many('nav button').forEach(n=>n.setAttribute('aria-pressed',String(n.dataset.page===page)))
}
many('nav button').forEach(b=>b.onclick=()=>{switchPage(b.dataset.page);window.scrollTo(0,0)})
function sync(){
 const visible=list.filter(d=>!d.hidden)
 one('#all').textContent=visible.length&&visible.every(d=>d.open)?'收起全部':'展开全部'
 one('#all').disabled=!visible.length
}
function filter(){
 let count=0
 for(let d of list){
   d.hidden=!!((p.value&&d.dataset.p!==p.value)||(m.value&&d.dataset.mod!==m.value)||(v.value&&d.dataset.ver!==v.value)||(/^T\d{2}$/i.test(q.value.trim()) ? d.id!==q.value.trim().toUpperCase() : !d.textContent.toLowerCase().includes(q.value.trim().toLowerCase())))
   if(!d.hidden)count++
 }
 many('.week').forEach(w=>w.hidden=!w.querySelector('details:not([hidden])'))
 many('.period').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.name===v.value)))
 one('#amount').textContent=count?'显示 '+count+' / '+list.length+' 项　·　P0 优先解决　/　P1 后续完善　/　P2 扩展':'没有匹配项，请重置筛选或更换关键词。'
 sync()
}
function reset(){q.value=p.value=m.value=v.value='';list.forEach(d=>d.open=false);filter()}
one('#reset').onclick=reset
one('#all').onclick=()=>{const shown=list.filter(d=>!d.hidden),open=shown.some(d=>!d.open);shown.forEach(d=>d.open=open);sync()}
many('.jump').forEach(b=>b.onclick=()=>{const d=document.getElementById(b.dataset.id);reset();d.open=true;d.scrollIntoView({block:'center'});d.querySelector('summary').focus({preventScroll:true})})
many('.period').forEach(b=>b.onclick=()=>{v.value=v.value===b.dataset.name?'':b.dataset.name;filter()})
list.forEach(d=>d.ontoggle=sync)
for(const sel of [p,m,v])sel.onchange=filter
q.oninput=filter
filter()
</script></html>'''
for key,value in {
    'periods':periods(), 'p':option('优先级'), 'mod':option('模块'), 'ver':option('版本'),
    'total':str(len(tasks)), 'scheduled':str(len(tasks)-sum(r['周次']=='待排' for r in tasks)),
    'later':str(sum(r['周次']=='待排' for r in tasks)), 'board':board,
    'plan':read_article('优化蓝图V3.1.md'), 'audit':read_article('V0.20-验收与三次试玩迭代.md')+read_article('V0.20-收尾方案与三轮审计.md')+read_article('V0.17至V0.19-验收与试玩复盘.md')+read_article('V0.17-巨蟹救援补充审计.md')+read_article('V0.17至V0.19-方案与三轮审计.md')+read_article('V0.14-方案与审计.md')+read_article('三轮审计.md')
}.items():
    html=html.replace('__'+key+'__',value)
(root / "排班看板.html").write_text(html,encoding="utf-8")
print(f"任务 {len(tasks)} · {dict(count)} · {len(effort)} 周 · {sum(effort.values())} 净人日")
