# 项目交接 · Dockyard（2026-12-24 · 全站补图 Phase 0–3 完结与 P4 交接）

> 在线站点：<https://dockyard.top>
> GitHub 仓库：<https://github.com/Mizuki-77/dockyard>
> 线上运行 Workers Version ID：**`234a1caa-d39d-4679-a01a-01e610d51633`**（部署提交 **`6bcac3a`**）
> 基准起点：千舰里程碑完结提交 `733fd4a`（线上 Workers 版本 `bfad1124-ff01-46d1-b553-b208928901e0`，部署提交 `043b248`）
> 主方案与台账：`docs/全站补图与影像治理大方案-2026-12-24.md`
> 推送状态：**已全量推送同步 `origin/main`**（涵盖 `5d653ab..6bcac3a` 全部 Phase 0–3 提交及本交接报告提交）

---

## 一、五维覆盖与影像资产终局快照（实测）

| 维度 | 基准起点（`733fd4a`） | Phase 0–3 完结（`6bcac3a`） | 变化 |
|---|---:|---:|---|
| 海战与行动 | 43 / 60（71.7%） | **60 / 60（100%）** | **+17 场 / +42 图**（消灭唯一 0 图行动 `great-patriotic-naval-1941-1944` 与 `last-battle`） |
| 指挥官肖像 | 144 / 172（83.7%） | **160 / 172（93.0%）** | **+16 人 / +16 图**（12 人诚实留白） |
| 武器与装备 | 253 / 333（76.0%） | **312 / 333（93.7%）** | **+59 型 / +80 新图** + 4 型纠错/低清升级（21 型诚实留白） |
| 单舰覆盖 | 922 / 1,000（92.2%） | **946 / 1,000（94.6%）** | **+24 艘 / +31 图**（54 艘诚实留白） |
| 整级空白舰级 | 24 / 435 | **11 / 435** | **-13 级** |
| 时间轴空切片 | 293 / 2,939（10.0%） | **247 / 2,939（8.4%）** | **-46 片**（有缺片舰 209 → 181） |
| `data/images.yaml` 台账 | 5,134 条（A 4,836 / B 298） | **5,302 条**（A **4,985** / B **317**） | **+168 条净增**（纯 CRLF 无损） |
| 本地影像磁盘 | 5,133 文件 / 1,095.1 MB（分裂于 `public/img/` 与 `public/images/`） | **5,301 文件 / 1,123.4 MB**（100% 统一在 `public/img/`） | **+168 文件 / +28.3 MB**（`public/images/` 已清除，含 1 组 `yamato-03-main-gun-turret.jpg` 跨实体复用） |
| 静态页与 `dist/` 体量 | 2,022 静态页 | **2,022 静态页**（Workers 上传实测 `dist/` **10,007** 文件） | 距 Workers 20,000 上限余 ~9,993 |

---

## 二、分阶段提交与部署台账（Phase 0 – Phase 3）

| 阶段 | 内容摘要 | Git Commit | Workers Version ID |
|---|---|---|---|
| **Phase 0 · 基建纠偏** | 放开 `isWholeShipShot()` 解锁 1,018 张整舰照（空片 293→280）；迁 41 图回 `public/img/ships/` 并删 `public/images/`；修 63 条缺前导 `/` 路径、补 18 尺寸 / 15 `source_url` / 28 `date`；4 舰库内换优主图（`alfredo-oriani`、`ilmarinen`、`shropshire`、`u-99`）；升级 `check_image_integrity.py` 护栏（8+9 项） | `5d653ab` | — |
| **Phase 1 · 海战与指挥官清零** | 补齐 17 场零图海战（+42 图，60/60 达成）与 16 名指挥官肖像（+16 图，160/172，含 `waralbum.ru` 补齐 `alexander-marinesko`、`karl-topp`、`vladimir-tributs`，后二者 `group_shot=true`） | `fa96d4d` | `967b037d-96d6-4acb-9dd3-01eb677e7963` |
| **Phase 2A · W1+W2 高/中频武器** | 攻克 27/39 型无图武器（+38 图）；回退 `12in-45-t41`（三笠复刻炮为 12"/40 且与旧 `36cm-45-t41` 撞图）；清除 `wpn-10_5cm-sk-l45-01` LOC 占位年份 `1900` | `76bbe2c` | — |
| **Phase 2B+2C · W3 单舰武器/复搜/升级** | 攻克 31/41 型 W3 + 复搜救回 `8_8cm-sk-c31` = 32 型 +42 新图；替换升级 4 型（`36cm-45-t41` 纠错换金刚 1500px×2、`15_5cm-60-3ns`→最上 1500px、`15cm-50-t41`→阿贺野 1500px、`a5m4`→赤城九六舰战 1500px） | `36f15e8` | `f6bc4def-fd4f-47a6-a31f-206b999fb424` |
| **Phase 3 · 78 零图舰攻坚（S1–S4）** | 攻克 **24 / 78** 艘（+31 图）：Commons/多语维基 18 艘（21 图，含 `enrico-tazzoli`、`i-52`）+ `kchf.ru` 1 艘（`bodry`）+ `navsource.narod.ru` 5 艘（9 图：`imperatritsa-ekaterina-velikaya`×3、`kalinin`×2、`slavny`×2、`storozhevoy`、`tbilisi`）；零图舰 78→54、空白舰级 24→11 | `6bcac3a` | `234a1caa-d39d-4679-a01a-01e610d51633` |

---

## 三、多渠道图源经验、本地工具链与诚实留白台账

### 1. 本地未跟踪流水线（`work/img_pipeline/`，新会话可直接复用）
- `common.py`：代理（`http://127.0.0.1:10808`）、多语维基 + Commons 候选发现、3×3 盲审 contact sheet、`save_processed_jpg`、CRLF 无损 `append_images_yaml`。
- `no_clean_photo.json`：诚实留白冷却表，共 **87 项**（`commander`: **12**、`weapon`: **21**、`ship`: **54**）。
- 剩余 **11 个整级空白舰级**：`admiralty-m-class`、`aleksandr-sibiryakov`、`la-melpomene`、`marne`、`orion-hsk`、`ro-100`、`type-1935`、`type-viia`、`type-xxiii`、`uragan`、`x-class-sub`。

### 2. 多源规范与避坑
- **`navsource.narod.ru`**：经静态代理 `http://127.0.0.1:10808` 稳定可用；`01`–`06`/`08`/`09.html` 为 **UTF-8**（`07.html` 为 KOI8-R）；务必校验 `<td class="section">` 与图注，防战后同名舰撞车（如 Project 56/30-bis 冒充二战 7/7U 型），并检查单舰页全部 `NNN.jpg`（常有前两张特写、后几张高清整舰）。
- **`kchf.ru`**：编码 `windows-1251`；将缩略图 `*_01min.jpg` 去掉 `min` 可取原尺寸图（如 `bodriy_01.jpg` 720×540）。
- **`waralbum.ru`**：Phase 1 补图有效，Phase 3 偶发超时；务必核验帖子 `<title>` 防空搜索侧边栏污染。
- **`german-navy.de`**：`assets/z*.jpg`（如 Z23/Z25/Z35）存在桌面比例船模摆拍，已由双盲审拦截淘汰。
- **`uboat.net`**：对 `DockyardArchive/1.0` UA 返回 HTTP 403，按规范未绕过；Phase 4 如需复核 U 艇/德驱可在稳态代理或浏览器侧合规低频检查。

### 3. 稀缺孤照品控说明
- Phase 3 收录的 6 艘历史稀缺孤照宽度 `<600px`：`galatea`（450w）、`zh1`（394w）、`komet`（395w）、`opytny`（415w）、`vouga`（483w）、`enrico-tazzoli`（533w）。均按规范未做人工放大并在 `note` 标注，列入 Phase 4C 升级候选。

---

## 四、终局校验与 Check 9 健康看板

- `scripts/validate.py --strict`：`0 错误 / 0 警告`
- `scripts/audit_data.py`：`0 / 0 / 0`（`武器无图: 21 / 333`）
- `scripts/check_image_integrity.py`：退出码 `0`，阻断项 Checks 1 / 3 / 4 / 5 / 6 / 7 / 8 全为 `0`
- **Check 9 健康看板**：`缺 source_url: 0`（基准 15→0）、`ship 缺 date: 112`（基准 140→112）、`ship 低清主图 (<600w): 17`、`ship 竖/方构图主图 (h>=0.95w): 4`、`单文件 >1MB: 13`
- `scripts/selftest.py`：`41 / 41` 通过
- `npx.cmd astro check`：`0 errors / 0 warnings / 0 hints`
- `npx.cmd astro build`：`2022 page(s) built`；`dist/` 关键页抽检通过（`/weapons/36cm-45-t41/`、`/weapons/12in-50-mk11/`、`/ships/varyag/`、`/ships/slavny/`、`/ships/kalinin/`）
- 行尾不变量：`data/images.yaml` 纯 CRLF（`bareLF=0, bareCR=0, PRELOAD=1`），`data/sources.yaml` 纯 LF（`CR=0`）

---

## 五、Phase 4 专项执行范围与红线约束

### 1. 推荐推进顺序
- **Phase 4A**：63 艘一战仅 1 图主力/巡洋舰增厚至 3–4 图/舰（日德兰双方主力与名舰优先）。
- **Phase 4B**：18 艘二战单图主力/巡洋/航母 + 34 艘参战 ≥3 场薄舰（≤2 图）+ 高缺片/撞片舰按缺口年份定向补拍（优先 `mutsu`、`z14-friedrich-ihn`、`sendai`、`sheffield`、`dorsetshire`、`cossack`、`maori`、`piorun`、`fiji` 等；完整名单见主方案 §3.4）。
- **Phase 4C**：17 艘 `<600px` 低清主图与 4 艘竖/方构图主图升级、`112` 条 `ship 缺 date` 补齐、`13` 张 `>1MB` 大图瘦身、剩余低清指挥官（12 人）/低清海战图（15 张）与 9 条存疑旧图复核；余力可低频复试剩余 54 艘零图舰（优先 11 个空白舰级）。

### 2. 红线约束
- **严禁改动、回退或暂存**：`astro.config.mjs`、`wrangler.toml`、未追踪目录 `work/`。
- **多源与双盲审**：不限官网/Commons，按主方案标准广搜合规图源；每批经双路 2/2 独立只读 `research` 子代理盲审（主会话不批量读图），严禁收入商业水印/Editorial/禁转载 C 档图。
- **行尾与环境**：保持 `data/images.yaml` 纯 CRLF、`data/sources.yaml` 纯 LF；git 用 `C:\Program Files\Git\cmd\git.exe`，Python 脚本前缀 `$env:PYTHONIOENCODING='utf-8'`。

---

## 六、下次开场话术（直接复制即可开 Phase 4）

> 先读 `项目交接-Dockyard-2026-12-24-全站补图Phase0至3完结.md` 和 `docs/全站补图与影像治理大方案-2026-12-24.md`。Phase 0–3 已全部完结上线并同步 `origin/main`（Workers 版本 `234a1caa-d39d-4679-a01a-01e610d51633`，部署提交 `6bcac3a`）：海战 60/60、指挥官 160/172、武器 312/333、单舰 946/1000、空白舰级 24→11、空切片 293→247、`data/images.yaml` 5,302 条（纯 CRLF）。本对话专做 **Phase 4**（4A 一战单图大舰增厚 → 4B 二战单图/战功薄舰与空片/撞片补拍 → 4C 低清/竖构图/缺日期/大图治理），可复用 `work/img_pipeline/` 与 `no_clean_photo.json`（87 项诚实留白）。先从 4A 启动。
