#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
校验器的自测。校验器自己不被验证，就不配拦别人的数据。

做法：每例造一个最小的坏数据目录，跑 validate.py，断言它真的报了对应的错。
"能跑通"不算数，"能拦住"才算数。

    python scripts/selftest.py
"""

import io
import json
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
VALIDATE = ROOT / "scripts" / "validate.py"

MIN_FIELDS = """
version: 1
units:
  t: { zh: 公吨, en: tonne, kind: mass }
  m: { zh: 米, en: metre, kind: length }
rejected_units:
  mt: 用 t
namespaces:
  displacement: 排水量
  dimensions: 尺度
  weapon: 武器
groups:
  - { id: dimensions, label: { zh: 尺寸, en: Dimensions }, order: 1 }
fields:
  - { id: displacement.standard, label: { zh: 标准排水量, en: Standard displacement }, type: number, unit: t, group: dimensions, compare: true, better: none }
  - { id: dimensions.length.oa,  label: { zh: 全长, en: Length overall }, type: number, unit: m, group: dimensions, compare: true, better: none }
  - { id: dimensions.ship_type, label: { zh: 舰种, en: Ship type }, type: enum, unit: null, group: dimensions, compare: false, better: none, values: [battleship, cruiser] }
  - { id: dimensions.note_str,  label: { zh: 备注, en: Note }, type: string, unit: null, group: dimensions, compare: false, better: none }
  - { id: weapon.range.max, label: { zh: 最大射程, en: Max range }, type: number, unit: m, group: dimensions, compare: true, better: higher }
"""

MIN_SOURCES = """
version: 1
tiers:
  A: { label: { zh: 一手, en: Primary }, desc: x }
  D: { label: { zh: 专题站, en: Specialist }, desc: x }
  E: { label: { zh: 百科, en: Encyclopedia }, desc: x }
roles:
  data: 可作数据来源
  lead: 仅作线索
sources:
  - { id: good, title: Good Source, url: "https://example.org/a", type: website, tier: D, role: [data], access: direct, fetched: 2026-11-17 }
  - { id: wiki, title: Some Wiki, url: "https://example.org/b", type: encyclopedia, tier: E, role: [lead], access: direct, fetched: 2026-11-17 }
"""


def fact(**kw):
    base = {
        "field": "displacement.standard",
        "value": 41700,
        "unit": "t",
        "src": ["good"],
        "valid": {"from": "1940-08-24", "to": "1941-05-27"},
        "confidence": "B",
        "note": "ok",
    }
    base.update(kw)
    return base


CASES = [
    # (名字, fact 内容, 期望命中的错误关键词)
    ("正常 fact 应当通过", fact(), None),
    ("缺来源", {k: v for k, v in fact().items() if k != "src"}, "缺必填键"),
    ("src 为空列表", fact(src=[]), "没有来源"),
    ("来源未登记", fact(src=["nope"]), "未在 sources.yaml 登记"),
    ("tier E 当来源", fact(src=["wiki"]), "tier E"),
    ("缺 valid", {k: v for k, v in fact().items() if k != "valid"}, "缺必填键"),
    ("valid 缺 from", fact(valid={"to": "1941-05-27"}), "valid 缺 from"),
    ("日期格式错", fact(valid={"from": "Aug 1940", "to": "1941-05-27"}), "格式不对"),
    ("起止颠倒", fact(valid={"from": "1941-05-27", "to": "1940-08-24"}), "晚于"),
    ("单位不一致", fact(unit="kg"), "不一致"),
    ("缺单位", fact(unit=None), "没写 unit"),
    ("用了拒收单位", fact(unit="mt"), "rejected_units"),
    ("值是字符串", fact(value="41700"), "不是数字"),
    ("字段未注册", fact(field="displacement.fake"), "不在注册表里"),
    ("枚举值非法", fact(field="dimensions.ship_type", value="warship", unit=None), "不在枚举内"),
    ("枚举值合法", fact(field="dimensions.ship_type", value="battleship", unit=None), None),
    ("bool 当数值", fact(value=True), "布尔"),
    ("置信度非法", fact(confidence="X"), "confidence"),
    # comparable: false 是「口径对不上，别拿去排高低」的标记。
    # 只允许布尔；标了必须写 note（否则以后没人知道为什么被排除）；
    # 对本来就不参与对比的字段标它没有意义。
    ("comparable 非布尔", fact(comparable="false"), "comparable 必须是 true/false"),
    ("comparable false 但没写 note",
     {k: v for k, v in fact(comparable=False).items() if k != "note"},
     "comparable: false 但没写 note"),
    ("comparable false 用在 compare:false 字段上",
     fact(field="dimensions.ship_type", value="battleship", unit=None, comparable=False),
     "WARN:comparable: false 是多余的"),
    ("两条同窗不同值（应为警告）", None, "WARN:同一时间窗"),
    ("同源自相矛盾（应为警告）", None, "WARN:同一来源"),
    ("不同炮位同字段不算分歧", None, None),
    ("fact 值写未获取", fact(field="dimensions.note_str", value="未获取", unit=None), "未获取"),
]


def build(tmp, facts, extra_bad_sources=None):
    d = Path(tmp)
    (d / "ships").mkdir(parents=True, exist_ok=True)
    (d / "fields.yaml").write_text(MIN_FIELDS, encoding="utf-8")
    src = MIN_SOURCES
    if extra_bad_sources:
        src = src.replace("  - { id: wiki", extra_bad_sources + "\n  - { id: wiki")
    (d / "sources.yaml").write_text(src, encoding="utf-8")
    doc = {"id": "test", "name": "Test Ship", "facts": facts}
    import yaml
    (d / "ships" / "test.yaml").write_text(
        yaml.safe_dump(doc, allow_unicode=True, sort_keys=False), encoding="utf-8")


def run(tmp, extra_args=None):
    cmd = [sys.executable, str(VALIDATE), "--data", tmp, "--json"]
    if extra_args:
        cmd.extend(extra_args)
    p = subprocess.run(
        cmd,
        capture_output=True, text=True, encoding="utf-8",
        env={**__import__("os").environ, "PYTHONIOENCODING": "utf-8"},
    )
    try:
        return json.loads(p.stdout)
    except json.JSONDecodeError:
        print("!! validate.py 没有输出合法 JSON：")
        print(p.stdout[:2000])
        print(p.stderr[:2000])
        raise


def main():
    fails = []
    for name, one, expect in CASES:
        tmp = tempfile.mkdtemp()
        try:
            if name.startswith("两条"):
                facts = [fact(), fact(value=43978, note=None)]
            elif name.startswith("同源"):
                # 同一个来源在同一时间窗给出两个值：不是合法分歧，是抄重了
                facts = [fact(), fact(value=43978)]
            elif name.startswith("不同炮位"):
                # 不同实体（about）的同一个字段，值本来就不同，不该判成分歧
                facts = [fact(field="weapon.range.max", value=35550, unit="m",
                              about="weapon:a"),
                         fact(field="weapon.range.max", value=23000, unit="m",
                              about="weapon:b")]
            else:
                facts = [one]
            build(tmp, facts)
            out = run(tmp)
            blob = json.dumps(out["errors"], ensure_ascii=False)
            wblob = json.dumps(out["warnings"], ensure_ascii=False)

            if expect is None:
                if out["errors"]:
                    fails.append(f"× {name}：不该报错，实际 {blob}")
                elif out["warnings"]:
                    fails.append(f"× {name}：不该报警告，实际 {wblob}")
                else:
                    print(f"√ {name}")
            elif expect.startswith("WARN:"):
                key = expect[5:]
                if key not in wblob:
                    fails.append(f"× {name}：期望警告含 {key!r}，实际警告 {wblob}")
                else:
                    print(f"√ {name}")
            else:
                if expect not in blob:
                    fails.append(f"× {name}：期望错误含 {expect!r}，实际 {blob}")
                else:
                    print(f"√ {name}")
        finally:
            shutil.rmtree(tmp, ignore_errors=True)

    # 注册表自身的坏数据
    tmp = tempfile.mkdtemp()
    try:
        (Path(tmp) / "ships").mkdir()
        (Path(tmp) / "fields.yaml").write_text(
            MIN_FIELDS.replace("unit: t, group: dimensions, compare: true",
                               "unit: mt, group: dimensions, compare: true", 1),
            encoding="utf-8")
        (Path(tmp) / "sources.yaml").write_text(MIN_SOURCES, encoding="utf-8")
        out = run(tmp)
        blob = json.dumps(out["errors"], ensure_ascii=False)
        if "rejected_units" not in blob:
            fails.append(f"× 注册表用了拒收单位：没拦住，{blob}")
        else:
            print("√ 注册表用了拒收单位")
    finally:
        shutil.rmtree(tmp, ignore_errors=True)

    # 没抓到却填了抓取日期
    tmp = tempfile.mkdtemp()
    try:
        (Path(tmp) / "ships").mkdir()
        (Path(tmp) / "fields.yaml").write_text(MIN_FIELDS, encoding="utf-8")
        (Path(tmp) / "sources.yaml").write_text(
            MIN_SOURCES.replace(
                "role: [data], access: direct, fetched: 2026-11-17 }",
                "role: [data], access: direct, fetched: 2026-11-17, status: blocked, note: 被挡了 }"),
            encoding="utf-8")
        out = run(tmp)
        blob = json.dumps(out["errors"], ensure_ascii=False)
        if "却填了 fetched" not in blob:
            fails.append(f"× blocked 却填 fetched：没拦住，{blob}")
        else:
            print("√ blocked 却填 fetched")
    finally:
        shutil.rmtree(tmp, ignore_errors=True)

    # narrative 层：最容易被悄悄抹平的是"只剩一种说法"
    NARR_GOOD = """
ship: test
narratives:
  - id: t-why
    question: { zh: "为什么？", en: Why }
    positions:
      - id: a
        claim: { zh: "甲说", en: "claim a" }
        held_by: [Someone Real]
        evidence: because
        source_refs: [good]
      - id: b
        claim: { zh: "乙说", en: "claim b" }
        held_by: [Another Person]
        evidence: because too
        source_refs: [good]
    status: disputed
    current_consensus: a
"""

    narr_cases = [
        ("narrative 正常应通过", NARR_GOOD, None),
        ("narrative 只剩一种说法",
         NARR_GOOD.replace("""      - id: b
        claim: { zh: "乙说", en: "claim b" }
        held_by: [Another Person]
        evidence: because too
        source_refs: [good]
""", ""), "至少要有 2 种说法"),
        ("narrative 主张者写'有人认为'",
         NARR_GOOD.replace("[Another Person]", "[有人认为]"), "模糊表述"),
        ("narrative 缺 held_by",
         NARR_GOOD.replace("        held_by: [Another Person]\n", ""), "缺 held_by"),
        ("narrative 引用未登记来源",
         NARR_GOOD.replace("source_refs: [good]\n    status", "source_refs: [ghost]\n    status"),
         "未登记来源"),
        ("narrative 的 current_consensus 指向不存在的说法",
         NARR_GOOD.replace("current_consensus: a", "current_consensus: zzz"),
         "不在 positions 的 id 里"),
    ]

    for name, body, expect in narr_cases:
        tmp = tempfile.mkdtemp()
        try:
            d = Path(tmp)
            (d / "ships").mkdir()
            (d / "narratives").mkdir()
            (d / "fields.yaml").write_text(MIN_FIELDS, encoding="utf-8")
            (d / "sources.yaml").write_text(MIN_SOURCES, encoding="utf-8")
            (d / "narratives" / "test.yaml").write_text(body, encoding="utf-8")
            out = run(tmp)
            blob = json.dumps(out["errors"], ensure_ascii=False)
            wblob = json.dumps(out["warnings"], ensure_ascii=False)
            if expect is None:
                if out["errors"] or out["warnings"]:
                    fails.append(f"× {name}：不该报问题，实际 {blob} {wblob}")
                else:
                    print(f"√ {name}")
            elif expect not in blob:
                fails.append(f"× {name}：期望错误含 {expect!r}，实际 {blob}")
            else:
                print(f"√ {name}")
        finally:
            shutil.rmtree(tmp, ignore_errors=True)

    # YAML 花括号逗号截断 & 正文重复「号号」防回归测试
    extra_cases = [
        ("YAML 花括号未加引号逗号截断", """
ship: test
intro:
  lead: { zh: 简介, en: Lead }
  paragraphs:
    - heading: 概览
      text: { zh: 实测 150,170 马力, en: Trial }
      src: [good]
history:
  - id: h1
    title: { zh: 阶段一, en: Phase 1 }
    events:
      - date: 1941-05-24
        text: { zh: 事件, en: Event }
        src: [good]
""", "悬空 null 键"),
        ("正文含重复「号号」", """
ship: test
intro:
  lead: { zh: 简介, en: Lead }
  paragraphs:
    - heading: 概览
      text: { zh: "为企业号号的护航舰。", en: Escort }
      src: [good]
history:
  - id: h1
    title: { zh: 阶段一, en: Phase 1 }
    events:
      - date: 1941-05-24
        text: { zh: 事件, en: Event }
        src: [good]
""", "号号"),
    ]
    for name, body, expect in extra_cases:
        tmp = tempfile.mkdtemp()
        try:
            d = Path(tmp)
            build(tmp, [fact()])
            (d / "articles").mkdir()
            (d / "articles" / "test.yaml").write_text(body, encoding="utf-8")
            out = run(tmp)
            blob = json.dumps(out["errors"], ensure_ascii=False)
            if expect not in blob:
                fails.append(f"× {name}：期望错误含 {expect!r}，实际 {blob}")
            else:
                print(f"√ {name}")
        finally:
            shutil.rmtree(tmp, ignore_errors=True)

    # 新增防回归自测：整型年份倒挂、mount.weapon 缺前缀、battle result 错键、replay units 错键
    reg_cases = []
    # 1. 整型年份倒挂
    tmp = tempfile.mkdtemp()
    try:
        build(tmp, [fact(valid={"from": 1945, "to": 1940})])
        out = run(tmp)
        blob = json.dumps(out["errors"], ensure_ascii=False)
        if "晚于" not in blob:
            fails.append(f"× 整型年份倒挂：期望报错，实际 {blob}")
        else:
            print("√ 整型年份倒挂")
            reg_cases.append(1)
    finally:
        shutil.rmtree(tmp, ignore_errors=True)

    # 2. mount.weapon 缺少 weapon: 前缀
    tmp = tempfile.mkdtemp()
    try:
        build(tmp, [fact()])
        d = Path(tmp)
        f_txt = (d / "fields.yaml").read_text(encoding="utf-8")
        (d / "fields.yaml").write_text(
            f_txt + "\n  - id: mount.weapon\n    label: { zh: 武器, en: Weapon }\n    type: ref\n    unit: null\n    group: armament\n    compare: false\n    better: none\n",
            encoding="utf-8",
        )
        (d / "ships" / "test.yaml").write_text(
            "id: test\nname: Test Ship\nfacts:\n  - about: mount:m1\n    field: mount.weapon\n    value: 38cm-sk-c34\n    src: [good]\n    valid: { from: '1941-01-01' }\n",
            encoding="utf-8",
        )
        out = run(tmp)
        blob = json.dumps(out["errors"], ensure_ascii=False)
        if "weapon:" not in blob:
            fails.append(f"× mount.weapon 缺前缀：期望报错，实际 {blob}")
        else:
            print("√ mount.weapon 缺前缀")
            reg_cases.append(1)
    finally:
        shutil.rmtree(tmp, ignore_errors=True)

    # 3. battle-replays 顶层误写 units:
    tmp = tempfile.mkdtemp()
    try:
        build(tmp, [fact()])
        d = Path(tmp)
        (d / "battle-replays").mkdir()
        (d / "battle-replays" / "demo.yaml").write_text(
            "battle_id: demo\ntitle: Demo\nepoch_date: '05-24'\nmap: {}\nsides: {}\nphases: []\nunits: []\nflights: []\nengagements: []\nevents: []\n",
            encoding="utf-8",
        )
        out = run(tmp)
        blob = json.dumps(out["errors"], ensure_ascii=False)
        if "units" not in blob:
            fails.append(f"× battle-replays 误写 units：期望报错，实际 {blob}")
        else:
            print("√ battle-replays 误写 units")
            reg_cases.append(1)
    finally:
        shutil.rmtree(tmp, ignore_errors=True)

    # 4. 单舰 YAML 误写顶层 slices:
    tmp = tempfile.mkdtemp()
    try:
        build(tmp, [fact()])
        d = Path(tmp)
        p = d / "ships" / "test.yaml"
        p.write_text(p.read_text(encoding="utf-8") + "\nslices:\n  - id: S1\n    from: '1941-01-01'\n", encoding="utf-8")
        out = run(tmp)
        blob = json.dumps(out["errors"], ensure_ascii=False)
        if "slices" not in blob:
            fails.append(f"× 单舰误写 slices：期望报错，实际 {blob}")
        else:
            print("√ 单舰误写 slices")
            reg_cases.append(1)
    finally:
        shutil.rmtree(tmp, ignore_errors=True)

    # 5. battle-replays 重复航点时间戳
    tmp = tempfile.mkdtemp()
    try:
        build(tmp, [fact()])
        d = Path(tmp)
        (d / "battles").mkdir()
        (d / "battles" / "demo.yaml").write_text(
            "id: demo\nname: { zh: 测试, en: Demo }\ndate: { from: '1941-05-24' }\ntheater: atlantic\n",
            encoding="utf-8",
        )
        (d / "battle-replays").mkdir()
        (d / "battle-replays" / "demo.yaml").write_text(
            "battle_id: demo\ntitle: Demo\nepoch_date: '05-24'\nmap: {}\nsides: {}\nphases: []\n"
            "ships:\n  - id: s1\n    name: S1\n    type: BB\n    waypoints:\n"
            "      - { t: '05-24 10:00', lon: 0, lat: 0, status: active }\n"
            "      - { t: '05-24 10:00', lon: 0, lat: 0, status: damaged }\n"
            "flights: []\nengagements: []\nevents: []\n",
            encoding="utf-8",
        )
        out = run(tmp)
        blob = json.dumps(out["errors"], ensure_ascii=False)
        if "重复航点时间戳" not in blob:
            fails.append(f"× 回放重复航点时间戳：期望报错，实际 {blob}")
        else:
            print("√ 回放重复航点时间戳")
            reg_cases.append(1)
    finally:
        shutil.rmtree(tmp, ignore_errors=True)

    # 6. valid.from 为 null 应报错
    tmp = tempfile.mkdtemp()
    try:
        build(tmp, [fact(valid={"from": None})])
        out = run(tmp)
        blob = json.dumps(out["errors"], ensure_ascii=False)
        if "valid 缺 from" not in blob:
            fails.append(f"× valid.from 为 null：期望报错，实际 {blob}")
        else:
            print("√ valid.from 为 null")
            reg_cases.append(1)
    finally:
        shutil.rmtree(tmp, ignore_errors=True)

    # 7. facts[].note 为空双语 dict + comparable: false 仍报缺 note 错误
    tmp = tempfile.mkdtemp()
    try:
        build(tmp, [fact(comparable=False, note={"zh": "", "en": ""})])
        out = run(tmp)
        blob = json.dumps(out["errors"], ensure_ascii=False)
        if "comparable: false 但没写 note" not in blob:
            fails.append(f"× 空双语 dict note 绕过：期望报错，实际 {blob}")
        else:
            print("√ 空双语 dict note 不得绕过 comparable: false")
            reg_cases.append(1)
    finally:
        shutil.rmtree(tmp, ignore_errors=True)

    # 8. facts[].value_en：正常不同译文不触发假分歧；非字符串/未获取报错
    tmp = tempfile.mkdtemp()
    try:
        build(tmp, [
            fact(field="dimensions.note_str", value="甲板", unit=None, src=["good"], value_en="Deck A"),
            fact(field="dimensions.note_str", value="甲板", unit=None, src=["good2"], value_en="Deck B"),
        ])
        s_path = Path(tmp) / "sources.yaml"
        s_path.write_text(
            s_path.read_text(encoding="utf-8")
            + "  - { id: good2, title: Good Source 2, url: 'https://example.org/c', type: website, tier: D, role: [data], access: direct, fetched: 2026-11-17 }\n",
            encoding="utf-8",
        )
        out_ok = run(tmp)
        bad_build = [
            fact(field="dimensions.note_str", value="甲板", unit=None, src=["good"], value_en=123),
            fact(field="dimensions.note_str", value="甲板2", unit=None, src=["good"], value_en="未获取"),
        ]
        build(tmp, bad_build)
        out_bad = run(tmp)
        bad_blob = json.dumps(out_bad["errors"], ensure_ascii=False)
        if out_ok["errors"] or out_ok["warnings"]:
            fails.append(f"× value_en 正常双源不应报分歧/错：{out_ok['errors']} {out_ok['warnings']}")
        elif "value_en 必须是字符串" not in bad_blob or "未获取" not in bad_blob:
            fails.append(f"× value_en 非法值：期望报非字符串与未获取，实际 {bad_blob}")
        else:
            print("√ facts[].value_en 不误判分歧且拦截非法值")
            reg_cases.append(1)
    finally:
        shutil.rmtree(tmp, ignore_errors=True)

    # 9. battle-replays 6 键含 en 且带 ship_id: null 不触发 walk_doc 误报
    tmp = tempfile.mkdtemp()
    try:
        build(tmp, [fact()])
        d = Path(tmp)
        (d / "battles").mkdir()
        (d / "battles" / "demo.yaml").write_text(
            "id: demo\nname: { zh: 测试, en: Demo }\ndate: { from: '1941-05-24' }\ntheater: atlantic\n",
            encoding="utf-8",
        )
        (d / "battle-replays").mkdir()
        (d / "battle-replays" / "demo.yaml").write_text(
            "battle_id: demo\ntitle: Demo\nepoch_date: '05-24'\n"
            "map:\n  markers:\n    - id: m1\n      name: 地标\n      en: Landmark\n      lon: 0\n      lat: 0\n      ship_id: null\n"
            "sides: {}\nphases: []\n"
            "ships:\n  - id: s1\n    name: S1\n    type: BB\n    waypoints:\n      - { t: '05-24 10:00', lon: 0, lat: 0, status: active }\n"
            "flights: []\nengagements: []\nevents: []\n",
            encoding="utf-8",
        )
        out = run(tmp)
        blob = json.dumps(out["errors"], ensure_ascii=False)
        if "残损 null 键" in blob:
            fails.append(f"× walk_doc 误伤 battle-replays 6 键对象：{blob}")
        else:
            print("√ walk_doc 不误伤含 en 的小型实体对象")
            reg_cases.append(1)
    finally:
        shutil.rmtree(tmp, ignore_errors=True)

    # 10. slices title: { zh: "", en: "Test" } 报错；完整双语通过
    tmp = tempfile.mkdtemp()
    try:
        build(tmp, [fact()])
        d = Path(tmp)
        (d / "slices").mkdir()
        (d / "slices" / "test.yaml").write_text(
            "ship: test\nslices:\n  - code: P0\n    title: { zh: '', en: Test }\n    from: '1941-01-01'\n",
            encoding="utf-8",
        )
        out_bad = run(tmp)
        (d / "slices" / "test.yaml").write_text(
            "ship: test\nslices:\n  - code: P0\n    title: { zh: 测试, en: Test }\n    from: '1941-01-01'\n",
            encoding="utf-8",
        )
        out_ok = run(tmp)
        bad_blob = json.dumps(out_bad["errors"], ensure_ascii=False)
        if "切片缺 title 字段" not in bad_blob:
            fails.append(f"× slices 空 zh title：期望报错，实际 {bad_blob}")
        elif out_ok["errors"]:
            fails.append(f"× slices 完整双语 title：不应报错，实际 {out_ok['errors']}")
        else:
            print("√ slices 双语 title 判空校验")
            reg_cases.append(1)
    finally:
        shutil.rmtree(tmp, ignore_errors=True)

    # 11. fields.yaml label.en 为空应报错
    tmp = tempfile.mkdtemp()
    try:
        build(tmp, [fact()])
        fp = Path(tmp) / "fields.yaml"
        fp.write_text(
            fp.read_text(encoding="utf-8").replace(
                "en: Standard displacement", "en: ''"
            ),
            encoding="utf-8",
        )
        out = run(tmp)
        blob = json.dumps(out["errors"], ensure_ascii=False)
        if "label 必须同时有非空 zh 和 en" not in blob:
            fails.append(f"× fields.yaml 空 label.en：期望报错，实际 {blob}")
        else:
            print("√ fields.yaml label.en 非空校验")
            reg_cases.append(1)
    finally:
        shutil.rmtree(tmp, ignore_errors=True)

    # 12. 重复 YAML 键应报错（防静默覆盖）
    tmp = tempfile.mkdtemp()
    try:
        build(tmp, [fact()])
        sp = Path(tmp) / "ships" / "test.yaml"
        sp.write_text(
            "id: test\nname: Test Ship\nfacts:\n"
            "  - field: displacement.standard\n"
            "    value: 41700\n"
            "    unit: t\n"
            "    src: [good]\n"
            "    valid: { from: '1941-01-01' }\n"
            "    confidence: B\n"
            "    confidence: C\n"
            "    note: ok\n",
            encoding="utf-8",
        )
        out = run(tmp)
        blob = json.dumps(out["errors"], ensure_ascii=False)
        if "重复键" not in blob:
            fails.append(f"× 重复 YAML 键：期望报错含 '重复键'，实际 {blob}")
        else:
            print("√ 重复 YAML 键拦截")
            reg_cases.append(1)
    finally:
        shutil.rmtree(tmp, ignore_errors=True)

    # 13. 单舰装甲骤降 < 20% 舰级基准报错（override_class: true + note 放行）
    tmp = tempfile.mkdtemp()
    try:
        build(tmp, [fact()])
        d = Path(tmp)
        fp = d / "fields.yaml"
        fp.write_text(
            fp.read_text(encoding="utf-8").replace(
                "  weapon: 武器\n", "  weapon: 武器\n  protection: 防护\n"
            )
            + "  - { id: protection.armor.thickness, label: { zh: 装甲厚度, en: Armor thickness }, type: number, unit: m, group: dimensions, compare: false, better: none, qual_keys: [part], qual_values: { part: [barbette, conning_tower] } }\n",
            encoding="utf-8",
        )
        (d / "classes").mkdir()
        (d / "classes" / "tclass.yaml").write_text(
            "id: tclass\nname: Test Class\nfacts:\n"
            "  - field: protection.armor.thickness\n    value: 560\n    unit: m\n    qual: { part: barbette }\n    src: [good]\n    valid: { from: '1940-01-01' }\n    confidence: B\n    note: class base\n",
            encoding="utf-8",
        )
        (d / "ships" / "test.yaml").write_text(
            "id: test\nclass: tclass\nname: Test Ship\nfacts:\n"
            "  - field: protection.armor.thickness\n    value: 28\n    unit: m\n    qual: { part: barbette }\n    src: [good]\n    valid: { from: '1942-01-01' }\n    confidence: B\n    note: local coaming\n",
            encoding="utf-8",
        )
        out_bad = run(tmp)
        bad_blob = json.dumps(out_bad["errors"], ensure_ascii=False)
        (d / "ships" / "test.yaml").write_text(
            "id: test\nclass: tclass\nname: Test Ship\nfacts:\n"
            "  - field: protection.armor.thickness\n    value: 28\n    unit: m\n    qual: { part: barbette }\n    override_class: true\n    src: [good]\n    valid: { from: '1942-01-01' }\n    confidence: B\n    note: explicit override\n",
            encoding="utf-8",
        )
        out_ok = run(tmp)
        if "不足舰级基准" not in bad_blob:
            fails.append(f"× 单舰 <20% 舰级基准：期望报错，实际 {bad_blob}")
        elif out_ok["errors"] or out_ok["warnings"]:
            fails.append(f"× override_class: true + note 应放行，实际 {out_ok['errors']} {out_ok['warnings']}")
        else:
            print("√ 单舰 <20% 舰级基准拦截与 override_class 放行")
            reg_cases.append(1)
    finally:
        shutil.rmtree(tmp, ignore_errors=True)

    # 14. 单舰装甲偏离 20%..50% 舰级基准且缺 note 报警告，补 note 后通过
    tmp = tempfile.mkdtemp()
    try:
        build(tmp, [fact()])
        d = Path(tmp)
        fp = d / "fields.yaml"
        fp.write_text(
            fp.read_text(encoding="utf-8").replace(
                "  weapon: 武器\n", "  weapon: 武器\n  protection: 防护\n"
            )
            + "  - { id: protection.armor.thickness, label: { zh: 装甲厚度, en: Armor thickness }, type: number, unit: m, group: dimensions, compare: false, better: none, qual_keys: [part], qual_values: { part: [barbette, conning_tower] } }\n",
            encoding="utf-8",
        )
        (d / "classes").mkdir()
        (d / "classes" / "tclass.yaml").write_text(
            "id: tclass\nname: Test Class\nfacts:\n"
            "  - field: protection.armor.thickness\n    value: 406\n    unit: m\n    qual: { part: conning_tower }\n    src: [good]\n    valid: { from: '1940-01-01' }\n    confidence: B\n    note: class base\n",
            encoding="utf-8",
        )
        (d / "ships" / "test.yaml").write_text(
            "id: test\nclass: tclass\nname: Test Ship\nfacts:\n"
            "  - field: protection.armor.thickness\n    value: 127\n    unit: m\n    qual: { part: conning_tower }\n    src: [good]\n    valid: { from: '1944-01-01', to: '1946-01-01' }\n    confidence: B\n",
            encoding="utf-8",
        )
        out_warn = run(tmp)
        wblob = json.dumps(out_warn["warnings"], ensure_ascii=False)
        (d / "ships" / "test.yaml").write_text(
            "id: test\nclass: tclass\nname: Test Ship\nfacts:\n"
            "  - field: protection.armor.thickness\n    value: 127\n    unit: m\n    qual: { part: conning_tower }\n    src: [good]\n    valid: { from: '1944-01-01', to: '1946-01-01' }\n    confidence: B\n    note: replaced during refit\n",
            encoding="utf-8",
        )
        out_ok = run(tmp)
        if "偏差超 2 倍" not in wblob:
            fails.append(f"× 单舰 0.2~0.5x 缺 note：期望警告，实际 {wblob}")
        elif out_ok["errors"] or out_ok["warnings"]:
            fails.append(f"× 单舰 0.2~0.5x 补 note 后应无告警，实际 {out_ok['errors']} {out_ok['warnings']}")
        else:
            print("√ 单舰 0.2~0.5x 舰级偏离警告与补 note 放行")
            reg_cases.append(1)
    finally:
        shutil.rmtree(tmp, ignore_errors=True)

    # 15. --strict 模式下中文 note 缺 note_en 必须触发 i18n 错误
    tmp = tempfile.mkdtemp()
    try:
        build(tmp, [fact(note="未翻译的中文备注")])
        out = run(tmp, extra_args=["--strict"])
        blob = json.dumps(out["errors"], ensure_ascii=False)
        if '"where": "i18n"' not in blob or "未译" not in blob:
            fails.append(f"× --strict 双语门禁：期望报 i18n 缺译错误，实际 {blob}")
        else:
            print("√ --strict 集成双语缺译门禁拦截")
            reg_cases.append(1)
    finally:
        shutil.rmtree(tmp, ignore_errors=True)

    print()
    if fails:
        print(f"自测失败 {len(fails)} 例：")
        for x in fails:
            print(" ", x)
        return 1
    print(f"自测全过（{len(CASES) + 2 + len(narr_cases) + len(extra_cases) + len(reg_cases)} 例）")
    return 0


if __name__ == "__main__":
    sys.exit(main())
