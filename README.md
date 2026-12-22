# 船坞 · Dockyard

二战战舰与海战史料档案库。全站按字段级时间窗记录舰艇服役期构型与技术参数变更，逐条标注文献出处与证据层级，并列留存史料分歧，辅以海战事件流、战术回放与多舰横向对比功能。

在线站点：<https://dockyard.top>

![船坞首页预览](docs/assets/home.png)

---

## 编目原则与数据模型

### 字段级时间窗

舰艇在服役期间会经历改装、武备增减、雷达换装、涂装变更与编制调整。站内每项可变参数均以独立事实记录（`fact`）存录，附带日精度的生效时间窗（`valid: { from, to }`）。

单舰档案仅记录相对舰级的差异项、实测数据与特定时期状态，解析顺序为「单舰记录 → 舰级记录 → 未记载」。拖动页面时间轴时，整页参数按所选日期实时重算；缺乏可靠文献覆盖的时段统一标注为「未记载」。

### 文献溯源与证据分级

每条事实记录强制要求填写已登记的文献标识（`src`），无来源记录无法通过数据校验。文献统一编目于 `data/sources.yaml`，标明证据层级、采集日期与核查位置：

| 证据层级 | 文献类型 | 说明 |
|---|---|---|
| A | 一手档案 | 战争日志、射击报告、倾斜试验记录、原始图纸与官方机密文件，最高优先依据 |
| B | 同期官方出版物 | 当年度《简氏战舰》、海军部手册等，可作事实依据 |
| C | 权威二次文献 | Conway's、Garzke & Dulin、Campbell 等专业著作，可作事实依据并须注明出处 |
| D | 专题网站 | NavWeaps、KBismarck、CombinedFleet 等，优先交叉核验 |
| E | 百科与聚合站 | 维基百科、Wikidata 等，仅作检索线索，不作事实记录直接来源 |

文献证据层级（A–E）与单条记录置信度（A–C）分开标示，页面各项数值均可展开核查原始出处。

### 史料分歧并列留存

历史文献在排水量、航速、射程与战损归属等条目上常存出入。本站按三类情形分别处理，不作单方删改：

1. **统计口径不同**：拆分为独立字段并存（如条约标准排水量与公制标准排水量），各自注明口径。
2. **数值存在冲突**：同一字段与同一时间窗内出现多条文献记载时，按固定规则（证据层级 → 口径明确度 → 采集日期）确定页面默认显示值，其余记载以角标保留并可展开对照。
3. **学界尚无定论**：在 `data/narratives/` 中以争议条目并列呈现各方论据与原始文献，并标明存在争议。

### 注册表驱动渲染与横向对比

全站字段定义、计量单位（存储层统一公制，英制单位须在录入时换算）与比较语义均集中维护于 `data/fields.yaml`。带有 `compare: true` 标记的字段自动纳入多舰横向对比器，增补舰艇或字段无需修改对比器代码。

---

## 当前收录规模

| 类别 | 当前规模 |
|---|---|
| 战舰 / 舰级 | 654 艘 / 303 级（覆盖 22 国二战海军：**美 138**、**英 121**、**日 120**、**德 80**、法 55、意 50、苏 50 七大主力海军全员 50+ 舰且水面与潜艇全线闭环；**德国海军三期中量方案全线完结**：61→80 舰，填补 `minelayer`、`frigate` 两大 0 舰空白，五代自建鱼雷艇 5/5 闭环、海峡冲刺 6/6 驱逐满贯、巴伦支海 8/8 驱逐满贯、补齐伪装袭击舰/阿尔特马克补给舰与 U-29/48/73/110/995/234 六艘传奇潜艇；含英国主力舰 21/21 与郡级重巡 13/13 大满贯，美国二战战列舰 25/25 大满贯、独立级轻母 9/9、马里亚纳 TF 58 美航母 15/15、卡萨布兰卡航母 2/2、圣克鲁斯巡洋舰 100%，日本战列舰/战巡 12/12、重巡 18/18、马里亚纳 9 母与云龙型完工 3/3、坊之岬 10/10 全闭环，苏联驱逐领舰 7/7、巡洋舰 11/11、六大潜艇族 11 艇，法国战列舰 9/9、重巡 7/7、现代轻巡 11/11，意大利现代轻巡 15/15，外加 15 个中小国家海军与 10 国二战潜艇专题） |
| 单舰状态切片 | 2,332 片（651 艘有切片舰，2,160 片已配对应时期历史影像，覆盖率 92.6%） |
| 事实记录（`fact`） | 42,392 条 |
| 武器与装备 | 271 型（271/271 均含结构化参数与双语专文，249/271 配历史或博物馆影像；新增 `120mm-45-wf-mk6`） |
| 海战与战术回放 | 44 场海战（44/44 全部配备 NE10m 零穿陆交互式战术回放，35 场配历史影像；达成人类海战史 5 场航母对决 5/5 满贯，德国三期压轴新增「朱诺行动 / 光荣号海战」与四国 8 舰「乌尚特海战」），归属 6 项作战行动与独立经典战役 |
| 指挥官档案 | 142 位（122 位配历史肖像；德国三期新增马歇尔、舍普克、莱曼-维伦布罗克、舒尔策） |
| 争议叙述（`narrative`） | 86 组（34 份专题档案，覆盖主力舰、潜艇及光荣号/乌尚特/海峡冲刺/珍珠港/第二次锡尔特/马六甲海峡等多场经典海战争议） |
| 注册字段 / 登记来源 | 223 个 / 2,608 条（零 Tier E 百科作事实来源） |
| 影像索引 | 4,510 条（A 档公有领域与 CC0 共 4,246 条，B 档署名许可 264 条；静态站共 1,435 页） |

以上为当前仓库快照统计，最新数据以[在线站点首页](https://dockyard.top)实时计算结果为准。

---

## 本地运行与校验

环境要求：Node.js 18+，Python 3.10+（用于数据校验与完整性核查脚本）。

```bash
git clone https://github.com/Mizuki-77/dockyard.git
cd dockyard

npm install
python -m pip install -r requirements.txt

npm run dev          # 启动本地预览（http://localhost:4321）
```

构建、类型检查与数据核查命令：

```bash
npm run check                               # Astro 与 TypeScript 类型检查
npm run build                               # 生成静态站点至 dist/
python -X utf8 scripts/validate.py          # 数据层全量规则校验
python -X utf8 scripts/selftest.py          # 校验器单元测试
python -X utf8 scripts/audit_data.py        # 跨文件引用与结构对账
python -X utf8 scripts/check_image_integrity.py  # 影像台账六项核查（需安装 Pillow）
```

说明：
- 仓库内本地归档影像（`public/img/`）约 930.5 MB。仅查阅数据层可使用 `git clone --depth 1` 或稀疏检出。
- `scripts/check_image_integrity.py` 依赖可选包 `Pillow`（`python -m pip install Pillow`）。
- `scripts/check_armament.py`、`scripts/count_real_slice_gaps.py` 与 `scripts/check_slice_in_range.py` 读取 `dist/` 中的静态构建产物，须在执行 `npm run build` 后运行。

---

## 仓库结构

```text
data/                          结构化数据层（2,806 个 YAML 文件）
├── ships/                     单舰档案（654 份，记录差异项与单舰事件）
├── classes/                   舰级公共数据（303 份）
├── slices/                    单舰时期状态切片（651 份，共 2,332 片）
├── battles/                   海战档案（44 场）
├── battle-replays/            海战战术回放剧本（44 份）
├── operations/                作战行动系列（6 项）
├── commanders/                指挥官任期与履历（142 位）
├── articles/                  舰船专文（654 篇）
├── weapon-articles/           武器与装备专文（271 篇）
├── narratives/                史料争议叙述（34 份，共 86 组）
├── fields.yaml                字段注册表（223 个字段，驱动渲染、校验与对比）
├── sources.yaml               文献来源登记表（2,608 条）
└── images.yaml                历史影像台账（4,510 条）

src/                           Astro 5 前端源码
├── pages/                     站点路由（ships / classes / battles / operations /
│                              weapons / commanders / compare / sources / help）
├── lib/                       数据加载、时间窗解析、目录树与回放引擎
├── components/                页面组件（含时间轴、战术回放、目录与纠错入口）
├── styles/global.css          设计变量与全站排版样式（海军档案馆纸面风格，自托管思源宋体）
└── layouts/                   基础页面骨架

public/img/                    本地归档历史影像（4,488 个文件）

scripts/
├── validate.py                数据层全量校验（字段、时间窗、来源、引用与 YAML 结构）
├── selftest.py                校验器单元测试
├── audit_data.py              7 项数据一致性对账
├── check_image_integrity.py   影像台账六项核查（缺失、重录、多主图、尺寸、实体引用与损坏文件）
├── check_armament.py          单舰页武备渲染核查
├── count_real_slice_gaps.py   状态切片配图覆盖率统计
├── check_slice_in_range.py    状态切片时间轴区间越界核查
├── test_operation_links.py    作战行动与战役交叉链接检查
├── patrol.py                  仓库只读巡检脚本
└── check_auth.ps1             本机 Git 推送凭据自检脚本

docs/                          框架设计、部署说明、新舰录入规范与战术回放文档
.github/
├── ISSUE_TEMPLATE/correction.yml   数据纠错 Issue 模板
└── workflows/health.yml            数据层自动健康检查（变更触发及每周定时运行）
```

---

## 数据格式与增补流程

单条事实记录（`fact`）示例：

```yaml
- field: displacement.standard                # 须已在 data/fields.yaml 注册
  value: 41700
  unit: t                                     # 存储层统一公制单位
  src: [kbismarck-bsweights]                  # 至少登记一项有效来源
  valid: { from: 1940-08-24, to: 1941-05-27 } # 日精度生效时间窗
  confidence: A
  note: 德方标准排水量口径
```

字段注册表（`data/fields.yaml`）定义示例：

```yaml
- id: speed.max
  label: { zh: 最大航速, en: Maximum speed }
  type: number
  unit: kn
  group: 动力
  compare: true       # 自动纳入多舰横向对比器
  better: higher      # none | higher | lower | context
```

其中 `better: context` 用于标识不可脱离背景单向评判优劣的参数（如装甲厚度须结合布置形式与倾角评估），对比表中不作高低高亮。完整数据模型参见 [docs/00-framework.md](docs/00-framework.md)。

增补一艘舰艇的标准步骤参见 [docs/30-new-ship-workflow.md](docs/30-new-ship-workflow.md)，战术回放制作规范参见 [docs/63-battle-replay-handoff-and-workflow.md](docs/63-battle-replay-handoff-and-workflow.md)：

1. 在 `data/sources.yaml` 登记文献来源，标明证据层级与采集日期。
2. 编写或复用 `data/classes/<class>.yaml` 中的舰级公共数据。
3. 编写 `data/ships/<ship>.yaml` 中的单舰差异项、实测数据及时间窗记录。
4. 按服役期构型变化补充 `data/slices/<ship>.yaml` 与对应专文。
5. 在 `data/images.yaml` 登记影像元数据、原始链接、许可层级与署名信息。
6. 执行 `validate.py`、`selftest.py`、`audit_data.py` 与 `npm run build` 确认无误后提交。

数据录入须遵守四项基本约束：字段须来自注册表、时间窗必填、来源必填、史料分歧须并列留存。

---

## 部署

站点输出为纯静态文件，当前经 `wrangler.toml` 部署于 Cloudflare Workers：

```bash
npm run deploy       # astro build && wrangler deploy
```

构建产物位于 `dist/`，可直接托管于任意静态站点服务（如 Cloudflare Pages、Netlify、Vercel、GitHub Pages 或自建 Nginx）。如需更换域名，可修改 `astro.config.mjs` 中的默认 `site` 配置，或在构建时通过环境变量指定：

```bash
PUBLIC_SITE=https://your.domain npm run build
```

部署细节参见 [docs/10-deploy.md](docs/10-deploy.md)。

---

## 勘误与反馈

如发现数值、史实、译名或影像归属出入，可通过[数据纠错模板](.github/ISSUE_TEMPLATE/correction.yml)提交 Issue；亦可在在线站点任意参数旁点击 `⚠` 标记，系统将自动预填页面地址、字段名、当前取值与来源信息。

提交修订建议时请注意以下原则：

- **须附可核查出处**：请提供具体档案编号、出版物书名与页码或专题站链接，以便作为新证据核验入库。无文献依据的修改无法通过校验流程。
- **保留史料分歧**：对于不同权威文献间的数值出入或学术争议，本站按原口径并列增补，不删除另一方既有记载。

---

## 许可协议与版权声明

- **源代码**（`src/`、`scripts/` 及构建配置文件）：采用 [MIT License](LICENSE)。
- **结构化数据与文档**（`data/`、`docs/`）：采用 CC BY-SA 4.0 协议。
- **历史影像**（`public/img/`）：逐条在 `data/images.yaml` 中登记 `license_tier`、`license`、`credit` 与 `source_url`。A 档为公有领域与 CC0 影像，B 档为 CC BY / CC BY-SA 署名许可或标明授权待核实条目；C 档限制性版权影像不予收录。本站非营利运行，不含商业广告与赞助，转载影像时请遵守索引中注明的原始许可条款。

---

## English Summary

**Dockyard** is a static WWII warship and naval battle archive built with Astro 5 and a structured YAML data layer, deployed on Cloudflare Workers.

Each mutable technical parameter is stored as a time-windowed `fact` backed by at least one registered source in `data/sources.yaml` (graded across evidence tiers A–E). Multiple source readings for the same field and period are preserved side by side, while broader historiographical disputes are documented in `data/narratives/`. A central field registry (`data/fields.yaml`, 223 fields) drives metric normalization, page rendering, validation (`scripts/validate.py`), and the cross-ship comparison table. The archive currently covers 635 warships across 293 classes and 22 nations (all seven major navies at 50+: 138 US, 120 Royal Navy [tied #2, including 13/13 County-class cruisers], 120 IJN, 61 Kriegsmarine, 55 Marine Nationale, 50 Regia Marina, and 50 Soviet Navy, plus 73 WWII submarines across 10 nations), 270 weapons (248 imaged), 42 naval battles with interactive NE10m tactical replays (33 imaged, including all 5 WWII carrier-vs-carrier battles, Second Sirte, and Malacca Strait), 6 operations, 138 commanders (119 with portraits), 32 narrative files (82 disputes), 2,289 timeline slices (2,145 imaged), 41,491 facts, 2,549 registered sources (zero Tier E used for facts), and 4,489 cataloged historical images (1,399 static pages).

Live site: <https://dockyard.top>
