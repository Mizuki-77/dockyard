# 数据一致性对账（7 项）。2026-12-05 从 work/ 迁入版本控制。
# 数据一致性对账。
#
# 检查各层之间的引用是否闭合：
#   1. class_of 与 ships[].class 双向一致
#   2. 每个舰的切片边界是否落在 fact 的时间窗内
#   3. articles / slices / images 是否有孤儿（指向不存在的舰）
#   4. fact 的 about 引用（weapon:/mount:）是否有对应实体
#   5. 武器页的文章与图是否齐全
import glob
import io
import os
import re
import sys
from collections import defaultdict
from pathlib import Path

import yaml

REPO_ROOT = Path(__file__).resolve().parent.parent
os.chdir(REPO_ROOT)

try:
    sys.stdout.reconfigure(encoding='utf-8')
except Exception:
    pass

YAML_LOADER = getattr(yaml, 'CSafeLoader', yaml.SafeLoader)


def load(p):
    with io.open(p, encoding='utf-8') as f:
        return yaml.load(f, Loader=YAML_LOADER) or {}


def zh(v):
    if isinstance(v, dict):
        return v.get('zh') or v.get('en') or ''
    return str(v)


problems = []

# ---------------------------------------------------------------- 1. 舰级双向
ships = {}
for p in glob.glob('data/ships/*.yaml'):
    if '.bak' in p:
        continue
    d = load(p)
    ships[os.path.basename(p)[:-5]] = d

classes = {}
for p in glob.glob('data/classes/*.yaml'):
    if '.bak' in p:
        continue
    d = load(p)
    classes[os.path.basename(p)[:-5]] = d

print('=== 1. class_of 与 ship.class 双向一致 ===')
for cid, c in classes.items():
    of = c.get('class_of') or []
    for sid in of:
        if sid not in ships:
            problems.append(f'classes/{cid}.class_of 指向不存在的舰 {sid}')
            continue
        if ships[sid].get('class') != cid:
            problems.append(
                f'{sid}.class = {ships[sid].get("class")}，但 classes/{cid}.class_of 包含它')
    # 反向：有哪些舰的 class 是 cid 但没写进 class_of
    members = [s for s, d in ships.items() if d.get('class') == cid]
    for m in members:
        if m not in of:
            problems.append(f'{m}.class = {cid}，但 classes/{cid}.class_of 里没有它 [{of}]')

for sid, s in ships.items():
    cid = s.get('class')
    if cid and cid not in classes:
        problems.append(f'{sid}.class 指向不存在的舰级 {cid}')

if not problems:
    print('  ✓ 双向一致')

# ---------------------------------------------------------------- 2. 切片边界
print()
print('=== 2. 切片边界是否落在 fact 时间窗内 ===')
slice_problems = []
for p in glob.glob('data/slices/*.yaml'):
    if '.bak' in p:
        continue
    d = load(p)
    sid = d.get('ship')
    if not sid:
        slice_problems.append(f'{p}: 缺 ship 字段')
        continue
    if sid not in ships:
        slice_problems.append(f'{p}: ship={sid} 不存在')
        continue

    # 该舰所有 fact 的日期。
    # 必须与运行时 buildShipView() 的过滤口径一致，否则会大量误报：
    #   identity.*       文书日期，不进时间轴
    #   带 about 的       武器/炮位本体，说的是「那型炮何时存在」，不是本舰状态
    all_facts = (ships[sid].get('facts') or []) + \
                (classes.get(ships[sid].get('class'), {}).get('facts') or [])
    facts = [
        f for f in all_facts
        if not str(f.get('field') or '').startswith('identity.')
        and not f.get('about')
    ]
    spans = []
    for f in facts:
        v = f.get('valid') or {}
        a = str(v.get('from') or '')
        if re.match(r'^\d{4}', a):
            spans.append(a)

    seen_codes = set()
    for sl in d.get('slices') or []:
        code = sl.get('code')
        if not code:
            slice_problems.append(f'{sid}: 切片缺少 code（前端会渲染 undefined）')
        elif code in seen_codes:
            slice_problems.append(f'{sid}/{code}: 切片 code 重复')
        else:
            seen_codes.add(code)
        if not sl.get('title'):
            slice_problems.append(f'{sid}/{code}: 切片缺少 title（前端会渲染 undefined）')
        if 'label' in sl or 'summary' in sl:
            slice_problems.append(f'{sid}/{code}: 切片仍含旧键 label/summary（应改为 title/note）')
        frm = str(sl.get('from') or '')
        to = str(sl.get('to') or '')
        if not re.match(r'^\d{4}', frm):
            slice_problems.append(f'{sid}/{code}: from={frm} 不是合法日期')
        if to and not re.match(r'^\d{4}', to):
            slice_problems.append(f'{sid}/{code}: to={to} 不是合法日期')
        if to and frm and to < frm:
            slice_problems.append(f'{sid}/{code}: to({to}) 早于 from({frm})')

    # 切片是否覆盖了整段时间轴
    sl = d.get('slices') or []
    if sl:
        s0 = str(sl[0].get('from') or '')
        s1 = str(sl[-1].get('to') or '')
        if spans:
            fmin, fmax = min(spans), max(spans)
            if s0[:4] > fmin[:4]:
                slice_problems.append(
                    f'{sid}: 首个切片从 {s0} 开始，但最早 fact 在 {fmin}（前段没覆盖）')
            if s1 and s1[:4] < fmax[:4]:
                slice_problems.append(
                    f'{sid}: 末个切片到 {s1} 结束，但最晚 fact 在 {fmax}（后段没覆盖）')

for x in slice_problems:
    print(f'  ✗ {x}')
if not slice_problems:
    print('  ✓ 无问题')

# ---------------------------------------------------------------- 3. 孤儿
print()
print('=== 3. 孤儿文件（articles / slices / images）===')
orphans = []
for p in glob.glob('data/articles/*.yaml'):
    if '.bak' in p:
        continue
    d = load(p)
    sid = d.get('ship')
    if sid and sid not in ships:
        orphans.append(f'articles/{os.path.basename(p)}: ship={sid} 不存在')

for p in glob.glob('data/slices/*.yaml'):
    if '.bak' in p:
        continue
    d = load(p)
    sid = d.get('ship')
    if sid and sid not in ships:
        orphans.append(f'slices/{os.path.basename(p)}: ship={sid} 不存在')

imgs = load('data/images.yaml').get('images') or []

# 2026-11-24 加：识别 PRELOAD 预存素材。
#
# 为什么：data/images.yaml 里有几条图指向尚未入库的舰（大和/衣阿华/密苏里），
# 每条上方都写了 `# PRELOAD:` 注释，交接报告 §7.4 明确说这是刻意预留、不是脏数据。
# 但本脚本原来不认这个标记，每跑一次就报三条孤儿 —— 误报比不报更危险，
# 会训练人忽略警告（交接报告 §9.3 第 4 条）。
#
# 现在：带 PRELOAD 注释的条目视为预存，不算孤儿。
# 注意 PRELOAD 是 YAML 注释，safe_load 后拿不到，必须扫原文：
#   注释在前，subject 在后面几行，所以「见到 # PRELOAD 就记下随后第一个 subject」。
preload_subjects = set()
_pending = False
with io.open('data/images.yaml', encoding='utf-8') as _img_fp:
    for _line in _img_fp:
        if '# PRELOAD' in _line or ('PRELOAD' in _line and _line.strip().startswith('#')):
            _pending = True
            continue
        if _pending and _line.strip().startswith('subject:'):
            preload_subjects.add(_line.split(':', 1)[1].strip())
            _pending = False

subjects = defaultdict(int)
for im in imgs:
    s = str(im.get('subject') or '')
    subjects[s] += 1

for s in subjects:
    if s.startswith('ship:'):
        sid = s[5:]
        if sid not in ships:
            if s in preload_subjects:
                continue  # 已声明的预存素材，不是孤儿
            orphans.append(f'images.yaml: subject={s} 但该舰不存在')
    elif s.startswith('weapon:'):
        pass  # 下文待 weapon_ids 收集后核验
    elif s.startswith('commander:'):
        cid = s[10:]
        if not os.path.exists(f'data/commanders/{cid}.yaml'):
            orphans.append(f'images.yaml: subject={s} 但该指挥官不存在')
    elif s.startswith('battle:'):
        bid = s[7:]
        if not os.path.exists(f'data/battles/{bid}.yaml'):
            orphans.append(f'images.yaml: subject={s} 但该战役不存在')
    elif s.startswith('operation:'):
        oid = s[10:]
        if not os.path.exists(f'data/operations/{oid}.yaml'):
            orphans.append(f'images.yaml: subject={s} 但该行动不存在')

for x in orphans:
    print(f'  ✗ {x}')
if not orphans:
    print('  ✓ 无孤儿')

# ---------------------------------------------------------------- 4. about 引用
print()
print('=== 4. fact 的 about 引用是否有对应实体 ===')
about_problems = []
weapon_ids = set()
mount_ids = set()
for p in glob.glob('data/classes/*.yaml') + glob.glob('data/ships/*.yaml'):
    if '.bak' in p:
        continue
    d = load(p)
    for f in d.get('facts') or []:
        a = str(f.get('about') or '')
        if a.startswith('weapon:'):
            weapon_ids.add(a[7:])
        elif a.startswith('mount:'):
            mount_ids.add(a[6:])

# 武器 id 必须有对应的 article 或至少能生成页面（页面靠 fact 生成，所以都有）
no_article = []
for w in sorted(weapon_ids):
    if not os.path.exists(f'data/weapon-articles/{w}.yaml'):
        no_article.append(w)
print(f'  武器实体 {len(weapon_ids)} 个，其中无正文 {len(no_article)} 个')
if no_article:
    print(f'     {no_article}')

# 反过来：有正文但没实体
orphan_articles = []
for p in glob.glob('data/weapon-articles/*.yaml'):
    wid = os.path.basename(p)[:-5]
    if wid not in weapon_ids:
        orphan_articles.append(wid)
print(f'  武器正文 {len(glob.glob("data/weapon-articles/*.yaml"))} 篇，无实体指向 {len(orphan_articles)} 篇')
if orphan_articles:
    for x in orphan_articles:
        print(f'     ✗ {x}')
        problems.append(f'weapon-articles/{x}.yaml 没有任何 fact 指向它')

weapon_orphans = []
for s in subjects:
    if s.startswith('weapon:'):
        wid = s[7:]
        if wid not in weapon_ids and s not in preload_subjects:
            msg = f'images.yaml: subject={s} 但该武器实体不存在'
            orphans.append(msg)
            weapon_orphans.append(msg)
if weapon_orphans:
    for x in weapon_orphans:
        print(f'     ✗ {x}')

# ---------------------------------------------------------------- 5. 图片覆盖
print()
print('=== 5. 武器/战役的图覆盖 ===')
no_wimg = []
for w in sorted(weapon_ids):
    if subjects.get(f'weapon:{w}', 0) == 0:
        no_wimg.append(w)
print(f'  武器无图: {len(no_wimg)} / {len(weapon_ids)}')
if no_wimg:
    print(f'     {no_wimg[:15]}{"..." if len(no_wimg) > 15 else ""}')

# ---------------------------------------------------------------- 6. 图片日期格式
#
# 2026-12-01 加。为什么：images.yaml 里曾有 21 条 date 写成
# `1930s` / `unknown` / `post-war`。src/lib/data.ts 的 dateSpan() 只认
# YYYY / YYYY-MM / YYYY-MM-DD，解析不了直接返回 null，
# 于是那些图**永远无法被时间轴匹配**，而且任何校验都不报错。
# 这是交接报告 §3.1「武器配置区不报错就消失」的同一类坑。
print()
print('=== 6. images.yaml 的 date 格式 ===')
_bad_date = []
for _im in imgs:
    _v = _im.get('date')
    if _v is None:
        continue
    _s = str(_v).strip()
    if not _s:
        _bad_date.append((_im.get('id'), repr(_v)))
        continue
    if re.fullmatch(r'\d{4}(-\d{2}(-\d{2})?)?', _s):
        continue
    if re.fullmatch(r'\d{4}-\d{4}', _s):
        continue  # 区间，dateSpan 支持
    _bad_date.append((_im.get('id'), repr(_v)))
if _bad_date:
    print(f'  ✗ {len(_bad_date)} 条 date 不是可解析格式（这些图永远匹配不上切片）')
    for _i, _v in _bad_date[:10]:
        print(f'      {_i}: {_v}')
    problems.append(f'images.yaml: {len(_bad_date)} 条 date 格式非法')
else:
    print('  ✓ 全部可解析')

# ---------------------------------------------------- 7. 同图多挂（同类实体）
#
# 2026-12-02 加。为什么：一张大和号舰尾 15.5 cm 炮塔的照片曾被同时挂在
# weapon:15_5cm-60-3ns（正确）与 weapon:15cm-50-t41（错误）名下 ——
# 两种炮的口径与倍径都不同，错挂会让四一式的武器页显示三年式的照片。
#
# 判据：同一 file 的多个记录，subject 前缀相同才是可疑；
# 跨类型（ship: vs weapon:）是设计允许的一图两用。
print()
print('=== 7. 同一文件被登记给多个同类实体 ===')
_byfile = {}
for _im in imgs:
    _f = _im.get('file')
    if _f:
        _byfile.setdefault(_f, []).append(_im)
_dup_same = []
for _f, _recs in _byfile.items():
    if len(_recs) < 2:
        continue
    _by_pref = defaultdict(set)
    for _r in _recs:
        _subj = str(_r.get('subject', ''))
        _by_pref[_subj.split(':')[0]].add(_subj)
    if any(len(_s) > 1 for _s in _by_pref.values()):
        _dup_same.append((_f, [(_r.get('id'), _r.get('subject')) for _r in _recs]))
if _dup_same:
    print(f'  ⚠ {len(_dup_same)} 组（需人工判断是否为错标）')
    for _f, _v in _dup_same[:8]:
        print(f'      {_f.split("/")[-1][:48]}')
        for _rid, _s in _v:
            print(f'          {_rid}  {_s}')
else:
    print('  ✓ 无')

print()
print('=' * 70)
print(f'汇总：{len(problems)} 条硬问题，{len(slice_problems)} 条切片问题，{len(orphans)} 条孤儿')
if problems or slice_problems or orphans:
    sys.exit(1)
