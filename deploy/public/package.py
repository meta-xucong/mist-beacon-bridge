"""Make a deterministic allow-listed SSH job. There are no login details in this job."""
from pathlib import Path
from hashlib import sha256
from base64 import b64encode
import io
import json
import re
import subprocess
import sys
import zipfile

root = Path(__file__).resolve().parents[2]
public = root / 'dist' / 'public-game'
manifest = json.loads((public / 'manifest.json').read_text('utf-8'))
# Use the same named atlas inventory as the two web builds. An old directory
# may contain additional cached files, so never copy the directory wholesale.
art = json.loads(subprocess.check_output([
    'node', '--input-type=module', '-e',
    'import {art} from "./src/ui/sheets.ts";process.stdout.write(JSON.stringify(art))'
], cwd=root))
if len(art) != 40 or len(set(art)) != len(art):
    raise ValueError('unexpected release art inventory')
expected = {(name, kind) for name in art for kind in ('master', 'webp')}
expected.update({('game', 'js'), ('lessons', 'json')})
fixed = {'index.html', 'NOTICE.txt'}
if len(manifest) != len(expected) + len(fixed) or not fixed <= manifest.keys():
    raise ValueError('incomplete web manifest')
files = {'accounts.mjs': (root / 'dist' / 'accounts.mjs').read_bytes(),
         'web/manifest.json': (public / 'manifest.json').read_bytes()}
for name, digest in manifest.items():
    if name not in fixed:
        match = re.fullmatch(r'([a-z0-9_]+)-([a-f0-9]{12})\.(png|jpg|js|json|webp)', name)
        if not match or match[2] != digest[:12]:
            raise ValueError('unexpected asset name or fingerprint')
        kind = 'master' if match[3] in ('png', 'jpg') else match[3]
        slot = (match[1], kind)
        if slot not in expected:
            raise ValueError('duplicate or unknown asset')
        expected.remove(slot)
    path = public / name
    if path.is_symlink() or not path.is_file():
        raise ValueError('missing or linked asset')
    body = path.read_bytes()
    if sha256(body).hexdigest() != digest:
        raise ValueError('asset digest mismatch')
    files['web/'+name] = body
version = json.loads((root / 'package.json').read_text('utf-8'))['version']
if expected or ('V' + version + ' ').encode() not in files['web/index.html']:
    raise ValueError('wrong web edition')
archive = io.BytesIO()
with zipfile.ZipFile(archive, 'w') as out:
    for name, body in sorted(files.items()):
        out.writestr(zipfile.ZipInfo(name), body, compress_type=zipfile.ZIP_DEFLATED, compresslevel=5)
payload = archive.getvalue()
digest = sha256(payload).hexdigest()
script = Path(__file__).with_name('stage.py').read_text('utf-8')
job = "set -eu\nsudo -n python3 - <<'END_MIST_STAGE'\n" + script
job += "\nstage('" + digest + "', '" + b64encode(payload).decode('ascii') + "')\nEND_MIST_STAGE\n"
dest = Path(sys.argv[1])
dest.parent.mkdir(exist_ok=True, parents=True)
dest.write_bytes(job.encode('utf-8'))
print(digest, len(files), len(payload))
