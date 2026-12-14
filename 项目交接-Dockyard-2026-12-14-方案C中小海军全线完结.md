# Dockyard（船坞）· 会话交接报告（2026-12-14 方案 C 中小海军全线完结）

> 覆盖周期：2026-12-13 至 2026-12-14（`9d339f0` 之后至 `9fe27b8`，方案 C 全球二战中小海军广度版 Batch 0–8 共 9 个节点已 100% 勾选完结，0 项未完）· 工作区：`D:\deepseek harness\website-warships`  
> 常驻架构、红线、数据模型与命令手册仍以 [项目交接-Dockyard-完整报告-2026-12-05.md](./项目交接-Dockyard-完整报告-2026-12-05.md) 与 [项目交接-Dockyard-2026-12-13-美国海军方案B+全线完结.md](./项目交接-Dockyard-2026-12-13-美国海军方案B+全线完结.md) 为准；本周期分批执行清单见 [docs/中小海军扩编规划-2026-12-13.md](./docs/中小海军扩编规划-2026-12-13.md)。  
> 线上运行：`https://dockyard.top`（Cloudflare Workers Version `e38fad9e-e88c-400c-9762-ad5554af180f`）· GitHub：`https://github.com/Mizuki-77/dockyard`

---

## 1. 本周期完成了什么（Batch 0–8 分批交付总账与战役闭环）

按 [docs/中小海军扩编规划-2026-12-13.md](./docs/中小海军扩编规划-2026-12-13.md) 逐批闭环验收、提交并上线，全站由七大主力海军跃升至 **22 个国家海军**（既有跨国舰扶正 2 舰 + 全新入库 23 级 / 35 舰 + 10 型中小国特色新武器含双语专文与配图 + 1 场新海战 `java-sea-1942` 配 NE10m 零穿陆回放与 3 组实名争议 + 3 位名将全配官照 + 反向拆链闭环 11 场既有海战 + 97 条权威来源 + 215 张经双路视觉质检原照 + 2,269 条事实记录）。

| 批次 | 内容摘要与战役闭环 | Git 提交 | Workers Version ID |
|---|---|---|---|
| **Batch 0** | 23 国 + `other` 底层枚举、`buildTree('nation')` 跨国分树、`primaryValue()` 二战窗口归属、`SHIP_FAME_ORDER`、`search.astro` 动态国别筛选；扶正 `piorun`（波兰）与 `achilles`（新西兰），英 53→51，7 国→9 国 | `0bdd336` | `064d3da0-4046-4c64-8992-a6437e7f304d` |
| **Batch 1** | 澳大利亚重巡三杰（`australia`, `canberra`, `shropshire` + 新级 `county-london`）；拆链闭环 `dakar`、`coral-sea-1942`、`savo-island`（盟军 5/5 重巡）、`surigao-strait`（美澳 8/8 巡洋舰）；+24 图 | `fa422c9` | `9da73abc-db71-41a4-8a6c-e09d84391066` |
| **Batch 2** | 澳大利亚 9/9 收官（`sydney`, `perth`, `hobart`, `stuart`, `vampire`, `arunta`；新级 `perth`, `scott`, `v-and-w`；新武器 `47in-45-mk1`；名将 `john-collins`, `hector-waller` 配 AWM 官照）；闭环 `calabria`、`taranto`、`cape-matapan`、`malaya-1941`、`coral-sea-1942`、`surigao-strait`；+45 图 | `0f6a1aa` | `8ee657f6-7cdd-4722-95af-e76508f5840d` |
| **Batch 3** | 荷兰 4/4（`de-ruyter`, `java`, `tromp`, `kortenaer`；4 新级；新武器 `150mm-50-bofors-mk9`）+ **爪哇海海战** `java-sea-1942`（15 舰联动、9/9 巡洋舰闭环、NE10m 0 穿陆回放、3 组实名争议 `data/narratives/java-sea-1942.yaml`）+ 名将 `karel-doorman`（反链 4 位参战将领）；+25 图 | `27c525b` | `d06aa66a-b164-405c-8cac-157584584f85` |
| **Batch 4** | 波兰（`blyskawica`, `grom`；新级 `grom`；新武器 `120mm-50-bofors-m34`）+ 加拿大（`haida`, `uganda`, `sackville`；新级 `flower`；对比器新增 `corvette` 筛选）；反链 `narvik-1940`；+28 图 | `eed0544` | `5d2f4e2f-f373-47a7-965e-0be47b67ad7d` |
| **Batch 5** | 新西兰（`leander`，2/2 收官）+ 挪威（`stord`, `eidsvold`；新级 `eidsvold`；新武器 `21cm-44-eoc`；对比器新增 `coastal_defence_ship` 筛选）；闭环 `north-cape` 与 `narvik-1940`；+16 图 | `90845c9` | `f3e88db3-883f-4717-9882-9b09abcbb3e0` |
| **Batch 6** | 罗马尼亚（`regina-maria`, `marasti`；新级 `regele-ferdinand`, `marasti` → `constanta` 6/6 全闭环）+ 希腊（`georgios-averof`, `vasilissa-olga`；新级 `pisa-averof`, `vasilefs-georgios`；新武器 `234mm-45-armstrong`；对比器新增 `armored_cruiser` 筛选）；+23 图 | `558dfaa` | `5ea17ee8-be59-4b51-b1ac-1418229466a2` |
| **Batch 7** | 芬兰（`vainamoinen` 全站首型 `diesel_electric` 柴电舰级含苏联维堡号跨国切片、`ilmarinen`；新武器 `254mm-45-bofors`）+ 瑞典（`sverige`；新武器 `283mm-45-bofors`）+ 西班牙（`canarias`）；+23 图 | `c67c43e` | `48f753ea-ca7f-4464-a5a7-61ab802fa999` |
| **Batch 8** | 中国（`ning-hai`, `ping-hai`, `chung-king`；新级 `ning-hai`, `arethusa`）+ 巴西（`minas-geraes`；新武器 `12in-45-elswick-l`）+ 阿根廷（`rivadavia`；新武器 `12in-50-bethlehem`）+ 智利（`almirante-latorre`；新武器 `14in-45-mk1`）；+31 图 | `9fe27b8` | `e38fad9e-e88c-400c-9762-ad5554af180f` |

---

## 2. 当前全站实测基线与 22 国分布矩阵（2026-12-14）

| 项 | 方案 C 前（2026-12-13） | 方案 C 完结后（2026-12-14 实测） | 净增 |
|---|---:|---:|---:|
| **覆盖国家** | 7 国 | **22 国**（枚举支持 23 国 + `other`） | **+15 国** |
| **全站规模** | 327 舰 / 134 级 / 226 武器（226 正文，205 有图）/ 24 战役与回放 / 6 行动 / 94 指挥官（77 有像）/ 15 争议库（35 组） | **362 舰 / 157 级 / 236 武器（236/236 正文，215/236 有图）/ 25 战役（25/25 战术回放）/ 6 行动 / 97 指挥官（80 人有像）/ 16 份专题叙事（38 组争议）** | **+35 舰**（另既有 2 舰跨国扶正）/ **+23 级** / **+10 武器** / **+1 战役与回放** / **+3 指挥官（+3 有像）** / **+1 争议库（+3 组）** |
| **数据资产** | 24,309 条 fact / 215 字段 / 1,570 来源 / 3,164 图（A 3,030 / B 134，659.2 MB）/ 1,507 YAML | **26,578 条 fact / 215 字段 / 1,667 来源（零 Tier E 作事实来源）/ 3,379 图（A 档 3,219 / B 档 160，`public/img/` 3,378 文件，696.7 MB）/ 1,651 YAML** | **+2,269 fact / +97 来源 / +215 图 / +144 YAML** |
| **切片与正文** | 327 舰 / 1,399 切片（1,337 有图，95.6%） | **362 舰 / 1,539 切片（1,477 片实渲染有图，覆盖率 96.0%，方案 C 新增 35 舰 100% 全覆盖、0 缺片）**；舰船正文 362 篇 / 武器正文 236 篇（0 孤儿） | **+140 切片（+140 有图，0 新增缺片）** |
| **静态构建** | 826 HTML 页 | **898 HTML 页**（`npm.cmd run check` 0 errors / 0 warnings） | **+72 页** |

### 10 项全量质检与线上验收（Batch 8 实测全绿）
- `scripts/validate.py --strict`：**0 错误 / 0 警告**；`scripts/selftest.py`：**38/38**；`scripts/test_operation_links.py`：**通过**；`scripts/audit_data.py`：**0 硬问题 / 0 切片问题 / 0 孤儿**。
- `scripts/check_image_integrity.py`：**3,379 条全 0 问题**，`data/images.yaml` 纯 CRLF（`LF == CRLF`, `LF_ONLY == 0`）。
- `npm.cmd run check`：**0/0**；`npm.cmd run build`：**898 页**；`scripts/check_armament.py`：**362/362**；`scripts/count_real_slice_gaps.py`：**39/362**（较基线 39 零新增缺片）；`scripts/check_slice_in_range.py`：**0 越界**。
- 线上验证：`https://dockyard.top` 全部 14 个 Batch 8 新页 + `/data/ships.json`（`362` 舰 / `22` 国）+ `/data/weapons.json`（`236` 型）均实测 HTTP 200。

### 22 国完整分布矩阵（来源：`dist/data/ships.json` & `dist/data/classes.json`）

#### 七大主力海军（325 舰 / 140 设计级）

| 国家 | 设计级数 | 舰种分布 | 合计（舰） |
|---|---:|---|---:|
| 美国 | 36 | 战列 19 / 战巡 1 / 航母 13 / 轻母 6 / 护母 6 / 重巡 20 / 轻巡 13 / 驱逐 13 / 护驱 5 | **96** |
| 日本 | 37 | 战列 10 / 战巡 1 / 航母 11 / 轻母 5 / 重巡 18 / 轻巡 13 / 驱逐 24 / 其他 1 | **83** |
| 英国 | 30（含跨国英制级） | 战列 15 / 战巡 3 / 航母 7 / 重巡 6 / 轻巡 9 / 驱逐 11（Batch 0 扶正 `piorun`/`achilles` 后 53→51） | **51** |
| 法国 | 9 | 战列 7 / 航母 1 / 重巡 5 / 轻巡 6 / 领舰 8 | **27** |
| 德国 | 10 | 战列 4 / 重巡含装甲舰 6 / 轻巡 6 / 驱逐 9 | **25** |
| 意大利 | 9 | 战列 7 / 重巡 7 / 轻巡 4 / 驱逐 4 | **22** |
| 苏联 | 9 | 战列 3 / 轻巡 9 / 领舰 5 / 驱逐 4 | **21** |

#### 十五个中小国家海军（37 舰 / 17 本国专属设计级，另复用/共用英制跨国级）

| 国家 | 本国设计级数 | 舰种分布 | 合计（舰） |
|---|---:|---|---:|
| 澳大利亚（`australia`） | 0（共用英制级） | 重巡 3 / 轻巡 3 / 驱逐 3 | **9** |
| 荷兰（`netherlands`） | 4 | 轻巡 3 / 驱逐 1 | **4** |
| 波兰（`poland`） | 1 | 驱逐 3 | **3** |
| 加拿大（`canada`） | 0（共用英制级） | 轻巡 1 / 驱逐 1 / 护卫舰 1 | **3** |
| 中国（`china`） | 1 | 轻巡 3 | **3** |
| 新西兰（`new_zealand`） | 0（共用英制级） | 轻巡 2 | **2** |
| 挪威（`norway`） | 1 | 岸防舰 1 / 驱逐 1 | **2** |
| 罗马尼亚（`romania`） | 2 | 驱逐 2 | **2** |
| 希腊（`greece`） | 2 | 装甲巡洋舰 1 / 驱逐 1 | **2** |
| 芬兰（`finland`） | 1 | 岸防舰 2 | **2** |
| 瑞典（`sweden`） | 1 | 岸防舰 1 | **1** |
| 西班牙（`spain`） | 1 | 重巡 1 | **1** |
| 巴西（`brazil`） | 1 | 战列 1 | **1** |
| 阿根廷（`argentina`） | 1 | 战列 1 | **1** |
| 智利（`chile`） | 1 | 战列 1 | **1** |

> 合计：**22 国 / 362 舰 / 157 级**（注：规划文档引言曾预估 159 级系因跨国级重复估算，实际新建 23 级，`134 + 23 = 157` 级，0 漏建）。

---

## 3. 诚实留白、本机环境与不可触碰边界

1. **方案 C 新增 35 舰 0 缺片**：全站缺片舰数维持 `39 / 362`（余 62 片早期老舰无图），整体切片覆盖率升至 **96.0%**。
2. **`README.md` 待按需刷新**：本轮仅收尾更新了规划文档与本交接报告，`README.md` 当前仍为 2026-12-13 快照，下次如需可顺手同步。
3. **未提交本地配置文件红线（严禁改动或暂存）**：工作区内的 `astro.config.mjs`、`wrangler.toml`（本地自定义域名配置）与 `work/` 临时目录严禁修改或 `git add`；每次提交一律显式 `'C:\Program Files\Git\cmd\git.exe' add -- <exact paths>`（严禁 `git add -A` / `git add .`）。
4. **静态代理与 PowerShell 5.1 常用命令速查**：
   - 网络代理已切换为静态代理 `http://127.0.0.1:10808`（不再使用 `sakuracat`）；`git push` 等外网命令前执行：
     `$env:HTTPS_PROXY='http://127.0.0.1:10808'; $env:HTTP_PROXY='http://127.0.0.1:10808'`
   - Git 固定绝对路径：`'C:\Program Files\Git\cmd\git.exe'`；跑 `scripts/validate.py --strict` 必设 `$env:PYTHONIOENCODING='utf-8'`。

---

## 4. 方案 C 新增架构规则与防坑清单（增量）

1. **跨国归属与二战窗口铁律**：`src/lib/data.ts` 的 `primaryValue(shipId, 'identity.nation')` 优先读单舰 `facts`，多国条目按二战窗口（`1939-09-01`–`1945-09-02`）交集最长择优；`buildTree('nation')` 已支持跨国共级按单舰拆组。移交舰（`shropshire`, `uganda`, `leander`, `stord`, `chung-king`）舰级保建造国、单舰仅写受让国时间窗；遭敌打捞或战时短暂征购舰（`ning-hai`, `ping-hai`, `almirante-latorre`）单舰不写他国 `identity.nation` 防时间窗劫持，改由 `identity.operator` + `identity.name_original` 精确记录全生涯。
2. **中小国出口炮归属与单一主宿主**：专为中小国定制的出口主炮（`21cm-44-eoc`, `234mm-45-armstrong`, `254mm-45-bofors`, `12in-45-elswick-l`, `12in-50-bethlehem`, `14in-45-mk1`）`weapon.nation` 归主服役国并在 `note` 注制造国；严格遵循单一主宿主，复用舰级仅挂最小引用块（严禁覆写 `weapon.name_zh`）。
3. **Schema 字段与抓源节流坑**：严防错写非注册字段（须用 `displacement.standard`、`qual: { part, region }`、`service.complement.standard`、`mount.type` + `mount.barrels`、`armament.mount.summary`、`armament.torpedo.tubes`、`aviation.aircraft.capacity`、`construction.fate_type`、`weapon.charge.weight` 配 `qual: { charge_part, propellant }`）；抓取 `web.archive.org` 需串行并保持约 `2.2s` 间隔防 429；Commons 与外站请求使用规范项目 UA（严禁夹带个人邮箱）。
4. **双路只读子代理视觉质检与 CRLF**：所有批量原照一律双路只读 `research` 子代理独立复核，严防战后同名舰（DDG/FFG/核潜艇/海自护卫舰/滚装船）及同级姊妹舰混用；`data/images.yaml` 一律二进制 `'ab'` 追加纯 CRLF 并断言 `LF == CRLF` 与 0 重号。

---

## 5. 后续可选方向与下次开场话术

后续可选方向（仅供参考，由哥哥下次拍板）：
1. **经典海战与回放深挖**：围绕已入库战舰继续补齐地中海/大西洋/太平洋高知名度战役与 NE10m 零穿陆回放（如马耳他 K 舰队杜伊斯堡夜战、拉普拉塔河深度升级、奥兰/斯凯尔基浅滩等）。
2. **老舰缺片清零与画质精修**：全站 39 艘早期主力舰仍余 62 个无图切片（4%），按国别集中补齐至接近 100%。
3. **`README.md` 同步与工程体验二期**：刷新 `README.md` 至 22 国最新快照，推进对比器多维图表、移动端交互与时间轴联动细化。
4. **专题扩展**：二战潜艇王牌专题或一战主力舰/日德兰特辑。

### 下次开场话术（直接复制）

> 先读 `项目交接-Dockyard-2026-12-14-方案C中小海军全线完结.md`（查完整架构、红线与命令手册再看 `项目交接-Dockyard-完整报告-2026-12-05.md`）。当前全站 **362 舰 / 157 级 / 236 武器（236/236 正文，215/236 有图）/ 25 战役（25/25 战术回放）/ 6 行动 / 97 指挥官（80 人有像）/ 16 份争议（38 组）/ 26,578 条事实 / 1,667 条来源 / 3,379 图 / 898 静态页 / 22 国**，已完成方案 C 全球二战中小海军广度版 Batch 0–8 全线收官（`9fe27b8`，线上运行 Workers Version `e38fad9e-e88c-400c-9762-ad5554af180f`，`https://dockyard.top`）。接下来我们准备做：[在这里填下次目标]
