# 船坞 · Dockyard

一战与二战战舰及海战史料档案库。全站按字段级时间窗记录舰艇服役期构型与技术参数变更，逐条标注文献出处与证据层级，并列留存史料分歧，辅以海战事件流、战术回放与多舰横向对比功能。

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
| 战舰 / 舰级 | **1,100 艘** / 490 级（覆盖 **30 国**一战与二战海军活跃服役史，**30/30 活跃国家全员 ≥ 2 艘**，含二战 **957 艘**、一战 **135 艘**［德 34、英 32、美 14、俄罗斯帝国 12、奥匈 10、日 10、法 10、意 9、澳 2、土 2］、战间期 **8 艘**与 **122 艘潜艇**［一战 10 艘，覆盖 13 国］；按首次服役/舰级归属计：美 228、英 215、日 194、德 133［含一战 34］、法 83、意 77、苏 56、澳 14、俄罗斯帝国 12、荷 12、奥匈 10 等；**二战明星满编扩编完结（1,050→1,100）**：+50 舰 / +7 新级［`commencement-bay`、`somers`、`michel`、`widder`、`stier`、`tuman`、`o-21`］/ +1 新武器［`88mm-45-bofors`］/ +41 张 2/2 双路盲审影像［覆盖 33/50 舰，17 舰诚实留白，另有 4 处副切片留白］，收口埃塞克斯二战 17/17、桑加蒙 4/4、阳炎 19/19、朝潮 10/10、白露 10/10、秋月 12/12、皇冠殖民地 11/11、二战 15 寸重炮舰 4/4、纳尔维克 10/10、1936 型 6/6 与 HSK 9/9，全站武备渲染 **1,100/1,100（100%）**） |
| 单舰状态切片 | 3,058 片（2,067 片直挂时期对应影像，其余缺确认图处诚实留空或沿用同舰主图，0 越界） |
| 事实记录（`fact`） | 57,737 条（舰级 31,964 + 单舰 25,773） |
| 武器与装备 | 369 型（369/369 均含结构化参数与双语专文，312 型有图；单舰武备渲染 **1,100/1,100，100%**） |
| 海战与战术回放 | 73 场海战（73/73 全部配备 NE10m 零穿陆交互式战术回放，73 场配历史战照/航迹图，归属 9 项作战行动与独立经典战役；**一战战役生态扩编方案 C 完结**：+13 场一战/对马海战、+13 份回放、+3 项行动） |
| 指挥官档案 | 194 位（177 位配肖像；新增 22 位一战/对马名将，其中 17 位配 2/2 双路盲审肖像，5 位诚实留白：`horace-hood`、`hugh-evan-thomas`、`john-glossop`、`miklos-horthy`、`mikhail-bakhirev`） |
| 争议叙述（`narrative`） | 138 组（62 份专题档案；新增 12 份 / 13 组一战与对马史料争议） |
| 注册字段 / 登记来源 | 223 个 / 3,508 条（舰艇事实层与新增来源均零 Tier E 百科直接来源） |
| 影像索引 | 5,945 条（A 档公有领域与 CC0 共 5,561 条，B 档署名许可 384 条；`public/img/` 5,944 文件约 1,249.3 MB，0 孤儿 / 0 缺失；静态站共 4,502 页［中英各 2,251 页］） |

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
- 仓库内本地归档影像（`public/img/`）约 1,249.3 MB。仅查阅数据层可使用 `git clone --depth 1` 或稀疏检出。
- `scripts/check_image_integrity.py` 依赖可选包 `Pillow`（`python -m pip install Pillow`）。
- `scripts/check_armament.py`、`scripts/count_real_slice_gaps.py` 与 `scripts/check_slice_in_range.py` 读取 `dist/` 中的静态构建产物，须在执行 `npm run build` 后运行。

---

## 仓库结构

```text
data/                          结构化数据层（4,573 个 YAML 文件）
├── ships/                     单舰档案（1,100 份，记录差异项与单舰事件）
├── classes/                   舰级公共数据（490 份）
├── slices/                    单舰时期状态切片（1,100 份，共 3,058 片）
├── battles/                   海战档案（73 场）
├── battle-replays/            海战战术回放剧本（73 份）
├── operations/                作战行动系列（9 项）
├── commanders/                指挥官任期与履历（194 位）
├── articles/                  舰船专文（1,100 篇）
├── weapon-articles/           武器与装备专文（369 篇）
├── narratives/                史料争议叙述（62 份，共 138 组）
├── fields.yaml                字段注册表（223 个字段，驱动渲染、校验与对比）
├── sources.yaml               文献来源登记表（3,508 条）
└── images.yaml                历史影像台账（5,945 条）

src/                           Astro 5 前端源码
├── pages/                     站点路由（ships / classes / battles / operations /
│                              weapons / commanders / compare / sources / help）
├── lib/                       数据加载、时间窗解析、目录树与回放引擎
├── components/                页面组件（含时间轴、战术回放、目录与纠错入口）
├── styles/global.css          设计变量与全站排版样式（海军档案馆纸面风格，自托管思源宋体）
└── layouts/                   基础页面骨架

public/img/                    本地归档历史影像（5,944 个文件，约 1,249.3 MB）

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

**Dockyard** is a static WWI & WWII warship and naval battle archive built with Astro 5 and a structured YAML data layer, deployed on Cloudflare Workers.

Each mutable technical parameter is stored as a time-windowed `fact` backed by at least one registered source in `data/sources.yaml` (graded across evidence tiers A–E). Multiple source readings for the same field and period are preserved side by side, while broader historiographical disputes are documented in `data/narratives/`. A central field registry (`data/fields.yaml`, 223 fields) drives metric normalization, page rendering, validation (`scripts/validate.py`), and the cross-ship comparison table. The archive currently covers 1,100 warships across 490 classes and 30 active nations (all 30 nations at 2+ ships on the active index; 957 WWII, 135 WWI across Germany [34], UK [32], US [14], Russian Empire [12], Austria-Hungary [10], Japan [10], France [10], Italy [9], Australia [2], and Ottoman Empire [2], and 8 interwar warships; first-service attribution: 228 US, 215 Royal Navy, 194 IJN, 133 German [incl. 34 WWI], 83 Marine Nationale, 77 Regia Marina, 56 Soviet Navy, 14 Australia, 12 Russian Empire, 12 Netherlands, and 10 Austria-Hungary; 122 submarines [10 WWI, 13 nations]; 1,100/1,100 armament rendering), 369 weapons (312 imaged), 73 naval battles with interactive NE10m zero-collision tactical replays (73 imaged), 9 operations, 194 commanders (177 with portraits), 62 narrative files (138 disputes), 3,058 timeline slices (2,067 directly imaged, 0 out-of-range), 57,737 facts, 3,508 registered sources (zero Tier E used for facts), and 5,945 cataloged historical images (5,944 files in `public/img/`, 1,249.3 MB, 0 orphans, 4,502 static pages [2,251 ZH + 2,251 EN]).

Live site: <https://dockyard.top>
