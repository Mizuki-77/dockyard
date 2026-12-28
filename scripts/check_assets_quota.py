#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""Report real Cloudflare Workers Static Assets manifest count from dist/.

Mirrors Wrangler's `buildAssetManifest` rules:
- Directories and symbolic links are skipped (not counted toward quota).
- Default metafiles (/.assetsignore, /_redirects, /_headers) are excluded.
- Patterns in dist/.assetsignore (gitignore-like rules) are excluded.
"""

from __future__ import annotations

import argparse
import collections
import os
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
DEFAULT_METAFILES = {"/.assetsignore", "/_redirects", "/_headers"}
FREE_LIMIT = 20_000
PAID_LIMIT = 100_000


def _glob_to_regex(pattern: str) -> str:
    """Translate a gitignore-style glob segment to a Python regex fragment."""
    out: list[str] = []
    i = 0
    n = len(pattern)
    while i < n:
        c = pattern[i]
        if c == "*":
            if i + 1 < n and pattern[i + 1] == "*":
                if i + 2 < n and pattern[i + 2] == "/":
                    out.append("(?:.*/)?")
                    i += 3
                    continue
                out.append(".*")
                i += 2
                continue
            out.append("[^/]*")
            i += 1
        elif c == "?":
            out.append("[^/]")
            i += 1
        elif c == "[":
            j = pattern.find("]", i + 1)
            if j == -1:
                out.append(re.escape(c))
                i += 1
            else:
                body = pattern[i + 1 : j]
                if body.startswith("!"):
                    body = "^" + body[1:]
                out.append(f"[{body}]")
                i = j + 1
        else:
            out.append(re.escape(c))
            i += 1
    return "".join(out)


def _compile_ignore_rules(assets_ignore_path: pathlib.Path) -> list[tuple[bool, re.Pattern[str]]]:
    """Parse dist/.assetsignore into ordered (is_negated, compiled_regex) pairs."""
    rules: list[tuple[bool, re.Pattern[str]]] = []
    if not assets_ignore_path.is_file():
        return rules
    text = assets_ignore_path.read_text(encoding="utf-8")
    for raw in text.splitlines():
        line = raw.rstrip("\r")
        if not line or line.lstrip().startswith("#"):
            continue
        negated = False
        if line.startswith("!"):
            negated = True
            line = line[1:]
        elif line.startswith("\\#") or line.startswith("\\!"):
            line = line[1:]
        if not line:
            continue
        dir_only = line.endswith("/")
        clean = line.rstrip("/")
        anchored = clean.startswith("/")
        if anchored:
            clean = clean.lstrip("/")
        frag = _glob_to_regex(clean)
        if anchored or "/" in clean:
            base = f"^{frag}"
        else:
            base = f"^(?:.*/)?{frag}"
        if dir_only:
            pat = re.compile(f"{base}/.*$")
        else:
            pat = re.compile(f"{base}(?:/.*)?$")
        rules.append((negated, pat))
    return rules


def _is_ignored(rel_posix: str, rules: list[tuple[bool, re.Pattern[str]]]) -> bool:
    """Match a manifest path (leading slash) against default metafiles + .assetsignore."""
    with_slash = "/" + rel_posix.lstrip("/")
    if with_slash in DEFAULT_METAFILES:
        return True
    no_slash = rel_posix.lstrip("/")
    ignored = False
    for negated, pat in rules:
        if pat.match(no_slash):
            ignored = not negated
    return ignored


def main() -> int:
    for stream in (sys.stdout, sys.stderr):
        try:
            stream.reconfigure(encoding="utf-8")
        except Exception:
            pass

    ap = argparse.ArgumentParser(description="统计 dist/ 的真实 Workers 静态资产清单数量")
    ap.add_argument("--dir", type=pathlib.Path, default=ROOT / "dist", help="构建产物目录（默认 dist）")
    ap.add_argument(
        "--max-assets",
        type=int,
        default=FREE_LIMIT,
        help="资产上限告警/失败阈值（默认 20000，对应免费版）",
    )
    args = ap.parse_args()

    dist_dir = args.dir if args.dir.is_absolute() else (ROOT / args.dir)
    if not dist_dir.is_dir():
        print(f"错误：目录不存在：{dist_dir}", file=sys.stderr)
        return 1

    rules = _compile_ignore_rules(dist_dir / ".assetsignore")

    raw_files = 0
    raw_dirs = 0
    symlinks = 0
    ignored_files = 0
    ignored_bytes = 0
    manifest_files = 0
    manifest_bytes = 0

    cat_counts: collections.Counter[str] = collections.Counter()
    cat_bytes: collections.Counter[str] = collections.Counter()
    astro_exts: collections.Counter[str] = collections.Counter()

    for dp, dn, fn in os.walk(dist_dir, followlinks=False):
        raw_dirs += len(dn)
        for name in fn:
            raw_files += 1
            full = os.path.join(dp, name)
            if os.path.islink(full):
                symlinks += 1
                continue
            rel = os.path.relpath(full, dist_dir).replace("\\", "/")
            size = os.path.getsize(full)
            if _is_ignored(rel, rules):
                ignored_files += 1
                ignored_bytes += size
                continue
            manifest_files += 1
            manifest_bytes += size
            ext = os.path.splitext(name)[1].lower() or "(none)"
            if rel.startswith("img/"):
                cat = "img/"
            elif rel.startswith("_astro/"):
                cat = "_astro/"
                astro_exts[ext] += 1
            elif rel.startswith("data/"):
                cat = "data/"
            elif ext == ".html":
                cat = "*.html"
            else:
                cat = "other"
            cat_counts[cat] += 1
            cat_bytes[cat] += size

    raw_total = raw_files + raw_dirs
    free_pct = manifest_files / FREE_LIMIT * 100
    paid_pct = manifest_files / PAID_LIMIT * 100

    print(f"目录：{dist_dir}")
    print(f"原始 readdir 条目：{raw_total:,}（文件 {raw_files:,} + 目录 {raw_dirs:,}，目录不计入配额）")
    print(f"忽略/跳过：忽略文件 {ignored_files:,}（{ignored_bytes / 1048576:.1f} MiB）| 符号链接 {symlinks:,}")
    print(f"真实静态资产清单：{manifest_files:,} 文件（{manifest_bytes / 1048576:.1f} MiB）")
    print(
        f"配额占用：免费版 {manifest_files:,} / {FREE_LIMIT:,}（{free_pct:.1f}%，余 {FREE_LIMIT - manifest_files:,}）"
        f" | 付费版 {manifest_files:,} / {PAID_LIMIT:,}（{paid_pct:.1f}%，余 {PAID_LIMIT - manifest_files:,}）"
    )
    if (dist_dir / ".assetsignore").is_file():
        print(f".assetsignore：已加载 {len(rules)} 条规则")
    else:
        print(".assetsignore：不存在（仅排除默认元文件）")

    print("\n资产分类明细：")
    for cat in ("img/", "*.html", "_astro/", "data/", "other"):
        if cat_counts[cat]:
            print(f"  {cat:10s} {cat_counts[cat]:6,} 文件  {cat_bytes[cat] / 1048576:8.1f} MiB")
    if astro_exts:
        parts = ", ".join(f"{k}:{v}" for k, v in astro_exts.most_common())
        print(f"  _astro 细分：{parts}")

    if manifest_files > args.max_assets:
        print(
            f"\n失败：真实静态资产 {manifest_files:,} 超过阈值 {args.max_assets:,}",
            file=sys.stderr,
        )
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
