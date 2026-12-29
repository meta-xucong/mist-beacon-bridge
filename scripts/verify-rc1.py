"""Local V1.0.0-rc.1 release evidence. No publishing, keys, databases or participant records."""
from pathlib import Path
import json
import hashlib
import re
import sys
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED

root=Path(__file__).resolve().parents[1]
dist=root/'dist'
base=root/'artifacts/v100'
version='1.0.0-rc.1'
site='pages-c027d5c3b38c'
release=dist/f'mist-beacon-bridge-v{version}-full.zip'
obs=root/'docs/下一阶段/T129-匿名观察.html'
report=root/'docs/下一阶段/V0.92与V1.0-设备存档与候选验收.md'
def check(ok, msg):
    if not ok:
        raise ValueError(msg)
def sha(data):
    return hashlib.sha256(data).hexdigest()
def log(name):
    buf=(base/(name+'.log')).read_bytes()
    return buf.decode('utf-16' if buf.startswith(b'\xff\xfe') else 'utf8')
def record(filename, data):
    filename.write_bytes((json.dumps(data,indent=2,ensure_ascii=False)+'\n').encode())
def inventory(folder):
    return {f.relative_to(folder).as_posix():sha(f.read_bytes()) for f in folder.rglob('*') if f.is_file()}
def write_pack(path,items):
    info={n:sha(items[n]) for n in sorted(items)}
    items['SHA256SUMS.txt']=''.join(h+'  '+n+'\n' for n,h in info.items()).encode()
    with ZipFile(path,'w') as z:
        for n,data in sorted(items.items()):
            entry=ZipInfo(n)
            entry.external_attr=0o100644<<16
            entry.create_system=3
            z.writestr(entry,data,compress_type=ZIP_DEFLATED,compresslevel=6)
    with ZipFile(path) as z:
        check(z.testzip() is None and set(z.namelist())==set(items),'zip integrity')
        for n,data in items.items():
            check(z.read(n)==data,n)
    digest=sha(path.read_bytes())
    path.with_suffix('.zip.sha256').write_bytes((digest+'  '+path.name+'\n').encode())
    print('PACK',path.name,len(items),digest)
    return digest
def bundle(dir):
    manifest=json.loads((dir/'manifest.json').read_bytes())
    check(len(manifest)==46,'wrong web inventory')
    parts={}
    for name,digest in manifest.items():
        check(re.fullmatch(r'index\.html|NOTICE\.txt|[A-Za-z0-9_]+-[0-9a-f]{12}\.(?:js|jpg|png|webp|json)',name),name)
        data=(dir/name).read_bytes()
        check(sha(data)==digest and ('-' not in name or '-'+digest[:12]+'.' in name),name)
        parts[name]=data
    parts['manifest.json']=(dir/'manifest.json').read_bytes()
    return parts

check(json.loads((root/'package.json').read_bytes())['version']==version,'wrong version')
check(sha(release.read_bytes())=='1306cd1223e26f20edc4de18ea12d4443b143a080a0325550c91448cd1ab4756','changed play package')
with ZipFile(release) as z:
    check(z.testzip() is None and len(z.namelist())==7,'ZIP')
    check(all(z.read(n)==(base/'candidate'/n).read_bytes() for n in z.namelist()),'test input was not the release')
    check(z.read('scripts/accounts.mjs')==(dist/'accounts.mjs').read_bytes(),'server drift')
    html=z.read('雾海灯塔队.html')
    check(all(html==(dist/name).read_bytes() for name in [f'雾海灯塔队-V{version}.html','account-game.html','雾海灯塔队-个人题库.html']),'not the same page')
    check(version in html[:8000].decode('utf-8','ignore'),'missing title')
    check(json.loads(z.read('package.json'))['version']==version,'zip version')
    notice=z.read('题库来源与许可.txt')
check(inventory(root/'src/domain')==inventory(base/'previous/src/domain'),'game rules changed')
check(inventory(root/'src/ui')==inventory(base/'previous/src/ui'),'game UI changed')
stats={'version':version,'game':sha(html),'playZip':sha(release.read_bytes()),'previousRules':len(inventory(root/'src/domain'))}
for key,run in [('touch-fast','rctouch'),('desktop-escort','rcdesk')]:
    def load(folder,n):
        return [json.loads(l) for l in (folder/key/(n+'.ndjson')).read_text('utf8').splitlines()]
    stream={}
    for name,expected in [('route',24),('story',66),('flow',0),('items',35),('controls',35),('tidal',11)]:
        a=load(base/'campaign/release',name)
        check(len(a)==expected and a==load(base.parent/'v0913/packaged/final',name),key+' '+name)
        stream[name]=a
    trips,ports=stream['route'],stream['tidal']
    check(sum(t['questions'] for t in trips)==35 and trips[-1]['fam']==10,'campaign')
    checks=log(run)
    check('PASS shipped HTML' in checks and 'PASS T143' in checks and (run=='rcdesk' or 'PASS T149' in checks),run)
    stats[key]=dict(battles=len(trips),questions=len(stream['items']),pets=trips[-1]['fam'],story=len(stream['story']),
        ports=len(ports),stars=sum(t['stars']for t in ports),steps=sum(t['step']for t in ports),pearls=sum(t['pearls']for t in ports))
    print('PASS previous build vs RC1',key,stats[key])
for name,total in [('allrc',642),('safety',54)]:
    check(all(x in log(name) for x in [f'pass {total}','fail 0','skipped 0','cancelled 0']),name)
for name,marker in {'identity':'PASS erase disabled','cloud':'PASS expired offline','web':'PASS scoped offline',
 'journal':'PASS takeover','space':'PASS same-origin','startup':'PASS offline','static':'PASS badCourse','handset':'PASS corrupt catalog',
 'bank':'PASS','study':'issues: 0','fold':'new 3-3','simple':'PASS V0913','strategy':'PASS double',
 'back913':'PASS post-answer rollback','back92':'PASS post-answer rollback','awards':'wardrobe, reload 320',
 'observer':'Real participants: 0','learning':'PASS {','bridge4':'PASS frozen','rollback':'PASS 3','rollback92ok':'PASS 3'}.items():
    check(marker in log(name) and 'AssertionError' not in log(name),name)
print('PASS release sources, tests, upgrades, separated accounts, recovery')
web=bundle(dist/'public-game')
check(web==bundle(base/'candidate/web'),'web mismatch')
check(web['NOTICE.txt']==notice,'notice changed')
for name,digest in json.loads((base/'before-cancel/baseline.json').read_bytes()).items():
    check(sha((dist/name).read_bytes())==digest,'client changed on service-only update '+name)
# Each channel has its own executable. Images, questions and license must be byte-identical.
shared={n for n in web if n not in ('manifest.json','index.html') and not n.endswith('.js')}
pages={n:(dist/site/n).read_bytes() for n in shared|{'.nojekyll','index.html','game-67855fb5ca8b.js'}}
check(len(pages)==47 and all(pages[n]==web[n] for n in shared),'page assets')
check(sha(pages['game-67855fb5ca8b.js']).startswith('67855fb5ca8b') and b'game-67855fb5ca8b.js' in pages['index.html'],'Pages script')
check(sha(pages['index.html'])[:12]==site[6:] and version.encode() in pages['index.html'],'pages version')
wx=dist/'wechat-personal'
wechat={}
for n in inventory(wx):
    check(re.fullmatch(r'(?:project\.config\.json|NOTICE\.txt|game\.json|(?:(?:craft|expansion|lessons)/)?game\.js|(?:(?:craft|expansion)/)?assets/[a-z]+\.(?:jpg|png|wav))',n),n)
    wechat[n]=(wx/n).read_bytes()
check(len(wechat)==54 and version.encode() in wechat['game.js'] and json.loads(wechat['project.config.json'])['appid']=='touristappid','wx app')
for part in ['main','craft','expansion','lessons']:
    size=sum(len(data) for n,data in wechat.items() if (n.split('/')[0] if n.startswith(('craft/','expansion/','lessons/')) else 'main')==part)
    check(size<4194304,part)
    stats['wx-'+part]=size
print('PASS package whitelist',len(web),len(pages),len(wechat))
if '--preflight' in sys.argv:
    sys.exit(0)
mini=log('m4')
check(len(re.findall(r'WX PORT \d+',mini))==11 and '373 步' in mini and '新轮选伴' in mini,'wx emulation')
timings={}
for label,n in [(version,'network'),(version+'-trace','traces'),(version+'-slow','slow')]:
    runs=json.loads((base/('network-'+label)/'timings.json').read_bytes())
    names=['slow'] if n=='slow' else ['desktop','touch']
    results=log(n)
    check(len(runs)==6*len(names) and 'POST HTTP failure' not in results and 'AssertionError' not in results,n)
    check(runs==[json.loads(line[5:]) for line in results.splitlines() if line.startswith('OPEN ')],n+' stale measurements')
    timings[n]=runs
    for name in names:
        check('reconnect '+name in results,n+' '+name)
        for cold in (True,False):
            rows=[q for q in runs if q['name']==name and q['cold']==cold]
            check([q['trial'] for q in rows]==[1,2,3] and all(0<q['entrance']<=q['playable'] for q in rows),n)
check('POST HTTP failure' not in log('cycle') and 'PASS 12 rapid reconnect' in log('cycle') and all('request failed service' not in log(f) for f in ('network','traces','slow','cycle')),'rapid reconnect')
stats['timings']=timings
record(base/'verified.json',stats)
if '--bundle' not in sys.argv:
    sys.exit(0)
def gallery(st):
    from base64 import b64encode
    from html import escape
    shots=[]
    for name,title,caption in [('play-1-2-1','第一章 · 桥头的断绳','挡住这轮浪，接着拉绳。'),
                                ('two-report-0','第二章 · 镜潮湾','打开战报复盘接力，返回后进度不变。'),
                                ('lights-new-star','支线 · 苔桥灯会','第一次走错后再试，拿到第一幅金色肖像。')]:
        png=(base/'campaign/release/touch-fast'/(name+'.png')).read_bytes()
        check(png.startswith(b'\x89PNG') and int.from_bytes(png[16:20],'big')==390,name)
        shots.append('<figure><img alt="'+title+'" src="data:image/png;base64,'+b64encode(png).decode()+'"><figcaption><strong>'+title+'</strong>'+caption+'</figcaption></figure>')
    groups=[]
    for env,name,params in [('desktop','桌面','1,500 KB/s · 40 ms'),('touch','触屏模拟','500 KB/s · 120 ms'),('slow','弱网与低性能模拟','200 KB/s · 200 ms · CPU 降速 4 倍')]:
        lines=[]
        for cold in [True,False]:
            runs=[r for rows in st['timings'].values() for r in rows if r['name']==env and r['cold']==cold]
            times=[r['playable'] for r in runs]
            name2='冷启动' if cold else '热启动'
            worst=max(times)
            lines.append(f'<div class="measure"><span>{name2}</span><i><em style="width:{min(worst/80,100):.3f}%"></em></i><b>{worst/1000:.3f} 秒</b></div>')
            lines.append('<details><summary>查看 '+str(len(runs))+' 次原始计时</summary><p>入口可点　'+'、'.join(str(r['entrance']) for r in runs)+' 毫秒</p><p>进入游戏　'+'、'.join(map(str,times))+' 毫秒</p></details>')
        groups.append('<section><h3>'+name+'</h3><small>'+params+'</small>'+''.join(lines)+'</section>')
    return ("""<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; style-src 'unsafe-inline'">
<title>雾海灯塔队 · 候选版验收</title><style>
*{box-sizing:border-box}body{margin:0;background:#f8f6f0;color:#123b48;font:16px/1.75 system-ui,'Microsoft YaHei',sans-serif}main,header>div{max-width:1060px;margin:auto;padding:32px}
header{background:#103544;color:#f6f7eb;border-bottom:4px solid #e3aa4e}header small{color:#ffcd7b;letter-spacing:.08em}
h1,h2,h3,p,figure{margin:0}h1{font-size:clamp(28px,4vw,44px);margin-top:12px}h2{font-size:24px;line-height:1.4;margin:30px 0 10px}h3{font-size:18px;line-height:1.4}
a{color:inherit;text-underline-offset:5px}nav{display:flex;gap:18px;flex-wrap:wrap;margin-top:18px;color:#95e3d2}b{color:#06675e}
.grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:18px;margin:16px 0}
.pics{padding:0 22px;gap:32px}figure{margin:auto;width:100%;max-width:295px;align-self:start}
img{display:block;width:100%;border-radius:14px;box-shadow:0 6px 14px #11364625}strong{display:block;font-size:18px;margin-top:12px}figcaption,small,details{font-size:14px}
section,.sheet{background:white;border:1px solid #dfe4dd;border-radius:14px;padding:18px}
.note{border-left:4px solid #dc9e3f;background:#fff1d7;padding:12px 16px}
table{border-collapse:collapse;width:100%;font-variant-numeric:tabular-nums}td,th{padding:11px 8px;text-align:center;border-bottom:1px solid #d9e4de}td:first-child,th:first-child{text-align:left}th{color:#50707b;font-size:14px}
.measure{display:flex;align-items:center;gap:10px;margin-top:18px;font-size:14px}.measure i{flex:1;background:#edf0eb;height:8px;border-radius:4px;overflow:hidden}em{display:block;background:#127765;height:100%;border-radius:4px}.measure:first-of-type em{background:#d69433}
summary{cursor:pointer;color:#50707b}small{color:#50707b}code{overflow-wrap:anywhere;white-space:normal;font-size:13px}
@media(max-width:810px){.grid{grid-template-columns:1fr}.pics{grid-template-columns:repeat(3,minmax(0,1fr));padding:0;gap:10px}main,header>div{padding:18px}}
@media(max-width:580px){.pics{grid-template-columns:1fr}td,th{padding:7px 2px;font-size:13px}.sheet{padding:10px}h2{font-size:21px}}
</style></head><body><header><div><small>雾海灯塔队　/　V1.0.0-rc.1　/　本地验收</small><h1>从第一盏灯，到归航</h1><p>两条新档路线已通关。原版存档可以接着玩，回退时需要配套的兼容程序。</p>
<nav><a href="#play">新档路线</a><a href="#files">存档接续</a><a href="#speed">启动计时</a><a href="#scope">验收边界</a></nav></div></header>
<main><div class="note">本地候选版，尚未对外发布。实体手机、微信真机和分龄真人体验仍待验收。</div>
<h2 id="play">两种玩法，都能走完全程</h2><div class="sheet"><table><thead><tr><th>新档路线</th><th>岛战</th><th>题目</th><th>伙伴</th><th>港口</th><th>步数</th><th>星数</th></tr></thead><tbody>"""
+''.join('<tr><td>'+label+'</td>'+''.join('<td>'+str(st[key][f])+'</td>' for f in ['battles','questions','pets','ports','steps','stars'])+'</tr>' for key,label in [('touch-fast','触屏冲星'),('desktop-escort','桌面护航')])+
"""</tbody></table><small>步数和星数只统计第二章。两条路线的剧情、题目、操作与海战逐条对照 V0.91.3，结果一致。</small></div>
<div class="grid pics">"""+''.join(shots)+"""</div>
<h2 id="files">换设备，换版本，进度能否接上</h2><div class="grid">
<section><h3>游客离线</h3><p>完整缓存后断网重开，横竖屏切换再答题。重连仍保留原记录。</p></section>
<section><h3>家庭账号</h3><p>两台设备同题接续。两端都有新进度时保留两份，回执丢失后重试没有重复写入。</p></section>
<section><h3>回退演练</h3><p>从第 7 版接入，候选程序写到第 8 版。应急包写到第 9 版，再升回来仍为第 9 版。</p></section></div>
<h2 id="speed">点进游戏，最慢要等多久</h2><p>从打开本机模拟站点开始计时，入口可点就立即选择本机冒险，到出发按钮可用为止。横条取各组最慢值，统一按 8 秒绘制。</p>
<div class="grid">"""+''.join(groups)+"""</div>
<h2 id="scope">这次验证到哪里</h2><div class="sheet">
<p><b>单机和静态站</b>　两章、普通港试招、灯会、旧档升级和回退已验证。桌面浏览器和触屏模拟均使用隔离档。</p>
<p><b>账号站</b>　在本机回环服务上测了换号、撤权、云档、冲突、排行榜和赛季奖励。互联网线路与正式数据未参与。</p>
<p><b>微信适配层</b>　浏览器模拟走完 373 步，包含开新轮和首轮恢复。尚无真机数据。</p>
<p><b>学习</b>　48 册、12,326 道题。自动化检查未发现阻断，独立学科审读与真实儿童理解度仍缺证据。</p>
<p><b>真人观察</b>　当前为 0 人。不能据此判断孩子独立完成率或主动回访率。</p></div>
<details><summary>核对完整试玩包 SHA-256</summary><code>"""+escape(st['playZip'])+"""</code></details></main></body></html>""").encode()

screen=dist/'雾海灯塔队-V1.0.0-rc.1-验收总览.html'
screen.write_bytes(gallery(stats))
rescue=base/'rescue913'
recovery={n:(rescue/n).read_bytes() for n in ('QR-LICENSE.txt','scripts/accounts.mjs','题库来源与许可.txt','雾海灯塔队.html')}
recovery['package.json']=(json.dumps({'name':'mist-rc1-fallback','private':True,'type':'module','version':'0.91.3','engines':{'node':'>=24'}},indent=2)+'\n').encode()
recovery.update({'web/'+n:data for n,data in bundle(rescue/'web').items()})
recovery['请先阅读.txt']="""RC1 专用应急账号程序　V0.91.3 兼容构建
仅用于隔离回退演练。绝不能用 0.91.3 或 0.92.0 原包打开 RC1 已写入的云库。
停止服务后完整备份当前数据目录，保留同一时间点的数据库和附属文件，复制到隔离目录。
核验 SHA256SUMS.txt。使用 Node.js 24，保持同一测试端口、同一来源、MIST_BASE_PATH 和对应的数据目录副本。
MIST_WEB 指向本包 web 目录，MIST_DATA 指向隔离副本。在本目录执行 node scripts/accounts.mjs。
用空白浏览器到同一测试地址重新登录，核对玩家、航程、原题、首错和队列。提交一步后等待已上云。
停止应急程序，再切回 RC1 的账号服务和匹配的 web 目录，重新登录核对最新进度。异常即停止操作并保留两份数据。
只验证了本机隔离演练。应急程序沿用旧版的离线逻辑，不作为日常游玩版，不包含真实账号或生产数据库。
""".encode('utf-8-sig')
rescue_path=dist/'mist-beacon-bridge-rc1-recovery.zip'
write_pack(rescue_path,recovery)
items={'play/'+release.name:release.read_bytes(),'qa/'+obs.name:obs.read_bytes(),'qa/'+report.name:re.sub(r'\[([^\]]+)\]\([^)]+\.md\)',r'\1',report.read_text('utf8')).encode(),
       'qa/'+screen.name:screen.read_bytes(),'qa/verified.json':(base/'verified.json').read_bytes(),'rollback/'+rescue_path.name:rescue_path.read_bytes(),
       'account/scripts/accounts.mjs':(dist/'accounts.mjs').read_bytes(),
       'account/package.json':(base/'candidate/package.json').read_bytes(),
       'account/QR-LICENSE.txt':(base/'candidate/QR-LICENSE.txt').read_bytes(),
       '题库来源与许可.txt':notice}
for prefix,parts in [('pages',pages),('account/web',web),('wechat',wechat)]:
    items.update({prefix+'/'+n:data for n,data in parts.items()})
items['先读我.txt']="""雾海灯塔队　V1.0.0-rc.1　本地候选包
普通试玩解压 play 中的完整 ZIP，再打开雾海灯塔队.html，或在装有 Node.js 24 的电脑运行启动账号版.cmd。
pages 仅供静态站，account 供带账号的分包站。两站脚本不同，切勿混放。账号站需用 Node.js 24。
在 account 目录用 PowerShell 按顺序执行下面三行，默认只在本机提供服务。
$env:MIST_WEB = (Resolve-Path './web').Path
$env:MIST_DATA = (Join-Path $PWD '.runtime')
node scripts/accounts.mjs
首次运行会创建本地数据目录，请勿将其打包分享。
qa 包含验收记录和空白观察簿。微信目录 wechat 仅通过模拟，尚未实机验证。rollback 仅供离线演练。
所有内容仅供非商业试玩。本包未发布，未包含任何个人账号、原始题库、观测样本或服务器密钥。
""".encode('utf-8-sig')
write_pack(dist/'mist-beacon-bridge-v1.0.0-rc.1-qa.zip',items)
