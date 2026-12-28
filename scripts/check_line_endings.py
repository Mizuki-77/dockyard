#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""Verify repository line-ending contract.

data/images.yaml must stay pure CRLF (bare LF = 0, bare CR = 0).
All other scanned text files must stay pure LF (CR = 0).
"""

from __future__ import annotations

import pathlib
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
SCAN_DIRS = ("data", "src", "worker", "scripts", ".github", "docs")
SCAN_FILES = ("public/_headers", "public/.assetsignore", "package.json")
TEXT_EXTS = {
    ".yaml", ".yml", ".ts", ".mjs", ".js", ".astro",
    ".css", ".py", ".json", ".md",
}
SKIP_DIRS = {"node_modules", "dist", ".git", "work", "__pycache__"}
PURE_CRLF_FILES = {"data/images.yaml"}


def iter_targets() -> list[pathlib.Path]:
    targets: list[pathlib.Path] = []
    for rel in SCAN_FILES:
        p = ROOT / rel
        if p.is_file():
            targets.append(p)
    for dname in SCAN_DIRS:
        base = ROOT / dname
        if not base.is_dir():
            continue
        for p in sorted(base.rglob("*")):
            if not p.is_file():
                continue
            if any(part in SKIP_DIRS for part in p.parts):
                continue
            if p.suffix.lower() in TEXT_EXTS or p.name == "_headers":
                targets.append(p)
    return sorted(set(targets))


def main() -> int:
    try:
        sys.stdout.reconfigure(encoding="utf-8")
        sys.stderr.reconfigure(encoding="utf-8")
    except Exception:
        pass

    targets = iter_targets()
    bad: list[str] = []

    for p in targets:
        rel = p.relative_to(ROOT).as_posix()
        raw = p.read_bytes()
        n_crlf = raw.count(b"\r\n")
        n_cr = raw.count(b"\r")
        n_lf = raw.count(b"\n")
        bare_lf = n_lf - n_crlf
        bare_cr = n_cr - n_crlf

        if rel in PURE_CRLF_FILES:
            if n_crlf == 0 or bare_lf > 0 or bare_cr > 0:
                bad.append(
                    f"{rel}: 必须为纯 CRLF（实测 CRLF={n_crlf}, bareLF={bare_lf}, bareCR={bare_cr}）"
                )
        else:
            if n_cr > 0:
                bad.append(
                    f"{rel}: 必须为纯 LF（实测 CRLF={n_crlf}, bareLF={bare_lf}, bareCR={bare_cr}）"
                )

    if bad:
        print(f"失败：发现 {len(bad)} 个文件换行符违规（共检查 {len(targets)} 个）：")
        for msg in bad[:50]:
            print(f"  x {msg}")
        return 1

    print(
        f"通过：换行符检查 {len(targets)} 个文件全部合规"
        f"（data/images.yaml 为纯 CRLF，其余均为纯 LF）"
    )
    return 0


if __name__ == "__main__":
    sys.exit(main())
