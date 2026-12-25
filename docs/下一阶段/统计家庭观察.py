"""Aggregate anonymous free-play rows only. Missing opportunities stay out of denominators."""
import csv
import sys
from pathlib import Path

path = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(__file__).with_name("V0.13-家庭观察.csv")
with path.open(encoding="utf-8-sig", newline="") as f:
    rows = list(csv.DictReader(f))
metrics = ["首关", "读浪", "自选继续", "主动再战换方法"]
parents = ["家长首次换册", "说对生效时机", "找到本周困难", "进入下一题"]
seen = set()
for i, row in enumerate(rows, 2):
    key = tuple(row[k].strip() for k in ("批次", "匿名号", "日次", "类型"))
    if (not all(key) or key in seen or key[0] not in ("形成", "验证") or
            key[3] not in ("自由", "指定") or not key[2].startswith("D") or not key[2][1:].isdigit()):
        raise ValueError(f"第 {i} 行缺项、重复或批次格式错误")
    seen.add(key)

def rate(n, d):
    return f"{n}/{d}  {n / d:.0%}" if d else "无机会数据"

def score(row, success, total):
    a, b = row[success], row[total]
    if not a and not b:
        return 0, 0
    if not (a.isdigit() and b.isdigit() and 0 <= int(a) <= int(b)):
        raise ValueError(f"检查 {row['匿名号']} 的 {success} 与 {total}")
    return int(a), int(b)

for batch in ("形成", "验证"):
    sample = [r for r in rows if r["批次"] == batch and r["类型"] == "自由"]
    people = {r["匿名号"] for r in rows if r['批次'] == batch}
    print(batch, len(people), "人")
    for k in metrics + parents:
        source = sample if k in metrics else [r for r in rows if r['批次'] == batch]
        records = [r for r in source if r[k]]
        values = [r[k] for r in records]
        valid = {"自发", "演示", "成人", "未成"} if k in metrics else {"是", "否"}
        if set(values) - valid or len({r["匿名号"] for r in records}) != len(records):
            raise ValueError(k + "只填每人首次有效机会，检查取值或重复")
        good = {"自发", "演示"} if k in metrics[:2] else {"自发"} if k in metrics else {"是"}
        note = "样本不足" if k == metrics[3] and len(values) < 5 else ""
        print(k, rate(sum(v in good for v in values), len(values)),
              " ".join(v + str(values.count(v)) for v in sorted(set(values))), note)
    for day in ["D2", "D4", "D5", "D11", "D12"]:
        visit = [r for r in sample if r["日次"] == day]
        print(day, "回访", len(visit), "人", end="  ")
        for k, total in [("来信独立答对", "来信尝试"), ("新情境独立成功次数", "新情境机会")]:
            pairs = [score(r, k, total) for r in visit]
            print(k, rate(sum(a for a,b in pairs), sum(b for a,b in pairs)), end="  ")
        print()
    both = []
    for person in people:
        pairs = [score(r,"新情境独立成功次数","新情境机会") for r in sample if r["匿名号"] == person]
        trials = sum(b for a,b in pairs)
        if trials > 2:
            raise ValueError("每人只记录最先两次新情境机会")
        if trials == 2:
            both.append(sum(a for a,b in pairs) == 2)
    print("两次新情境均独立成功", rate(sum(both), len(both)))
