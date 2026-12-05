# 核对切片是否落在时间轴范围内。2026-12-05 从 work/ 迁入版本控制。
# 核对「切片是否落在时间轴范围内」。
#
# 2026-11-29：本脚本原本只按 fact 算范围，用来找 buildShipView() 的 bug
# （修之前有 8 艘舰的末片超出轴右端，点那格会被 clamp 回 MAX，永远显示前一片）。
# data.ts 已修：切片边界并入 lo/hi。所以现在应该读渲染后的 dist 页面来验证，
# 不能再用「fact-only 范围」当结论 —— 那 8 条是有意保留的「修前」记录。
import glob
import json
import os
import re

rows = []


def norm(s):
    """'1920' → '1920-01-01'；'1920-05' → '1920-05-01'。纯字符串比较会误判，
    因为 '1920' < '1920-01-01'（短前缀在字典序上更小）。"""
    s = str(s or '')
    if len(s) == 4:
        return s + '-01-01'
    if len(s) == 7:
        return s + '-01'
    return s


for p in sorted(glob.glob('dist/ships/*/index.html')):
    sid = os.path.basename(os.path.dirname(p))
    h = open(p, encoding='utf-8').read()
    m = re.search(r'payload\s*=\s*(\{.*?\})\s*;', h, re.S)
    if not m:
        continue
    d = json.loads(m.group(1))
    sl = d.get('slices') or []
    if not sl:
        continue
    lo, hi = norm(d['range']['from']), norm(d['range']['to'])
    f0 = norm(sl[0]['from'])
    f1 = norm(sl[-1].get('to') or sl[-1]['from'])
    if f0 < lo or f1 > hi:
        rows.append((sid, lo, hi, f0, f1))

print('渲染后越界的舰：', len(rows))
for r in rows:
    print('  ', r)
