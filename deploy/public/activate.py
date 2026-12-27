"""Case VPS only. Guarded cutover and restore of the previous proxy and app on error."""
from hashlib import sha256
from pathlib import Path
import fcntl, json, os, re, subprocess, tempfile, time

base = Path('/opt/mist-beacon')
site = Path('/etc/case-aiself/nginx.conf')
edge = 'deploy_edge_1'
vhost = '/etc/nginx/alchemy-edge-http/zz-case.aiself.vip.conf'
net, game = 'mist-beacon-internal', 'mist-beacon-game'
label = 'org.mist-beacon.app'
original = '369adcb326e9da631a5b99f1a2379ea31ed74879e28bd695927e326b626485ce'

def run(*args):
    return subprocess.check_output(args, stderr=subprocess.STDOUT, timeout=45)

def docker(*args):
    return run('docker', *args)

def inside(*args):
    return docker('exec', edge, *args)

def data(name):
    try:
        return json.loads(docker('inspect', '--type=container', name))[0]
    except subprocess.CalledProcessError as e:
        if b'No such' in e.output:
            return None
        raise

def owned(name):
    meta = data(name)
    if meta and meta['Config']['Labels'].get(label) != 'game':
        raise RuntimeError('container name conflict')
    return meta

def atomic(path, body, mode=0o644):
    with tempfile.NamedTemporaryFile(dir=path.parent, delete=False) as f:
        f.write(body)
        f.flush()
        os.fsync(f.fileno())
        os.fchmod(f.fileno(), mode)
    os.replace(f.name, path)

def configure(body):
    atomic(site, body)
    docker('cp',str(site),edge+':'+vhost+'.next')
    inside('mv', vhost+'.next', vhost)
    inside('nginx','-t')
    inside('nginx','-s','reload')

def get(path):
    return run('curl','-fsS','--max-time','10','--resolve','case.aiself.vip:443:127.0.0.1',
               'https://case.aiself.vip'+path)

def retry(test, n=12):
    for i in range(n):
        try:
            if test():
                return
        except (subprocess.CalledProcessError, ValueError):
            pass
        time.sleep(1)
    raise RuntimeError('service check timed out')

def activate(rev, snippet, image):
    if not re.fullmatch('[a-f0-9]{64}',rev) or not re.fullmatch('sha256:[a-f0-9]{64}',image):
        raise ValueError('missing image or release')
    release = base/'releases'/rev
    if release.resolve()!=release or not (release/'accounts.mjs').is_file():
        raise ValueError('release missing')
    if not site.is_file() or site.is_symlink() or site.read_bytes()!=inside('cat', vhost):
        raise ValueError('unexpected case vhost')
    cur = site.read_bytes()
    clean = re.sub(rb'    # mist-beacon begin\n.*?    # mist-beacon end\n\n', b'',cur,flags=re.S)
    if sha256(clean).hexdigest()!=original:
        raise ValueError('case site changed; re-review before applying location')
    updated = clean.replace(b'    location ~ /',snippet.rstrip()+b'\n\n    location ~ /',1)
    if updated==clean:
        raise ValueError('location missing')
    prior = owned(game)
    old = game+'-previous-'+(prior['Config']['Labels'].get('org.mist-beacon.rev','none')[:12] if prior else 'empty')
    if owned(old):
        raise RuntimeError('review previous cutover before next update')
    before = sha256(get('/')).hexdigest()
    inside('nginx','-t')
    if not (base/'case.before').exists():
        atomic(base/'case.before',clean,0o600)
    if net.encode() not in docker('network','ls','--format','{{.Name}}').splitlines():
        docker('network','create','--internal','--label',label+'=game',net)
    info = json.loads(docker('network','inspect',net))[0]
    if not info['Internal'] or info['Labels'].get(label)!='game' or any(
            c['Name'] not in (game,edge) for c in info['Containers'].values()):
        raise ValueError('unexpected network')
    if net not in data(edge)['NetworkSettings']['Networks']:
        docker('network','connect',net,edge)
    volume = base/'data'
    if not volume.exists():
        volume.mkdir(mode=0o700)
        os.chown(volume,10001,10001)
    if volume.resolve()!=volume or volume.stat().st_uid!=10001:
        raise ValueError('unexpected data directory')
    if prior and prior['Config']['Labels'].get('org.mist-beacon.rev')==rev and cur==updated:
        print('ALREADY ACTIVE',rev)
        return
    if prior:
        if prior['Image']!=image or not any(m['Source']==str(volume) and m['Destination']=='/data' for m in prior['Mounts']):
            raise ValueError('review runtime before update')
        docker('stop','-t','22',game)
        docker('rename',game,old)
    changed=False
    try:
        docker('run','-d','--name',game,'--network',net,'--restart','unless-stopped',
               '--label',label+'=game','--label','org.mist-beacon.rev='+rev,
               '--log-opt','max-size=4m','--log-opt','max-file=3',
               '--user','10001:10001','--read-only','--cap-drop','ALL','--security-opt','no-new-privileges',
               '--tmpfs','/tmp:rw,noexec,nodev,nosuid,mode=1777,size=24m',
               '--pids-limit','72','--cpus','0.85','--memory','384m','--memory-swap','448m',
               '--mount','type=bind,src='+str(release)+',dst=/app,readonly',
               '--mount','type=bind,src='+str(volume)+',dst=/data','--workdir','/app',
               '-e','MIST_ORIGIN=https://case.aiself.vip','-e','MIST_BASE_PATH=/game/','-e','MIST_WEB=/app/web',
               '-e','MIST_DATA=/data','-e','MIST_INTERNAL=1',image,'node','--max-old-space-size=184','accounts.mjs')
        ping="""require('http').get('http://127.0.0.1:4195/game/healthz',{headers:{
          'Host':'case.aiself.vip','X-Real-IP':'127.0.0.1','X-Forwarded-Proto':'https'
        }},r=>process.exit(r.statusCode===200?0:1))"""
        retry(lambda: docker('exec',game,'node','-e',ping)==b'',6)
        if cur!=updated:
            changed=True
            configure(updated)
        retry(lambda: json.loads(get('/game/healthz')).get('ok') is True)
        if b'mist-identity' not in get('/game/') or sha256(get('/')).hexdigest()!=before:
            raise ValueError('public route mismatch')
        atomic(base/'active',(rev+'\n').encode(),0o600)
        print('ACTIVE',rev, 'home unchanged',before,'health',get('/game/healthz').decode())
    except Exception:
        if changed:
            configure(cur)
        if owned(game) and owned(game)['Config']['Labels'].get('org.mist-beacon.rev')==rev:
            docker('rm','-f',game)
        if prior:
            docker('rename',old,game)
            docker('start',game)
        print('Rolled back gateway and program, preserved volume')
        raise

def locked(rev, snippet, image):
    with (base/'release.lock').open('a') as lock:
        fcntl.flock(lock, fcntl.LOCK_EX|fcntl.LOCK_NB)
        try:
            activate(rev, snippet, image)
        except subprocess.CalledProcessError as e:
            print('deploy operation failed',e.output.decode(errors='replace')[-440:])
            raise RuntimeError('deploy operation failed') from None
