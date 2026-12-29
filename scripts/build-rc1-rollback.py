"""Build an isolated fallback from the frozen 0.91.3 sources. Never touch a database."""
import hashlib
import json
import shutil
import subprocess
from pathlib import Path
from tempfile import TemporaryDirectory

root = Path(__file__).resolve().parents[1]
out = root / 'artifacts/v100'
old = out / 'previous'
dest = out / 'rescue913'
def check(ok, message):
    if not ok:
        raise ValueError(message)
def files(base, name):
    return {p.relative_to(base):hashlib.sha256(p.read_bytes()).digest()
            for p in (base / name).rglob('*') if p.is_file()}
check(json.loads((old / 'package.json').read_bytes())['version']=='0.91.3','Wrong fallback')
check(json.loads((root / 'package.json').read_bytes())['version']=='1.0.0-rc.1','RC1 only')
for folder in ('src/domain','src/ui','server','reference/01-data'):
    earlier,now=files(old,folder),files(root,folder)
    if folder=='server':
        path=Path('server/account-site.mjs')
        for base,expected in [(old,'87d0014c2dd0c8b10b1728e9589b2ee696068da08d8185c26f162689d814b329'),(root,'6ce97d78cf2933c95dcf29a645259610b7f39bf4210517b14094d1a4a761a530')]:
            check(hashlib.sha256((base/path).read_text('utf8').encode()).hexdigest()==expected,'only the reviewed cancellation change is allowed')
        earlier.pop(path)
        now.pop(path)
    check(earlier==now,folder)
for file in ['reference/03-test/bridge-start.json','src/platform/save.ts','src/platform/sailing.ts','雾海灯塔队.html','题库来源与许可.txt','scripts/edition.mjs']:
    check((old/file).read_bytes()==(root/file).read_bytes(),file)
# Keep the old version on write, add only the two reviewed versions on read.
source=(old/'src/platform/archive.ts').read_text('utf8')
compat=source.replace("'0.91.3'].includes","'0.91.3','0.92.0','1.0.0-rc.1'].includes").replace(
    "(a.version==='0.91.3'||","(a.version==='1.0.0-rc.1'||a.version==='0.92.0'||a.version==='0.91.3'||")
check(compat.count("'1.0.0-rc.1'")==2 and compat.replace("version:'0.91.3',catalog","version:'1.0.0-rc.1',catalog")==
      (root/'src/platform/archive.ts').read_text('utf8'),'Unexpected changes to archive validation')
with TemporaryDirectory(dir=out) as tmp:
    stage=Path(tmp)
    for folder in ['src','scripts','server','reference']:
        shutil.copytree(old/folder,stage/folder)
    for file in ['雾海灯塔队.html','题库来源与许可.txt','package.json','tsconfig.json']:
        shutil.copyfile(old/file,stage/file)
    (stage/'src/platform/archive.ts').write_bytes(compat.encode())
    build=stage/'scripts/accounts.mjs'
    cache="bank.version+'0.91.3'"
    src=build.read_text('utf8')
    check(src.count(cache)==1,'cache key')
    build.write_bytes(src.replace(cache,"bank.version+'0.91.3-recovery-rc1'").encode())
    for args in [['scripts/accounts.mjs','--build'],['scripts/pages.mjs','--public-game']]:
        subprocess.run(['node',*args],cwd=stage,check=True)
    (dest/'scripts').mkdir(exist_ok=True,parents=True)
    for src,target in [('package.json','package.json'),('dist/account-game.html','雾海灯塔队.html'),
                       ('dist/accounts.mjs','scripts/accounts.mjs'),('题库来源与许可.txt','题库来源与许可.txt')]:
        shutil.copyfile(stage/src,dest/target)
    shutil.copytree(stage/'dist/public-game',dest/'web',dirs_exist_ok=True)
    shutil.copyfile(out/'candidate/QR-LICENSE.txt',dest/'QR-LICENSE.txt')
print('PASS frozen V0.91.3 program, RC1-compatible reads, unchanged game rules, isolated worker')
