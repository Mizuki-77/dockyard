# 项目交接报告 · Dockyard（2026-12-29 · Phase 0 基建与画师图库上线）

> 日期：2026-12-29（Asia/Shanghai）
> 工作区：`d:\deepseek harness\website-warships`（分支 `main`）
> 关联总规划：[全站舰艇海量配图与图纸扩充总规划-2026-12-29.md](docs/全站舰艇海量配图与图纸扩充总规划-2026-12-29.md)

---

## 一、Phase 0 完成清单（全部验收通过）

1. **`work/` 历史原料安全瘦身**：
   - 清理 144 个已完结旧批次原料目录与 12 个旧 `phase*`/`__pycache__` 缓存目录。
   - `work/` 体积由 **2,109.31 MB 降至 1.06 MB**（释放约 **2.11 GB**）。
   - 完整保留 `work/img_pipeline/no_clean_photo.json`、`work/img_pipeline/common.py`、其他旧脚本、`work/img_pipeline/phase3_zero_ships.json` 与 `work/_refs/列表示意.jpg`。

2. **Git / R2 解耦与双向恢复能力**：
   - `.gitignore` 新增 `/public/img/` 忽略规则，执行 `git rm --cached -r public/img/`（**未删除本地文件、未强推改写历史**）。
   - 实测验证：本地 `public/img/` **6,446 → 6,446** 完好无损；Git 追踪 **6,446 → 0**；`data/images.yaml` 等文本台账继续由 Git 托管。
   - 升级 `scripts/sync_r2_images.py` 新增 `--pull`（支持 `--filter`、`--limit`、ETag/MD5/大小校验与同目录原子写入）。
   - 实测验证：`--check` **6,446/6,446** 全一致；`--pull --dry-run` 待下载 `0` / 跳过 `6,446`；真实拉取 3 张至 `%TEMP%` 通过 PIL 解码、幂等复跑与临时目录清理。

3. **数据模型与校验器扩展**：
   - `src/lib/types.ts` 新增 `export type ImageKind = 'plan' | 'profile' | 'detail' | 'action';` 与 `ImageRec.kind?: ImageKind`。
   - `src/lib/data.ts` 新增并导出 `resolveImageKind(im)`（零破坏推断旧数据；收紧误伤后全库准确识别 5 张真实线图：`kaga-sideview-ijn`、`hosho-15`、`yamato-33-plans`、`isuzu-03`、`vincenzo-gioberti-02-profile`，排除误标 `dante-alighieri-02` 与 `trafalgar-s107-01-side-profile`），并在 `isWholeShipShot()` 显式排除 `plan`。
   - `scripts/validate.py` 新增 `kind` 合法枚举值校验。

4. **画师级单舰图集与原生缩放灯箱（`src/views/ShipDetailView.astro`）**：
   - 中英双语动态分类筛选芯片（仅在存在 ≥2 个非空分类时展示）。
   - 首屏折叠分页（默认展示 12 张，底部「展开更多」每次展开 12 张）。
   - `plan` 线图专享宽幅跨两列布局（桌面端 `span 2`，移动端自动单列），浅/深色主题均保留柔和浅灰图纸底板 + `object-fit: contain` 不裁切舰艏舰尾。
   - 基于原生 `<dialog closedby="any">` 的高清缩放灯箱（遵循 Modern Web Guidance，无冗余 ARIA/focus trap/root 锁滚动，含 Safari light-dismiss 回退、`← / →` 翻页、`1:1 / +/- / 0` 缩放、拖拽平移与总图点击放大）。
   - 严格保留 `<section id="armament">`、`<script define:vars={{ payload, tlUi }}>` 与 `.gallery__title`/`.gallery__credit` 契约。

5. **`work/img_pipeline/` 四件套、全库 `pHash` 索引与 1,500 舰排队状态机**：
   - `work/img_pipeline/discover_rich.py`：numpy 64-bit DCT `pHash` + `dHash`、`--build-phash-index`、多源发现与严格 Tier A/B 过滤（硬拦截 Shipbucket、商业扫描图、fair use、非自由与 AI 图）。
   - `work/img_pipeline/sheet_review.py`：16 格（4×4）编号 contact sheet 拼图、`single_review`/`dual_blind_review` 分流与 `--merge-verdicts` 裁决合并。
   - `work/img_pipeline/ingest_batch.py`：差异化 WebP 编码（实拍长边 ≤1600 px q82，线图长边 ≤2400 px q90）、纯 CRLF 安全追加 `data/images.yaml`、增量更新 `pHash` 与 `--mark-capped` 封顶登记。
   - `work/img_pipeline/progress_board.py`：生成 `queue_state.json` 与 `progress_board.md`。
   - 实测产出：
     - `work/img_pipeline/phash_index.json`：**6,446/6,446** 本地文件全覆盖（0 missing, 0 failed, 10.1s）。
     - `work/img_pipeline/queue_state.json`：**1,500 艘**完整分层：
       - **S 级**：**135 艘**（现 1,450 图，目标 25 + ≥2 线图，缺口 **+1,977**）
       - **A 级**：**373 艘**（现 1,554 图，目标 12 + ≥1 线图，缺口 **+2,942**）
       - **B 级**：**748 艘**（现 2,089 图，目标 5，缺口 **+1,864**）
       - **C 级**：**244 艘**（现 155 图，冲 5 / 允许 `capped`，缺口 **+1,067**）

---

## 二、门禁与线上状态（2026-12-29 实测）

- **线上正式站**：<https://dockyard.top>
- **Workers Version ID**：`e824b8b7-13fd-4db0-a814-4d2caabff4ac`（上传 3,002 个更新静态资产）
- **线上冒烟**：`node scripts/smoke.mjs --url https://dockyard.top` **37/37 全绿**（注：首次部署落完即跑因边缘缓存传播瞬态返回空 MIME，复探确认 `Content-Type: text/css` `CF-Cache-Status: HIT` 后复跑 37/37 通过）
- **本地全量门禁**：`node scripts/check_all.mjs` **10/10 PASS**（208.7s）
  - 换行符：`6,746` 个文件全部合规（`data/images.yaml` 纯 CRLF，其余纯 LF）
  - 英文成品漏汉门禁：`3,319` 页，**未授权汉字 0 处**，受监控引用/署名 **812 / 812**
  - 本地 smoke：**37/37 PASS**
- **图片完整性体检**：`check_image_integrity.py` 退出码 0（0 缺失 / 0 孤儿 / 0 损坏 / 0 尺寸不符 / 0 主图冲突；2 组历史同文件跨 ID 记录保持未动）
- **静态资产配额**：**6,879 / 20,000（34.4%，余 13,121）**
- **R2 图床**：<https://img.dockyard.top>（**6,446 / 6,446** 同步，约 **1.42 GB / 10 GB** 免费层）
- **Playwright 专项核验**：`21/21` 全绿（覆盖桌面 `1440×900` + 移动 `390×844`、ZH + EN、浅色 + 深色、`yamato` / `hosho` / `kaga` 分类筛选、12 张折叠展开、`plan` 浅灰底板 `object-fit: contain`、原生 `<dialog closedby="any">` 缩放/翻页/light-dismiss/Esc、零控制台错误）
- **受保护文件**：`astro.config.mjs`、`wrangler.toml`、`work/`、`.env.r2` 保持原样未暂存。
- **后台进程**：无残留。

---

## 三、Phase 1A 下一轮启动目标（S 级 · 美国主力明星舰）

- `queue_state.json` 中 `phase=1A` 共 **32 艘**美国主力明星舰（优先收割 USN `Booklet of General Plans` / NARA / NHHC 高清实拍与细节，目标每舰冲 **25 张 + ≥2 张合法线图**）：
  - `enterprise-cvn65` (1)、`bunker-hill` (6)、`north-carolina` (6)、`south-dakota` (6)、`washington` (6)
  - `lexington-cv2` (7)、`saratoga` (7)、`intrepid` (8)、`maryland` (8)、`tennessee` (8)、`west-virginia` (8)
  - `california` (9)、`essex` (9)、`franklin` (9)、`mississippi` (9)、`lexington` (10)、`pennsylvania` (10)
  - `new-orleans` (11)、`new-york` (11)、`ranger` (11)、`iowa` (12)、`portland` (12)
  - `hornet` (14)、`missouri` (14)、`san-francisco` (14)、`indianapolis` (17)、`new-jersey` (17)、`salt-lake-city` (17)
  - `wisconsin` (19)、`minneapolis` (21)、`yorktown` (21)、`enterprise` (25, `needs_plan`)
- 单对话建议控量：**16 艘 / 子批** 或 **净增 300–450 张过审 WebP**（如 Phase 1A 分 `1A-1` 和 `1A-2` 两步），所有 contact sheet 盲审交只读 `research` 子代理回传 JSON 裁决表。

---

## 四、下次开场话术

```text
先读 项目交接-Dockyard-2026-12-29-Phase0基建与画师图库上线.md 和 docs/全站舰艇海量配图与图纸扩充总规划-2026-12-29.md。
Phase 0 已全部上线并通过验收（https://dockyard.top，Workers Version e824b8b7-13fd-4db0-a814-4d2caabff4ac，10/10 门禁与线上 37/37 smoke 全绿，public/img/ 已与 Git 解耦并转 R2 权威库 6,446/6,446，work/ 已瘦身至 1.06 MB，pHash 索引与 1,500 舰排队状态机已就绪；astro.config.mjs、wrangler.toml、work/、.env.r2 保持未动）。
本轮正式启动 **Phase 1A（S 级 · 美国主力明星舰，32 艘）**：
1. 先用 work/img_pipeline/discover_rich.py --from-queue --phase 1A 按缺口优先拉取首批（建议 10–16 艘，重点收割 USN Booklet of General Plans / NARA / NHHC 合法 Tier A/B 线图与高清细节，新图统一 WebP 压缩）；
2. 用 sheet_review.py 拼 16 格 contact sheet，派只读 research 子代理做单路/双路盲审（主会话严禁批量直读图片），合并裁决后用 ingest_batch.py 入库并更新 pHash 与进度看板；
3. 收尾跑通 check_image_integrity.py、validate.py --strict、check_line_endings.py（data/images.yaml 纯 CRLF，其余纯 LF）、sync_r2_images.py --proxy http://127.0.0.1:10808，仅提交轻量台账并普通 git push origin main，记录下轮待续清单。
```
