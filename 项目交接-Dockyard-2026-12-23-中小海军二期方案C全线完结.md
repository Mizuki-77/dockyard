# Dockyard 项目交接 · 中小海军二期（方案 C 全谱系大扩）全线完结（2026-12-23）

> 基准提交：`f70862a`（法意三期交接 `6207a93`，Workers `badc26e7-7915-449d-8e48-4e9cba88e205`）
> 最终代码/部署提交：`18b670b`（线上 Workers Version `fecdabfd-7a51-4c78-86ef-722bd0b4a2c2`；`validate.py --strict` / `selftest.py` / `audit_data.py` / `check_image_integrity.py` / `check_slice_in_range.py` / `test_operation_links.py` / `astro check` 等全套校验全绿）
> 本轮范围：**中小海军二期 · 方案 C（+40 舰 / 28 活跃国家 / +8 武器 / +3 战役与 NE10m 零穿陆战术回放 / +3 争议库 / +6 指挥官）+ Batch 0 两处 UI 修复 + 线上 `[object Object]` 热修 + 全量体检 15 份切片修复**，全线交付并推送至 `origin/main` 与 `https://dockyard.top`。

---

## 一、前后对比总览（全部取自 `dist/data/manifest.json` 与校验脚本实测）

| 指标 | 基线（法意三期完结） | 终态（中小海军二期完结） | 增量 |
|---|---:|---:|---:|
| 战舰（`ships`） | 704 | **744** | **+40**（中小国 42→82） |
| 舰级（`classes`） | 318 | **338** | **+20** |
| 活跃国家 | 22（`turkey` 0 舰） | **28（零 0 舰国家）** | **+6**（激活土+新开泰/南斯拉夫/印/丹/葡） |
| 武器与装备（`weapons`） | 273 | **281**（252 有图） | **+8** |
| 战役与 NE10m 回放 | 47 / 47 | **50 / 50**（39 有战照） | **+3 / +3** |
| 作战行动（`operations`） | 6 | **6** | 0 |
| 指挥官（`commanders`） | 148（125 有肖像） | **154（129 有肖像）** | **+6（+4 肖像）** |
| 争议叙述（文件 / 组数） | 37 / 95 | **40 / 101** | **+3 / +6** |
| 单舰状态切片（有图 / 越界） | 2,432（2,226 / 0） | **2,508（2,299 / 0）** | **+76（+73，91.7%）** |
| 事实记录（`facts`） | 44,100 | **45,546**（零 Tier E） | **+1,446** |
| 注册字段 / 登记来源 | 223 / 2,800 | **223 / 2,852** | **+52** |
| 影像索引 / 磁盘文件 / 孤儿 | 4,597 / 4,596 / 0 | **4,660 / 4,659 / 0** | **+63（967.1 MB）** |
| 静态 HTML 页 | 1,512 | **1,589** | **+77** |
| `data/` YAML 总数 | — | **3,154** | — |

---

## 二、分批提交与线上部署台账（Batch 0–11 + 线上热修与全量体检收口）

| 批次 | Commit | Workers Version ID | 主要交付 |
|---|---|---|---|
| **Batch 0** | `085e2b2` | `5662f7ba-53b1-4fb6-b077-78a23da801c0` | +5 国枚举、`SHIP_FAME_ORDER` 82 舰、`ROLE_BY_WEAPON` 8 主炮、5 组对比预设、规划文档、**修复指挥官时间轴圆点重叠与 `1005px` 顶栏裁切** |
| **Batch 1** | `68e8d22` | `51e2332a-fa7f-4174-bd1b-ca12692a990e` | 708 舰 / 24 国 / 274 武器（`yavuz`、`thonburi`、`songkhla`、`chonburi`、`28cm-sk-l50`，反链 `koh-chang-1941`） |
| **Batch 2** | `cda29e9` | `c006ff1d-6aef-4724-ac97-9c996b2b3cc8` | 712 舰 / 荷 10（`witte-de-with`、`evertsen`、`isaac-sweers`、`sumatra`，反链 `java-sea-1942`） |
| **Batch 3** | `9a10c23` | `d145c25c-4ada-44d1-a381-e775b136cb34` | 718 舰 / 澳 12 / 波 7（`voyager`、`vendetta`、`napier`、`kujawiak`、`garland`、`burza` / `wicher.yaml`） |
| **Batch 4** | `b7e9775` | `5494b79e-bcee-4c37-ab9a-7dd84f90444e` | 723 舰 / 25 国（新开 `india`：`bengal`/`sutlej`；`athabaskan`、`ontario`/`minotaur-1943`、`gambia`） |
| **Batch 5** | `4734c9c` | `4349f33a-6d81-4c31-86e3-d2a1dd0267ff` | 728 舰 / 26 国（新开 `yugoslavia`：`dubrovnik`/`zagreb`、`140mm-56-skoda`/`120mm-46-skoda`；`amiral-murgescu`、`regele-ferdinand`、`adrias`） |
| **Batch 6** | `7ec8200` | `320c9341-3c03-4d5c-b920-ba989f19dc46` | 734 舰 / 27 国 / 278 武器（新开 `denmark`：`niels-juel`+`150mm-45-bofors`；`norge`、`svenner`、`gotland`+`152mm-55-bofors`、`drottning-victoria`、`vetehinen`） |
| **Batch 7** | `25eb6a6` | `62c2d8de-6f79-4cd3-bb8c-8ddd1862d781` | 739 舰 / 28 国 / 280 武器（新开 `portugal`：`afonso-de-albuquerque`；`baleares`、`almirante-cervera`+`152mm-50-vickers-spain`、`yat-sen`、`hai-chi`+`203mm-45-armstrong`） |
| **Batch 8** | `78ea93b` | `5eb94042-80e4-4e55-adbd-50d66115ef98` | 744 舰 / 338 级 / 281 武器（`sao-paulo`、`bahia`、`moreno`、`veinticinco-de-mayo`+`190mm-52-oto`、`serrano`） |
| **Batch 9** | `788e00f` | `34ea701a-33fe-4792-b0d3-80a946977db6` | 49/49 战役与 NE10m 零穿陆回放、99 组争议（`sunda-strait-1942`、`cape-bon-1941` + 反链 `hector-waller` + `nn-isaac-sweers-his`） |
| **Batch 10** | `1945d31` | `9319ffe6-e984-4005-9041-46f8b7f6079b` | **50/50 战役与回放 / 101 组争议 / 154 位指挥官**（`cape-palos-1938` + 1938 Spaarnestad 原始战照；6 位名将 + 4 张 2/2 过审肖像） |
| **Batch 11** | `8688ccf` | `e9234080-1d38-4a3d-a197-7f1fbe93710e` | 规划文档纠偏、`README.md` 刷新与首版终局交接报告 |
| **Hotfix** | `560f79c` | `0650f8ef-2d5d-41d0-9476-a513c859dd0b` | `src/lib/data.ts` `readSlices` 新增 `unwrapSliceText`，根治全站 55 舰 / 124 切片与 `/compare/` 的 `[object Object]` |
| **Audit Fix** | `18b670b` | `fecdabfd-7a51-4c78-86ef-722bd0b4a2c2` | 修复 `audit_data.py` 14 艘中小国舰艇切片起止越界（CI `health.yml` 恢复全绿）、`gotland`/`hai-chi` 切片重叠、`bahia` 空档与 `new-mexico` `P2` 失效图 ID（有图切片 2,299 / 2,508，91.7%） |

---

## 三、28 活跃国家终态分布（七大主力 662 + 21 中小国 82 = 744）

- **七大主力（662，本轮不动）**：美国 139 / 英国 133 / 日本 124 / 德国 81 / 法国 70 / 意大利 65 / 苏联 50。
- **中小海军 21 国（42 → 82，+40）**：澳大利亚 12 / 荷兰 10 / 波兰 7 / 加拿大 6 / 中国 5 / 希腊 4 / 罗马尼亚 4 / 挪威 4 / 新西兰 3 / 西班牙 3 / 巴西 3 / 泰国 3 / 瑞典 3 / 芬兰 3 / 阿根廷 3 / 智利 2 / 印度 2 / 南斯拉夫 2 / 葡萄牙 1 / 丹麦 1 / 土耳其 1。

---

## 四、新增 3 场战役 / 3 份争议 / 6 位指挥官

1. **`sunda-strait-1942`（巽他海峡海战）**：1942-02-28–03-01，`perth`/`houston`/`evertsen` vs `mogami`/`mikuma`/`fubuki`，NE10m 16 陆块 0 穿陆，反链 `hector-waller`，含 2 组争议（九三式鱼雷误击 vs 盟军炮火；侦察盲区 vs 绝境突围）。
2. **`cape-bon-1941`（邦角海战）**：1941-12-13，`sikh`/`maori`/`isaac-sweers` vs `alberico-da-barbiano`/`alberto-di-giussano`，NE10m 3 陆块 0 穿陆，补证 `nn-isaac-sweers-his` 澄清 `1942-11-13` 战沉日期与天鹅号逃脱，含 2 组争议（ULTRA vs 贴岸雷达伏击；露天汽油桶 vs 薄甲结构）。
3. **`cape-palos-1938`（帕洛斯角海战）**：1938-03-05–03-06，西班牙内战最大规模夜间海战，`baleares`/`canarias`/`almirante-cervera` vs 共和军双轻巡五驱逐舰，NE10m 2 陆块 0 穿陆，配 1938 年 Spaarnestad 公有领域战照（`SFA001018337.jpg`），含 2 组争议（勒班陀号主击 vs 三驱齐射；西撤错失战机 vs 理性保舰）。
4. **新增 6 位指挥官（148 → 154，肖像 125 → 129）**：
   - `harry-dewolf`（加拿大）：配肖像（1944 海达号舰桥，PD）
   - `conrad-helfrich`（荷兰）：配肖像（1946，CC BY-SA 3.0）
   - `chen-jiliang`（中国）：配肖像（1930 《新閩前鋒》，裁去白边底注 2/2 PASS，PD）
   - `horia-macellariu`（罗马尼亚）：配肖像（二战档案照 228×374，PD）
   - `luang-phrom-wiraphan`（泰国）：无 Commons 公有领域/CC 肖像，诚实留空（出生日期暂无 Tier A–D 可核网页亦诚实省略）
   - `ioannis-toumbas`（希腊）：英文维基 1950 肖像标示为 `Fair use`（非公有领域/CC），严守版权红线诚实留空

---

## 五、诚实说明与遗留事项

- **`dragon` → `burza` 置换**：因 `data/ships/dragon.yaml` 已在英籍 `danae` 级入库，波兰 Batch 3 改为新建 `burza`（`wicher.yaml`），并已同步修正规划文档第 64 行残留引用。
- **单舰武备渲染 `743 / 744`**：仅芬兰潜艇 `vetehinen` 因专属 `76/48 Bofors`、`20/60 Madsen` 与未确证 `T/40` 鱼雷均尚未登记为站内武器实体，诚实留空未虚构挂载。
- **红线文件**：`astro.config.mjs`、`wrangler.toml`、`work/` 全程未触碰、未暂存。
- **两处 Batch 0 UI 修复**：指挥官生平年表圆点重叠、顶栏约 `1005px` 视口「帮助及反馈」裁切与搜索框重叠已修复并在收尾阶段经真机浏览器核查。
- **全量体检收口**：`validate.py --strict`（0/0）、`selftest.py`（41/41）、`audit_data.py`（0 硬问题 / 0 切片问题 / 0 孤儿）、`check_image_integrity.py`（0 缺失 / 0 多主图 / 0 尺寸不符 / 0 损坏 / 0 孤儿）、`test_operation_links.py`（4/4）、`check_slice_in_range.py`（0 越界）、`npm.cmd run check`（0/0/0）与 1,589 页 HTML / 11 份 JSON 扫描（0 `[object Object]` / 0 `undefined` / 0 `号号` / 0 断链）全绿通过。
- **AI 自动校验硬纪律**：后续凡新增或修改 `data/`，提交部署前必须由 AI 自动跑完 `scripts/audit_data.py` 及全套校验脚本（`validate.py --strict`、`selftest.py`、`check_image_integrity.py`、`check_slice_in_range.py`、`test_operation_links.py`、`npm run check`、`npm run build`），确认全绿再提交上线，不让用户手动操心。
- **待后续可选扩展**：补齐芬兰专属武器以达 744/744 武备渲染；继续补全剩余 209 片无图状态切片或扩充西班牙/波兰/南美/北欧更多一战至冷战早期舰艇与战役。

---

## 六、关键明文网址

https://dockyard.top
https://dockyard.top/compare/
https://dockyard.top/battles/sunda-strait-1942/#replay
https://dockyard.top/battles/cape-bon-1941/#replay
https://dockyard.top/battles/cape-palos-1938/#replay
https://dockyard.top/commanders/harry-dewolf/
https://dockyard.top/commanders/conrad-helfrich/
https://dockyard.top/commanders/luang-phrom-wiraphan/
https://dockyard.top/commanders/chen-jiliang/
https://dockyard.top/commanders/horia-macellariu/
https://dockyard.top/commanders/ioannis-toumbas/
https://dockyard.top/ships/yavuz/
https://dockyard.top/ships/thonburi/
https://dockyard.top/ships/dubrovnik/
https://dockyard.top/ships/niels-juel/
https://dockyard.top/ships/bengal/
https://dockyard.top/ships/afonso-de-albuquerque/

---

## 七、下次开场话术

> 先读 `项目交接-Dockyard-2026-12-23-中小海军二期方案C全线完结.md`。全站已达 744 舰（28 活跃国家、零 0 舰国家）/ 338 级 / 281 武器（743/744 武备渲染）/ 50 战役（50/50 NE10m 零穿陆回放）/ 154 指挥官（129 配肖像）/ 40 份争议（101 组）/ 2,508 切片（2,299 有图，0 越界）/ 45,546 条事实 / 2,852 条来源 / 4,660 条图记录（0 孤儿）/ 1,589 静态页，线上运行 Workers Version `fecdabfd-7a51-4c78-86ef-722bd0b4a2c2`（代码提交 `18b670b`）。接下来我们准备做：<你的下一阶段目标>（涉及 `data/` 改动时，提交部署前自动跑完 `scripts/audit_data.py` 及全套校验脚本。）
