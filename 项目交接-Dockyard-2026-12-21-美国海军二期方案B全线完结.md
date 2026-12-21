# Dockyard 项目交接 — 美国海军二期方案 B 全线完结（2026-12-21）

> 基准与部署：`d145948`（GitHub `origin/main`），Cloudflare Workers Version **`3635e002-8f88-473a-9b11-1e2a3e9c59ce`**，线上地址 <https://dockyard.top>
> 前序基线：`38ed400` / `ee923c6`（日本帝国海军二期方案 B 完结，581 舰 / 271 级 / 266 武器 / 38 战役 / 130 指挥官 / 28 份争议 71 组 / 38,359 条事实 / 2,296 条来源 / 4,111 图 / 1,307 静态页）
> 本轮范围：按哥哥拍板的 **美国海军二期（USN Phase 2）方案 B「均衡主力」**，Batch 0–8 全部完成并部署上线。

---

## 一、最终全站实测规模（2026-12-21）

| 指标 | 上轮基线（2026-12-20） | 本轮完结（2026-12-21） | 净增量 |
|---|---:|---:|---:|
| 战舰总数 / 覆盖国别 | 581 艘 / 22 国 | **611 艘 / 22 国** | **+30 艘** |
| 美国海军 / 主要大国 | 美 108 / 日 120 / 英 96 / 德 61 / 法 55 / 意 50 / 苏 50 | **美 138（重夺全站第一）** / 日 120 / 英 97 / 德 61 / 法 55 / 意 50 / 苏 50 | **美 +30（英实测 97）** |
| 舰级总数 | 271 级 | **285 级** | **+14 级** |
| 武器与装备（参数+双语专文） | 266 型（244 有图） | **269 型（269/269 专文，247/269 有图）** | **+3 型 / +3 有图** |
| 单舰状态切片（覆盖率） | 2,114 片 / 578 舰（1,985 有图，93.9%） | **2,228 片 / 608 舰（2,094 有图，94.0%）** | **+114 片 / +109 有图** |
| 事实记录（`fact`） | 38,359 条 | **40,252 条** | **+1,893 条** |
| 战役 / NE10m 零穿陆回放 | 38 场 / 38 份回放 | **40 场 / 40 份回放（31 场配历史影像）** | **+2 场 / +2 回放** |
| 作战行动系列 | 6 项 | **6 项** | — |
| 指挥官（有像） | 130 人（111 人有像） | **134 人（115 人有像）** | **+4 人 / +4 肖像** |
| 争议叙述（专题档案 / 组数） | 28 份 / 71 组 | **30 份 / 78 组** | **+2 份 / +7 组** |
| 注册字段 / 登记来源 | 223 个 / 2,296 条 | **223 个 / 2,432 条（0 Tier E 作事实来源）** | **+136 条** |
| 影像台账 / 本地文件 | 4,111 条（A 3,857 / B 254） | **4,384 条（A 4,130 / B 254；4,383 文件，903.5 MB）** | **+273 条** |
| 数据层 YAML 文件数 | 2,520 个 | **2,637 个** | **+117 个** |
| 静态构建页（`dist/`） | 1,307 页 | **1,360 页** | **+53 页** |

---

## 二、Batch 0–8 提交与里程碑台账

| Batch | Commit | 核心交付 |
|---|---|---|
| Batch 0 | `5882cf4` | 规划文档 `docs/美国海军二期扩编规划-2026-12-21.md`、预登记 138 艘美舰 `SHIP_FAME_ORDER` 与 2 组对比预设（`midway-cv41` vs `shinano`、`curtiss` vs `akitsushima`） |
| Batch 1 | `fad25c9` | `oklahoma`、`colorado`、`new-mexico`、`idaho`（内华达 2/2、科罗拉多 3/3、新墨西哥 3/3，严格隔离异构动力与改装）→ 585 舰 / 美 112 |
| Batch 2 | `85cab36` | `new-york`、`arkansas`（`wyoming` + `12in-50-us-mk7`）、`langley-cv1`（`langley`）、`ranger`（`ranger`）→ **二战美战列舰 25/25 大满贯**，589 舰 / 美 116 |
| Batch 3 | `0c95cdc` | `wasp-cv18`、`bataan`、`monterey`、`cowpens` → **独立级 9/9 & 马里亚纳 TF 58 美航母 15/15 闭环**，593 舰 / 美 120 追平日军 |
| Batch 4 | `1eb4bc5` | `midway-cv41`（`midway` + `5in-54-mk16`）、`bogue`（`bogue`）、`suwannee`（`sangamon`，卡萨布兰卡航母 2/2）→ **596 舰 / 美 123 重夺全站第一** |
| Batch 5 | `3b9c32e` | `guam`（`alaska` 2/2）、`st-louis`（`st-louis` 2/2）、`cleveland`、`san-juan`（`atlanta` 4/4，圣克鲁斯巡洋舰闭环）、`marblehead`（`omaha` + `6in-53-mk12`）→ **601 舰破六百 / 3/3 新武器齐备** |
| Batch 6 | `9e2320c` | `curtiss`（`curtiss`）、`neosho`（`cimarron`）、`sims`、`porter`（`porter`）、`shaw`（`mahan`）→ **三大 0 舰空白（水上机母舰/辅助舰/驱逐领舰）全破冰**，606 舰 / 美 133 |
| Batch 7 | `5b9f730` | `ward`（`wickes`）、`reuben-james`、`stewart`（`clemson`，跨国美/日/美时间窗）、`pillsbury`（`edsall`）、`harder`（`gato`）→ **611 舰 / 美 138 达成**（Workers `20d7d516-58d1-4e82-88ca-a23fa7d80397`） |
| Batch 8 | `d145948` | **`pearl-harbor-1941`**（34 舰关联 + NE10m 零穿陆回放 + 4 组争议 + 5 战照）、**`eastern-solomons-1942`**（45 舰关联含 TF 18 缺阵注 + NE10m 零穿陆回放 + 3 组争议 + 3 战照 → **人类海战史 5 场航母对决 5/5 满贯**）、**4 名将**（`ernest-king`、`thomas-kinkaid`、`husband-kimmel`、`sam-dealey` + 4 肖像）、8 位既有指挥官反链、`README.md` 刷新（Workers `3635e002-8f88-473a-9b11-1e2a3e9c59ce`） |

---

## 三、Batch 8 质量与勘误记录

1. **一手/权威文献核勘与防坑**：
   - PWE `Kimmel_Husband_E.htm` 履历表误将逝世月日 `05-14` 印为出生日；已核正为 **`1882-02-26`**（卒 `1968-05-14`）并写入说明。
   - 欧内斯特·金五星上将日期并列保留 NHHC（`1944-12-20` 宣誓、`1956-06-25` 逝世）与 PWE（`12-17`、`06-26`），并标注 PWE Patrol Force 年份笔误。
   - HyperWar `bb39-Pearl.html` 的 `<title>` 误标为 Pennsylvania，正文已核实为 **USS Arizona (BB-39) 1941-12-13 战斗详报原件**。
   - 东所罗门美军飞机损失并列保留 PWE（17 架）与 NHHC H-Gram 010（25 架 = 23 舰载机 + 1 PBY + 1 B-17，90 人阵亡）双口径。
2. **双路只读独立审图（2/2 PASS + 裁边复审 2/2 PASS）**：
   - 4 名将肖像全部通过 2/2；剔除 `sam-dealey-c04.jpg` 严重半色调网点扫描稿（FFT 993.0），保留连续调原照 `NH 50510`；准确注明 `thomas-kinkaid` 四道上将金杠与 `husband-kimmel` 1939 年双星少将肩章。
   - 珍珠港 5 张（含 1941-12-10 原色航空侦察照 `80-G-387574` 裁去顶缺口与底字/时钟盘复审 PASS）与东所罗门 3 张（`80-G-17489` 择更清晰底本裁去扫描白边并剔除模糊重复稿、`80-G-88018` 裁底带复审 PASS）全部入库。
   - 主会话全程 **0 次直接读图**。
3. **NE10m 零穿陆战术回放核验**：
   - `pearl-harbor-1941.yaml`：**26 舰 × 571 分钟（raw + simplified NE10m）0 穿陆**，纯 CRLF（1,919 行）；单日时间轴保持 `HH:MM`，回放时间按前端契约统一前置 `12-07 HH:MM`。
   - `eastern-solomons-1942.yaml`：**23 舰 × 1,551 采样点（raw + simplified NE10m）0 穿陆**，纯 CRLF（2,915 行）；修正田中船团避开 Ontong Java 环礁。
4. **全量校验与构建结果（全部通过）**：
   - 换行符检查：`LF_BAD= []`；`data/images.yaml`（CRLF=80,406 / LF_ONLY=0）、`pearl-harbor-1941.yaml`（CRLF=1,919 / LF_ONLY=0）、`eastern-solomons-1942.yaml`（CRLF=2,915 / LF_ONLY=0）。
   - `scripts/validate.py --strict`：**`通过：0 错误 / 0 警告`**
   - `scripts/selftest.py`：**`自测全过（38 例）`**
   - `scripts/test_operation_links.py`：**PASS**
   - `scripts/audit_data.py`：**`汇总：0 条硬问题，0 条切片问题，0 条孤儿`**
   - `scripts/check_image_integrity.py`：**`损坏/非图片文件（0 条）`**
   - `npx.cmd astro check`：**`0 errors / 0 warnings`**（3 hints，均为旧组件无关提示）
   - `npm.cmd run build`：**`1360 page(s) built in 27.19s`**
   - `scripts/check_armament.py`：**`有武器区的舰页: 611 | 无武器区的舰页: 3 -> ['by-era', 'by-nation', 'by-type']`**
   - `scripts/check_slice_in_range.py`：**`渲染后越界的切片： 0`**
   - 线上部署（`npx.cmd wrangler deploy`）：上传 1,380 份改动资源（4,788 份已有），Workers Version ID `3635e002-8f88-473a-9b11-1e2a3e9c59ce`。

---

## 四、常驻架构红线与环境备忘

1. **绝不修改或暂存**：`astro.config.mjs`、`wrangler.toml`、`work/`。始终显式 `git add -- <exact paths>`。
2. **换行符契约**：`data/images.yaml` 与 `data/battle-replays/*.yaml` 严格纯 CRLF（`LF_ONLY == 0`）；其余 `data/**/*.yaml`（含 `sources.yaml`、`battles/`、`narratives/`、`commanders/` 等）严格纯 LF（`CRLF == 0`）。
3. **来源与图片红线**：`facts:` / `timeline:` / `source_refs:` **零 Tier E（维基/Wikidata）**；`data/images.yaml` 新项必为 2 空格缩进列表且经双路只读 `research` 子代理 **2/2 PASS**（裁边必复审），主会话不直接读图。
4. **验证避坑**：不要在常规批次运行 `scripts/patrol.py`（会触发微信通知队列）。
5. **代理与工具链**：本机代理 `http://127.0.0.1:10808`；NavSource 走 `www.navsource.net`；PWencycl 走明文 HTTP；Git 用 `C:\Program Files\Git\cmd\git.exe`；PowerShell 5.1 用 `;` + `$LASTEXITCODE`；Node 工具用 `cmd /c "npm.cmd ..."` / `cmd /c "npx.cmd wrangler deploy"`。

---

## 五、下一阶段可选方向（下次开场可直接选）

- **方向 A：英国皇家海军 / 欧洲战场收官补完**（英国已 97 舰，差 3 舰破百；可补足 `king-george-v` 等残余切片或二战英潜/护驱、地中海/大西洋经典海战如马塔潘前哨或北大西洋护航战）。
- **方向 B：全站 84 艘有缺片舰补图专项**（当前 608 舰中仅 134/2,228 片无图，覆盖率已达 94.0%，集中清理德国驱逐舰/鱼雷艇与苏联早期驱逐舰历史影像；另有 19 位指挥官尚无肖像）。
- **方向 C：新增经典海战与作战行动整合**（将 `pearl-harbor-1941`、`coral-sea-1942`、`eastern-solomons-1942`、`santa-cruz-1942` 等串成「太平洋战争 1941–1942」主题作战行动线 `data/operations/`）。
- **下次开场话术建议**：`先读 项目交接-Dockyard-2026-12-21-美国海军二期方案B全线完结.md。当前全站 611 舰 / 285 级 / 269 武器 / 40 战役（40/40 回放，5/5 航母对决满贯）/ 134 指挥官（115 有像）/ 30 份争议（78 组）/ 40,252 条事实 / 2,432 条来源 / 4,384 图 / 1,360 静态页（美国 138 舰第一），Workers Version 3635e002-8f88-473a-9b11-1e2a3e9c59ce。接下来我们做：...`
