"""Tune only the running shared gallery gateway, with explicit rollback."""
import json
import os
from pathlib import Path
import subprocess
import sys

EDGE = 'deploy_edge_1'
KEY = 'net.ipv4.tcp_congestion_control'


def read(*args, fds=()):
    return subprocess.check_output(args, timeout=15, pass_fds=fds, text=True).strip()


def identity():
    info = read('docker', 'inspect', '--type=container', EDGE, '--format',
                '{{.Id}} {{.State.Running}} {{.State.Pid}} {{.HostConfig.NetworkMode}}')
    cid, running, pid, mode = info.split()
    if running != 'true' or int(pid) <= 1 or mode != 'deploy_default':
        raise RuntimeError('unexpected edge instance')
    return cid, pid


def healthy():
    common = ['curl', '-fsS', '--max-time', '9', '--noproxy', '*',
              '--resolve', 'case.aiself.vip:443:127.0.0.1']
    origin = 'https://case.aiself.vip'
    if 'href="/game/"' not in read(*common, origin+'/') or not json.loads(
            read(*common, origin+'/game/healthz')).get('ok'):
        raise RuntimeError('gallery or game unavailable')


def tune(action):
    previous, target = {'apply': ('cubic', 'bbr'), 'restore': ('bbr', 'cubic')}[action]
    if 'server_name case.aiself.vip;' not in Path('/etc/case-aiself/nginx.conf').read_text():
        raise RuntimeError('wrong site')
    healthy()
    expected = identity()
    host = read('sysctl', '-n', KEY)
    fd = os.open('/proc/'+expected[1]+'/ns/net', os.O_RDONLY)
    try:
        if os.path.samestat(os.fstat(fd), os.stat('/proc/1/ns/net')) or identity() != expected:
            raise RuntimeError('edge must be isolated')

        def network(*args):
            return read('nsenter', '--net=/proc/self/fd/'+str(fd), *args, fds=(fd,))

        current = network('sysctl', '-n', KEY)
        if current == target:
            print('Already active', target, 'host', host)
            return
        if current != previous:
            raise RuntimeError('unexpected existing configuration')
        if target == 'bbr':
            read('modprobe', 'tcp_bbr')
        if target not in network('sysctl', '-n', 'net.ipv4.tcp_available_congestion_control').split():
            raise RuntimeError('algorithm unavailable')
        if identity() != expected or network('sysctl', '-n', KEY) != previous:
            raise RuntimeError('edge changed')
        try:
            network('sysctl', '-w', KEY+'='+target)
            healthy()
            if identity() != expected or read('sysctl', '-n', KEY) != host or network('sysctl', '-n', KEY) != target:
                raise RuntimeError('verification failed')
        except BaseException:
            if network('sysctl', '-n', KEY) == target:
                network('sysctl', '-w', KEY+'='+previous)
            raise
        print('Verified gateway', current, '->', target, 'host unchanged', host)
    finally:
        os.close(fd)


if __name__ == '__main__':
    tune(sys.argv[1])
