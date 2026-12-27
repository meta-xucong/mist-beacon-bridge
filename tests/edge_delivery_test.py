"""Run without Docker or administrator privileges: python -B tests/edge_delivery_test.py"""
import importlib.util
from pathlib import Path
import unittest
from unittest.mock import Mock, patch

src = Path(__file__).resolve().parents[1] / 'deploy/public/edge-delivery.py'
spec = importlib.util.spec_from_file_location('delivery', src)
edge = importlib.util.module_from_spec(spec)
spec.loader.exec_module(edge)


class GatewayTests(unittest.TestCase):
    def setUp(self):
        self.gateway = 'cubic'
        self.available = 'reno cubic bbr'
        self.writes = []
        self.ids = 'edge-instance'
        self.info = '/deploy_edge_1 true 300 deploy_default 1'
        self.curl = self.enterContext(patch.object(edge, 'healthy'))
        self.os = self.enterContext(patch.object(edge, 'os'))
        self.os.open.return_value = 9
        self.os.fstat.return_value = 'gateway'
        self.os.stat.side_effect = lambda p: 'host' if p == '/proc/1/ns/net' else 'gateway'
        self.os.path.samestat.side_effect = lambda a, b: a == b
        self.enterContext(patch.object(edge, 'Path')).return_value.read_text.return_value = (
            'server_name case.aiself.vip;\n# mist-beacon begin')
        self.runner = self.enterContext(patch.object(edge, 'read', side_effect=self.command))

    def command(self, *args, fds=()):
        if args[:2] == ('docker', 'ps'):
            return self.ids
        if args[:2] == ('docker', 'inspect'):
            return self.info
        if args == ('modprobe', 'tcp_bbr'):
            return ''
        if args == ('sysctl', '-n', edge.KEY):
            return 'cubic'
        self.assertEqual(args[:3], ('nsenter', '--net=/proc/self/fd/9', 'sysctl'))
        self.assertEqual(fds, (9,))
        if args[3] == '-w':
            self.assertEqual(args[4].split('=')[0], edge.KEY)
            self.gateway = args[4].split('=')[1]
            self.writes.append(self.gateway)
        return self.available if args[-1].endswith('available_congestion_control') else self.gateway

    def test_boot_before_http_and_repeat(self):
        self.assertTrue(edge.tune('apply', automatic=True)[1])
        self.assertFalse(edge.tune('apply', automatic=True)[1])
        self.curl.assert_not_called()
        self.assertEqual(self.writes, ['bbr'])
        edge.tune('restore')
        self.assertEqual(self.writes, ['bbr', 'cubic'])

    def test_ambiguous_or_missing_instance(self):
        for self.ids in ('', 'new\nold'):
            with self.assertRaises(RuntimeError):
                edge.tune('apply')
        self.os.open.assert_not_called()

    def test_unrelated_or_stopped_container(self):
        for self.info in ('/deploy_edge_1 false 0 deploy_default 1',
                          '/stranger true 300 deploy_default 1',
                          '/deploy_edge_1 true 300 host 1',
                          '/deploy_edge_1 true 300 deploy_default 2'):
            with self.assertRaises(RuntimeError):
                edge.tune('apply')
        self.os.open.assert_not_called()

    def test_no_writes_on_host_or_pid_reuse(self):
        for self.os.fstat.return_value in ('host', 'old-network'):
            with self.assertRaises(RuntimeError):
                edge.tune('apply')
        self.assertEqual(self.writes, [])

    def test_no_overwrite_on_unknown_or_missing_algorithm(self):
        self.gateway = 'reno'
        with self.assertRaises(RuntimeError):
            edge.tune('apply')
        self.gateway = 'cubic'
        self.available = 'reno cubic'
        with self.assertRaises(RuntimeError):
            edge.tune('apply')
        self.assertEqual(self.writes, [])

    def test_replacement_between_check_and_write(self):
        old = ('old', '300')
        with patch.object(edge, 'identity', side_effect=[old, old, ('new', '305')]):
            with self.assertRaises(RuntimeError):
                edge.tune('apply')
        self.assertEqual(self.writes, [])
        self.os.close.assert_called_once_with(9)

    def test_replacement_after_write_only_rolls_back_pinned_network(self):
        old = ('old', '300')
        with patch.object(edge, 'identity', side_effect=[old, old, old, ('new', '305')]):
            with self.assertRaises(RuntimeError):
                edge.tune('apply')
        self.assertEqual(self.writes, ['bbr', 'cubic'])
        self.os.open.assert_called_once()

    def test_failed_health_rolls_back(self):
        self.curl.side_effect = [None, RuntimeError('unhealthy')]
        with self.assertRaises(RuntimeError):
            edge.tune('apply')
        self.assertEqual(self.writes, ['bbr', 'cubic'])

    def test_retry_then_timeout_then_docker_disconnect(self):
        child = Mock()
        self.os.read.return_value = b''
        with (patch.object(edge.subprocess, 'Popen', return_value=child),
              patch.object(edge, 'locked', side_effect=[RuntimeError('not ready'),
                                                        (('id', '300'), False, 'cubic')]),
              patch.object(edge.select, 'select', side_effect=[([], [], []), ([1], [], [])]) as poll,
              patch('builtins.print')):
            with self.assertRaisesRegex(RuntimeError, 'stream closed'):
                edge.watch()
        self.assertEqual([c.args[-1] for c in poll.call_args_list], [edge.RETRY, edge.INTERVAL])
        child.wait.assert_called_once()


if __name__ == '__main__':
    unittest.main()
