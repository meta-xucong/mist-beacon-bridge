"""Repackage the verified, prebuilt full game. No private build inputs required."""
from hashlib import sha256
import json
from pathlib import Path
import re
import subprocess
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED

root = Path(__file__).resolve().parents[1]
version = json.loads((root / 'package.json').read_text(encoding='utf-8'))['version']
page = '雾海灯塔队.html'
notice = '题库来源与许可.txt'
# Release fingerprints refer to the tested personal HTML and its accompanying notice.
expected = {
    '0.38.1': {
        page: 'df2da912a001290542186ebda9264b7f86a901642b13543f1fe127741d9b5829',
        notice: '87d92c40ce7d3f429eb13ac3dbd7a4b3135eb8af6cac52067fa7fe2bf3884d20',
    },
    '0.36.0': {
        page: '4be8481b3532eea629743cf48369ab748ec0a5d3b5f144ec352b306393df1820',
        notice: '87d92c40ce7d3f429eb13ac3dbd7a4b3135eb8af6cac52067fa7fe2bf3884d20',
    },
    '0.35.0': {
        page: '8035771670fa85d49aca9f0dcec0cf11f761730349a036c3fa0eb03d7aa28876',
        notice: '87d92c40ce7d3f429eb13ac3dbd7a4b3135eb8af6cac52067fa7fe2bf3884d20',
    },
    '0.34.0': {
        page: '9af5a6658aa8b2f863c2c528f23278f58f18e45a96b8b5c258ae6fec59be18fb',
        notice: '87d92c40ce7d3f429eb13ac3dbd7a4b3135eb8af6cac52067fa7fe2bf3884d20',
    },
    '0.33.0': {
        page: 'f2f692a1705f27ad098325046d831cc0532a930f14caaba35c5958a5d13a581d',
        notice: '87d92c40ce7d3f429eb13ac3dbd7a4b3135eb8af6cac52067fa7fe2bf3884d20',
    },
    '0.32.0': {
        page: '4d09b2304047f144795733c712a1d516bfb9ac85906ccbf687296f70cc71b132',
        notice: '87d92c40ce7d3f429eb13ac3dbd7a4b3135eb8af6cac52067fa7fe2bf3884d20',
    },
    '0.31.0': {
        page: '3dd329056f632d97b059ab80b18f76ea7682a756d4ff62f9b93c9e1adf6b430e',
        notice: '87d92c40ce7d3f429eb13ac3dbd7a4b3135eb8af6cac52067fa7fe2bf3884d20',
    },
    '0.30.0': {
        page: 'd60d69e8fb815212dbbf0a5eb6a4731b8fd8665fc5d2c46b8299285e3d30a81e',
        notice: '87d92c40ce7d3f429eb13ac3dbd7a4b3135eb8af6cac52067fa7fe2bf3884d20',
    },
    '0.29.0': {
        page: 'de12f2c19c08dd1e8414a74d27f1a98be41b9c0065e016935280babbd93784be',
        notice: '87d92c40ce7d3f429eb13ac3dbd7a4b3135eb8af6cac52067fa7fe2bf3884d20',
    },
    '0.28.0': {
        page: '10223c14c2146c42676fc8ad8c96edcf8c7fa83020ba47fef45732b1de808675',
        notice: '87d92c40ce7d3f429eb13ac3dbd7a4b3135eb8af6cac52067fa7fe2bf3884d20',
    },
    '0.27.0': {
        page: 'd3d8988bebca8f7e6b95101d44ecd06b9b00650f94be20be9ee7ca60465bd892',
        notice: '87d92c40ce7d3f429eb13ac3dbd7a4b3135eb8af6cac52067fa7fe2bf3884d20',
    },
    '0.26.0': {
        page: '045543bddd3648d07ac9c8f98fc3e74744f51583fcf82c405d66de54cba47f1f',
        notice: '87d92c40ce7d3f429eb13ac3dbd7a4b3135eb8af6cac52067fa7fe2bf3884d20',
    },
    '0.25.0': {
        page: '4d1be9e452d0d6389e2807dabb125f8a3b0581872ad2a8bb817b8b40a240db85',
        notice: '87d92c40ce7d3f429eb13ac3dbd7a4b3135eb8af6cac52067fa7fe2bf3884d20',
    },
    '0.24.0': {
        page: '598f150b7c611083f4f78ec65613e6174031cded410a0c1aef20ff67bc1d12f4',
        notice: '87d92c40ce7d3f429eb13ac3dbd7a4b3135eb8af6cac52067fa7fe2bf3884d20',
    },
    '0.23.0': {
        page: '7b73e695307a7b7e901da60d270b58266da277c318c7ee44bb2e0db57025370a',
        notice: '87d92c40ce7d3f429eb13ac3dbd7a4b3135eb8af6cac52067fa7fe2bf3884d20',
    },
    '0.22.0': {
        page: 'e8db2d0792c73e18cb61d36022fa42c206563b83c0362cf1394b4ca63835d552',
        notice: '87d92c40ce7d3f429eb13ac3dbd7a4b3135eb8af6cac52067fa7fe2bf3884d20',
    },
    '0.21.0': {
        page: 'f00afd4cc8dc640e93e2f2ba7620a469f0b477c304f22558d7e9a7cde9fff723',
        notice: '87d92c40ce7d3f429eb13ac3dbd7a4b3135eb8af6cac52067fa7fe2bf3884d20',
    },
    '0.20.0': {
        page: 'bc2d7ac604571fdc6bd6bb7bd83cad606c5b56bb98d76475e7ae5e63dbc6c67d',
        notice: '87d92c40ce7d3f429eb13ac3dbd7a4b3135eb8af6cac52067fa7fe2bf3884d20',
    },
    '0.19.0': {
        page: '5b5d270206f21f89e6b9d5d5abcff8afc21433f43dfe75014e00813adac800dc',
        notice: '87d92c40ce7d3f429eb13ac3dbd7a4b3135eb8af6cac52067fa7fe2bf3884d20',
    },
    '0.14.0': {
        page: '53354dc733eb14a21434a2ee0ab0f5cb0c067e52dec53678a846c962132c4ec6',
        notice: '87d92c40ce7d3f429eb13ac3dbd7a4b3135eb8af6cac52067fa7fe2bf3884d20',
    },
    '0.16.0': {
        page: 'dc7da51facae0bb774327b8e5adc59dcceccb665b0ab0ff9b5038297dfe29dab',
        notice: '87d92c40ce7d3f429eb13ac3dbd7a4b3135eb8af6cac52067fa7fe2bf3884d20',
    },
    '0.15.0': {
        page: '96b4b7ec4d7d6bdbbdd34da4a8f7a71c0adf0fccf10328012e787b2a6c135105',
        notice: '87d92c40ce7d3f429eb13ac3dbd7a4b3135eb8af6cac52067fa7fe2bf3884d20',
    },
    '0.14.1': {
        page: '04a178fa29dc916362cc3e9cb701c8b4496196000e923a6e20077ef6412bd2f6',
        notice: '87d92c40ce7d3f429eb13ac3dbd7a4b3135eb8af6cac52067fa7fe2bf3884d20',
    }
}
files = {}
for name, digest in expected[version].items():
    data = (root / name).read_bytes()
    if sha256(data).hexdigest() != digest:
        raise ValueError(f'请复核全册版及来源说明，文件摘要不符 {name}')
    files[name] = data
if len(set(re.findall(rb'Q_[a-z0-9_]+_rjb_[a-z0-9_]+', files[page]))) != 12272:
    raise ValueError('全册题卡数不符')

# The optional server uses Node built-ins only. Its database is created on first launch.
build = """
import {build} from 'esbuild'
const app = await build({entryPoints:['scripts/serve.mjs'], platform:'node',
  target:'node24', format:'esm', bundle:true, charset:'utf8', write:false})
process.stdout.write(app.outputFiles[0].contents)
"""
files['scripts/serve.mjs'] = subprocess.check_output(
    ['node', '--input-type=module', '-e', build], cwd=root)
files['package.json'] = (json.dumps({
    'name': 'mist-beacon-bridge-play', 'version': version, 'private': True,
    'scripts': {'start': 'node scripts/serve.mjs --full'},
}, indent=2) + '\n').encode()
files['启动周榜.cmd'] = (
    '@echo off\r\ncd /d "%~dp0" || exit /b 1\r\nset "PORT=4173"\r\n'
    'set "WEEK_DB="\r\nnode scripts/serve.mjs --full\r\npause\r\n'
).encode('ascii')
files['开始试玩.txt'] = f"""雾海灯塔队 · 逆潮归航 v{version}

解压整个文件夹，再用 Chrome 或 Edge 打开「{page}」。
选蓝帆号，选伙伴，点书封就能换教材。四岛和全册题库均可离线玩。
二下数学可以排船、点灯、拼星图。港口的「短练」可以分开回看求助和错题。
在伙伴页点加号找足迹，点亮故乡的塔后再碰爪。进化能先试招。海战可让带星印、招式不同的伙伴接力。
星鲸帆要攒 75 灯贝。船坞点船饰可以试装，退回已买的船饰会返还原价。
新档从第一站跟着小星登船。重玩时可在战前点「故事」再点「回看主线」。
在战斗中点体力条上的「试招」，可以看出手前后有什么变化，不花回合。第一座灯塔要和巨蟹一起修桥。
从港口的救援站选择伙伴委托。试试让苔帽蟹敲木钉、撑起桥板。
家长换书可先选学段，再选学科和册次。备份请到家庭区的「档案管理」。
战前点船看船队，点桥绳回看风暴。点亮第一座灯塔后可试用奖品，点「救船」去外海，试试用榕根锤敲珍珠。
集齐十二面旗后，进入「远航」的星图册，点「双航线」，可以尝试同一海湾的早飞、晚飞和留翼。

想玩本机周榜，请先安装 Node.js 24。Windows 双击「启动周榜.cmd」，
其他系统在解压目录运行 npm start。打开 http://127.0.0.1:4173/ 进入港口。
保留服务窗口。按 Ctrl+C 可停止。周榜仅在本机运行。

继续游戏时请使用同一浏览器、同一文件位置或同一网址。
直接打开文件和使用网址分别存档。不要将新生成的 .runtime 目录发给他人。
题库改编自 K12-KGraph，供非商业试玩。详见「{notice}」。
""".replace('\n', '\r\n').encode('utf-8-sig')

dest = root / 'dist' / f'mist-beacon-bridge-v{version}-full.zip'
dest.parent.mkdir(exist_ok=True)
with ZipFile(dest, 'w') as archive:
    for name, data in files.items():
        info = ZipInfo(name)
        info.create_system = 3
        info.external_attr = 0o100644 << 16
        archive.writestr(info, data, compress_type=ZIP_DEFLATED, compresslevel=6)
with ZipFile(dest) as archive:
    if archive.namelist() != list(files) or any(archive.read(k) != v for k, v in files.items()):
        raise ValueError('解压校验未通过')
print(dest.name, dest.stat().st_size, sha256(dest.read_bytes()).hexdigest())
