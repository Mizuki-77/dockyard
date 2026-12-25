# 查哪些舰页没有武器配置区。2026-12-05 从 work/batch15-tools/ 迁入版本控制并改名。
"""查武器配置区消失的范围：哪些舰页没有 armament 段。"""
import argparse
import glob
import io
import os
import sys


def check_locale(loc):
    pattern = 'dist/ships/*/index.html' if loc == 'zh' else 'dist/en/ships/*/index.html'
    pages = sorted(glob.glob(pattern))
    if not pages:
        print(f'[{loc}] 未找到 dist 页面（跳过或尚未构建）')
        return None
    no_arm = []
    has_arm = []
    for p in pages:
        sid = os.path.basename(os.path.dirname(p))
        h = io.open(p, encoding='utf-8').read()
        (has_arm if 'id="armament"' in h else no_arm).append(sid)
    print(f'[{loc}] 有武器区的舰页: {len(has_arm)}')
    print(f'[{loc}] 无武器区的舰页: {len(no_arm)} -> {no_arm}')
    return len(no_arm)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--locale', choices=['zh', 'en', 'all'], default='zh')
    args = ap.parse_args()
    locales = ['zh', 'en'] if args.locale == 'all' else [args.locale]
    for loc in locales:
        res = check_locale(loc)
        if res is None and args.locale == 'en':
            sys.exit(1)


if __name__ == '__main__':
    main()
