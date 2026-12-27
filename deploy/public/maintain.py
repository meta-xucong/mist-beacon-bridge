"""Periodic local health and crash-consistent snapshots. Do not log player content."""
from pathlib import Path
import fcntl, json, os, shutil, sqlite3, subprocess, time

BASE = Path('/opt/mist-beacon')
DB = BASE/'data'/'accounts.sqlite'
ARCHIVE = BASE/'snapshots'
NETWORK = 'mist-beacon-internal'
EDGE = 'deploy_edge_1'
GAME = 'mist-beacon-game'

def call(*args):
    return subprocess.check_output(args, timeout=30, stderr=subprocess.DEVNULL).strip()
def docker(*args):
    return call('docker',*args)
def valid(db):
    return db.execute('PRAGMA quick_check').fetchone()[0]=='ok' and db.execute(
        'SELECT COUNT(*) FROM honor_install').fetchone()[0]==1 and not db.execute('PRAGMA foreign_key_check').fetchone()

def snapshot():
    if DB.is_symlink() or not DB.is_file() or DB.resolve()!=DB:
        raise RuntimeError('Unexpected database')
    ARCHIVE.mkdir(mode=0o700, exist_ok=True)
    if ARCHIVE.resolve()!=ARCHIVE:
        raise RuntimeError('Unexpected backup path')
    files=sorted(ARCHIVE.glob('mist-??????????.sqlite'),reverse=True)
    now=int(time.time())
    size=DB.stat().st_size
    if shutil.disk_usage(BASE).free<max(1024**3,3*size):
        raise RuntimeError('Not enough free space for a safe snapshot')
    if files and now-int(files[0].stem[5:])<210:
        return
    dest=ARCHIVE/('mist-'+str(now)+'.sqlite')
    tmp=ARCHIVE/'next.tmp'
    if tmp.exists():
        tmp.unlink()
    origin=sqlite3.connect(DB.as_uri()+'?mode=ro',uri=True,timeout=5)
    copy=sqlite3.connect(tmp)
    try:
        origin.backup(copy,pages=512,sleep=.05)
        copy.execute('PRAGMA journal_mode=DELETE')
        if not valid(copy):
            raise RuntimeError('Backup check failed')
        copy.commit()
    finally:
        copy.close()
        origin.close()
    os.replace(tmp,dest)
    # Six short-term copies plus at most one a day. No indefinite archives.
    days=set()
    budget=2*1024**3
    for i,entry in enumerate([dest]+files):
        if not entry.stem[5:].isdigit() or entry.is_symlink():
            continue
        stamp=int(entry.stem[5:])
        day=stamp//86400
        if i>=2 and (now-stamp>7*86400 or i>=6 and day in days or budget<entry.stat().st_size):
            entry.unlink()
        else:
            budget-=entry.stat().st_size
            days.add(day)
    print('snapshot verified',dest.name,flush=True)

def monitor():
    expected=(BASE/'active').read_text().strip()
    rev=docker('inspect','--format','{{index .Config.Labels "org.mist-beacon.rev"}}',GAME).decode()
    if rev!=expected:
        raise RuntimeError('Unexpected running version')
    if docker('network','inspect',NETWORK,'--format','{{.Internal}} {{index .Labels "org.mist-beacon.app"}}')!=b'true game':
        raise RuntimeError('Game network changed')
    nets=json.loads(docker('inspect','--format','{{json .NetworkSettings.Networks}}',EDGE))
    if NETWORK not in nets:
        docker('network','connect',NETWORK,EDGE)
    if b'# mist-beacon begin' not in Path('/etc/case-aiself/nginx.conf').read_bytes():
        raise RuntimeError('Existing case vhost needs review')
    # Use the case site's idempotent repair after an edge replacement.
    call('/bin/sh','/etc/case-aiself/ensure-edge.sh')
    for i in range(3):
        try:
            response=call('curl','--max-time','8','-fsS','--resolve','case.aiself.vip:443:127.0.0.1',
                          'https://case.aiself.vip/game/healthz')
            if json.loads(response).get('ok') is True:
                return
        except (ValueError,subprocess.SubprocessError):
            pass
        time.sleep(3)
    raise RuntimeError('Game HTTPS or SQLite health check failed')

if __name__=='__main__':
    os.umask(0o077)
    with (BASE/'release.lock').open('a') as lock:
        try:
            fcntl.flock(lock, fcntl.LOCK_EX|fcntl.LOCK_NB)
        except BlockingIOError:
            raise SystemExit(0)
        try:
            snapshot()
        finally:
            monitor()
