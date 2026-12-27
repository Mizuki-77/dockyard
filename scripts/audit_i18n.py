"""全站数据层中英双语（zh/en）覆盖率审计工具。

支持同时识别 { zh, en } 对象与并列 *_en 字符串字段，并自动排除无需翻译的
identity.name_zh / identity.name_original（单列统计）。
默认退出码恒为 0；传 --strict 时若存在缺译则返回非零退出码。
"""
import argparse
import glob
import json
import os
import sys
import yaml

DATA_DIR = "data"
YAML_LOADER = getattr(yaml, "CSafeLoader", yaml.SafeLoader)

ENTITY_DIRS = [
    "weapon-articles",
    "operations",
    "articles",
    "battles",
    "narratives",
    "battle-replays",
    "commanders",
    "slices",
    "ships",
    "classes",
]

EXCLUDED_FACT_FIELDS = {"identity.name_zh", "identity.name_original"}

# 与主字段并列的英文键名
SIBLING_EN_KEYS = {
    "value": "value_en",
    "note": "note_en",
    "open_ended_note": "open_ended_note_en",
    "evidence": "evidence_en",
    "summary_zh": "summary_en",
    "summary": "summary_en",
    "heading": "heading_en",
    "text": "text_en",
    "role": "role_en",
    "title": "title_en",
    "label": "label_en",
    "name": "en",
    "born_place": "born_place_en",
    "died_place": "died_place_en",
    "rank_final": "rank_final_en",
    "rank_at_post": "rank_at_post_en",
    "subtitle": "subtitle_en",
    "timezone_note": "timezone_note_en",
    "desc": "desc_en",
}

BITEXT_EXTRA_KEYS = {"zh", "en", "native", "orig", "ja", "de", "fr", "ru", "it", "es", "pl", "alt", "note", "src", "full"}


def han_count(text):
    if not isinstance(text, str):
        return 0
    return sum(1 for c in text if "\u4e00" <= c <= "\u9fff")


def is_bitext_dict(obj):
    if not isinstance(obj, dict) or "zh" not in obj:
        return False
    if not isinstance(obj.get("zh"), str):
        return False
    return set(obj.keys()) <= BITEXT_EXTRA_KEYS


def load_yaml(path):
    with open(path, "r", encoding="utf-8") as f:
        return yaml.load(f, Loader=YAML_LOADER)


def has_nonempty_str(d, key):
    v = d.get(key)
    return isinstance(v, str) and bool(v.strip())


def audit_entity_dir(name, data_dir=DATA_DIR):
    files = sorted(glob.glob(os.path.join(data_dir, name, "*.yaml")))
    total_zh = 0
    untranslated_zh = 0
    excluded_zh = 0
    gaps = {}

    def add_gap(path_key, zc):
        gaps[path_key] = gaps.get(path_key, 0) + 1

    def walk(obj, prefix="", parent=None):
        nonlocal total_zh, untranslated_zh, excluded_zh
        if isinstance(obj, dict):
            # ships/classes facts[] 专项处理，排除无需翻译的 name_zh / name_original
            if name in ("ships", "classes") and "field" in obj and "value" in obj:
                fid = obj.get("field")
                val = obj.get("value")
                if isinstance(val, str):
                    zc = han_count(val)
                    if zc > 0:
                        if fid in EXCLUDED_FACT_FIELDS:
                            excluded_zh += zc
                        else:
                            total_zh += zc
                            if not has_nonempty_str(obj, "value_en"):
                                untranslated_zh += zc
                                add_gap(f"facts[].value({fid})", zc)
                note = obj.get("note")
                if isinstance(note, str):
                    zc = han_count(note)
                    if zc > 0:
                        total_zh += zc
                        if not has_nonempty_str(obj, "note_en"):
                            untranslated_zh += zc
                            add_gap("facts[].note", zc)
                elif is_bitext_dict(note):
                    zc = han_count(note.get("zh", ""))
                    if zc > 0:
                        total_zh += zc
                        if not has_nonempty_str(note, "en") and not has_nonempty_str(obj, "note_en"):
                            untranslated_zh += zc
                            add_gap("facts[].note", zc)
                return

            if is_bitext_dict(obj):
                zc = han_count(obj.get("zh", ""))
                if zc > 0:
                    total_zh += zc
                    if not has_nonempty_str(obj, "en"):
                        untranslated_zh += zc
                        add_gap(prefix or "(root)", zc)
                return

            for k, v in obj.items():
                if k.endswith("_en") or k == "en":
                    continue
                np = f"{prefix}.{k}" if prefix else k
                if isinstance(v, str):
                    zc = han_count(v)
                    if zc == 0:
                        continue
                    sib_key = SIBLING_EN_KEYS.get(k)
                    if k == "name" and name == "battle-replays":
                        sib_ok = has_nonempty_str(obj, "en") or has_nonempty_str(obj, "name_en")
                    elif k == "name" and name in ("battles", "operations"):
                        sib_ok = has_nonempty_str(obj, "name_en")
                    elif sib_key:
                        sib_ok = has_nonempty_str(obj, sib_key)
                    else:
                        sib_ok = has_nonempty_str(obj, f"{k}_en")
                    total_zh += zc
                    if not sib_ok:
                        untranslated_zh += zc
                        add_gap(np, zc)
                elif isinstance(v, (dict, list)):
                    walk(v, np, obj)
        elif isinstance(obj, list):
            for item in obj:
                walk(item, prefix + "[]", parent)

    for fp in files:
        doc = load_yaml(fp)
        if isinstance(doc, dict):
            walk(doc)

    pct = (100.0 * (total_zh - untranslated_zh) / total_zh) if total_zh else 100.0
    top_gaps = sorted(gaps.items(), key=lambda kv: -kv[1])[:6]
    return {
        "section": name,
        "files": len(files),
        "total_zh_chars": total_zh,
        "untranslated_zh_chars": untranslated_zh,
        "excluded_zh_chars": excluded_zh,
        "pct_translated": round(pct, 1),
        "top_gaps": dict(top_gaps),
    }


def audit_registry(filename, data_dir=DATA_DIR):
    fp = os.path.join(data_dir, filename)
    if not os.path.isfile(fp):
        return None
    doc = load_yaml(fp)
    if not isinstance(doc, dict):
        return None
    if filename == "fields.yaml":
        fields = doc.get("fields") or []
        lbl_ok = sum(1 for f in fields if isinstance(f.get("label"), dict) and has_nonempty_str(f["label"], "en"))
        note_zh = sum(1 for f in fields if han_count(f.get("note", "")) > 0)
        note_ok = sum(1 for f in fields if han_count(f.get("note", "")) > 0 and has_nonempty_str(f, "note_en"))
        return {
            "file": filename,
            "entries": len(fields),
            "label_en": f"{lbl_ok}/{len(fields)}",
            "label_missing": len(fields) - lbl_ok,
            "note_en": f"{note_ok}/{note_zh}",
            "note_missing": note_zh - note_ok,
        }
    if filename == "images.yaml":
        imgs = doc.get("images") or []
        t_ok = sum(1 for i in imgs if isinstance(i.get("title"), dict) and has_nonempty_str(i["title"], "en"))
        n_zh_items = [i for i in imgs if han_count(i.get("note", "")) > 0]
        n_ok = sum(1 for i in n_zh_items if has_nonempty_str(i, "note_en"))
        n_chars = sum(han_count(i.get("note", "")) for i in n_zh_items if not has_nonempty_str(i, "note_en"))
        return {
            "file": filename,
            "entries": len(imgs),
            "title_en": f"{t_ok}/{len(imgs)}",
            "title_missing": len(imgs) - t_ok,
            "note_en": f"{n_ok}/{len(n_zh_items)}",
            "note_missing": len(n_zh_items) - n_ok,
            "note_untranslated_chars": n_chars,
        }
    if filename == "sources.yaml":
        srcs = doc.get("sources") or []
        tiers = doc.get("tiers") or {}
        tiers_ok = sum(1 for v in tiers.values() if isinstance(v, dict) and isinstance(v.get("label"), dict) and has_nonempty_str(v["label"], "en"))
        n_zh_items = [s for s in srcs if han_count(s.get("note", "")) > 0]
        n_ok = sum(1 for s in n_zh_items if has_nonempty_str(s, "note_en"))
        t_zh = sum(1 for s in srcs if han_count(s.get("title", "")) > 0)
        return {
            "file": filename,
            "entries": len(srcs),
            "tiers_en": f"{tiers_ok}/{len(tiers)}",
            "tiers_missing": len(tiers) - tiers_ok,
            "title_has_zh": t_zh,
            "note_en": f"{n_ok}/{len(n_zh_items)}",
            "note_missing": len(n_zh_items) - n_ok,
        }
    return {"file": filename}


def collect_i18n_gaps(data_dir=DATA_DIR, sections=None):
    """返回所有缺译项说明列表（空列表表示 100% 覆盖）。"""
    gaps = []
    target_sections = sections if sections is not None else ENTITY_DIRS
    for s in target_sections:
        if not os.path.isdir(os.path.join(data_dir, s)):
            continue
        r = audit_entity_dir(s, data_dir=data_dir)
        if r["untranslated_zh_chars"] > 0:
            top = ", ".join(f"{k}:{v}" for k, v in list(r["top_gaps"].items())[:4])
            gaps.append(f"{s}: 未译 {r['untranslated_zh_chars']} 字（{top}）")

    if sections is None:
        for fn in ("fields.yaml", "images.yaml", "sources.yaml"):
            rg = audit_registry(fn, data_dir=data_dir)
            if not rg:
                continue
            if fn == "fields.yaml":
                if rg["label_missing"] > 0:
                    gaps.append(f"fields.yaml: {rg['label_missing']} 条缺 label.en")
                if rg["note_missing"] > 0:
                    gaps.append(f"fields.yaml: {rg['note_missing']} 条含中文 note 缺 note_en")
            elif fn == "images.yaml":
                if rg["title_missing"] > 0:
                    gaps.append(f"images.yaml: {rg['title_missing']} 条缺 title.en")
                if rg["note_untranslated_chars"] > 0:
                    gaps.append(f"images.yaml: note 未译 {rg['note_untranslated_chars']} 字（{rg['note_missing']} 条）")
            elif fn == "sources.yaml":
                if rg["tiers_missing"] > 0:
                    gaps.append(f"sources.yaml: {rg['tiers_missing']} 条 tier 缺 label.en")
                if rg["note_missing"] > 0:
                    gaps.append(f"sources.yaml: {rg['note_missing']} 条含中文 note 缺 note_en")
    return gaps


def main():
    ap = argparse.ArgumentParser(description="Dockyard 中英双语覆盖率审计")
    ap.add_argument("--json", action="store_true", help="输出 JSON 格式")
    ap.add_argument("--section", help="只审计指定目录（如 articles / slices / commanders）")
    ap.add_argument("--data", default=DATA_DIR, help="数据目录（默认 data/）")
    ap.add_argument("--strict", action="store_true", help="存在缺译时返回非零退出码")
    args = ap.parse_args()

    sections = [args.section] if args.section else ENTITY_DIRS
    dir_results = [audit_entity_dir(s, data_dir=args.data) for s in sections if os.path.isdir(os.path.join(args.data, s))]
    reg_results = [] if args.section else [
        r for r in (audit_registry(f, data_dir=args.data) for f in ("fields.yaml", "images.yaml", "sources.yaml")) if r
    ]
    gaps = collect_i18n_gaps(args.data, sections=[args.section] if args.section else None) if args.strict else []

    tot_zh = sum(r["total_zh_chars"] for r in dir_results)
    tot_un = sum(r["untranslated_zh_chars"] for r in dir_results)
    tot_ex = sum(r["excluded_zh_chars"] for r in dir_results)
    tot_pct = round(100.0 * (tot_zh - tot_un) / tot_zh, 1) if tot_zh else 100.0

    if args.json:
        print(json.dumps({
            "directories": dir_results,
            "registries": reg_results,
            "gaps": gaps,
            "summary": {
                "total_zh_chars": tot_zh,
                "untranslated_zh_chars": tot_un,
                "excluded_zh_chars": tot_ex,
                "pct_translated": tot_pct,
            },
        }, ensure_ascii=False, indent=2))
        return 1 if (args.strict and gaps) else 0

    print("=== 数据目录双语覆盖率（已剔除 identity.name_zh / name_original）===")
    print(f"{'目录':<18}{'文件':>6}{'总中文字':>12}{'未译中文字':>12}{'已译率':>8}  主要缺口字段")
    print("-" * 92)
    for r in dir_results:
        gap_s = ", ".join(f"{k}:{v}" for k, v in list(r["top_gaps"].items())[:3]) or "-"
        print(f"{r['section']:<18}{r['files']:>6}{r['total_zh_chars']:>12,}{r['untranslated_zh_chars']:>12,}{r['pct_translated']:>7.1f}%  {gap_s}")
    print("-" * 92)
    print(f"{'合计':<18}{sum(r['files'] for r in dir_results):>6}{tot_zh:>12,}{tot_un:>12,}{tot_pct:>7.1f}%  （另排除无需译原名 {tot_ex:,} 字）")

    if reg_results:
        print("\n=== 主注册表双语状态 ===")
        for rg in reg_results:
            skip = {"file", "entries", "label_missing", "note_missing", "title_missing", "tiers_missing"}
            extra = ", ".join(f"{k}={v}" for k, v in rg.items() if k not in skip)
            print(f"  {rg['file']:<14} ({rg['entries']} 条): {extra}")

    if args.strict and gaps:
        print(f"\n双语门禁未通过（{len(gaps)} 项缺口）：")
        for g in gaps:
            print(f"  x {g}")
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
