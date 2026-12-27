"""Make a deterministic allow-listed SSH job. There are no login details in this job."""
from pathlib import Path
from hashlib import sha256
from base64 import b64encode
import io
import json
import re
import sys
import zipfile

root = Path(__file__).resolve().parents[2]
public = root / 'dist' / 'public-game'
manifest = json.loads((public / 'manifest.json').read_text('utf-8'))
assert len(manifest) == 46 and {'index.html', 'NOTICE.txt'} <= manifest.keys()
files = {'accounts.mjs': (root / 'dist' / 'accounts.mjs').read_bytes(),
         'web/manifest.json': (public / 'manifest.json').read_bytes()}
for name, digest in manifest.items():
    assert re.fullmatch(r'(?:index\.html|NOTICE\.txt|[\w]+-[a-f0-9]{12}\.(?:png|jpg|js|json|webp))', name)
    body = (public / name).read_bytes()
    assert sha256(body).hexdigest() == digest
    files['web/'+name] = body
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
