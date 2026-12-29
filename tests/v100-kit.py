"""Verify the final deliverables and prepare an isolated copy for the server rehearsal."""
from pathlib import Path
from zipfile import ZipFile
from hashlib import sha256
from io import BytesIO
from tempfile import mkdtemp
import json

root=Path(__file__).resolve().parents[1]
dist=root/'dist'
work=root/'artifacts/v100'
release='mist-beacon-bridge-v1.0.0-rc.1-full.zip'
rescue='mist-beacon-bridge-rc1-recovery.zip'
kit=dist/'mist-beacon-bridge-v1.0.0-rc.1-qa.zip'
digest=lambda data:sha256(data).hexdigest()

def check(ok, what):
    if not ok:raise ValueError(what)
def verify(items):
    actual={n:digest(d) for n,d in items.items() if n!='SHA256SUMS.txt'}
    expected={name:h for h,name in (line.split('  ',1) for line in items['SHA256SUMS.txt'].decode().splitlines())}
    check(actual==expected,'manifest mismatch')
    check(all('..' not in n and not n.startswith('/') and ':' not in n and '\\' not in n and
              not any(tag in n.lower() for tag in ('.runtime','.sqlite','.env','cookie','password','session','snapshot')) for n in items),'unsafe inventory')
def unpack(data):
    with ZipFile(BytesIO(data)) as z:
        check(z.testzip() is None and len(set(z.namelist()))==len(z.namelist()),'archive entries')
        return {name:z.read(name) for name in z.namelist()}

raw=kit.read_bytes()
check(digest(raw)==kit.with_suffix('.zip.sha256').read_text('utf8').split()[0],'outer hash')
qa=unpack(raw)
verify(qa)
try:verify({**qa,'account/scripts/accounts.mjs':qa['account/scripts/accounts.mjs']+b' '})
except ValueError as e:check(str(e)=='manifest mismatch','negative case')
else:raise AssertionError('modified app accepted')
check(qa['play/'+release]==(dist/release).read_bytes(),'release zip')
check(qa['rollback/'+rescue]==(dist/rescue).read_bytes(),'rescue zip')
game=unpack(qa['play/'+release])
check(game['scripts/accounts.mjs']==qa['account/scripts/accounts.mjs'],'account service mismatch')
report=json.loads(qa['qa/verified.json'])
check(report['game']==digest(game['雾海灯塔队.html']) and report['playZip']==digest(qa['play/'+release]),'wrong game')
back=unpack(qa['rollback/'+rescue])
verify(back)
check(all(d==(dist/'wechat-personal'/n[7:]).read_bytes() for n,d in qa.items() if n.startswith('wechat/')),'mini')
check(all(d==(dist/'pages-c027d5c3b38c'/n[6:]).read_bytes() for n,d in qa.items() if n.startswith('pages/')),'pages')
out=Path(mkdtemp(prefix='kit-',dir=work))
for folder,parts in [('recovery',back),('candidate',{n[8:]:d for n,d in qa.items() if n.startswith('account/')})]:
    for n,d in parts.items():
        f=out/folder/n
        f.parent.mkdir(exist_ok=True,parents=True)
        f.write_bytes(d)
(work/'last-kit.txt').write_text(out.name,encoding='utf8')
print('PASS outer, inner manifests, changed byte rejected, account script, fixed game, Pages, mini, no runtime data',len(qa),len(back))
