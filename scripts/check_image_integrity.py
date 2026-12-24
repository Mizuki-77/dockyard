# 图片台账五项体检。2026-12-05 从 work/ 迁入版本控制。
"""数据完整性体检：查那些不会报错但会静默坏事的情况。

1. images.yaml 里的 file 路径，磁盘上是否真存在
2. 同一张图（file 相同）是否被登记了两次
3. 同一个 subject 下是否有多个 primary（主图冲突）
4. 图片宽高与磁盘实际是否一致（上一轮补元数据时可能抄源图）
5. 武器/战役/指挥官图片的 subject 是否都指向存在的实体

这类问题 validate.py 不查，但会直接影响页面。
"""
import collections
import glob
import os
import sys
from pathlib import Path

import yaml

REPO_ROOT = Path(__file__).resolve().parent.parent
os.chdir(REPO_ROOT)

try:
    sys.stdout.reconfigure(encoding='utf-8')
except Exception:
    pass

YAML_LOADER = getattr(yaml, 'CSafeLoader', yaml.SafeLoader)
with open('data/images.yaml', encoding='utf-8') as _f:
    d = yaml.load(_f, Loader=YAML_LOADER)
imgs = d['images']
print(f'图记录 {len(imgs)}\n')

# 0. 重复 id 检查
id_counts = collections.Counter(i.get('id') for i in imgs if i.get('id'))
dup_ids = [k for k, v in id_counts.items() if v > 1]
if dup_ids:
    print(f'=== 0. 重复图片 id（{len(dup_ids)} 个）===')
    for x in dup_ids[:20]:
        print('  ', x)

# 1. 文件是否存在
missing = []
for i in imgs:
    f = i.get('file')
    if not f:
        continue
    p = os.path.join('public', f.lstrip('/'))
    if not os.path.exists(p):
        missing.append((i.get('id', '?'), f))
print(f'=== 1. 文件不存在（{len(missing)} 条）===')
for x in missing[:20]:
    print('  ', x[0], '->', x[1])

# 2. 同文件重复登记
byfile = collections.defaultdict(list)
for i in imgs:
    f = i.get('file')
    if f:
        byfile[f].append(i.get('id', '?'))
dups = {k: v for k, v in byfile.items() if len(v) > 1}
print(f'\n=== 2. 同一文件被登记多次（{len(dups)} 组）===')
for k, v in list(dups.items())[:15]:
    print(f'  {k.split("/")[-1][:52]:<54} {v}')

# 3. 同 subject 多个 primary
byprim = collections.defaultdict(list)
for i in imgs:
    if i.get('primary'):
        byprim[str(i.get('subject'))].append(i.get('id', '?'))
mult = {k: v for k, v in byprim.items() if len(v) > 1}
print(f'\n=== 3. 同一 subject 多个 primary（{len(mult)} 组）===')
for k, v in mult.items():
    print(f'  {k}: {v}')

# 4. 宽高与磁盘实测 & 6. 损坏/非图片文件
from PIL import Image

mismatch = []
missing_dim = []
corrupt = []
big_files = []
for i in imgs:
    f = i.get('file')
    if not f:
        continue
    p = os.path.join('public', f.lstrip('/'))
    if not os.path.exists(p):
        continue
    try:
        sz = os.path.getsize(p)
        if sz > 1024 * 1024:
            big_files.append((i.get('id', '?'), f, round(sz / 1048576, 2)))
        with Image.open(p) as im:
            w, h = im.size
            im.verify()
    except Exception as e:
        corrupt.append((i.get('id', '?'), f, str(e)))
        continue
    rw, rh = i.get('width'), i.get('height')
    if not rw or not rh:
        missing_dim.append((i['id'], w, h))
    elif rw != w or rh != h:
        mismatch.append((i['id'], rw, rh, w, h))
print(f'\n=== 4. width/height 与磁盘不符（{len(mismatch)} 条） / 缺失（{len(missing_dim)} 条）===')
for x in mismatch[:15]:
    print(f'  {x[0][:44]:<46} 登记 {x[1]}x{x[2]}  实际 {x[3]}x{x[4]}')
for x in missing_dim[:15]:
    print(f'  [缺尺寸] {x[0][:44]:<46} 实际 {x[1]}x{x[2]}')

# 5. subject 指向的实体是否存在（含 ship / commander / weapon / battle / operation）
ships = {os.path.basename(p)[:-5] for p in os.listdir('data/ships') if p.endswith('.yaml')}
commanders = (
    {os.path.basename(p)[:-5] for p in os.listdir('data/commanders') if p.endswith('.yaml')}
    if os.path.isdir('data/commanders') else set()
)
battles = (
    {os.path.basename(p)[:-5] for p in os.listdir('data/battles') if p.endswith('.yaml')}
    if os.path.isdir('data/battles') else set()
)
operations = (
    {os.path.basename(p)[:-5] for p in os.listdir('data/operations') if p.endswith('.yaml')}
    if os.path.isdir('data/operations') else set()
)
weapons = set()
for _p in glob.glob('data/classes/*.yaml') + glob.glob('data/ships/*.yaml'):
    with open(_p, encoding='utf-8') as _fp:
        _doc = yaml.load(_fp, Loader=YAML_LOADER) or {}
    for _fact in _doc.get('facts') or []:
        _ab = str(_fact.get('about') or '')
        if _ab.startswith('weapon:'):
            weapons.add(_ab[7:])
bad_subj = []
for i in imgs:
    s = str(i.get('subject') or '')
    if s.startswith('ship:') and s[5:] not in ships:
        bad_subj.append((i['id'], s))
    elif s.startswith('commander:') and s[10:] not in commanders:
        bad_subj.append((i['id'], s))
    elif s.startswith('weapon:') and s[7:] not in weapons:
        bad_subj.append((i['id'], s))
    elif s.startswith('battle:') and s[7:] not in battles:
        bad_subj.append((i['id'], s))
    elif s.startswith('operation:') and s[10:] not in operations:
        bad_subj.append((i['id'], s))
print(f'\n=== 5. subject 指向不存在的实体（{len(bad_subj)} 条）===')
for x in bad_subj[:10]:
    print('  ', x)

print(f'\n=== 6. 损坏/非图片文件（{len(corrupt)} 条）===')
for x in corrupt[:20]:
    print('  ', x[0], '->', x[1], '|', x[2][:80])

# 7. public/img/ 下未被 images.yaml 引用的孤儿文件 & public/images/ 禁止目录分裂
cataloged = {
    os.path.normpath(i['file'].lstrip('/')).replace('\\', '/')
    for i in imgs
    if i.get('file')
}
disk_orphans = []
img_root = REPO_ROOT / 'public' / 'img'
if img_root.is_dir():
    for dp, _, fns in os.walk(img_root):
        for fn in fns:
            rel = os.path.relpath(os.path.join(dp, fn), REPO_ROOT / 'public').replace('\\', '/')
            if rel not in cataloged:
                disk_orphans.append(rel)
split_dir_files = []
images_root = REPO_ROOT / 'public' / 'images'
if images_root.is_dir():
    for dp, _, fns in os.walk(images_root):
        for fn in fns:
            rel = os.path.relpath(os.path.join(dp, fn), REPO_ROOT / 'public').replace('\\', '/')
            split_dir_files.append(rel)
print(f'\n=== 7. 磁盘孤儿图片（{len(disk_orphans)} 条）/ public/images 分裂残留（{len(split_dir_files)} 条）===')
for x in disk_orphans[:20]:
    print('  ', x)
for x in split_dir_files[:20]:
    print('  [禁止目录分裂]', x)

# 8. 硬性检查：所有本地 file 路径必须统一位于 /img/
bad_prefix = [
    (i.get('id', '?'), i.get('file'))
    for i in imgs
    if i.get('file') and not str(i.get('file')).startswith('/img/')
]
print(f'\n=== 8. 非 /img/ 前缀路径（{len(bad_prefix)} 条）===')
for x in bad_prefix[:20]:
    print('  ', x[0], '->', x[1])

# 9. 信息性健康看板（非阻断，供 Phase 1–4 跟踪）
no_source_url = [i.get('id', '?') for i in imgs if not i.get('source_url')]
ship_no_date = [
    i.get('id', '?')
    for i in imgs
    if str(i.get('subject') or '').startswith('ship:') and not i.get('date')
]
ship_by_subj = collections.defaultdict(list)
for i in imgs:
    s = str(i.get('subject') or '')
    if s.startswith('ship:'):
        ship_by_subj[s].append(i)
low_res_prim = []
portrait_prim = []
for s, lst in ship_by_subj.items():
    prim = next((x for x in lst if x.get('primary') and x.get('file')), lst[0])
    pw, ph = prim.get('width') or 0, prim.get('height') or 0
    if pw and pw < 600:
        low_res_prim.append((s, prim.get('id'), f'{pw}x{ph}'))
    if pw and ph and ph >= pw * 0.95:
        portrait_prim.append((s, prim.get('id'), f'{pw}x{ph}'))
print('\n=== 9. 影像健康看板（信息性提醒，不阻断退出码）===')
print(f'  缺 source_url: {len(no_source_url)}')
print(f'  ship 缺 date: {len(ship_no_date)}')
print(f'  ship 低清主图 (<600w): {len(low_res_prim)}')
print(f'  ship 竖/方构图主图 (h>=0.95w): {len(portrait_prim)}')
print(f'  单文件 >1MB: {len(big_files)}')

if dup_ids or missing or mult or mismatch or missing_dim or bad_subj or corrupt or disk_orphans or split_dir_files or bad_prefix:
    sys.exit(1)
