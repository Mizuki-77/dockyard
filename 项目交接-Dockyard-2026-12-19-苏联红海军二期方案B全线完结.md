# Dockyard（船坞）· 会话交接报告（2026-12-19 苏联红海军二期方案 B 全线完结 · 全站 552 舰 / 苏 50 舰）

> 覆盖周期：2026-12-19（`37cfa57` / `e77dcda` 之后至 `ce2555b`，**苏联红海军二期扩编 · 方案 B「均衡主力：50 舰追平意大利」Batch 0–9 共 10 个节点 100% 勾选完结，0 项未完**）· 工作区：`D:\deepseek harness\website-warships`  
> 常驻架构、红线、数据模型与命令手册仍以 [项目交接-Dockyard-完整报告-2026-12-05.md](./项目交接-Dockyard-完整报告-2026-12-05.md) 为准；上一里程碑见 [项目交接-Dockyard-2026-12-19-法国海军二期方案C全线完结.md](./项目交接-Dockyard-2026-12-19-法国海军二期方案C全线完结.md)；本周期分批清单见 [docs/苏联红海军二期扩编规划-2026-12-19.md](./docs/苏联红海军二期扩编规划-2026-12-19.md)。  
> 线上运行：`https://dockyard.top`（Cloudflare Workers Version `1634a0ce-b62e-4504-915e-2ab4f22f767f`）· GitHub：`https://github.com/Mizuki-77/dockyard`

---

## 1. 本周期完成了什么（Batch 0–9 苏联红海军二期交付总账）

按 [docs/苏联红海军二期扩编规划-2026-12-19.md](./docs/苏联红海军二期扩编规划-2026-12-19.md) 逐批执行双路独立只读 `research` 子代理 2/2 视觉质检、全量校验、构建、显式提交并部署上线，**苏联红海军（ВМФ СССР）由 24 舰跃升至 50 舰**（追平意大利 50 舰，**全站七大主力海军全员 50+ 舰**），全站达到 **552 舰 / 258 级 / 266 武器（266/266 正文，244/266 有图）/ 36 战役（36/36 NE10m 战术回放）/ 6 行动 / 126 指挥官（107 人有像）/ 26 份争议档案（64 组）**。

核心成就：达成二战苏联驱逐领舰 **7/7 全齐**、巡洋舰 **11/11 全齐**，**首开全站 `protected_cruiser` 防护巡洋舰**（`aurora`、`komintern`）与 **`minelayer` 布雷舰**（`marti`，原沙皇游艇「标准号」），填补护卫舰 `frigate` 0 舰空白（`uragan`、`shtorm`），扩充诺维克三代与 7/7U/30/45 型驱逐舰至 15 舰，补齐六大潜艇族（11 艇全谱系闭环）；并修复跨年战役时间轴排序缺陷（`scripts/validate.py`、`src/pages/battles/[id].astro`），新增 **刻赤-费奥多西亚两栖登陆战（`kerch-feodosiya-1941`）** 与 **1943 克里米亚三舰覆没（`kharkov-raid-1943`）** 两场经典海战 + NE10m 零穿陆战术回放 + 双份实名争议库。全轮净增 **+26 苏舰 / +12 新级 / +2 新武器（`152mm-45-canet`、`102mm-60-m1911`，+2 有图）/ +2 战役与 NE10m 回放 / +2 争议库（+4 组）/ +4 名将（+4 人有像）/ +63 条权威来源（0 Tier E 事实引用）/ +70 张双路 2/2 QA 原照 / +1,159 条事实记录**。

| 批次 | 内容摘要与战役/名将闭环 | Git 提交 |
|---|---|---|
| **Batch 0** | 底层代码预备：规划落盘、`src/lib/data.ts` 预登记全部 50 苏舰与 `protected_cruiser: 2` / `minelayer: 4`、`src/pages/compare.astro` 增两舰种与 2 组预设、`src/lib/catalog.ts` 登记 2 型新主炮 | `e545bdb` |
| **Batch 1** | 列宁格勒级 6/6 收官（`minsk`, `tbilisi`；驱逐领舰 7/7 全齐）+ 首开防护巡洋舰 `pallada`/`aurora` + `152mm-45-canet` | `8f6c46a` |
| **Batch 2** | 博加特里级防护巡洋舰 `bogatyr`/`komintern`（巡洋舰 11/11 全齐）+ 全站首艘布雷舰 `marti` | `3e954f1` |
| **Batch 3** | 诺维克三代驱逐舰（`novik`/`yakov-sverdlov`, `fidonisi`/`nezamozhnik`, `leytenant-ilyin`/`valerian-kuybyshev`）+ `102mm-60-m1911` | `adf33c9` |
| **Batch 4** | 7 型愤怒级补 3 舰（`gordy`, `besposhchadny`, `sokrushitelny`） | `39d76b2` |
| **Batch 5** | 7U 型警戒级补 3 舰（`smyshleny`, `skory`, `sposobny`） | `7bc8a51` |
| **Batch 6** | 30 型 `ognevoy` + 45 型 `opytny` + 2 型护卫舰 `uragan`/`shtorm`（填补苏联 `frigate` 0 舰空白） | `4e9159e` |
| **Batch 7** | S 级 `s-56` + L 级 `l-4` + 新级 I 系列十二月党人级 `dekabrist`（`d-2`, `d-3`） | `6672073` |
| **Batch 8** | `shchuka`（`shch-307`, `shch-402`）+ `malyutka`（`m-171`, `m-172`）+ 跨年时间轴修复 + `kerch-feodosiya-1941`（NE10m 0/21,010 采样零穿陆 + 2 组争议）+ `ivan-isakov` / `sergey-gorshkov`（苏 50 舰追平意；Workers Version `fca7d287-2d6b-41f0-89f2-50f8f6a12974`） | `0ce9980` |
| **Batch 9** | `kharkov-raid-1943`（NE10m 0/6,680 1 分钟采样零穿陆零越界 + 2 组实名争议）+ `lev-vladimirsky` / `nikolay-lunin`（含 `k-21`/`shch-402` 与 `arseny-golovko` 联动、提尔皮茨鱼雷两说并列）+ 终版联动 `great-patriotic-naval-1941-1944.yaml` + 刷新 `README.md`（Workers Version `1634a0ce-b62e-4504-915e-2ab4f22f767f`） | `ce2555b` |

---

## 2. 当前全站实测基线与苏联 50 舰 / 22 国全矩阵（2026-12-19）

| 项 | 苏联二期前（2026-12-19，`37cfa57`） | 苏联二期完结后（2026-12-19 实测） | 净增 |
|---|---:|---:|---:|
| **全站规模** | 526 舰 / 246 级 / 264 武器（242 有图）/ 34 战役与回放 / 6 行动 / 122 指挥官（103 有像）/ 24 份争议（60 组） | **552 舰 / 258 级 / 266 武器（266/266 正文，244/266 有图）/ 36 战役（36/36 战术回放）/ 6 行动 / 126 指挥官（107 人有像）/ 26 份专题叙事（64 组争议）** | **+26 苏舰 / +12 级 / +2 武器（+2 有图）/ +2 战役与回放 / +4 指挥官（+4 有像）/ +2 争议库（+4 组）** |
| **数据资产** | 35,796 条 fact / 223 字段 / 2,130 来源 / 3,940 图（A 3,699 / B 241，803.9 MB）/ 2,308 YAML | **36,955 条 fact / 223 字段 / 2,193 来源（零 Tier E 作事实来源）/ 4,010 图（A 档 3,756 / B 档 254，`public/img/` 4,009 文件，821.6 MB）/ 2,410 YAML** | **+1,159 fact / +63 来源 / +70 图 / +102 YAML** |
| **切片与正文** | 523 份切片档 / 1,976 切片（1,889 有图，95.6%） | **549 份切片档 / 2,036 切片（1,921 有图，覆盖率 94.4%，69/549 有缺片）**；舰船正文 552 篇 / 武器正文 266 篇（0 孤儿） | **+26 切片档 / +60 切片（+32 有图）** |
| **静态构建** | 1,213 HTML 页 | **1,259 HTML 页**（`npm.cmd run check` 0 errors / 0 warnings） | **+46 页** |

### 苏联红海军 50 舰 8 舰种完整矩阵（来源：`dist/data/ships.json`）

| 舰种（schema 分类） | 数量 | 说明 |
|---|---:|---|
| 战列舰（`battleship`） | **3** | 甘古特级 3/3 全齐（`marat`, `oktyabrskaya-revolyutsiya`, `parizhskaya-kommuna`） |
| 现代巡洋舰（`light_cruiser`） | **9** | 基洛夫级 2 + 高尔基级 4 + 红高加索 + 斯维特兰娜级 2（注：数据层统一归入 `light_cruiser` 分类） |
| 防护巡洋舰（`protected_cruiser`） | **2** | **全站首开** `aurora`（`pallada` 级）、`komintern`（`bogatyr` 级）→ **二战苏巡 11/11 全齐** |
| 布雷舰（`minelayer`） | **1** | **全站首开** `marti`（原沙皇游艇「标准号」） |
| 驱逐领舰（`destroyer_leader`） | **7** | `tashkent` + `leningrad` 级 6/6（`moskva`, `kharkov`, `leningrad`, `minsk`, `baku`, `tbilisi`）→ **7/7 全齐** |
| 驱逐舰（`destroyer`） | **15** | 诺维克三代 3（`yakov-sverdlov`, `nezamozhnik`, `valerian-kuybyshev`）+ 7 型 5 + 7U 型 5 + 30 型 `ognevoy` + 45 型 `opytny` |
| 护卫舰（`frigate`） | **2** | 二期 2 型 `uragan`、`shtorm`（填补 0 舰空白） |
| 潜艇（`submarine`） | **11** | S 级 2（`s-13`, `s-56`）+ K 级 `k-21` + L 级 2（`l-3`, `l-4`）+ D 级 2（`d-2`, `d-3`）+ Shch 级 2（`shch-307`, `shch-402`）+ M 级 2（`m-171`, `m-172`）→ **六大潜艇族全闭环** |

### 22 国全站总舰数快照（552 艘）
- **七大主力海军（511 舰，全员 50+）**：美 **108** / 英 **96** / 日 **91** / 德 **61** / 法 **55** / 意 **50** / **苏 50（↑+26，追平意大利）**。
- **十五个中小国家海军（41 舰）**：澳 **9** / 荷 **6** / 波 **4** / 中 **3** / 希 **3** / 加 **3** / 新西兰 **2** / 挪 **2** / 芬 **2** / 罗 **2** / 瑞 **1** / 西 **1** / 巴 **1** / 阿 **1** / 智 **1**。
- **全站二战潜艇专题**：**64 艘**（覆盖 10 国：德 14 / 美 12 / **苏 11** / 日 8 / 法 7 / 英 5 / 意 3 / 荷 2 / 波 1 / 希 1）。

### Batch 9 全量质检与线上实测
- `scripts/validate.py --strict`：**通过：0 错误 / 0 警告**；`scripts/selftest.py`：**38/38**；`scripts/test_operation_links.py`：**全部通过**；`scripts/audit_data.py`：**0 硬问题 / 0 切片问题 / 0 孤儿**（武器 266/266 正文、244/266 有图）。
- `scripts/check_image_integrity.py`：**4,010 条全 0 问题**（仅存量既登记之 `yamato-03-main-gun-turret.jpg` 主炮塔共用记录）；`data/images.yaml` 纯 CRLF（`LF_ONLY=0`）；`data/sources.yaml` 纯 LF（`2,193` 条，`CRLF=0`，`TIER_E_IN_FACTS=0`）。
- 1943 克里米亚三舰覆没 NE10m 回放：`data/battle-replays/kharkov-raid-1943.yaml`（`epoch_year: 1943`, `epoch_date: '10-05'`, `ref_lat: 44.4`, `5` 条航迹含德军 `1. S-Flottille` 与 `III./StG.3`、`4` 组空袭波次、`6` 条交火、`7` 个事件，**0/6,680** 1 分钟采样零穿陆零越界）。
- `npm.cmd run check`：**0 errors / 0 warnings / 3 hints**；`npm.cmd run build`：**1,259 页**；`scripts/check_armament.py`：**552/552**；`scripts/count_real_slice_gaps.py`：**69/549**（1,921/2,036，94.4%）；`scripts/check_slice_in_range.py`：**0 越界**。
- **双路 2/2 视觉质检战果（Batch 9）**：`nikolay-lunin` 精选公有领域影室半身像（497×620，双审独立识别出 1943 年起启用的 `pogony` 肩章与第 2 枚红旗勋章，据此诚实标年 `1943` 而非原文件名 `1942`）；`lev-vladimirsky` 采纳俄国防部 CC BY 4.0 海上肖像（170×240，严拒俄文维基 Fair Use 版，诚实标注分辨率限制）；淘汰 3 张带严重黑块/刮痕或小脸逆光的卢宁候选照；`kharkov-raid-1943` 战役主图无合规未用原照，诚实留白。
- **线上验收（Workers Version `1634a0ce-b62e-4504-915e-2ab4f22f767f`）**：经代理实测首页、`/data/manifest.json`（`ships=552, classes=258, weapons=266, battles=36, operations=6, commanders=126, facts=36955, sources=2193, disputes=64`）、`/battles/kharkov-raid-1943/`、`/commanders/{lev-vladimirsky,nikolay-lunin}/`、`/operations/great-patriotic-naval-1941-1944/`、`/ships/{kharkov,besposhchadny,sposobny,k-21,shch-402}/` 与两张新肖像共 **13/13 HTTP 200** 直达。

---

## 3. 不可触碰红线（下会话继续遵守）

1. **未提交本地配置文件红线**：工作区内的 `astro.config.mjs`、`wrangler.toml` 与 `work/` 临时目录严禁修改或 `git add`；每次提交一律显式 `'C:\Program Files\Git\cmd\git.exe' add -- <exact paths>`。
2. **换行符与 Schema 红线**：`data/images.yaml` 二进制 `'ab'` 纯 CRLF（`LF_ONLY == 0`），`date:` 必须可解析；`data/sources.yaml` 纯 LF 插于 `\ntodo:\n` 前，零 Tier E 作事实来源；**战役回放必须包含 `epoch_year` 与 `map.ref_lat`，舰艇 `type` 枚举仅限 `['AUX', 'BB', 'CA', 'CL', 'CV', 'CVL', 'DD', 'SS']`**。
3. **双路只读视觉质检红线**：新图严守两路独立只读 `research` 子代理 2/2 一致 PASS；严禁水印、Fair Use、现代/战后同名舰、模型/素描及姊妹舰代图；无合规原照诚实留白。
4. **未完工舰与武器隔离红线**：未完工/从未入役舰（如苏联级、喀琅施塔得级、战后 68K 夏伯阳级等）不建单舰档；单舰改装严格隔离于单舰档；`weapon.category` 用 `naval_gun`。
5. **Windows PowerShell 5.1 部署与收尾**：代理固定 `http://127.0.0.1:10808`；部署一律 `npx.cmd wrangler deploy`；校验设 `PYTHONIOENCODING=utf-8`；交付前确认 0 残留后台进程。

---

## 4. 后续可选方向与下次开场话术

后续可选方向（由哥哥下次拍板）：
1. **意大利海军二期扩编（50 → 65+ 舰）**或**德国/日本/美国冷门名舰与辅助舰补完**。
2. **全站无图补图专项**（存量 69 舰 115 个无图切片 + 22 型无图武器 + 19 位无像指挥官）。
3. **经典海战与 NE10m 战术回放专题**（如大西洋狼群 HX-112 / ONS-5 护航战、第二次锡尔特海战、圣纳泽尔「战车行动」、日德兰海战专题）。
4. **前端交互体验升级**或**一战无畏舰 / 战列巡洋舰扩展**。

### 下次开场话术（直接复制）

> 先读 `项目交接-Dockyard-2026-12-19-苏联红海军二期方案B全线完结.md`（查完整架构、红线与命令手册再看 `项目交接-Dockyard-完整报告-2026-12-05.md`）。当前全站 **552 舰 / 258 级 / 266 武器（266/266 正文，244/266 有图）/ 36 战役（36/36 战术回放）/ 6 行动 / 126 指挥官（107 人有像）/ 26 份争议（64 组）/ 36,955 条事实 / 223 字段 / 2,193 条来源 / 4,010 图 / 1,259 静态页 / 22 国（美 108 / 英 96 / 日 91 / 德 61 / 法 55 / 意 50 / 苏 50）**，已完成苏联红海军二期方案 B Batch 0–9 全线收官、刷新 `README.md`（`ce2555b`，线上运行 Workers Version `1634a0ce-b62e-4504-915e-2ab4f22f767f`，`https://dockyard.top`）。接下来我们准备做：[在这里填下次目标]
