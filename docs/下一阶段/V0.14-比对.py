"""Compare two completed all-books runs with the frozen V0.13 report."""
import csv
import json
from pathlib import Path

here = Path(__file__).resolve().parent
cache = here.parents[1] / '.local-bank'

def read_route(stem):
    data = json.loads((cache / (stem + '.json')).read_text(encoding='utf-8'))
    result = {rec['book']: rec for rec in data}
    assert len(result) == len(data) == 48
    for rec in data:
        assert len(rec['counts']) == len(rec['ranks']) == 24
        assert all(0 < k <= i and (i % 6 == 0 or k == i) for i, k in enumerate(rec['ranks'], 1))
        assert len(rec['diff']) == 4 and all(a < b for a, b in zip(rec['diff'], rec['diff'][1:]))
        assert rec['repeat'] == rec['same'] == 0
    return result

base = read_route('route')
slow = read_route('slow-014')
with (here / 'V0.13-48册覆盖.csv').open(encoding='utf-8-sig', newline='') as f:
    older = {r['教材']: r for r in csv.DictReader(f)}
assert base.keys() == slow.keys() == older.keys()
fields = ['教材','基础组少于30','常规首通题','常规组','小结','常规四岛难度','常规开场序位','常规重访遇旧','重访题数',
          '慢首通题','慢组','慢四岛难度','慢开场序位','慢重访遇旧','慢后重访题数','两路首通重题','两路相邻同组','与旧版首通组数和重访遇旧对照']
rows = []
for title, old in older.items():
    r, a = base[title], slow[title]
    for key, rec, field in [('首通组',r,'groups'),('慢首通组',a,'groups'),('重访遇旧',r,'used'),('慢后重访遇旧',a,'used'),
                            ('首通抽题',r,'draws'),('慢首通抽题',a,'draws'),('重访总题',r,'again'),('慢后重访总题',a,'again')]:
        assert int(old[key]) == rec[field], (title,key)
    def series(row, key):
        return ' / '.join(map(str, row[key]))
    rows.append([title, '是' if r['groups'] < 30 else '否',r['draws'],r['groups'],r['reviews'],series(r,'diff'),
                 series(r,'ranks'),r['used'],r['again'],a['draws'],a['groups'],series(a,'diff'),series(a,'ranks'),
                 a['used'],a['again'],r['repeat']+a['repeat'],r['same']+a['same'],'一致'])
with (here / 'V0.14-48册复测.csv').open('w',encoding='utf-8-sig',newline='') as f:
    writer = csv.writer(f)
    writer.writerow(fields)
    writer.writerows(rows)
for route in (base, slow):
    print({key:sum(r[key] for r in route.values()) for key in ['draws','groups','reviews','used','again','same','repeat']})
print('少于30组', sum(r['groups'] < 30 for r in base.values()))
