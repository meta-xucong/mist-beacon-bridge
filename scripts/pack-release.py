"""Bundle existing builds. Only game files and public notices enter playable archives."""
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile
import json
import shutil

root = Path(__file__).resolve().parents[1]
dist = root / 'dist'
version = json.loads((root / 'package.json').read_text(encoding='utf-8'))['version']


def bundle(name, files, aliases=()):
    dest = dist / name
    entries = {item.as_posix() if isinstance(item, Path) else item: path for item, path in files.items()}
    assert all(path.is_file() for path in entries.values())
    assert all(not Path(item).is_absolute() and '..' not in Path(item).parts for item in entries)
    with ZipFile(dest, 'w', compression=ZIP_DEFLATED, compresslevel=6) as out:
        for arc, path in entries.items():
            out.write(path, arc)
    with ZipFile(dest) as result:
        assert result.testzip() is None
        assert set(result.namelist()) == set(entries)
        for arc, path in entries.items():
            assert result.read(arc) == path.read_bytes(), arc
    for alias in aliases:
        shutil.copyfile(dest, dist / alias)
        assert (dist / alias).read_bytes() == dest.read_bytes()
    print(dest.name, len(entries), dest.stat().st_size)


def project(folder, personal=False):
    directory = dist / folder
    include = ['game.js', 'game.json', 'project.config.json', 'expansion/game.js', 'craft/game.js']
    if personal:
        include += ['lessons/game.js', 'NOTICE.txt']
    files = {name: directory / name for name in include}
    for sub in ['assets', 'expansion/assets', 'craft/assets']:
        for f in sorted((directory / sub).iterdir()):
            if f.suffix in {'.png', '.jpg', '.wav'}:
                files[f.relative_to(directory)] = f
    return files


def aliases(suffix):
    return ['雾海灯塔队-' + label + '-' + suffix + '.zip' for label in ['个人题库', '全册题库']]


prefix = '雾海灯塔队-v' + version + '-个人题库-'
bundle(prefix + '离线试玩.zip', {file: dist / file for file in ['雾海灯塔队-个人题库.html', '题库来源与许可.txt']},
       aliases('离线试玩'))
bundle(prefix + '微信工程.zip', project('wechat-personal', True), aliases('微信工程'))
bundle('雾海灯塔队-微信小游戏工程-v' + version + '.zip', project('wechat'))
local = ['开始试玩.txt', '启动服务.cmd', 'dist/雾海灯塔队.html', 'scripts/serve.mjs']
bundle('雾海灯塔队-本机周榜版-v' + version + '.zip', {name: dist / '本机周榜版' / name for name in local})
lookup = ['题库清册.html', '题库明细.csv', '全册练习.csv', '逐站供题.csv', '三星迁移.csv', '题库来源与许可.txt']
tables = {name: dist / name for name in lookup}
if (dist / '题卡可读性筛查.csv').exists():
    tables['题卡可读性筛查.csv'] = dist / '题卡可读性筛查.csv'
for name in ['全册题库-通关实测.md', '题库-盘点结果.md']:
    tables[name] = root / 'docs' / name
bundle('全册题库-逐题查阅.zip', tables)
