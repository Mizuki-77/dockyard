# 项目交接报告 · Dockyard（2026-12-29 · Phase 1A-1 美舰首批图库扩充）

> 日期：2026-12-29（Asia/Shanghai）
> 工作区：`d:\deepseek harness\website-warships`（分支 `main`）
> 上一交接：[项目交接-Dockyard-2026-12-29-Phase0基建与画师图库上线.md](项目交接-Dockyard-2026-12-29-Phase0基建与画师图库上线.md)
> 关联总规划：[全站舰艇海量配图与图纸扩充总规划-2026-12-29.md](docs/全站舰艇海量配图与图纸扩充总规划-2026-12-29.md)

---

## 一、本轮完成摘要（Batch `1a-1` + `1a-1b`）

- **范围**：Phase 1A（S 级 · 美国主力明星舰，32 艘）按缺口降序首批 **16 艘**。
- **净增入库**：**+294 张 WebP**（`1a-1`: 290/291，仅 `west-virginia_02` 偶发下载失败 1 张；`1a-1b` 补救: 4/4），**全部为 Tier A 公有领域（`pd`: 294/294）**，新增总体积 **53.2 MiB**（均图约 **185 KB**）。
- **分类分布**：`plan`: **36** | `action`: **96** | `detail`: **54** | `profile`: **108**。
- **全站线图数量跃升**：由 **5 张提升至 41 张**（`+720%`）。
- **流水线加固**（`work/img_pipeline/` 已忽略不入 Git）：
  - `common.py`：`429`/`503` `Retry-After` 与指数退避。
  - `discover_rich.py`：`--from-queue` 按缺口降序排队、读取 `identity.pennant_number` 并扩展美舰改号（`CV->CVA/CVS/CVT`、`CVN<->CVAN`、`CA->CL`）、Commons 分类分页（150）+ 高价值子分类遍历、Channel A 策划线图池（682 条，7 分类）、Channel B Internet Archive USN `Booklet of General Plans`（硬拦截受限声明，本批自动跳过受限项 `cva9bogp1960`）、`ia_page_priority()` 不再误排同时含 `cover` 与 `outboard/inboard profile` 的单张图纸、零汉字英文署名清洗。
  - `sheet_review.py`：图板标出 `cand_id`、`review_manifest.json` 补齐元数据、日期规范化与英文署名零汉字清洗。
  - `ingest_batch.py`：60s/4 次重试、`while` 唯一文件名保护、严格 CRLF / 日期 / 零汉字英文元数据断言。
- **上下文隔离与盲审**：`1a-1` 拼 25 张单审 + 4 张双盲 16 格图板，派 **9 路只读 `research` 子代理**独立盲审（主会话零读图）；`1a-1b` 4 张线图派 **2 路只读 `research` 子代理** 2/2 盲审通过。成功拦截错舰（`franklin_01` CVB-42、`tennessee_13/23` ACR-10）、模型（`mississippi_14..19`）、电视剧拍摄照（`lexington_27/28`）、电路/家具图（`california_11/12`）、文字日志/电报与跨舰重图。

---

## 二、Batch `1a-1` + `1a-1b` 16 艘实测明细

| `ship_id` | 中文名 | 原图 → 现图 | 净增 | 新增线图 | 现线图 | 剩余缺口 | 状态 |
|---|---|---:|---:|---:|---:|---:|---|
| `enterprise-cvn65` | 企业号（CVN-65） | 1 → 17 | +16 | +1 | 1 | 8 | `pending` |
| `south-dakota` | 南达科他号 | 6 → 24 | +18 | +4 | 4 | 1 | `pending` |
| `bunker-hill` | 邦克山号 | 6 → 26 | +20 | +5 | 5 | 0 | `done` |
| `north-carolina` | 北卡罗来纳号 | 6 → 31 | +25 | +1 | 1 | 0 | `needs_plan` |
| `washington` | 华盛顿号 | 6 → 22 | +16 | +1 | 1 | 3 | `pending` |
| `lexington-cv2` | 列克星敦号（CV-2） | 7 → 27 | +20 | +5 | 5 | 0 | `done` |
| `saratoga` | 萨拉托加号 | 7 → 28 | +21 | +2 | 2 | 0 | `done` |
| `intrepid` | 无畏号 | 8 → 30 | +22 | +0 | 0 | 0 | `needs_plan` |
| `maryland` | 马里兰号 | 8 → 20 | +12 | +0 | 0 | 5 | `pending` |
| `tennessee` | 田纳西号 | 8 → 22 | +14 | +4 | 4 | 3 | `pending` |
| `west-virginia` | 西弗吉尼亚号 | 8 → 27 | +19 | +3 | 3 | 0 | `done` |
| `essex` | 埃塞克斯号 | 9 → 34 | +25 | +3 | 3 | 0 | `done` |
| `california` | 加利福尼亚号 | 9 → 23 | +14 | +1 | 1 | 2 | `pending` |
| `franklin` | 富兰克林号 | 9 → 31 | +22 | +0 | 0 | 0 | `needs_plan` |
| `mississippi` | 密西西比号 | 9 → 19 | +10 | +1 | 1 | 6 | `pending` |
| `lexington` | 列克星敦号（CV-16） | 10 → 30 | +20 | +5 | 5 | 0 | `done` |

> **偶发失败记录**：`west-virginia_02`（`https://archive.org/download/bb48bogp1939/03%20-%20outboard%20profile.jpg`）在 `ingest_batch.py` 阶段下载失败 1 次；本舰已另有 3 张合法线图（含 `bb48bogp1939` 内剖面与 NARA 合拼图及 `bb48bogp1944` 甲板总图）且状态已 `done`，可按需后续补回。

---

## 三、全站指标、门禁与 R2 同步结果

- **台账总记录**：**6,742 条**（单舰图 **5,542 张**，全站 `plan` 线图 **41 张**）
- **磁盘与图床**：
  - `public/img/` 本地：**6,740 文件**，**1,409.5 MiB（1.478 GB）**（另有 2 组历史同文件跨实体记录保持未动）
  - R2 <https://img.dockyard.top>：本轮上传 **294** / 跳过 **6,446** / 孤儿 **0** / 失败 **0**，`--check` **6,740 / 6,740 MD5 与大小全一致**
  - `work/` 体积：**6.16 MiB**（已清理本轮 `thumbs/`、`sheets/`、`meta_shards/`、`shards_out/` 临时图板缓存，仅留轻量 JSON 审计记录）
- **校验门禁**（全部退出码 `0`）：
  1. `scripts/check_image_integrity.py`：**PASS**（0 缺失 / 0 主图冲突 / 0 尺寸不符 / 0 损坏 / 0 孤儿 / 0 超 1MB）
  2. `scripts/validate.py --strict`：**PASS**（0 错误 / 0 警告）
  3. `scripts/audit_data.py`：**PASS**（0 硬问题 / 0 切片问题 / 0 孤儿，日期全部可解析）
  4. `scripts/check_line_endings.py`：**PASS**（**6,746 / 6,746** 合规，`data/images.yaml` 纯 CRLF，其余纯 LF）
  5. 新增 294 条断言：**PASS**（0 汉字污染、0 非法日期、0 新增 `primary: true`、294/294 Tier A `pd`）
- **受保护文件**：`astro.config.mjs`、`wrangler.toml`、`work/`、`.env.r2`、`public/img/` 均未暂存或篡改。
- **未执行部署与全量 `check_all.mjs`**：按总规划里程碑节奏，将在 Phase 1D 完结（或每 2–3 会话）统一跑 `check_all.mjs` 10/10 与 `wrangler deploy` 上线；线上仍保持 Phase 0 版本 `e824b8b7-13fd-4db0-a814-4d2caabff4ac`（但新图已就绪于 R2，且旧记录未动）。

---

## 四、下轮待续清单（Batch `1A-2`）

### 1. Phase 1A 剩余 16 艘主力明星舰（按缺口优先）

- `pennsylvania` (10/25, gap=15, plan=0, `pending`)
- `new-orleans` (11/25, gap=14, plan=0, `pending`)
- `ranger` (11/25, gap=14, plan=0, `pending`)
- `new-york` (11/25, gap=14, plan=0, `pending`)
- `portland` (12/25, gap=13, plan=0, `pending`)
- `iowa` (12/25, gap=13, plan=0, `pending`)
- `san-francisco` (14/25, gap=11, plan=0, `pending`)
- `hornet` (14/25, gap=11, plan=0, `pending`)
- `missouri` (14/25, gap=11, plan=0, `pending`)
- `new-jersey` (17/25, gap=8, plan=0, `pending`)
- `salt-lake-city` (17/25, gap=8, plan=0, `pending`)
- `indianapolis` (17/25, gap=8, plan=0, `pending`)
- `wisconsin` (19/25, gap=6, plan=0, `pending`)
- `minneapolis` (21/25, gap=4, plan=0, `pending`)
- `yorktown` (21/25, gap=4, plan=0, `pending`)
- `enterprise` (25/25, gap=0, plan=0, `needs_plan`)

### 2. Batch `1A-1` 可选尾项（可并入 `1A-2` 或 Phase 3B 横扫）

- **0 线图但图数较足**：`intrepid` (30)、`franklin` (31)、`maryland` (20, gap=5)
- **仅 1 张线图或少量缺口**：`enterprise-cvn65` (17/25, gap=8, plan=1)、`mississippi` (19/25, gap=6, plan=1；IA 有超大 `bb41gad1915` 1915 装甲布置图可选)、`washington` (22/25, gap=3, plan=1)、`california` (23/25, gap=2, plan=1)、`tennessee` (22/25, gap=3, plan=4)、`south-dakota` (24/25, gap=1, plan=4)、`north-carolina` (31, plan=1)
- **待重拉单张**：`west-virginia_02`（IA `bb48bogp1939` `03 - outboard profile.jpg`）

---

## 五、下次开场话术

```text
先读 项目交接-Dockyard-2026-12-29-Phase1A-1美舰首批图库扩充.md 和 docs/全站舰艇海量配图与图纸扩充总规划-2026-12-29.md。
Phase 1A-1 已完成并提交推送（+294 张 Tier A 公有领域 WebP，其中 +36 张合法线图；台账 6,742 条，单舰 5,542 张，全站 plan 41 张；R2 6,740/6,740 MD5 全一致，1,409.5 MiB；4 项门禁与零汉字断言全绿；work/ 流水线四件套已修补到位，astro.config.mjs、wrangler.toml、work/、.env.r2 保持未动）。
本轮继续推进 **Phase 1A-2（S 级 · 美国主力明星舰剩余 16 艘）**：
1. 用 work/img_pipeline/discover_rich.py --batch 1a-2 指定剩余 16 艘（pennsylvania, new-orleans, ranger, new-york, portland, iowa, san-francisco, hornet, missouri, new-jersey, salt-lake-city, indianapolis, wisconsin, minneapolis, yorktown, enterprise），重点收割 USN Booklet of General Plans / NARA / NHHC 合法 Tier A/B 线图与高清细节（注意 skip 已受限项，IA 大图留意 PIL 像素上限），必要时顺手补回 1A-1 偶发失败的 west-virginia_02 与 maryland/intrepid/franklin 的合法线图；
2. 用 sheet_review.py 拼 16 格 contact sheet，派只读 research 子代理做单审/双盲审核（主会话严禁直读图片），合并裁决后用 ingest_batch.py 入库并 refresh progress_board.py；
3. 收尾跑通 check_image_integrity.py、validate.py --strict、audit_data.py、check_line_endings.py（data/images.yaml 纯 CRLF，其余纯 LF）、sync_r2_images.py --proxy http://127.0.0.1:10808（含 --check），清理本轮临时缩略图缓存，仅提交轻量台账并普通 git push origin main，视节奏跑一次 check_all.mjs + wrangler deploy 或准备切入 Phase 1B（S 级日舰）。
```
