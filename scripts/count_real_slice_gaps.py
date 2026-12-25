# 按渲染后的 dist 页面数无图切片。2026-12-05 从 work/ 迁入版本控制。
"""按**渲染后的 dist 页面**数无图切片（这才反映真实情况）。

上一版脚本只复刻了「窗内匹配」，没算 explicit 与 nearest 兜底，会高估缺图数。
本次直接读 dist/ships/*/index.html 里的 payload。
"""
import argparse
import glob
import json
import os
import re
import sys


def scan_locale(loc):
    pattern = 'dist/ships/*/index.html' if loc == 'zh' else 'dist/en/ships/*/index.html'
    paths = sorted(glob.glob(pattern))
    if not paths:
        return None
    rows = []
    for p in paths:
        sid = os.path.basename(os.path.dirname(p))
        h = open(p, encoding='utf-8').read()
        m = re.search(r'payload\s*=\s*(\{.*?\})\s*;', h, re.S)
        if not m:
            continue
        d = json.loads(m.group(1))
        sl = d.get('slices') or []
        if not sl:
            continue
        nop = [s['code'] for s in sl if not s.get('pic')]
        near = [s['code'] for s in sl if (s.get('pic') or {}).get('how') == 'nearest']
        rows.append((sid, len(sl), len(sl) - len(nop), nop, near))

    rows.sort(key=lambda r: (-len(r[3]), -r[1]))
    tot = sum(r[1] for r in rows)
    withpic = sum(r[2] for r in rows)
    pct = (100 * (tot - withpic) / tot) if tot else 0.0
    print(f'[{loc}] 舰 {len(rows)}  切片总数 {tot}  有图 {withpic}  无图 {tot - withpic}  '
          f'（{pct:.0f}% 无图）')
    print()
    print(f'{"舰":<16}{"切片":>5}{"有图":>5}{"无图":>5}  无图的片')
    print('-' * 78)
    for r in rows:
        if r[3]:
            print(f'{r[0]:<16}{r[1]:>5}{r[2]:>5}{len(r[3]):>5}  {",".join(r[3])}')
    print('-' * 78)
    n_missing_ships = sum(1 for r in rows if r[3])
    print(f'[{loc}] 有缺片的舰 {n_missing_ships} / {len(rows)}')
    return len(rows)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--locale', choices=['zh', 'en', 'all'], default='zh')
    args = ap.parse_args()
    locales = ['zh', 'en'] if args.locale == 'all' else [args.locale]
    for loc in locales:
        res = scan_locale(loc)
        if res is None:
            print(f'[{loc}] 未找到 dist 页面（跳过或尚未构建）')
            if args.locale == 'en':
                sys.exit(1)


if __name__ == '__main__':
    main()
