# 查哪些舰页没有武器配置区。2026-12-05 从 work/batch15-tools/ 迁入版本控制并改名。
"""查武器配置区消失的范围：哪些舰页没有 armament 段。"""
import glob
import io
import os

# 全部舰页
pages = sorted(glob.glob('dist/ships/*/index.html'))
no_arm = []
has_arm = []
for p in pages:
    sid = p.replace('\\', '/').split('/')[2]
    h = io.open(p, encoding='utf-8').read()
    (has_arm if 'id="armament"' in h else no_arm).append(sid)

print('有武器区的舰页: %d' % len(has_arm))
print('无武器区的舰页: %d -> %s' % (len(no_arm), no_arm))
