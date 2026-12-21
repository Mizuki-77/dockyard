# Dockyard（船坞）· 会话交接报告（2026-12-21 美国海军二期方案 B 全线完结 · 全站 611 舰 / 美 138 舰重夺第一）

> 覆盖周期：2026-12-21（`38ed400` / `ee923c6` 之后至 `d145948`，**美国海军二期扩编 · 方案 B「均衡主力：138 舰重夺全站第一」Batch 0–8 共 9 个节点 100% 勾选完结，0 项未完**）· 工作区：`D:\deepseek harness\website-warships`
> 常驻架构、红线、数据模型与命令手册仍以 [项目交接-Dockyard-完整报告-2026-12-05.md](./项目交接-Dockyard-完整报告-2026-12-05.md) 为准；上一里程碑见 [项目交接-Dockyard-2026-12-20-日本帝国海军二期方案B全线完结.md](./项目交接-Dockyard-2026-12-20-日本帝国海军二期方案B全线完结.md)；本周期分批清单见 [docs/美国海军二期扩编规划-2026-12-21.md](./docs/美国海军二期扩编规划-2026-12-21.md)。
> 线上运行：`https://dockyard.top`（Cloudflare Workers Version `3635e002-8f88-473a-9b11-1e2a3e9c59ce`）· GitHub：`https://github.com/Mizuki-77/dockyard`

---

## 1. 本周期完成了什么（Batch 0–8 美国海军二期交付总账）

按 [docs/美国海军二期扩编规划-2026-12-21.md](./docs/美国海军二期扩编规划-2026-12-21.md) 逐批执行双路独立只读 `research` 子代理 2/2 视觉质检（主上下文 100% 零图片污染）、全量校验、构建、显式提交并部署上线，**美国海军由 108 舰跃升至 138 舰**（超越日本 120 舰**重夺全站第一**），全站达到 **611 舰 / 285 级 / 269 武器（269/269 正文，247/269 有图）/ 40 战役（40/40 NE10m 零穿陆战术回放）/ 6 行动 / 134 指挥官（115 人有像）/ 30 份专题叙事（78 组争议）**。

核心成就：达成**美国二战战列舰 25/25 100% 大满贯**、**独立级轻母 9/9 全齐**、**马里亚纳 TF 58 美航母 15/15 闭环**、**卡萨布兰卡航母 2/2 闭环**、**圣克鲁斯巡洋舰 100% 闭环**，填补美国海军 **`seaplane_carrier`、`auxiliary`、`destroyer_leader` 三大 0 舰空白**，并新增 **珍珠港空袭（`pearl-harbor-1941`）** 与 **东所罗门海战（`eastern-solomons-1942`，人类海战史 5 场航母对决 5/5 满贯）** 两场经典海战 + NE10m 零穿陆战术回放 + 双份实名争议库 + 4 位核心名将（欧内斯特·金、托马斯·金凯德、赫斯本德·金梅尔、萨姆·迪利，外加 8 位既有指挥官全量反链）。全轮净增 **+30 美舰 / +14 新级 / +3 新武器（均配正文与原照）/ +2 战役与 NE10m 零穿陆回放 / +2 争议库（+7 组）/ +4 指挥官（+4 人有像）/ +136 条权威来源（0 Tier E 作事实来源）/ +273 张双路 2/2 QA 原照 / +1,893 条事实记录**。

| 批次 | 内容摘要与战役/名将闭环 | Git 提交 |
|---|---|---|
| **Batch 0** | 底层代码预备：规划落盘、`src/lib/data.ts` 预登记全部 138 美舰、`src/pages/compare.astro` 新增 2 组对比预设（`midway-cv41` vs `shinano`、`curtiss` vs `akitsushima`） | `5882cf4` |
| **Batch 1** | 战列舰大满贯上篇：`oklahoma`（内华达 2/2）、`colorado`（科罗拉多 3/3）、`new-mexico`、`idaho`（新墨西哥 3/3）；隔离异构动力与改装（+34 图 / +8 源 → 美 112 / 全站 585） | `fad25c9` |
| **Batch 2** | 战列舰收官 25/25 + 早期航母双破冰：`new-york`（2/2）、`arkansas`（新级 `wyoming` + 新武器 `12in-50-us-mk7`）、`langley-cv1`（`langley`）、`ranger`（`ranger`）（+45 图 / +12 源 → 美 116 / 全站 589） | `85cab36` |
| **Batch 3** | 航母群补完：`wasp-cv18`、`bataan`、`monterey`、`cowpens`（独立级 9/9 全齐 & 马里亚纳 TF 58 美航母 15/15 闭环；+41 图 / +9 源 → 美 120 追平日 / 全站 593） | `0c95cdc` |
| **Batch 4** | 重夺全站第一：`midway-cv41`（新级 `midway` + 新武器 `5in-54-mk16`）、`bogue`（`bogue`）、`suwannee`（`sangamon`，卡萨布兰卡航母 2/2 闭环）（+35 图 / +11 源 → 美 123 / 全站 596） | `1eb4bc5` |
| **Batch 5** | 全站破六百：`guam`（`alaska` 2/2）、`st-louis`（2/2）、`cleveland`（首舰）、`san-juan`（`atlanta` 4/4，圣克鲁斯巡洋舰闭环）、`marblehead`（新级 `omaha` + 新武器 `6in-53-mk12`）（+40 图 / +12 源 → 美 128 / 全站 601） | `3b9c32e` |
| **Batch 6** | 三大 0 舰空白破冰 + 珊瑚海/圣克鲁斯闭环：`curtiss`（`curtiss`）、`neosho`（`cimarron`，反链珊瑚海）、`sims`（珊瑚海）、`porter`（`porter`，反链圣克鲁斯）、`shaw`（`mahan`，圣克鲁斯）（+34 图 / +27 源 → 美 133 / 全站 606） | `9e2320c` |
| **Batch 7** | 四烟囱传奇、活捉 U-505 与王牌潜艇：`ward`（`wickes`）、`reuben-james`、`stewart`（`clemson`，美/日 PB-102/美跨国时间窗）、`pillsbury`（`edsall`）、`harder`（`gato`）（+32 图 / +30 源 → 美 138 / 全站 611；Workers `20d7d516-58d1-4e82-88ca-a23fa7d80397`） | `5b9f730` |
| **Batch 8** | `pearl-harbor-1941`（34 舰关联，NE10m 26×571 零穿陆 + 4 组争议 + 5 战照）、`eastern-solomons-1942`（45 舰关联含 TF 18 缺阵注，NE10m 23×1,551 零穿陆 + 3 组争议 + 3 战照 → 5/5 航母对决满贯）、4 名将（`ernest-king`、`thomas-kinkaid`、`husband-kimmel`、`sam-dealey` + 4 肖像）、8 位既有指挥官反链、刷新 `README.md`（+12 图 / +27 源；Workers `3635e002-8f88-473a-9b11-1e2a3e9c59ce`） | `d145948` |

*注：本交接报告与 `README.md` 勘误（`英 97` → `英 96` 与 `English Summary` 同步）为 `d145948` / `8d44c93` 之后的纯文档提交，不影响 `dist/` 构建与线上 Workers 版本。*

---

## 2. 当前全站实测基线与美国 138 舰 / 22 国全矩阵（2026-12-21）

| 项 | 美国二期前（2026-12-20，`38ed400`） | 美国二期完结后（2026-12-21 实测） | 净增 |
|---|---:|---:|---:|
| **全站规模** | 581 舰 / 271 级 / 266 武器（244 有图）/ 38 战役与回放 / 6 行动 / 130 指挥官（111 有像）/ 28 份争议（71 组） | **611 舰 / 285 级 / 269 武器（269/269 正文，247/269 有图）/ 40 战役（40/40 NE10m 回放，31 场配战照）/ 6 行动 / 134 指挥官（115 人有像）/ 30 份专题叙事（78 组争议）** | **+30 美舰 / +14 级 / +3 武器（+3 有图）/ +2 战役与回放 / +4 指挥官（+4 有像）/ +2 争议库（+7 组）** |
| **数据资产** | 38,359 条 fact / 223 字段 / 2,296 来源 / 4,111 图（A 3,857 / B 254，836.3 MB）/ 2,520 YAML | **40,252 条 fact / 223 字段 / 2,432 来源（A 236 / B 465 / C 715 / D 905 / E 111；零 Tier E 作事实来源）/ 4,384 图（A 档 4,130 / B 档 254，`public/img/` 4,383 文件，903.5 MB）/ 2,637 YAML** | **+1,893 fact / +136 来源 / +273 图 / +117 YAML** |
| **切片与正文** | 578 份切片档 / 2,114 切片（1,985 有图，93.9%） | **608 份切片档 / 2,228 切片（2,094 有图，覆盖率 94.0%，84/608 有缺片）**；舰船正文 611 篇 / 武器正文 269 篇（0 孤儿） | **+30 切片档 / +114 切片（+109 有图）** |
| **静态构建** | 1,307 HTML 页 | **1,360 HTML 页**（`npx.cmd astro check` 0 errors / 0 warnings / 3 hints） | **+53 页** |

### 美国海军 138 舰完整分类矩阵（来源：`dist/data/ships.json`）

| 舰种（`shipType` 分类） | 数量 | 说明 |
|---|---:|---|
| 战列舰（`battleship`） | **25** | **二战 25 舰 100% 大满贯**（本轮补 `oklahoma`、`colorado`、`new-mexico`、`idaho`、`new-york`、`arkansas`） |
| 大型巡洋舰 / 战巡（`battlecruiser`） | **2** | `alaska`、`guam`（**2/2 全齐**） |
| 正规航母（`aircraft_carrier`） | **17** | 既有 13 + 本轮新增 `langley-cv1`、`ranger`、`wasp-cv18`、`midway-cv41` |
| 轻型航母（`light_carrier`） | **9** | **独立级 9/9 全齐 & 马里亚纳 TF 58 美航母 15/15 闭环**（本轮补 `bataan`、`monterey`、`cowpens`） |
| 护航航母（`escort_carrier`） | **8** | 卡萨布兰卡级 6 + `bogue`、`suwannee`（**卡萨布兰卡航母 2/2 闭环**） |
| 水上机母舰（`seaplane_carrier`） | **1** | **0 舰破冰**：`curtiss` |
| 辅助舰（`auxiliary`） | **1** | **0 舰破冰**：`neosho`（反链 `coral-sea-1942`） |
| 重巡洋舰（`heavy_cruiser`） | **20** | 既有全量保留（彭萨科拉 2、北安普敦 6、波特兰 2、新奥尔良 7、威奇托 1、巴尔的摩 2） |
| 轻巡洋舰（`light_cruiser`） | **17** | 既有 13 + 本轮补 `st-louis`（2/2）、`cleveland`（首舰）、`san-juan`（亚特兰大 4/4 & 圣克鲁斯巡洋舰 100% 闭环）、`marblehead`（`omaha` 级） |
| 驱逐领舰（`destroyer_leader`） | **1** | **0 舰破冰**：`porter`（反链 `santa-cruz-1942`） |
| 驱逐舰（`destroyer`） | **18** | 既有 13 + 本轮补 `sims`、`shaw`、`ward`、`reuben-james`、`stewart`（跨国美/日/美时间窗） |
| 护航驱逐舰（`destroyer_escort`） | **6** | 既有 5 + 本轮补 `pillsbury`（活捉 U-505） |
| 潜艇（`submarine`） | **13** | 既有 12 + 本轮补 `harder`（迪利王牌潜艇） |

**新增 14 个舰级**：`wyoming`、`langley`、`ranger`、`midway`、`bogue`、`sangamon`、`omaha`、`curtiss`、`cimarron`、`porter`、`mahan`、`wickes`、`clemson`、`edsall`。  
**新增 3 型武器（均配双语正文与原照）**：`12in-50-us-mk7`、`5in-54-mk16`、`6in-53-mk12`。

### 22 国全站总舰数快照（611 艘）
- **七大主力海军（570 舰，全员 50+）**：**美 138（↑+30，重夺第一）** / 日 **120** / 英 **96** / 德 **61** / 法 **55** / 意 **50** / 苏 **50**。
- **十五个中小国家海军（41 舰）**：澳 **9** / 荷 **6** / 波 **4** / 加 **3** / 中 **3** / 希 **3** / 芬 **2** / 新西兰 **2** / 挪 **2** / 罗 **2** / 阿 **1** / 巴 **1** / 智 **1** / 西 **1** / 瑞 **1**。
- **全站二战潜艇专题**：**67 艘**（覆盖 10 国：德 14 / **美 13** / 苏 11 / 日 10 / 法 7 / 英 5 / 意 3 / 荷 2 / 波 1 / 希 1）。

### Batch 8 全量质检、文献勘误、双路审图与线上实测
- **全量校验与构建（全部通过）**：
  - 换行符核查：`LF_BAD=[]`；`data/images.yaml`（CRLF=80,406 / LF_ONLY=0）、`pearl-harbor-1941.yaml`（CRLF=1,919 / LF_ONLY=0）、`eastern-solomons-1942.yaml`（CRLF=2,915 / LF_ONLY=0）。
  - `scripts/validate.py --strict`：**通过：0 错误 / 0 警告**；`scripts/selftest.py`：**自测全过（38 例）**；`scripts/test_operation_links.py`：**PASS**。
  - `scripts/audit_data.py`：**汇总：0 条硬问题，0 条切片问题，0 条孤儿**；`scripts/check_image_integrity.py`：**损坏/非图片文件（0 条）**。
  - `npx.cmd astro check`：**0 errors / 0 warnings**（3 hints，均为旧组件提示）；`npm.cmd run build`：**1,360 page(s) built in 27.19s**。
  - `scripts/check_armament.py`：**有武器区的舰页: 611 | 无武器区的舰页: 3 -> ['by-era', 'by-nation', 'by-type']**；`scripts/check_slice_in_range.py`：**渲染后越界的切片：0**。
  - `scripts/count_real_slice_gaps.py`：**舰 608 | 切片总数 2,228 | 有图 2,094 | 无图 134（6% 无图，覆盖率 94.0%）| 有缺片的舰 84 / 608**。
- **一手/权威文献勘误记录（Batch 8）**：
  - PWE `Kimmel_Husband_E.htm` 误将逝世月日 `05-14` 印为出生日；已核正为 **`1882-02-26`**（卒 `1968-05-14`）并写入说明。
  - 欧内斯特·金五星上将日期并列保留 NHHC（`1944-12-20` 宣誓、`1956-06-25` 逝世）与 PWE（`1944-12-17`、`1956-06-26`），并标注 PWE Patrol Force 年份笔误（应为 `1940`）。
  - HyperWar `bb39-Pearl.html` HTML `<title>` 误标为 Pennsylvania，正文实为 **USS Arizona (BB-39) 1941-12-13 战斗详报原件**。
  - 东所罗门美军飞机损失并列保留 PWE（17 架）与 NHHC H-Gram 010（25 架 = 23 舰载机 + 1 PBY + 1 B-17，90 人阵亡）双口径。
- **双路 2/2 视觉质检战果（Batch 8）**：主会话全程 **0 次直接读图**；两路独立只读 `research` 子代理完成 12 张 A 档 PD 原照 2/2 PASS 及 3/3 裁边复审 PASS——4 位指挥官肖像（`ernest-king` `80-G-K-13715`、`thomas-kinkaid` `80-G-K-2749` 四道上将金杠、`husband-kimmel` `NH 50266` 1939 年双星少将、`sam-dealey` `NH 50510` 连续调原照并剔除半色调网点稿 `c04` FFT 993.0）、珍珠港 5 张（含 `80-G-387574` 原色侦察裁边复审 PASS）与东所罗门 3 张（`80-G-17489` 择清晰底本裁白边剔模糊重复稿、`80-G-88018` 裁底带复审 PASS）。
- **NE10m 零穿陆战术回放**：
  - `data/battle-replays/pearl-harbor-1941.yaml`：**26 舰 × 571 分钟（raw + simplified）0 穿陆**，纯 CRLF（1,919 行）；单日海战 `data/battles/*.yaml` 保持 `HH:MM`，回放文件按前端契约统一前置 `12-07 HH:MM`。
  - `data/battle-replays/eastern-solomons-1942.yaml`：**23 舰 × 1,551 采样点（raw + simplified）0 穿陆**，纯 CRLF（2,915 行）；修正田中船团航迹避开 Ontong Java 环礁。
- **线上验收（Workers Version `3635e002-8f88-473a-9b11-1e2a3e9c59ce`）**：`npx.cmd wrangler deploy` 上传 1,380 份改动资源（4,788 份已有，共 7,781 文件）；代理实测首页、两场新战役、4 位新指挥官与 12 张新图共 **19/19 HTTP 200** 直达。

### 未完成项与存量自然缺口
- **本周期规划未完成项：0 项**（Batch 0–8 全部验收、提交、推送与线上验证完毕）。
- **全站存量自然缺口（待后续专项清理）**：
  - **无图状态切片**：**84 / 608 舰共 134 / 2,228 片无图**（覆盖率 94.0%）。
  - **无图武器**：**22 / 269 型**（247/269 有图）。
  - **无像指挥官**：**19 / 134 人**（115/134 有像）。
  - **无现场照海战**：**9 / 40 场**（31/40 配战照）。

---

## 3. 不可触碰红线（下会话继续遵守）

1. **未提交本地配置文件红线**：工作区内的 `astro.config.mjs`、`wrangler.toml` 与 `work/` 临时目录严禁修改或 `git add`；每次提交一律显式 `'C:\Program Files\Git\cmd\git.exe' add -- <exact paths>`。
2. **换行符与 Schema 红线**：`data/images.yaml`（新项必为 2 空格缩进列表）与 `data/battle-replays/*.yaml` 严格纯 CRLF（`LF_ONLY == 0`）；其余 `data/**/*.yaml`（含 `sources.yaml`、`battles/`、`narratives/`、`commanders/` 等）严格纯 LF（`CRLF == 0`）；`data/sources.yaml` 零 Tier E（维基/Wikidata）作事实来源；**战役回放必含 `epoch_year` 与 `map.ref_lat`，时间戳一律 `'MM-DD HH:MM'`（单日战役回放也不例外）**。
3. **双路只读视觉质检红线**：主上下文严禁直读图片；新图严守两路独立只读 `research` 子代理 2/2 一致 PASS + 裁边后独立复审；严禁水印、Fair Use、现代核潜艇/宙斯盾/战后同名舰、演员剧照、模型/素描及姊妹舰代图。
4. **单舰改装隔离与巡检避坑红线**：异构动力与单舰独有改装严格隔离于单舰档，战时重名舰保持独立 ID（如 `langley-cv1`、`wasp-cv18`、`midway-cv41`）；常规批次严禁运行 `scripts/patrol.py`（会触发微信通知队列）。
5. **Windows PowerShell 5.1 部署与收尾**：代理固定 `http://127.0.0.1:10808`（NavSource 走 `www.navsource.net`，PWencycl 走明文 HTTP）；Git 用绝对路径 `C:\Program Files\Git\cmd\git.exe`；Node 工具用 `npm.cmd` / `npx.cmd wrangler deploy`；PowerShell 5.1 用 `;` + `$LASTEXITCODE`；复杂脚本写独立 `.py` 落盘 `work/`；交付前确认 0 残留后台进程。

---

## 4. 后续可选方向与下次开场话术

后续可选方向（由哥哥下次拍板）：
1. **英国皇家海军二期破百 / 欧洲战场补完**（英国现 **96 舰**，仅差 4 舰破百；可补齐英潜/护驱及地中海、大西洋经典海战）。
2. **全站无图补图专项**（清理存量 84 舰 134 个无图切片 + 22 型无图武器 + 19 位无像指挥官 + 9 场无现场照海战）。
3. **经典海战与作战行动整合**（将 `pearl-harbor-1941`、`coral-sea-1942`、`eastern-solomons-1942`、`santa-cruz-1942` 等串成「太平洋战争 1941–1942」主题作战行动线 `data/operations/`）。
4. **前端交互体验升级**或**一战无畏舰 / 战列巡洋舰扩展**。

### 下次开场话术（直接复制）

> 先读 `项目交接-Dockyard-2026-12-21-美国海军二期方案B全线完结.md`（查完整架构、红线与命令手册再看 `项目交接-Dockyard-完整报告-2026-12-05.md`）。当前全站 **611 舰 / 285 级 / 269 武器（269/269 正文，247/269 有图）/ 40 战役（40/40 战术回放，5/5 航母对决满贯）/ 6 行动 / 134 指挥官（115 人有像）/ 30 份争议（78 组）/ 40,252 条事实 / 223 字段 / 2,432 条来源 / 4,384 图 / 1,360 静态页 / 22 国（美 138 / 日 120 / 英 96 / 德 61 / 法 55 / 意 50 / 苏 50）**，已完成美国海军二期方案 B Batch 0–8 全线收官、刷新 `README.md`（`d145948`，线上运行 Workers Version `3635e002-8f88-473a-9b11-1e2a3e9c59ce`，`https://dockyard.top`）。接下来我们准备做：[在这里填下次目标]
