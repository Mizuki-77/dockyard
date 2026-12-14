# Dockyard（船坞）项目交接报告 — 方案 C（全球二战中小海军广度版）全线完结（2026-12-14）

> **当前基线（Batch 0–8 全部收官）**：全站由 7 大主力海军跃升至 **22 个国家海军**，完整覆盖澳洲、荷兰、波兰、加拿大、新西兰、挪威、罗马尼亚、希腊、芬兰、瑞典、西班牙、中国、巴西、阿根廷、智利 15 个中小国家海军代表主力与特色舰级。

---

## 一、全站最终验收体量（2026-12-14 实测）

| 维度 | 方案 C 前基线（2026-12-13） | 方案 C 完结后（2026-12-14） | 净增 |
|---|---:|---:|---:|
| **覆盖国家数** | 7 国 | **22 国** | **+15 国** |
| **战舰总数** | 327 舰 | **362 舰** | **+35 舰**（+既有 2 舰扶正） |
| **舰级总数** | 134 级 | **157 级** | **+23 级** |
| **武器实体（正文 / 有图）** | 226（226 / 205） | **236（236 / 215）** | **+10 武器（+10 正文 / +10 有图）** |
| **战役与战术回放** | 24 战役 / 24 回放 | **25 战役 / 25 回放** | **+1（爪哇海海战 `java-sea-1942`）** |
| **行动 / 指挥官 / 争议库** | 6 / 94 / 15 | **6 / 97 / 16** | **+3 名将 / +1 实名争议库** |
| **权威来源（零 Tier E）** | 1,570 条 | **1,667 条** | **+97 条** |
| **双路质检原照** | 3,164 图 | **3,379 图** | **+215 图（全批 0 缺片）** |
| **静态构建页数** | 826 页 | **898 页** | **+72 页** |

### 10 项全量质检与构建门禁（全部 0 错通过）
- `scripts/validate.py --strict`：**0 错误 / 0 警告**
- `scripts/selftest.py`：**38 / 38 通过**
- `scripts/test_operation_links.py`：**通过**
- `scripts/audit_data.py`：**0 硬问题 / 0 切片问题 / 0 孤儿**（武器正文 `236/236`）
- `scripts/check_image_integrity.py`：**3,379 条图记录，0 损坏 / 0 缺失**，`data/images.yaml` 纯 CRLF（`LF == CRLF`, `LF_ONLY == 0`）
- `npm.cmd run check`：**0 errors / 0 warnings**
- `npm.cmd run build`：**898 page(s) built**
- `scripts/check_armament.py`：**362 / 362**
- `scripts/count_real_slice_gaps.py`：**39 / 362**（`1,477 / 1,539` 切片有图，Batch 1–8 零新增缺片）
- `scripts/check_slice_in_range.py`：**0 越界切片**

---

## 二、方案 C 分批交付总账（Batch 0 – Batch 8）

| 批次 | 内容摘要 | 新增国家 / 战舰 / 武器 | Git 提交 |
|---|---|---|---|
| **Batch 0** | 23 国底层枚举、`buildTree('nation')` 跨国分树、二战窗口归属、`piorun` & `achilles` 扶正 | 亮出波兰 1 / 新西兰 1 | `0bdd336` |
| **Batch 1** | 澳大利亚重巡三杰（`australia`, `canberra`, `shropshire`）+ 萨沃岛 5/5 & 苏里高 8/8 闭环 | +澳大利亚 3 | `fa422c9` |
| **Batch 2** | 澳大利亚 9/9 收官（`sydney`, `perth`, `hobart`, `stuart`, `vampire`, `arunta` + `47in-45-mk1` + 双名将） | +澳大利亚 6 / +1 武器 / +2 名将 | `0f6a1aa` |
| **Batch 3** | 荷兰主力 4 舰 + **爪哇海海战**（15 舰联动 / NE10m 零穿陆回放 / 3 组实名争议）+ 多尔曼少将 | +荷兰 4 / +1 武器 / +1 战役 | `27c525b` |
| **Batch 4** | 波兰（`blyskawica`, `grom`, `120mm-50-bofors-m34`）+ 加拿大（`haida`, `uganda`, `sackville`） | +波兰 2 / +加拿大 3 / +1 武器 | `eed0544` |
| **Batch 5** | 新西兰（`leander`）+ 挪威（`stord`, `eidsvold`, `21cm-44-eoc`）+ 北角 & 纳尔维克闭环 | +新西兰 1 / +挪威 2 / +1 武器 | `90845c9` |
| **Batch 6** | 罗马尼亚（`regina-maria`, `marasti` → 康斯坦察 6/6 闭环）+ 希腊（`georgios-averof`, `vasilissa-olga`, `234mm-45-armstrong`） | +罗马尼亚 2 / +希腊 2 / +1 武器 | `558dfaa` |
| **Batch 7** | 芬兰（`vainamoinen` 首型柴电舰级, `ilmarinen`, `254mm-45-bofors`）+ 瑞典（`sverige`, `283mm-45-bofors`）+ 西班牙（`canarias`） | +芬兰 2 / +瑞典 1 / +西班牙 1 / +2 武器 | `c67c43e` |
| **Batch 8** | 中国（`ning-hai`, `ping-hai`, `chung-king`）+ 巴西（`minas-geraes`, `12in-45-elswick-l`）+ 阿根廷（`rivadavia`, `12in-50-bethlehem`）+ 智利（`almirante-latorre`, `14in-45-mk1`） | +中国 3 / +巴西 1 / +阿根廷 1 / +智利 1 / +3 武器 | 本次提交 |

---

## 三、本机环境与不可触碰边界（下次会话必读）

1. **禁止触碰或暂存本地未提交文件**：`astro.config.mjs`、`wrangler.toml`、`work/`（每次提交一律显式 `'C:\Program Files\Git\cmd\git.exe' add -- <exact paths>`）。
2. **网络代理**：使用静态代理 `http://127.0.0.1:10808`（`$env:HTTPS_PROXY='http://127.0.0.1:10808'; $env:HTTP_PROXY='http://127.0.0.1:10808'`）。
3. **跨国归属规则**：`src/lib/data.ts` 的 `primaryValue(shipId, 'identity.nation')` 优先读单舰 `facts`；跨国移交舰在舰级保留原建造国、单舰仅写受让国时间窗（如 `chung-king`、`uganda`、`shropshire`），而遭敌军战沉打捞改装或战时短暂征购之舰（如 `ning-hai`、`ping-hai`、`almirante-latorre`）在单舰不写他国 `identity.nation`，统一以 `identity.operator` 与 `identity.name_original` 精确记录全生涯变迁。
4. **图片与 CRLF 红线**：批量图检必须派独立只读 `research` 子代理双路审核；`data/images.yaml` 一律二进制 `'ab'` 追加纯 CRLF。

---

## 四、后续可选方向（供哥哥下次拍板）

1. **历史战役与回放深挖**：围绕已入库战舰继续补齐地中海/大西洋/太平洋高知名度经典战役（如马耳他 K 舰队杜伊斯堡夜战、拉普拉塔河深度升级、奥兰/斯凯尔基浅滩、日德兰一战特辑等）。
2. **老舰缺片清零与画质精修**：全站 39 艘早期主力舰仍余 62 个无图切片（4%），可按国别集中补齐至接近 100% 全切片有图。
3. **工程体验二期**：移动端交互细化、对比器多维图表、时间轴联动优化等。

### 下次开场参考话术
> 先读 `项目交接-Dockyard-2026-12-14-方案C中小海军全线完结.md`。当前全站已达 362 舰 / 157 级 / 236 武器（236/236 正文，215/236 有图）/ 25 战役与回放 / 6 行动 / 97 指挥官 / 16 争议库 / 1,667 来源 / 3,379 图 / 898 静态页 / 22 国，方案 C 全线完结上线（https://dockyard.top）。接下来我们做：……
