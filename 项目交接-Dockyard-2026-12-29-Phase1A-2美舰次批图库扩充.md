# 项目交接报告 · Dockyard（2026-12-29 · Phase 1A-2 美舰次批图库扩充）

> 日期：2026-12-29（Asia/Shanghai）
> 工作区：`d:\deepseek harness\website-warships`（分支 `main`）
> 上一交接：[项目交接-Dockyard-2026-12-29-Phase1A-1美舰首批图库扩充.md](项目交接-Dockyard-2026-12-29-Phase1A-1美舰首批图库扩充.md)（提交 `f49bffb4`）
> 关联总规划：[全站舰艇海量配图与图纸扩充总规划-2026-12-29.md](docs/全站舰艇海量配图与图纸扩充总规划-2026-12-29.md)

---

## 一、本轮完成摘要（Batch `1a-2` + `1a-2b` + `1a-2c`）

- **范围**：Phase 1A（S 级 · 美国主力明星舰，32 艘）剩余 **16 艘**，另补回 1A-1 偶发下载失败的 `west-virginia_02`（`1a-2b`）与修复 16-bit TIFF 解码后补入的 `iowa_16..20`（`1a-2c`）。
- **净增入库**：**+178 张 WebP**（`1a-2`: 172、`1a-2b`: 1、`1a-2c`: 5；新增总体积 **34.45 MiB**，均图 **198.2 KB**）。
  - **授权分布**：Tier A 公有领域 `pd`: **174 张** | Tier B `cc_by`（芬兰国家遗产局 `minneapolis_17..20`）: **4 张**。
  - **分类分布**：`plan`: **29** | `action`: **56** | `detail`: **45** | `profile`: **48**。
- **全站线图跃升**：由 **41 张提升至 70 张**（`+70.7%`，相对 Phase 0 基准 5 张已 **14×**）。
- **Phase 1A（S 级美舰 32 艘）汇总**：共 **835 张**（均 **26.1 张/舰**），其中合法线图 **65 张**（均 **2.0 张/舰**）；`done`: **14** | `needs_plan`: **6** | `pending`: **12**（合计剩余 `gap=59`）。
- **流水线修复**（`work/img_pipeline/` 已忽略不入 Git）：
  - `discover_rich.py` & `ingest_batch.py`：新增 `Image.MAX_IMAGE_PIXELS = 500_000_000` 防止超大 IA 蓝图触发炸弹保护。
  - `discover_rich.py` & `ingest_batch.py`：修复 **16-bit 灰度 TIFF（`I;16`）与 `I`/`F` 模式**直接 `.convert("RGB"/"L")` 饱和截断为纯白（`mean=255, std=0`）的 bug，改为安全位深缩放后再计算 `pHash`/编码 WebP；重转 `iowa_15`（`88.4 KB`, `std=65.0`）并补救入库 `iowa_16..20`。
  - 压缩 `san-francisco_02`（`1006.4 -> 685.4 KB`）与 `san-francisco_03`（`1095.7 -> 731.3 KB`）至 `q=82` 同分辨率，达成 **`单文件 >1MB: 0`**。
- **上下文隔离与盲审**：296 条候选拼 15 张单审 + 4 张双盲 16 格图板，派 **5 路只读 `research` 子代理**（3 路单审 + 2 路独立双盲）完成 **100% 覆盖**，主会话全程零读图。成功拦截 **119 条**：错配图纸（`yorktown_03` 实为 CV-6、`indianapolis_15` 实为货船配电盘）、192×43 缩略图（`new-jersey_01`）、乐高模型（`missouri_10`）、粗蓝框草稿（`iowa_03`）、家具座椅蓝图（`enterprise_14/16/17`）、封面/目录/管路原理图、人员合影/文字日志，以及 2 条双盲拦截的站内 `pHash=0` 重复图（`hornet_10`、`wisconsin_04`）。
- **1A-1 尾项探测**：`maryland`、`intrepid`、`franklin` 经 IA Booklet 探测均无新增可用未受限线图，按计划干净跳过；`1a-2` 自动跳过受限 IA 文档（`bb38bogp1927`、`bb38bogp1945`、`bb38bogp1945v2`、`cv4bogp1944`、`bb34bogp1942`、`bb34bogp1942v2`）。

---

## 二、Batch `1a-2` + `1a-2b` + `1a-2c` 实测明细（16 + 1 艘）

| `ship_id` | 中文名 | 原图 → 现图 | 净增 | 新增线图 | 现线图 | 剩余缺口 | 状态 |
|---|---|---:|---:|---:|---:|---:|---|
| `pennsylvania` | 宾夕法尼亚号 | 10 → 18 | +8 | +1 | 1 | 7 | `pending` |
| `new-orleans` | 新奥尔良号 | 11 → 16 | +5 | +1 | 1 | 9 | `pending` |
| `ranger` | 突击者号 | 11 → 29 | +18 | +0 | 0 | 0 | `needs_plan` |
| `new-york` | 纽约号 | 11 → 20 | +9 | +0 | 0 | 5 | `pending` |
| `portland` | 波特兰号 | 12 → 22 | +10 | +0 | 0 | 3 | `pending` |
| `iowa` | 衣阿华号 | 12 → 29 | +17 | +2 | 2 | 0 | `done` |
| `san-francisco` | 旧金山号 | 14 → 27 | +13 | +5 | 5 | 0 | `done` |
| `hornet` | 大黄蜂号 | 14 → 26 | +12 | +4 | 4 | 0 | `done` |
| `missouri` | 密苏里号 | 14 → 27 | +13 | +4 | 4 | 0 | `done` |
| `new-jersey` | 新泽西号 | 17 → 31 | +14 | +1 | 1 | 0 | `needs_plan` |
| `salt-lake-city` | 盐湖城号 | 17 → 18 | +1 | +0 | 0 | 7 | `pending` |
| `indianapolis` | 印第安纳波利斯号 | 17 → 25 | +8 | +3 | 3 | 0 | `done` |
| `wisconsin` | 威斯康星号 | 19 → 32 | +13 | +2 | 2 | 0 | `done` |
| `minneapolis` | 明尼阿波利斯号 | 21 → 34 | +13 | +0 | 0 | 0 | `needs_plan` |
| `yorktown` | 约克城号 | 21 → 32 | +11 | +2 | 2 | 0 | `done` |
| `enterprise` | 企业号 | 25 → 37 | +12 | +3 | 3 | 0 | `done` |
| `west-virginia` *(1a-2b)* | 西弗吉尼亚号 | 27 → 28 | +1 | +1 | 4 | 0 | `done` |

---

## 三、全站指标、门禁与 R2 同步结果

- **台账总记录**：**6,920 条**（单舰图 **5,720 张**，全站 `plan` 线图 **70 张**）
- **磁盘与图床**：
  - `public/img/` 本地：**6,918 文件**，**1,443.9 MiB（1.514 GB）**
  - R2 <https://img.dockyard.top>：本轮上传 **178** / 跳过 **6,740** / 孤儿 **0** / 失败 **0**，`--check` **6,918 / 6,918 MD5 与大小全一致**
  - `work/` 体积：**7.69 MiB**（已清理 `1a-2` 下 `thumbs/`、`sheets/`、`meta_shards/`、`shards_out/`，仅留轻量 JSON 审计记录）
- **校验门禁**（全部退出码 `0`）：
  1. `scripts/check_image_integrity.py`：**PASS**（`单文件 >1MB: 0`，0 缺失 / 0 损坏 / 0 孤儿）
  2. `scripts/validate.py --strict`：**PASS**（0 错误 / 0 警告）
  3. `scripts/audit_data.py`：**PASS**（0 硬问题 / 0 切片问题 / 0 孤儿）
  4. `scripts/check_line_endings.py`：**PASS**（**6,746 / 6,746** 合规，`data/images.yaml` 纯 CRLF `135,723` 行、0 裸 LF、0 裸 CR，其余纯 LF）
  5. 新增 178 条断言：**PASS**（0 汉字污染、0 非法日期、0 新增 `primary: true`、174 Tier A `pd` + 4 Tier B `cc_by`、0 空白/异常像素图、0 超 1MB）
- **受保护文件**：`astro.config.mjs`、`wrangler.toml`、`work/`、`.env.r2`、`public/img/` 均未暂存或篡改。
- **未执行部署与全量 `check_all.mjs`**：按总规划里程碑节奏，将在 Phase 1D 完结统一跑 `check_all.mjs` 10/10 与 `wrangler deploy` 上线；线上新图已全部同步就绪于 R2。

---

## 四、下轮待续清单（Phase 1B · S 级日本主力明星舰，39 艘，总缺口 503）

按缺口优先前 20 艘：
`akigumo` (0/25, gap=25), `kagero` (2/25, gap=23), `kasumi` (3/25, gap=22), `hamakaze` (4/25, gap=21), `asagumo` (5/25, gap=20), `kinugasa` (5/25, gap=20), `amatsukaze` (6/25, gap=19), `hiryu` (6/25, gap=19), `junyo` (6/25, gap=19), `shigure` (6/25, gap=19), `kumano` (7/25, gap=18), `suzuya` (7/25, gap=18), `yukikaze` (7/25, gap=18), `hyuga` (8/25, gap=17), `fuso` (9/25, gap=16), `haguro` (9/25, gap=16), `ise` (9/25, gap=16), `isokaze` (9/25, gap=16), `myoko` (9/25, gap=16), `yamashiro` (9/25, gap=16)

> 建议拆成 `1b-1`（前 20 艘）与 `1b-2`（后 19 艘）两轮执行，重点收割 Commons / ONI 222 识别线图 / 吴市与防卫研究所公开史料 / 日语维基公有领域图（严守 Tier A/B 与零汉字英文元数据，警惕同名二战/海自舰撞车如 `akigumo`/`kagero`/`yukikaze`/`hyuga`/`ise`/`myoko`/`haguro`/`kumano`/`suzuya` 等！）。

---

## 五、下次开场话术

```text
先读 项目交接-Dockyard-2026-12-29-Phase1A-2美舰次批图库扩充.md 和 docs/全站舰艇海量配图与图纸扩充总规划-2026-12-29.md。
Phase 1A 已完成（1A-1 +294 张含 36 线图，1A-2/2b/2c +178 张含 29 线图；32 艘 S 级美舰现 835 张、65 张合法线图；台账 6,920 条，单舰 5,720 张，全站 plan 70 张；R2 6,918/6,918 MD5 全一致，1,443.9 MiB；4 项门禁全绿且单文件 >1MB: 0；work/ 流水线已修复 PIL 500M 像素上限与 I;16 16-bit TIFF 纯白截断 bug；astro.config.mjs、wrangler.toml、work/、.env.r2 保持未动）。
本轮开启 **Phase 1B-1（S 级 · 日本主力明星舰首批 20 艘）**：
1. 用 work/img_pipeline/discover_rich.py --batch 1b-1 --ships akigumo,kagero,kasumi,hamakaze,asagumo,kinugasa,amatsukaze,hiryu,junyo,shigure,kumano,suzuya,yukikaze,hyuga,fuso,haguro,ise,isokaze,myoko,yamashiro --max-per-ship 20 抓候选，重点收割 Wikimedia Commons 单舰分类、ONI 222 合法识别线图、NARA/NHHC 日舰档案与合规 Tier A/B 图源（留意日舰与现代海自同名舰撞车，如 hyuga/ise/haguro/myoko/kumano/suzuya/asagumo/yukikaze 等）；
2. 用 sheet_review.py 拼 16 格 contact sheet，派只读 research 子代理单审/双盲审核（主会话严禁直读图片），合并裁决后用 ingest_batch.py 入库并 refresh progress_board.py；
3. 收尾跑通 check_image_integrity.py、validate.py --strict、audit_data.py、check_line_endings.py（data/images.yaml 纯 CRLF，其余纯 LF）、新入库断言（零汉字英文/零空白图/零超1MB）、sync_r2_images.py --proxy http://127.0.0.1:10808（含 --check），清理临时缩略图缓存，仅提交轻量台账并普通 git push origin main，准备下轮 Phase 1B-2。
```
