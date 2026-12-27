"""Install reviewed program files only. Never write to a live version or a web root."""
from pathlib import Path
from hashlib import sha256
from base64 import b64decode
import io
import os
import subprocess
import tempfile
import zipfile

def stage(digest, data):
    edge = subprocess.check_output(['docker','inspect','deploy_edge_1','--format','{{.State.Running}}']).strip()
    site = Path('/etc/case-aiself/nginx.conf')
    if edge != b'true' or 'server_name case.aiself.vip;' not in site.read_text():
        raise RuntimeError('unexpected gateway')
    raw = b64decode(data, validate=True)
    if sha256(raw).hexdigest() != digest:
        raise ValueError('incomplete transfer')
    os.umask(0o022)
    base = Path('/opt/mist-beacon/releases')
    if base.resolve() != base:
        raise ValueError('unexpected path')
    base.mkdir(parents=True, exist_ok=True)
    final = base / digest
    if final.is_symlink():
        raise ValueError('unexpected target')
    with tempfile.TemporaryDirectory(dir=base) as tmp:
        target = Path(tmp)/'program'
        target.mkdir()
        (target/'web').mkdir()
        with zipfile.ZipFile(io.BytesIO(raw)) as bundle:
            for name in bundle.namelist():
                path = Path(name)
                if name != 'accounts.mjs' and (path.parent != Path('web') or path.name.startswith('.')):
                    raise ValueError('invalid file')
                body = bundle.read(name)
                if final.exists() and (final/path).read_bytes() != body:
                    raise ValueError('release mismatch')
                (target/path).write_bytes(body)
        if not final.exists():
            target.rename(final)
    print('STAGED', digest, len(list((final/'web').iterdir())))
