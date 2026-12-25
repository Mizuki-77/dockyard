# 核对切片是否落在时间轴范围内。2026-12-05 从 work/ 迁入版本控制。
# 核对「切片是否落在时间轴范围内」。
#
# 2026-11-29：本脚本原本只按 fact 算范围，用来找 buildShipView() 的 bug
# （修之前有 8 艘舰的末片超出轴右端，点那格会被 clamp 回 MAX，永远显示前一片）。
# data.ts 已修：切片边界并入 lo/hi。所以现在应该读渲染后的 dist 页面来验证，
# 不能再用「fact-only 范围」当结论 —— 那 8 条是有意保留的「修前」记录。
import argparse
import calendar
import glob
import json
import os
import re
import sys

rows = []


def norm(s, edge='start'):
    """'1920' → '1920-01-01'/'1920-12-31'；'1920-05' → '1920-05-01'/'1920-05-31'。"""
    s = str(s or '')
    if len(s) == 4 and s.isdigit():
        return s + ('-01-01' if edge == 'start' else '-12-31')
    if len(s) == 7 and s[4] == '-':
        if edge == 'start':
            return s + '-01'
        y, m = int(s[:4]), int(s[5:7])
        return f'{y:04d}-{m:02d}-{calendar.monthrange(y, m)[1]:02d}'
    return s


def check_locale(loc):
    pattern = 'dist/ships/*/index.html' if loc == 'zh' else 'dist/en/ships/*/index.html'
    paths = sorted(glob.glob(pattern))
    if not paths:
        print(f'[{loc}] 未找到 dist 页面（跳过或尚未构建）')
        return None
    rows = []
    for p in paths:
        sid = os.path.basename(os.path.dirname(p))
        with open(p, encoding='utf-8') as f:
            h = f.read()
        m = re.search(r'payload\s*=\s*(\{.*?\})\s*;', h, re.S)
        if not m:
            continue
        d = json.loads(m.group(1))
        sl = d.get('slices') or []
        if not sl:
            continue
        lo, hi = norm(d['range']['from'], 'start'), norm(d['range']['to'], 'end')
        for item in sl:
            f0 = norm(item['from'], 'start')
            f1 = norm(item.get('to') or item['from'], 'end')
            if f0 < lo or f1 > hi:
                rows.append((sid, item.get('code'), lo, hi, f0, f1))
    print(f'[{loc}] 渲染后越界的切片：', len(rows))
    for r in rows:
        print('  ', r)
    return rows


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--locale', choices=['zh', 'en', 'all'], default='zh')
    args = ap.parse_args()
    locales = ['zh', 'en'] if args.locale == 'all' else [args.locale]
    failed = False
    for loc in locales:
        res = check_locale(loc)
        if res is None:
            if args.locale == 'en':
                failed = True
        elif res:
            failed = True
    if failed:
        sys.exit(1)


if __name__ == '__main__':
    main()
