"""Optional local export. Requires markdown-it-py and beautifulsoup4."""
from pathlib import Path
from base64 import b64encode
from urllib.parse import unquote
from zipfile import ZipFile, ZIP_DEFLATED
from markdown_it import MarkdownIt
from bs4 import BeautifulSoup

here = Path(__file__).resolve().parent
repo = here.parents[2]
out = repo / 'dist'
demo = out / '远洋联赛-交互设计.html'
manual = out / '远洋联赛-设计书.html'
sections = ['总览', '账号与存档', '比赛与排名', '工程与验收', '审计与验收']
parser = MarkdownIt('commonmark', {'html': False}).enable('table')
nav, articles = [], []

def photo(key, caption):
    data = (repo / 'artifacts' / 'v045' / (key + '.png')).read_bytes()
    src = 'data:image/png;base64,' + b64encode(data).decode()
    return f'<figure><img src="{src}" alt="{caption}"><figcaption>{caption}</figcaption></figure>'

for i, title in enumerate(sections):
    anchor = 'part' + str(i)
    soup = BeautifulSoup(parser.render((here / (title + '.md')).read_text(encoding='utf-8')), 'html.parser')
    if i == 0:
        soup.h1.decompose()
    for a in soup.find_all('a'):
        path = unquote(a['href'])
        if path.endswith('.md') and path[:-3] in sections:
            a['href'] = '#part' + str(sections.index(path[:-3]))
        elif not path.startswith('https://'):
            a.unwrap()
    for t in soup.find_all('table'):
        t.wrap(soup.new_tag('div',attrs={'class':'scroll','tabindex':'0'}))
    nav.append(f'<a href="#{anchor}"><b>0{i+1}</b>{title}</a>')
    for j, h in enumerate(soup.find_all('h2')):
        k = anchor + '-' + str(j)
        h['id'] = k
        if i == 2 and 1 <= j <= 4:
            nav.append(f'<a class="sub" href="#{k}">{h.get_text().split("·")[-1].strip()}</a>')
    body = str(soup)
    if i == 0:
        body = body.replace('<h2',photo('1366-start','交互样稿 · 当前船长的位置与下一场挑战') + '<h2',1)
    if i in (1,2):
        pics = [('320-registration','注册和权限'),('320-sync','跨设备冲突')] if i == 1 else [('320-duel','第 2 手的分歧'),('320-win','同样三星，多亮一灯')]
        body = body.replace('<h2','<div class="gallery">' + ''.join(photo(*p) for p in pics) + '</div><h2',1)
    articles.append(f'<section id="{anchor}"><div class="no">0{i+1} / {title}</div>{body}</section>')

page = """<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>远洋联赛 · 设计书</title><style>
*{box-sizing:border-box}body{margin:0;background:#fbfaf6;color:#193449;font:16px/1.88 "Microsoft YaHei","PingFang SC",sans-serif}
header{background:#0b2940;color:#fff8de}header>div{max-width:1160px;padding:46px 26px 40px;margin:auto}
header p{max-width:720px;color:#d5e8ee;margin:4px 0 20px}header span,.no{letter-spacing:.16em;font-weight:700;font-size:13px;color:#88e6da}
header h1{font-size:clamp(30px,4vw,48px);letter-spacing:.08em;margin:0}a{color:#006d72;text-underline-offset:.2em}
header a{display:inline-block;color:#1c3544;background:#ffdc8a;border-radius:10px;text-decoration:none;font-size:15px;font-weight:700;padding:9px 20px}
main{display:grid;grid-template-columns:204px minmax(0,1fr);max-width:1160px;margin:auto;gap:38px;padding:30px 26px}
nav{position:sticky;top:22px;align-self:start}nav a{display:block;text-decoration:none;font-weight:700;padding:7px 0}nav a:hover{text-decoration:underline}
nav b{color:#678690;margin-right:13px;font-size:13px}.sub{padding-left:31px;font-size:14px;font-weight:500}
section{margin:0 0 72px;scroll-margin-top:16px;overflow-wrap:anywhere}.no{color:#127772;border-top:2px solid #126867;padding-top:15px}section h1{font-size:26px;line-height:1.45;margin-top:14px}
h2{font-size:22px;line-height:1.45;margin-top:1.7em;scroll-margin-top:12px}h3{font-size:18px}p,li{margin:.8em 0}ul,ol{padding-left:1.45em}
.scroll,pre{overflow:auto;max-width:100%;border:1px solid #d0deda;border-radius:12px}pre{font-size:13px;padding:18px;background:#0b293d;color:#d3ebe6}
table{background:white;border-collapse:collapse;width:100%;min-width:640px;text-align:left;font-size:14px;line-height:1.7}th,td{padding:12px;vertical-align:top;border-bottom:1px solid #dfe8e6;min-width:85px}tr:nth-child(even){background:#f4f7f5}th{background:#153b50;color:white}td:first-child{font-weight:700}
figure{margin:22px 0 0;text-align:center}img{display:block;max-width:100%;margin:auto;border-radius:12px}figcaption{margin-top:6px;color:#516779;font-size:14px}
.gallery{display:flex;justify-content:center;flex-wrap:wrap;gap:18px}
@media(max-width:825px){main{display:block;padding:16px}header>div{padding:26px 18px}nav{position:static;display:flex;gap:10px;flex-wrap:wrap;margin-bottom:20px}nav a{font-size:14px}nav b{margin-right:4px}.sub{display:none}h2{font-size:20px}}
@media print{nav,header a{display:none}main{display:block;padding:0}.scroll{overflow:visible}table{min-width:0;font-size:11px}tr,figure,h2,h3{break-inside:avoid}section{break-before:page}section:first-child{break-before:auto}}
</style></head><body><header><div><span>雾海灯塔队　/　系统设计</span><h1>远洋联赛</h1>
<p>每位玩家都有自己的船。换设备能接着玩，换打法能改变名次。<br>本期提供可操作的设计演示，尚未接入真实账号或联网服务。</p>
<a href="远洋联赛-交互设计.html">打开交互样稿</a></div></header>"""
page += '<main><nav>' + ''.join(nav) + '</nav><article>' + ''.join(articles) + '</article></main></body></html>'
doc = BeautifulSoup(page, 'html.parser')
for a in doc.select('a[href]'):
    url=unquote(a['href'])
    assert url == demo.name or url.startswith('https://') or (url.startswith('#') and doc.find(id=url[1:])),url
assert len(doc.select('section'))==5 and len(doc.select('.gallery img'))==4
manual.write_text(page, encoding='utf-8')
bundle=out / '远洋联赛-设计与交互样稿.zip'
with ZipFile(bundle,'w',ZIP_DEFLATED) as z:
    for f in (manual,demo):
        z.write(f,f.name)
with ZipFile(bundle) as z:
    assert z.namelist()==[manual.name,demo.name] and z.testzip() is None
    for f in (manual,demo):
        assert z.read(f.name)==f.read_bytes()
print('OK',len(doc.select('a')),len(doc.select('table')),bundle.stat().st_size)
