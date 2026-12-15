# Dockyard（船坞）· 会话交接报告（2026-12-15 方案 C 二战潜艇专题全线完结）

> 覆盖周期：2026-12-14 至 2026-12-15（`98ab49a` 之后至 `a255152`，**二战潜艇专题 · 方案 C 广度大满贯 Batch 0–10 共 11 个节点 100% 勾选完结，0 项未完**）· 工作区：`D:\deepseek harness\website-warships`  
> 常驻架构、红线、数据模型与命令手册仍以 [项目交接-Dockyard-完整报告-2026-12-05.md](./项目交接-Dockyard-完整报告-2026-12-05.md) 与 [项目交接-Dockyard-2026-12-14-方案C中小海军全线完结.md](./项目交接-Dockyard-2026-12-14-方案C中小海军全线完结.md) 为准；本周期分批执行清单见 [docs/二战潜艇专题扩编规划-2026-12-14.md](./docs/二战潜艇专题扩编规划-2026-12-14.md)。  
> 线上运行：`https://dockyard.top`（Cloudflare Workers Version `93f5156f-e179-436b-8cea-d0320afe6643`）· GitHub：`https://github.com/Mizuki-77/dockyard`

---

## 1. 本周期完成了什么（Batch 0–10 潜艇专题交付总账与战役闭环）

按 [docs/二战潜艇专题扩编规划-2026-12-14.md](./docs/二战潜艇专题扩编规划-2026-12-14.md) 逐批完成双路独立视觉质检、10 项全量校验、构建、提交与上线，填补全站 `submarine` 舰种空白，全站正式突破 **400 舰与 1,000 静态页** 双里程碑（新增 **10 国 47 艘传奇二战潜艇 / 33 个新舰级 / 19 型潜艇核心新武器（含双语专文与配图）/ 2 场潜艇专题新战役与 NE10m 零穿陆回放及实名争议库 / 9 位传奇潜艇名将 / 反向拆链闭环 4 场既有海战 / 167 条权威来源 / 158 张双路质检原照 / 2,664 条事实记录**，并同步刷新 `README.md` 至 409 舰最新快照）。

| 批次 | 内容摘要与战役闭环 | Git 提交 |
|---|---|---|
| **Batch 0** | 潜艇底层架构升级：新增 8 个潜艇专属注册字段（`215 → 223`），升级 `ShipTree.astro`、`compare.astro`、`src/lib/data.ts`（预登记 47 艘潜艇排序）与 `/data/ships.json` API | `7971058` |
| **Batch 1** | 德军 VII B/C 狼群核心（`type-viib`, `type-viic`；`u-47`, `u-99`, `u-96`, `u-81`, `u-331`）+ 2 武器（`g7e-t2`, `8_8cm-sk-c35`）+ 2 名将（`gunther-prien`, `otto-kretschmer`）+ **斯卡帕湾奇袭** `scapa-flow-1939`（NE10m 零穿陆回放 + 3 组实名争议） | `1e691bb` |
| **Batch 2** | 德军全谱系 II/IX/XIV/XXI/XXIII（6 新级 + `u-9`, `u-123`, `u-505`, `u-459`, `u-2540`, `u-2336`，德艇 11/11 收官）+ 2 武器（`10_5cm-sk-c32`, `g7es-t5`）+ 反链 `karl-donitz` | `f80ec73` |
| **Batch 3** | 美军太平洋狼群 I（`gato`；`albacore`, `cavalla`, `darter`, `dace`, `wahoo`）+ 3 武器（`21in-mk14`, `21in-mk18`, `3in-50-mk21`）+ 名将 `dudley-morton` + 闭环 `philippine-sea-1944` 与 `leyte-gulf` | `a4d800a` |
| **Batch 4** | 美军太平洋狼群 II（`balao`, `tench`, `narwhal`；`barb`, `archerfish`, `sealion-ii`, `tang`, `jallao`, `torsk`, `nautilus`，美艇 12/12 收官）+ 3 武器（`4in-50-us-mk9`, `5in-25-mk17`, `6in-53-mk13`）+ 2 名将（`richard-okane`, `eugene-fluckey`）+ 闭环 `midway`（美侧）与 `cape-engano` | `26320ba` |
| **Batch 5** | 日军潜艇群 I（`kaidai-via`, `type-b1`, `type-b3`；`i-168`, `i-19`, `i-26`, `i-58`）+ 3 武器（`type-95-torpedo`, `14cm-40-11ns`, `yokosuka-e14y`）+ 名将 `mochitsura-hashimoto` + 闭环 `midway`（日侧） | `cf49d93` |
| **Batch 6** | 日军潜艇群 II（`i-400`, `type-j3`；`i-400`, `i-401`, `i-8` + 跨国共级 `ro-500` 原 U-511，日艇 8/8 收官）+ 武器 `aichi-m6a1`（晴岚） | `0d376e9` |
| **Batch 7** | 英国皇家海军潜艇群（`u-class-sub`, `v-class-sub`, `t-class-sub`, `s-class-sub`, `grampus`；`upholder`, `venturer`, `trenchant`, `seraph`, `rorqual`，英艇 5/5 收官）+ 2 武器（`21in-mk8-sub`, `4in-40-mk12`）+ 名将 `malcolm-wanklyn` | `4ae61ba` |
| **Batch 8** | 法意潜艇群（`surcouf`, `redoutable`, `adua`, `marconi`；`surcouf`, `beveziers`, `scire`, `leonardo-da-vinci`）+ 2 武器（`slc-maiale`, `100mm-47-oto-sub`）+ 名将 `junio-valerio-borghese` + **亚历山大港奇袭** `alexandria-1941`（NE10m 零穿陆回放 + 3 组实名争议）+ 闭环 `dakar` | `6b141a9` |
| **Batch 9** | 苏联红海军潜艇群（`s-class-ussr`, `k-class-ussr`, `leninets`；`s-13`, `k-21`, `l-3`，苏艇 3/3 收官，全站突破 1,000 静态页）+ 武器 `100mm-51-b24` + 名将 `alexander-marinesko` | `a0a52d8` |
| **Batch 10** | 欧陆中小海军潜艇收官：波兰 `orzel`（鹰级）、荷兰 `o-19`（全球首创原装通气管）与 `k-xiv`、希腊 `papanikolis`（卡佐尼斯级）+ 12 张双路质检原照 + 同步刷新 `README.md` 至 409 舰最新快照（Workers Version `93f5156f-e179-436b-8cea-d0320afe6643`） | `a255152` |

---

## 2. 当前全站实测基线与 10 国 47 艇 / 22 国全矩阵（2026-12-15）

| 项 | 潜艇专题前（2026-12-14） | 潜艇专题完结后（2026-12-15 实测） | 净增 |
|---|---:|---:|---:|
| **全站规模** | 362 舰 / 157 级 / 236 武器（236 正文，215 有图）/ 25 战役与回放 / 6 行动 / 97 指挥官（80 有像）/ 16 争议库（38 组） | **409 舰 / 190 级 / 255 武器（255/255 正文，233/255 有图）/ 27 战役（27/27 战术回放）/ 6 行动 / 106 指挥官（88 人有像）/ 18 份专题叙事（44 组争议）** | **+47 舰（10 国潜艇）/ +33 级 / +19 武器（+18 有图）/ +2 战役与回放 / +9 指挥官（+8 有像）/ +2 争议库（+6 组）** |
| **数据资产** | 26,578 条 fact / 215 字段 / 1,667 来源 / 3,379 图（A 3,219 / B 160，696.7 MB）/ 1,651 YAML | **29,242 条 fact / 223 字段 / 1,834 来源（零 Tier E 作事实来源）/ 3,537 图（A 档 3,318 / B 档 219，`public/img/` 3,536 文件，722.6 MB）/ 1,859 YAML** | **+2,664 fact / +8 字段 / +167 来源 / +158 图 / +208 YAML** |
| **切片与正文** | 362 舰 / 1,539 切片（1,477 有图，96.0%） | **409 舰 / 1,641 切片（1,572 片实渲染有图，覆盖率 95.8%，缺片舰 44/409，Batch 10 零新增缺片）**；舰船正文 409 篇 / 武器正文 255 篇（0 孤儿） | **+102 切片（+95 有图）** |
| **静态构建** | 898 HTML 页 | **1,008 HTML 页**（`npm.cmd run check` 0 errors / 0 warnings） | **+110 页** |

### 10 国 47 艘二战潜艇完整矩阵（来源：`dist/data/ships.json`）

| 国家 | 潜艇数 | 已入库舰艇（合计 47 艇 / 33 新级） |
|---|---:|---|
| 美国（`united_states`） | **12** | `albacore`, `cavalla`, `darter`, `dace`, `wahoo`, `barb`, `archerfish`, `sealion-ii`, `tang`, `jallao`, `torsk`, `nautilus` |
| 德国（`germany`） | **11** | `u-47`, `u-99`, `u-96`, `u-81`, `u-331`, `u-9`, `u-123`, `u-505`, `u-459`, `u-2540`, `u-2336` |
| 日本（`japan`） | **8** | `i-168`, `i-19`, `i-26`, `i-58`, `i-400`, `i-401`, `i-8`, `ro-500`（跨国复用 `type-ixc`） |
| 英国（`united_kingdom`） | **5** | `upholder`, `venturer`, `trenchant`, `seraph`, `rorqual` |
| 苏联（`soviet_union`） | **3** | `s-13`, `k-21`, `l-3` |
| 法国（`france`） | **2** | `surcouf`, `beveziers` |
| 意大利（`italy`） | **2** | `scire`, `leonardo-da-vinci` |
| 荷兰（`netherlands`） | **2** | `o-19`, `k-xiv` |
| 波兰（`poland`） | **1** | `orzel` |
| 希腊（`greece`） | **1** | `papanikolis` |

### 22 国全站总舰数快照（409 艘）
- **七大主力海军（368 舰）**：美 **108** / 日 **91** / 英 **56** / 德 **36** / 法 **29** / 意 **24** / 苏 **24**。
- **十五个中小国家海军（41 舰）**：澳 **9** / 荷 **6** / 波 **4** / 中 **3** / 希 **3** / 加 **3** / 新西兰 **2** / 挪 **2** / 芬 **2** / 罗 **2** / 瑞 **1** / 西 **1** / 巴 **1** / 阿 **1** / 智 **1**。

### 10 项全量质检与线上验收（Batch 10 实测全绿）
- `scripts/validate.py --strict`：**0 错误 / 0 警告**；`scripts/selftest.py`：**38/38**；`scripts/test_operation_links.py`：**通过**；`scripts/audit_data.py`：**0 硬问题 / 0 切片问题 / 0 孤儿**。
- `scripts/check_image_integrity.py`：**3,537 条全 0 问题**，`data/images.yaml` 纯 CRLF（`LF=65,084 == CRLF=65,084, LF_ONLY=0`），`data/sources.yaml` 纯 LF（`1,834` 条，0 重号）。
- `npm.cmd run check`：**0/0**；`npm.cmd run build`：**1,008 页**；`scripts/check_armament.py`：**409/409**；`scripts/count_real_slice_gaps.py`：**44/409**（1,572/1,641，95.8%）；`scripts/check_slice_in_range.py`：**0 越界**。
- 线上验收：`https://dockyard.top`（Workers Version `93f5156f-e179-436b-8cea-d0320afe6643`）全部 Batch 10 新页、12 张新原照及 `/data/ships.json`（`409` 舰 / `47` 潜艇）/ `/data/weapons.json`（`255` 型）实测 HTTP 200。

---

## 3. 诚实留白与不可触碰红线

1. **潜艇专题诚实无图记录**：全专题 47 艘潜艇中，仅 `u-2336`、`beveziers`、`leonardo-da-vinci`、`s-13` 四艇（及名将 `alexander-marinesko`）因双路视觉质检未检出无争议历史原照（已严格剔除冷战同名舰、现代复刻模型与油画）而诚实留白；Batch 10 四艇（`orzel` ×6、`o-19` ×4、`k-xiv` ×1、`papanikolis` 比雷埃夫斯海事博物馆原装指挥塔 ×1）全部 2/2 过检，**0 新增缺片**。
2. **`data/images.yaml` 字段红线**：单条影像记录必须使用 `title: { zh, en }`（禁止写 `caption`）、`primary: true`（仅主图写）、`part` / `view` / `author` / `credit` / `license`（枚举 `pd`/`cc_by_sa`/`cc_by`）/ `license_tier` / `license_raw`，且以二进制 `'ab'` 模式纯 CRLF 追加、条目间不插空行。
3. **未提交本地配置文件红线（严禁改动或暂存）**：工作区内的 `astro.config.mjs`、`wrangler.toml` 与 `work/` 临时目录严禁修改或 `git add`；每次提交一律显式 `'C:\Program Files\Git\cmd\git.exe' add -- <exact paths>`。
4. **Windows PowerShell 5.1 代理与校验命令**：代理固定 `http://127.0.0.1:10808`；跑 `scripts/validate.py --strict` 必设 `$env:PYTHONIOENCODING='utf-8'`；后置 3 项检查（`check_armament.py` / `count_real_slice_gaps.py` / `check_slice_in_range.py`）须在 `npm run build` 完成后执行。

---

## 4. 后续可选方向与下次开场话术

后续可选方向（仅供参考，由哥哥下次拍板）：
1. **经典海战与回放专题深挖**：围绕已入库 409 舰补齐高知名度海战与 NE10m 零穿陆回放（如马耳他护航战 / 杜伊斯堡夜战、拉普拉塔河深度升级、大西洋狼群护航战 SC-7 / HX-229、瓜岛铁底湾补充战役等）。
2. **老舰缺片清零与零图武器/名将补图**：全站尚余 44 艘舰 69 个无图切片（4.2%）、22 型无图武器与 18 位无像指挥官，可按国别集中补齐。
3. **一战主力舰 / 日德兰海战专题**：扩展 `ww1` 时代主力舰队与日德兰战术回放。
4. **前端交互与体验升级**：对比器多维图表、时间轴与海战回放联动、移动端体验优化。

### 下次开场话术（直接复制）

> 先读 `项目交接-Dockyard-2026-12-15-方案C潜艇专题全线完结.md`（查完整架构、红线与命令手册再看 `项目交接-Dockyard-完整报告-2026-12-05.md`）。当前全站 **409 舰 / 190 级 / 255 武器（255/255 正文，233/255 有图）/ 27 战役（27/27 战术回放）/ 6 行动 / 106 指挥官（88 人有像）/ 18 份争议（44 组）/ 29,242 条事实 / 223 字段 / 1,834 条来源 / 3,537 图 / 1,008 静态页 / 22 国（含 10 国 47 艘二战潜艇）**，已完成方案 C 二战潜艇专题 Batch 0–10 全线收官并刷新 `README.md`（`a255152`，线上运行 Workers Version `93f5156f-e179-436b-8cea-d0320afe6643`，`https://dockyard.top`）。接下来我们准备做：[在这里填下次目标]
