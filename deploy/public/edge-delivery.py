"""Maintain BBR only in the shared gateway's own network namespace."""
import json
import os
from pathlib import Path
import select
import subprocess
import sys
import time

PROJECT = 'deploy'
KEY = 'net.ipv4.tcp_congestion_control'
INTERVAL = 30
RETRY = 5


def read(*args, fds=()):
    return subprocess.check_output(args, timeout=15, pass_fds=fds, text=True).strip()


def filters():
    return ('--filter', 'label=com.docker.compose.project='+PROJECT,
            '--filter', 'label=com.docker.compose.service=edge')


def identity():
    # The event is just a wake-up. Resolve the *current* unique gateway again.
    ids = read('docker', 'ps', '--no-trunc', '--quiet', *filters()).splitlines()
    if len(ids) != 1:
        raise RuntimeError('waiting for exactly one edge container')
    fields = read('docker', 'inspect', '--type=container', ids[0], '--format',
                  '{{.Name}} {{.State.Running}} {{.State.Pid}} {{.HostConfig.NetworkMode}} '
                  '{{index .Config.Labels "com.docker.compose.container-number"}}').split()
    if len(fields) != 5:
        raise RuntimeError('missing edge metadata')
    name, running, pid, mode, number = fields
    if (name not in ('/'+PROJECT+'_edge_1', '/'+PROJECT+'-edge-1') or number != '1'
            or running != 'true' or int(pid) <= 1 or mode != PROJECT+'_default'):
        raise RuntimeError('unexpected edge instance')
    return ids[0], pid


def healthy():
    common = ['curl', '-fsS', '--max-time', '9', '--noproxy', '*',
              '--resolve', 'case.aiself.vip:443:127.0.0.1']
    origin = 'https://case.aiself.vip'
    if 'href="/game/"' not in read(*common, origin+'/') or not json.loads(
            read(*common, origin+'/game/healthz')).get('ok'):
        raise RuntimeError('gallery or game unavailable')


def verify(fd, expected):
    fixed = os.fstat(fd)
    if (os.path.samestat(fixed, os.stat('/proc/1/ns/net')) or identity() != expected or
            not os.path.samestat(fixed, os.stat('/proc/'+expected[1]+'/ns/net'))):
        raise RuntimeError('edge network is shared with host or was replaced')


def tune(action, *, automatic=False):
    target = {'apply': 'bbr', 'check': 'bbr', 'restore': 'cubic'}[action]
    site = Path('/etc/case-aiself/nginx.conf').read_text()
    if 'server_name case.aiself.vip;' not in site or '# mist-beacon begin' not in site:
        raise RuntimeError('unexpected site configuration')
    # Container start precedes route and database recovery. Only manual checks
    # depend on HTTP. The regular site monitor still verifies the live endpoints.
    if not automatic and action != 'restore':
        healthy()
    expected = identity()
    host = read('sysctl', '-n', KEY)
    fd = os.open('/proc/'+expected[1]+'/ns/net', os.O_RDONLY)
    try:
        verify(fd, expected)

        def network(*args):
            return read('nsenter', '--net=/proc/self/fd/'+str(fd), *args, fds=(fd,))

        current = network('sysctl', '-n', KEY)
        if current == target:
            return expected, False, host
        if action == 'check' or current not in ('cubic', 'bbr'):
            raise RuntimeError('unexpected congestion control: '+current)
        if target == 'bbr':
            read('modprobe', 'tcp_bbr')
        if target not in network('sysctl', '-n', 'net.ipv4.tcp_available_congestion_control').split():
            raise RuntimeError('algorithm unavailable')
        verify(fd, expected)
        if network('sysctl', '-n', KEY) != current:
            raise RuntimeError('edge setting changed')
        try:
            network('sysctl', '-w', KEY+'='+target)
            if not automatic and action == 'apply':
                healthy()
            verify(fd, expected)
            if read('sysctl', '-n', KEY) != host or network('sysctl', '-n', KEY) != target:
                raise RuntimeError('verification failed')
        except BaseException:
            if network('sysctl', '-n', KEY) == target:
                network('sysctl', '-w', KEY+'='+current)
            raise
        return expected, True, host
    finally:
        os.close(fd)


def locked(action, *, automatic=False):
    import fcntl
    # Serialize manual changes and the watcher without a writable lock file.
    lock = os.open('/opt/mist-beacon', os.O_RDONLY | os.O_DIRECTORY | os.O_NOFOLLOW)
    try:
        fcntl.flock(lock, fcntl.LOCK_EX)
        return tune(action, automatic=automatic)
    finally:
        os.close(lock)


def watch():
    # --since covers the subscription handshake. The timeout also handles a
    # dropped event and in-place changes that never generate a Docker event.
    stream = subprocess.Popen(
        ['docker', 'events', '--since', str(int(time.time())), '--filter', 'type=container',
         '--filter', 'event=start', *filters(), '--format', '{{.Action}}'],
        stdout=subprocess.PIPE, stdin=subprocess.DEVNULL)
    last = None
    try:
        while True:
            try:
                instance, changed, host = locked('apply', automatic=True)
                if changed or last != instance:
                    print('BBR', 'applied' if changed else 'verified', instance[0][:12],
                          'host', host, flush=True)
                last, delay = instance, INTERVAL
            except (OSError, RuntimeError, ValueError, subprocess.SubprocessError) as error:
                message = str(error)
                if last != message:
                    print('Will retry:', message, file=sys.stderr, flush=True)
                last, delay = message, RETRY
            if select.select([stream.stdout], [], [], delay)[0]:
                if not os.read(stream.stdout.fileno(), 65536):
                    raise RuntimeError('Docker event stream closed')
    finally:
        if stream.poll() is None:
            stream.terminate()
        stream.wait(timeout=5)


if __name__ == '__main__':
    action = sys.argv[1]
    if action == 'watch':
        watch()
    elif action == 'check':
        print('Verified BBR, host', tune('check')[2])
    else:
        if action == 'restore' and subprocess.run(
                ['systemctl', 'is-active', '--quiet', 'mist-beacon-edge.service']).returncode == 0:
            raise SystemExit('Disable and stop mist-beacon-edge.service before restoring')
        instance, changed, host = locked(action)
        print(action, 'changed' if changed else 'unchanged', instance[0][:12], 'host', host)
