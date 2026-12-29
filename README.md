# 船坞 · Dockyard

一战、二战、冷战与现代战舰及海战史料档案库。全站按字段级时间窗记录舰艇服役期构型与技术参数变更，逐条标注文献出处与证据层级，并列留存史料分歧，辅以海战事件流、战术回放与多舰横向对比功能。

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
| 战舰 / 舰级 | **1,500 艘** / 812 级（覆盖 **47 个活跃国家**一战、二战、冷战与现代海军服役史［全员 ≥ 2 艘］，含二战 **957 艘**、**现代 200 艘**［39 国，零单舰孤岛］、冷战 **200 艘**［38 国］、一战 **135 艘**、战间期 **8 艘**与 **206 艘潜艇**［含核潜艇 50 艘］；**现代海军四期方案 A 完结（1,450→1,500）**：新增 `malaysia` / `saudi_arabia` / `algeria` 3 国、+50 舰 / +31 新级（+18 既有复用）/ +25 新武器 / +64 张严格 2/2 盲审原图［四期 51 + 三期留白救回 13］，全站武备渲染 **1,500/1,500（100%）**） |
| 单舰状态切片 | 3,477 片（0 越界） |
| 事实记录（`fact`） | 76,238 条（舰级 46,380 + 单舰 29,858） |
| 武器与装备 | 605 型（605/605 均含结构化参数与双语专文，466 型有图；单舰武备渲染 **1,500/1,500，100%**） |
| 海战与战术回放 | **100 场海战里程碑**（100/100 全部配备 NE10m 零穿陆交互式战术回放［含 2003 法奥与乌姆盖斯尔、2011 利比亚奥德赛黎明、2011 亚丁湾黎明行动、2006 哈尼特号、2016 梅森号、2000 科尔号、2010 天安舰、1999/2002 延坪海战、2008 阿布哈兹外海及 11 大冷战战役］，归属 29 项作战行动与独立经典战役；92 场有图） |
| 指挥官档案 | 257 位（203 位配肖像；现代四期新增 9 位史实指挥官，3 位新配肖像，另救回 2 位三期留白肖像） |
| 争议叙述（`narrative`） | 163 组（87 份专题档案；新增 3 份 / 3 组法奥清雷节奏、利比亚防区外与封锁、亚丁湾武力营救争议） |
| 注册字段 / 登记来源 | 235 个 / 3,685 条（舰艇事实层与新增来源均零 Tier E 百科直接来源） |
| 影像索引与 R2 图床 | 6,448 条（A 档公有领域与 CC0 共 5,872 条，B 档署名许可 576 条；`public/img/` 6,446 文件约 1,356.2 MB，托管于 Cloudflare R2 `https://img.dockyard.top`，0 孤儿 / 0 缺失） |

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
- 仓库内本地归档影像（`public/img/`）约 1,356.2 MB。仅查阅数据层可使用 `git clone --depth 1` 或稀疏检出。
- `scripts/check_image_integrity.py` 依赖可选包 `Pillow`（`python -m pip install Pillow`）。
- `scripts/check_armament.py`、`scripts/count_real_slice_gaps.py` 与 `scripts/check_slice_in_range.py` 读取 `dist/` 中的静态构建产物，须在执行 `npm run build` 后运行。

---

## 仓库结构

```text
data/                          结构化数据层（6,493 个 YAML 文件）
├── ships/                     单舰档案（1,500 份，记录差异项与单舰事件）
├── classes/                   舰级公共数据（812 份）
├── slices/                    单舰时期状态切片（1,500 份，共 3,477 片）
├── battles/                   海战档案（100 场）
├── battle-replays/            海战战术回放剧本（100 份）
├── operations/                作战行动系列（29 项）
├── commanders/                指挥官任期与履历（257 位）
├── articles/                  舰船专文（1,500 篇）
├── weapon-articles/           武器与装备专文（605 篇）
├── narratives/                史料争议叙述（87 份，共 163 组）
├── fields.yaml                字段注册表（235 个字段，驱动渲染、校验与对比）
├── sources.yaml               文献来源登记表（3,685 条）
└── images.yaml                历史影像台账（6,448 条）

src/                           Astro 5 前端源码
├── pages/                     站点路由（ships / classes / battles / operations /
│                              weapons / commanders / compare / sources / help）
├── lib/                       数据加载、时间窗解析、目录树与回放引擎
├── components/                页面组件（含时间轴、战术回放、目录与纠错入口）
├── styles/global.css          设计变量与全站排版样式（海军档案馆纸面风格，自托管思源宋体）
└── layouts/                   基础页面骨架

public/img/                    本地归档历史影像（6,446 个文件，约 1,356.2 MB；托管于 Cloudflare R2）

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
- **历史影像**（`public/img/` 与 `public/images/`）：逐条在 `data/images.yaml` 中登记 `license_tier`、`license`、`credit` 与 `source_url`。A 档为公有领域与 CC0 影像，B 档为 CC BY / CC BY-SA 署名许可或标明授权待核实条目；C 档限制性版权影像不予收录。本站非营利运行，不含商业广告与赞助，转载影像时请遵守索引中注明的原始许可条款。

---

## English Summary

**Dockyard** is a static WWI, WWII, Cold War & Modern warship and naval battle archive built with Astro 5 and a structured YAML data layer, deployed on Cloudflare Workers.

Each mutable technical parameter is stored as a time-windowed `fact` backed by at least one registered source in `data/sources.yaml` (graded across evidence tiers A–E). Multiple source readings for the same field and period are preserved side by side, while broader historiographical disputes are documented in `data/narratives/`. A central field registry (`data/fields.yaml`, 235 fields) drives metric normalization, page rendering, validation (`scripts/validate.py`), and the cross-ship comparison table. The archive currently covers 1,500 warships across 812 classes and 47 active nations (all 47 nations at 2+ ships; 957 WWII, 200 Modern [39 navies, adding Malaysia, Saudi Arabia & Algeria, zero single-ship modern navies], 200 Cold War [38 nations], 135 WWI, and 8 interwar warships; 206 submarines [incl. 50 nuclear submarines]; 1,500/1,500 armament rendering), 605 weapons (466 imaged), 100 naval battles with interactive NE10m zero-collision tactical replays (centennial milestone incl. Al-Faw 2003, Libya Odyssey Dawn 2011, Dawn of Gulf of Aden 2011, INS Hanit 2006, USS Mason 2016, USS Cole 2000, Cheonan 2010, Yeonpyeong 1999/2002, and Abkhazia 2008 alongside 11 Cold War campaigns), 29 operations, 257 commanders (203 with portraits), 87 narrative files (163 disputes), 3,477 timeline slices (0 out-of-range), 76,238 facts, 3,685 registered sources (zero Tier E used for facts), and 6,448 cataloged historical images (6,446 files in `public/img/`, 1,356.2 MB, hosted on Cloudflare R2 `https://img.dockyard.top`, 0 orphans).

Live site: <https://dockyard.top>
