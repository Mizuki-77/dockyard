#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""Scan rendered dist/en/**/*.html for unintended Hanzi leaks.

Intentional bilingual subtitles and identity.name_zh / identity.name_original
fields are allowed. Archival citations and photo credits are tracked against
MONITORED_CEILING so new leaks cannot creep in. Any other visible Hanzi fails.
"""

from __future__ import annotations

import argparse
import pathlib
import re
import sys
from html.parser import HTMLParser

ROOT = pathlib.Path(__file__).resolve().parent.parent
EN_DIST = ROOT / "dist" / "en"
HAN_RE = re.compile(r"[\u4e00-\u9fff]+")

SKIP_TAGS = {"script", "style", "noscript", "template"}
VOID_TAGS = {
    "area", "base", "br", "col", "embed", "hr", "img", "input",
    "link", "meta", "param", "source", "track", "wbr",
}
ALLOWED_EXACT = {"中文", "简体中文"}

# Intentional bilingual subtitle / secondary-label containers on EN pages.
BILINGUAL_CLASSES = {
    "shipcard__en", "classthumb__en", "pagehead__kicker", "btlrow__en",
    "module__desc", "classrow__en", "pagehead__en", "battlecard__en",
    "sibrow__en", "cmdr-hero__en", "opcard__en", "preview__kicker",
    "home-h1__en",
}

ALLOWED_DATA_FIELDS = {"identity.name_zh", "identity.name_original"}

# Archival citations, source titles, and photo credits that legitimately quote
# original Japanese/Chinese titles. Tracked under an explicit ceiling.
MONITORED_CLASSES = {
    "srcchip", "cmdr-srcs", "gallery__credit", "whero__c", "shiphero__credit",
    "wgal__c", "btlgallery__c", "btlhero__c", "cmdr-hero__credit",
    "position__by", "gallery__title", "shiphero__captitle",
}

# Tight ceiling matching the verified post-build baseline (adjusted downward as
# more archival citations/credits receive English translations).
MONITORED_CEILING = 812


class EnHtmlAuditor(HTMLParser):
    def __init__(self, rel_path: str):
        super().__init__()
        self.rel_path = rel_path
        self.stack: list[tuple[str, set[str], str, str]] = []
        self.hard_hits: list[tuple[str, str, str]] = []
        self.monitored_hits: list[tuple[str, str, str]] = []

    def handle_starttag(self, tag: str, attrs):
        if tag in VOID_TAGS:
            return
        d = dict(attrs)
        cls_set = set((d.get("class") or "").split())
        self.stack.append((tag, cls_set, d.get("id") or "", d.get("data-field") or ""))

    def handle_endtag(self, tag: str):
        if tag in VOID_TAGS:
            return
        for i in range(len(self.stack) - 1, -1, -1):
            if self.stack[i][0] == tag:
                del self.stack[i:]
                break

    def handle_data(self, data: str):
        if not data or not HAN_RE.search(data):
            return
        if any(t in SKIP_TAGS for t, _, _, _ in self.stack):
            return
        s = data.strip()
        if not s or s in ALLOWED_EXACT:
            return

        all_cls: set[str] = set()
        all_ids: set[str] = set()
        all_fields: set[str] = set()
        for _, cls_set, elem_id, data_field in self.stack:
            all_cls.update(cls_set)
            if elem_id:
                all_ids.add(elem_id)
            if data_field:
                all_fields.add(data_field)

        if (all_cls & BILINGUAL_CLASSES) or (all_fields & ALLOWED_DATA_FIELDS):
            return

        top = self.stack[-1] if self.stack else ("root", set(), "", "")
        parent = self.stack[-2] if len(self.stack) >= 2 else ("", set(), "", "")
        top_cls = " ".join(sorted(top[1]))
        par_cls = " ".join(sorted(parent[1]))
        loc = f"{parent[0]}.{par_cls} > {top[0]}.{top_cls}" if parent[0] else f"{top[0]}.{top_cls}"

        if (all_cls & MONITORED_CLASSES) or ("sources" in all_ids):
            self.monitored_hits.append((self.rel_path, loc, s[:90]))
        else:
            self.hard_hits.append((self.rel_path, loc, s[:90]))


def main() -> int:
    try:
        sys.stdout.reconfigure(encoding="utf-8")
        sys.stderr.reconfigure(encoding="utf-8")
    except Exception:
        pass

    ap = argparse.ArgumentParser(description="检查 dist/en/**/*.html 中未授权的汉字泄漏")
    ap.add_argument("--print-monitored", action="store_true", help="打印受监控引用/署名项明细")
    ap.add_argument("--max-hits", type=int, default=50, help="硬错误明细最多显示条数")
    args = ap.parse_args()

    if not (EN_DIST / "index.html").is_file():
        print("失败：未找到 dist/en/index.html，请先运行 npm run build")
        return 1

    files = sorted(EN_DIST.rglob("*.html"))
    hard_hits: list[tuple[str, str, str]] = []
    monitored_hits: list[tuple[str, str, str]] = []

    for fp in files:
        rel = fp.relative_to(EN_DIST).as_posix()
        auditor = EnHtmlAuditor(rel)
        auditor.feed(fp.read_text(encoding="utf-8", errors="replace"))
        hard_hits.extend(auditor.hard_hits)
        monitored_hits.extend(auditor.monitored_hits)

    print(
        f"扫描 dist/en/ HTML：{len(files)} 页 | "
        f"未授权汉字 {len(hard_hits)} 处 | "
        f"受监控引用/署名汉字 {len(monitored_hits)} / {MONITORED_CEILING} 处"
    )

    if args.print_monitored and monitored_hits:
        print(f"\n受监控项前 {min(len(monitored_hits), args.max_hits)} 处：")
        for rel, loc, txt in monitored_hits[: args.max_hits]:
            print(f"  - {rel} [{loc}]: {txt!r}")

    failed = False
    if hard_hits:
        failed = True
        print(f"\n错误：发现 {len(hard_hits)} 处未授权汉字泄漏（显示前 {min(len(hard_hits), args.max_hits)} 处）：")
        for rel, loc, txt in hard_hits[: args.max_hits]:
            print(f"  x {rel} [{loc}]: {txt!r}")

    if len(monitored_hits) > MONITORED_CEILING:
        failed = True
        print(
            f"\n错误：受监控引用/署名汉字 {len(monitored_hits)} 处超过上限 {MONITORED_CEILING} 处；"
            "请确认是否为新增未译文本，或用 --print-monitored 排查。"
        )

    if not failed:
        print("通过：dist/en/ 未发现未授权汉字泄漏")
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
