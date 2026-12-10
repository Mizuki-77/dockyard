# Dockyard（船坞）· 会话交接报告（2026-12-10 德国海军方案 B 全线完结）

> 覆盖周期：2026-12-09 至 2026-12-10（`6660dfc` 之后至本批完结提交）· 工作区：`D:\deepseek harness\website-warships`  
> 常驻架构、红线、数据模型与命令手册仍以 [项目交接-Dockyard-完整报告-2026-12-05.md](./项目交接-Dockyard-完整报告-2026-12-05.md) 与 [项目交接-Dockyard-2026-12-09-苏联红海军主体完结.md](./项目交接-Dockyard-2026-12-09-苏联红海军主体完结.md) 为准；本周期执行的分批清单见 [docs/德国海军扩编规划-2026-12-09.md](./docs/德国海军扩编规划-2026-12-09.md)（**方案 B：Batch 0 → Batch 5 共 5 批交付已 100% 勾选完结，0 项未完**）。

---

## 1. 本周期完成了什么（按批次与提交号归档）

按 [docs/德国海军扩编规划-2026-12-09.md](./docs/德国海军扩编规划-2026-12-09.md) 逐批闭环验收并上线，系统性补强二战**德国海军（Kriegsmarine）**水面主力体系（**+7 级 / +18 舰 / +9 型武器 / +3 场海战与 NE10m 战术回放 / +1 项作战行动 / +6 位核心司令 / +1 份史料争议库 / +75 张经视觉质检原照**），德国库由 3 级 / 7 舰跃升至 **10 级 / 25 舰**（战列 4 + 重巡/装甲舰 6 + 轻巡 6 + 驱逐 9，二战完工装甲舰与全部 6 艘现代轻巡 100% 全齐），全站跃升至 **224 舰 / 92 级 / 219 武器 / 20 战役与回放 / 6 行动 / 80 指挥官 / 11 争议库（25 组）/ 654 静态页**：

1. **Batch 0 + Batch 1：底层预备 + 德意志级装甲舰（3 舰全齐）+ 拉普拉塔河口海战与争议库（`7f2a3e7` · Workers `dd858bce-bedb-4e03-ac4e-0b3877d2f199`）**
   - 底层预备：`src/lib/data.ts` `SHIP_FAME_ORDER.germany` 一次补齐方案 B 全部 25 舰排序；`src/lib/catalog.ts` 补入德国武器分区。
   - 新增德意志级 3 舰全齐（`lutzow` 吕佐夫号/原德意志号、`admiral-scheer` 舍尔号、`admiral-graf-spee` 格拉夫·斯佩号）+ 3 型武器（`28cm-sk-c28`、`8_8cm-sk-c31`、`he60`）+ `river-plate` 海战与 NE10m 回放 + `data/narratives/river-plate.yaml`（蒙得维的亚自沉决策三说并列）+ 2 司令（`hans-langsdorff`、`theodor-krancke`）+ 17 张合规原照。
2. **Batch 2：柯尼斯堡级（K 级 3 舰全齐）+ 埃姆登级（1 舰独级）（`85ee5f4` · Workers `7604cc43-1e8b-45d2-8b4f-b5b4abd1c6af`）**
   - 新增 `konigsberg`、`karlsruhe`（含 1938–39 加宽大改差异）、`koln`（含 Fl 282 直升机试验）与 `emden` + 3 型武器（`15cm-sk-c25`、`8_8cm-sk-c32`、`15cm-sk-l45`）+ 21 张合规原照。
3. **Batch 3：莱比锡级（2 舰全齐）+ 德国轻巡全线收口（`d35015b` · Workers `6ddddeb4-169d-4dda-bfde-921d6e7a0a5b`）**
   - 新增 `leipzig` 与 `nurnberg`（含 1946–1961 苏联「马卡罗夫海军上将号」完整更名时间窗与切片），100% 复用既有武器库，实装 10 张全 A 档原照，实现德国二战完工 6 艘现代轻巡 100% 闭环。
4. **Batch 4：1934 / 1934A 型 + 1936 型驱逐舰代表 + 纳尔维克海战闭环（`e75824f` · Workers `8bb83b23-b2e9-4b6f-ab1c-96827f953027`）**
   - 新增 `type-1934` 4 舰（`z1-leberecht-maass`、`z2-georg-thiele`、`z4-richard-beitzen`、`z16-friedrich-eckoldt`）与 `type-1936` 2 舰（`z21-wilhelm-heidkamp`、`z20-karl-galster` 含战后苏联「坚固号 / Prochnyy」切片）+ 2 型武器（`12_7cm-sk-c34`、`37mm-flak-m42`）+ `narvik-1940` 纳尔维克双战与 NE10m 峡湾 0 穿陆回放 + 2 司令（`friedrich-bonte`、`erich-raeder`）并补链既有 3 司令 + 17 张合规原照。
5. **Batch 5：1936A 型驱逐舰代表 + 巴伦支海海战 + 北极水面破交行动页 & 全线收口（本批提交 · Workers `6fbee246-0c63-4055-b42a-b19b08fd04c9`）**
   - 新增 `type-1936a` 3 舰（`z23`、`z25` 含 1946–1958 法国海军「奥什号 / Hoche」完整更名与 1956 改装时间窗、`z29` 含 1945 巴巴拉 4×2 门 Flak M42 改装）+ 1 型武器（`15cm-tbtsk-c36`）+ `barents-sea` 巴伦支海海战与 NE10m 0 穿陆回放 + `arctic-surface-raids-1942-1943` 行动页（双向串联 `barents-sea` 与 `north-cape`，并拆链 `z29` 至 `north-cape`）+ 2 司令（`oskar-kummetz`、`karl-donitz`，并补链 `barents-sea` 至 `robert-sherbrooke` / `erich-raeder` 及 `z29` 至 `erich-bey`）+ 10 张合规原照（A 档 9、B 档 1），刷新 `README.md` 与规划清单并上线至 Cloudflare Workers。

---

## 2. 当前全站实测基线与七国分布矩阵（2026-12-10）

| 项 | 实测结果 |
|---|---|
| 全站规模 | **224 舰 / 92 级 / 219 武器（219/219 正文，200/219 有图）/ 20 战役（20/20 战术回放）/ 6 行动 / 80 指挥官（63 人有像）/ 11 份专题叙事（25 组）** |
| 数据资产 | **18,286 条 fact** / **215 个字段** / **1,295 条来源（零 Tier E）** / **2,224 条图片登记（A 档 2,113 / B 档 111，`public/img/` 2,223 文件，447.6 MB）** / **1,123 个数据 YAML** |
| 切片与正文 | **224 舰 / 995 切片**（**964 片有图，覆盖率 96.9%**）；舰船正文 224 篇 / 武器正文 219 篇（0 孤儿） |
| 静态构建 | **654 HTML 页**（`npm run check` 0 errors / 0 warnings / 0 hints） |
| 校验状态 | `validate.py --strict` 0 错 0 警、`selftest.py` 35/35、`test_operation_links.py` 全部通过、`audit_data.py` 0 硬问题 / 0 切片问题 / 0 孤儿、`check_image_integrity.py` 6 项全 0、`check_armament.py` 224/224、`count_real_slice_gaps.py` 964/995、`check_slice_in_range.py` 0 |
| 线上与远端 | `https://archive.dockyard.workers.dev`（Workers Version `6fbee246-0c63-4055-b42a-b19b08fd04c9`，11/11 核心页 HTTP 200）；GitHub `https://github.com/Mizuki-77/dockyard` |

### 舰船库七国 × 舰种最终分布矩阵（206 → 224 舰，85 → 92 级）

| 国家 | 舰级数 | 战列/战巡 | 航母（含轻/护） | 重巡/装甲舰 | 轻巡 | 驱逐/领舰/护驱 | 合计（舰） |
|---|---:|---:|---:|---:|---:|---:|---:|
| 美国 | 21 | 10 | 13（7+3+3） | 18 | 4 | 7（6+1） | **52** |
| 日本 | 23 | 12 | 10（7+3） | 13 | 10 | 4 | **49** |
| 英国 | 11 | 13（12+1） | 5 | 2 | 3 | 5 | **28** |
| 法国 | 9 | 7 | 1 | 5 | 6 | 8 | **27** |
| 德国（本轮补强） | 10 | 4 | 0 | 6（3 希佩尔 + 3 德意志） | 6 | 9 | **25** |
| 意大利 | 9 | 7 | 0 | 7 | 4 | 4 | **22** |
| 苏联 | 9 | 3 | 0 | 0 | 9 | 9（5 领舰 + 4 驱逐） | **21** |
| **合计** | **92** | **56** | **29** | **51** | **42** | **46** | **224** |

---

## 3. 诚实留白清单与明确边界

1. **严守「无确凿合规公版图不凑数、不拿姊妹舰顶替」的诚实留白**：
   - **舰船切片（31/995 无图，覆盖率 96.9%）**：本轮德舰新增全舰诚实留白 4 艘（`z16-friedrich-eckoldt`、`z20-karl-galster`、`z23`、`z25`）及 5 处单时期切片（`emden#E4`、`leipzig#L4`、`lutzow#L4`、`z4-richard-beitzen#Z4-3`、`z29#Z29-1`）；全部 18 艘存在缺片舰艇均已由 `count_real_slice_gaps.py` 透明列示。
   - **武器无图（19/219，覆盖率 91.3%）**：本轮新增 9 型德制武器中 7 型有实装/博物馆高清照，`8_8cm-sk-c31` 与 `8_8cm-sk-c32` 诚实留白。
   - **指挥官肖像（63/80）**：本轮新增 6 位德国核心司令（朗斯多夫、克兰克、邦特、雷德尔、库梅茨、邓尼茨）**6/6 全部配齐合规历史肖像**。
2. **明确保持的边界**：
   - 未完工德舰（*Graf Zeppelin* 航母、*Seydlitz*、售苏希佩尔级 *Lützow*、H 级战列舰）均不建单舰档。

---

## 4. 本轮德国补强新增防坑清单（增量）

1. **Lexikon der Wehrmacht 与 Wayback 限流**：Lexikon 正文页必须追加 `-R.htm` 后缀并使用 `cp1252` 解码以绕过框架页；Wayback 连续拉取 Navypedia 须间隔 `≥7.5s` 避开 HTTP `429`。
2. **单舰结局与武器字段精确命名**：单舰结局一律用 `construction.fate_type` / `construction.fate_date`（严禁未注册 `fate.status`）；武器口径/初速/弹重字段为 `weapon.bore` / `weapon.caliber_length` / `weapon.projectile_weight` / `weapon.muzzle_velocity`（单位 `mps`）/ `weapon.range.max` / `weapon.elevation.{min,max}`；声呐不设独立 `sensors.sonar.installed` 字段，写入 `sensors.radar.installed` 的 `note:`。
3. **战术回放引擎严格契约**：`data/battle-replays/*.yaml` 无论单日或多日，所有 `waypoints[].t`、`phases[].{from,to}`、`engagements[].t`、`events[].t` 均须采用 `'MM-DD HH:MM'` 格式，且必须包含 `sides: { allies, axis }`、`flights`、`engagements` 字段。
4. **德舰编号同名污染极重**：Commons 检索 `Z1/Z2/Z4/Z16/Z20/Z23/Z25/Z29` 极易混入一战美军同号驱逐舰（`DD-23/25/29`）、战后联邦海军弗莱彻级（`D170/D171/D178`）、汽车（BMW/领克）、电脑（Zuse Z23）与中国铁路车次牌，必须由只读 `research` 子代理逐张视觉复核。
5. **IWM 公版图合规注记**：凡原件藏 IWM 且取自 Commons Public Domain 版本的 A 档图，须在 `data/images.yaml` 的 `note:` 中注明 IWM 馆藏编号及「IWM 官网另有非商业条款，本站引用 Commons 公有领域版本」。

---

## 5. 下次开场话术（直接复制）

> 先读 `项目交接-Dockyard-2026-12-10-德国海军方案B全线完结.md`（查完整架构、红线与命令手册再看 `项目交接-Dockyard-完整报告-2026-12-05.md`）。当前全站 **224 舰 / 92 级 / 219 武器（219/219 正文，200/219 有图）/ 20 战役（20/20 战术回放）/ 6 行动 / 80 指挥官（63 人有像）/ 11 份争议（25 组）/ 654 静态页**，美日英法德意苏七大二战海军强国水面主力均已 100% 闭环（德国 10 级 25 舰）；线上运行 Workers Version `6fbee246-0c63-4055-b42a-b19b08fd04c9`（`https://archive.dockyard.workers.dev`）。接下来我们准备做：[在这里填下次目标]
