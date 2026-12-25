# 项目交接 · Dockyard（2026-12-25 · 全站补图 Phase 6 完结）

> 在线站点：<https://dockyard.top>
> GitHub 仓库：<https://github.com/Mizuki-77/dockyard>
> 线上运行 Workers Version ID：**`aa8ca911-c2e4-404d-b236-4c3d82262aa5`**
> 代码提交：**`5d7c4cca`**（6A+6B）、**`52d1c54f`**（6C）、**`10d31c28`**（6D）
> 前置阶段交接：`项目交接-Dockyard-2026-12-25-全站补图Phase5完结.md`（代码提交 `a887957c`，主台账 `f134eb72`，Workers `fff078a8-d885-4af6-9b71-1c3e2f10dc51`）
> 主方案与台账：`docs/全站补图与影像治理大方案-2026-12-24.md`
> 推送状态：随本文件提交同步 `origin/main`

---

## 一、全站影像资产终局快照（Phase 0–6 累计实测）

| 维度 | 千舰基准（`733fd4a`） | Phase 0–3 完结（`6bcac3a`） | Phase 4 完结（`b7e179e`） | Phase 5 完结（`a887957c`） | Phase 6 完结（`10d31c28`） |
|---|---:|---:|---:|---:|---:|
| 海战与行动 | 43 / 60（71.7%） | 60 / 60（100%） | 60 / 60（100%，206 图） | 60 / 60（100%，227 图） | **60 / 60（100%，245 图）**（`1 图 3 / 2 图 9 / 3–4 图 37 / 5–9 图 7 / 10+ 图 4`；单图海战 `7 → 3`） |
| 指挥官肖像 | 144 / 172（83.7%） | 160 / 172（93.0%） | 160 / 172（93.0%，165 图） | 160 / 172（93.0%，165 图） | **160 / 172（93.0%，166 图）**（`hellmuth-heye` 升级 `261×365 → 1000×924` 并新增 1944 授勋群照；`<350w` `17 → 16`；12 人诚实留白） |
| 武器与装备 | 253 / 333（76.0%） | 312 / 333（93.7%） | 312 / 333（93.7%，527 图） | 312 / 333（93.7%，547 图） | **312 / 333（93.7%，560 图）**（`1 图 108 / 2 图 166 / 3–4 图 38`；单图武器 `120 → 108`，`<500w` 主图 `10 → 8`；21 型诚实留白） |
| 单舰覆盖 | 922 / 1,000（92.2%） | 946 / 1,000（94.6%） | 946 / 1,000（94.6%，4,580 图） | 948 / 1,000（94.8%，4,742 图） | **950 / 1,000（95.0%，4,862 图）**（分布：`0=50 / 1=116 / 2=131 / 3–4=292 / 5–9=311 / 10+=100`） |
| 整级空白舰级 | 24 / 435 | 11 / 435 | 11 / 435 | 9 / 435 | **7 / 435**（破冰 **-2 级**：`orion-hsk`、`x-class-sub`） |
| 时间轴空切片 | 293 / 2,939（10.0%） | 247 / 2,939（8.4%） | 219 / 2,939（7.5%） | 197 / 2,939（6.7%） | **190 / 2,939（6.5%）**（有图 **2,749** 片；较 Phase 5 **-7 片**；有缺片舰 `148 → 141`，其中 `91` 艘有图舰占 `106` 片、`50` 艘零图舰占 `84` 片；`dup≥3` `8`、`dup==2` `31`，合计 `dup≥2` `40 → 39`） |
| `data/images.yaml` 台账 | 5,134 条（A 4,836 / B 298） | 5,302 条（A 4,985 / B 317） | 5,478 条（A 5,144 / B 334） | 5,681 条（A 5,325 / B 356） | **5,833 条**（A **5,451** / B **382**，Phase 6 净增 **+152**，累计 **+699**，纯 CRLF 无损） |
| 本地影像磁盘 | 5,133 文件 / 1,095.1 MB | 5,301 文件 / 1,123.4 MB | 5,477 文件 / 1,149.0 MB | 5,680 文件 / 1,191.4 MB | **5,832 文件 / 1,225.0 MB**（100% 统一 `public/img/`；含 1 组 `yamato-03-main-gun-turret.jpg` 跨实体复用；D 盘余 **191.23 GB**） |
| Check 9 健康指标 | `15 / 140 / 13 / 5 / 13` | `0 / 112 / 13 / 4 / 17` | `0 / 11 / 0 / 0 / 16` | `0 / 11 / 0 / 0 / 12` | **`缺 source_url 0 / 缺 date 11 / >1MB 0 / 竖主图 0 / <600w 11`** |
| 静态页与 Workers 余量 | 2,022 页 / `dist/` 7,386 | 2,022 页 / Workers 10,007 | 2,022 页 / `dist/` 7,730 / Workers 10,232 | 2,022 页 / `dist/` 7,933 / Workers 10,505 | **2,022 页 / `dist/` 8,085 文件**（Wrangler 读取 **10,694 / 20,000**，实际有效上传资产 **8,084** = 本次 293 + 已存 7,791） |

---

## 二、Phase 6（6A / 6B / 6C / 6D）执行明细

全部候选均经过 **归一化 `source_url` 跨库查重** 与 **双路 2/2 独立视觉盲审**（A 路史实主体/口径/时期 + B 路画质/水印/裁切/去重）：

| 批次 | 净增/变动 | 核心成果与质检拦截 |
|---|---|---|
| **6AB Wave 1**（高收益 90 舰） | **+43 舰图** + 1 原位升级 | 填平 `nigeria` P2、`batfish` P0、`vigilant` P1、`eritrea` ER-2（×3）、`tartar` P0 等关键切片；原位升级 `ship-samidare-03`（`620×328 → 1600×750`）；跳过重复 URL `P61_024`（`z20-karl-galster`）。修复 `phase5_install.py` 首图误抢 `primary` 的 bug（改判 `existing_count == 0` 且须整舰横构图）。 |
| **6AB Wave 2A**（47 舰） | **+29 舰图** + 3 主图回正 | 批量增厚盟军/苏联薄舰；通过 `swap_primary` 修正 W1 误抢主图的 3 艘（`huron`、`vigilant`、`tartar`）恢复二战整舰主图；跳过 4 处重复 URL。 |
| **6AB Wave 2B**（70 舰） | **+21 舰图** | 增厚轴心/法国/其他薄舰（`nowaki`、`shiranui`、`maikaze`、`suzutsuki`、`akashi`、`u-234` ×2、`u-5-ah` ×3、`ushio` 等）；跳过低清重复 `P62B_026`。 |
| **6AB Wave 3A**（53 舰） | **+10 舰图** + 1 原位升级 | 新增 `duncan`、`kujawiak`、`mackay`（双联 6 磅炮）、`bahia`、`block-island`、`devonshire`（裁切）、`sao-paulo` ×2、`swiftsure` ×2；原位升级 `yat-sen-1930s`（`667×351` 报纸网点 → `1190×431` 洁净照，并修正原题注“单烟囱”误标为双烟囱）。排除 `P63A_014`（与 `defence-01` `Q42620` 同图）和 `P63A_116`（姊妹舰 `Minas Geraes` 歧义）。 |
| **6AB Wave 3B**（83 舰） | **+14 舰图** + `peder-skram` 升主图 | 新增 `helgoland` ×2、`i-17`、`niels-juel` ×2（含 1943 遇袭）、`peder-skram`（`1600×824` 完好正横升为主图替代 `600×429` 沉没照）、`radetzky`、`u-35`、`u-9-1910`、`gotland`、`nassau`、`novara` ×2、`paris`。跳过 `P63B_108`（`ship-kawachi-02` 同图）、`P63B_086`（`vouga` 水印）、`P63B_112`（模糊过小）。 |
| **6B · 切片重复硬钉清理** | **18 份纯 LF 切片**（`dup_drop=-18`、`gap_diff=0`） | 使用 `phase6_slice_dedup.py --apply` 清理 `albacore`/`arashi`/`audacity`/`devonshire`/`evertsen`/`glasgow`/`gotland`/`guepard`/`isaac-sweers`/`kenya`/`kujawiak`/`la-galissonniere`/`napier`/`niels-juel`/`southampton`/`swiftsure`/`trieste`/`vendetta`（安全跳过非 LF 的 `belfast.yaml` 与 `missouri.yaml`）。 |
| **6C-1 · 海战增厚** | **+18 海战图** | 单图海战 **7 → 3**（新增 `alexandria-1941`、`bay-of-biscay-1943`、`dakar` ×3、`second-sirte-1942`，并修正 `B6_020` 元数据笔误 `1940-03-22 → 1942-03-22`）；跨池调拨 `B6_016`（`NH 95558` 黑白原版羽黑号）至 `empress-augusta-bay-1943` 并弃用上色版 `B6_027`；另增 `pantelleria-1942`、`river-plate` ×2、`ushant-1944`、`eastern-solomons-1942` ×2、`samar` ×2、`savo-island` ×2。拦截重复帧 `B6_019`/`B6_047`/`B6_057` 与错役图 `B6_066`。 |
| **6C-2 · 武器增厚与主图互换** | **+13 武器图** + **2 组主图互换** | 单图武器 **120 → 108**，`100mm-45-mle1917`、`150mm-45-bofors` ×2、`4in-40-mk4`、`7_5in-50-mk2`、`roc`、`25mm-96`、`13_2mm-hotchkiss`、`8cm-40-3ns`、`f4f-wildcat`、`fumo-26`；新图直接升主图：`5in51-mk7`（`932×613`）、`fumo-27`（`1600×1098` 欧根亲王号近景）；主图互换（`sw_01.jpg` 2/2 `SWAP_OK`）：`37mm-54-breda`（`435×336 → 1280×1092`）、`381mm-50-m1934`（`421×691` 竖幅 → `1280×869` 横幅）。 |
| **6D · 二线源升级与破冰** | **+3 舰图** + **+1 指挥官群照** + **1 指挥官原位升级** | `ship-ilex-02`（`IWM FL 14044`，`800×513`，裁底 7.5% 去水印，`pri=True`，`<600w` 主图 `12 → 11`）；**破冰 2 个空白舰级**（均为非主图局部/艇员实照，`primary=false`）：`ship-orion-hsk-01`（`waralbum.ru #340706`，`1600×922` 鱼雷管细节）、`ship-x-6-01`（Commons PD `IWM A 19635`，`788×520` 艇员合影，修正年份 `1939→1943`）；`cmdr-hellmuth-heye` 原位升级 `261×365 → 1000×924`（`waralbum.ru #69296`）并新增 1944 授勋群照 `cmdr-hellmuth-heye-group-1944`（NAC / Commons PD）。拦截 `D6_034`（`X-6` 1944-01 年代矛盾）、`D6_014`（`Vauban`）/ `D6_015`（`Ivanhoe`）姊妹舰、`D6_007/008`（阿部胜雄）、`D6_012`（吕特裁边低分）、`D6_011`（无舍布鲁克本人）；`guepard` 确认为 `KEEP_OLD`。 |

---

## 三、终局 7 门验收、行尾不变量与线上冒烟

- `scripts/validate.py --strict`（UTF-8）：**`通过：0 错误 / 0 警告`**（字段注册表 223 个 / 来源登记表 3,332 条）
- `scripts/audit_data.py`：**`0 条硬问题，0 条切片问题，0 条孤儿`**（武器无图 `21 / 333`）
- `scripts/check_image_integrity.py`：退出码 **`0`**，记录 **5,833**，阻断项 Checks 1 / 3 / 4 / 5 / 6 / 7 / 8 **全部 `0`**（Check 2 仅合法复用 `yamato-03-main-gun-turret.jpg` 1 组）；Check 9：`缺 source_url: 0`、`ship 缺 date: 11`、`ship 低清主图 (<600w): 11`、`ship 竖/方构图主图 (h>=0.95w): 0`、`单文件 >1MB: 0`
- `scripts/selftest.py`：**`自测全过（41 例）`**
- `npx.cmd astro check`：**`0 errors / 0 warnings / 0 hints`**
- `npx.cmd astro build`：**`2022 page(s) built in 26.20s`**（`dist/` 共 **8,085** 文件）
- `scripts/count_real_slice_gaps.py`（build 后运行）：**`2,749 / 2,939` 有图、`190` 无图（6%）、`141 / 1,000` 舰有缺片**
- 行尾不变量：`data/images.yaml` 纯 CRLF（`crlf=108853, bareLF=0, bareCR=0, PRELOAD=1`）；`data/sources.yaml` 纯 LF（`CR=0`）；6AB 改动的 18 份 `data/slices/*.yaml` **18/18 纯 LF（`CR=0`）**
- 线上部署：`npx.cmd wrangler deploy` 成功，Version ID **`aa8ca911-c2e4-404d-b236-4c3d82262aa5`**（读取 **10,694 / 20,000**，上传 293 + 已存 7,791 = 8,084 有效资产）
- 线上冒烟结果：**`17/17 HTTP 200 [direct]`**（首页、8 个代表性实体页 `ilex`/`orion-hsk`/`x-6`/`peder-skram`/`yat-sen`/`dakar`/`fumo-27`/`hellmuth-heye` 及 8 张对应 `/img/...` 静态资源全部直连 200）。

---

## 四、剩余可挖池、冷却表与人工复核专单

### 1. B 档二线源 / 历史错标人工复核专单（务必重点审阅）

| 类型 | 条目 ID | 来源与编号 | 处理说明 |
|---|---|---|---|
| **IWM 官网直采（B 档 `other`）** | `ship-ilex-02`（`pri=True`） | `IWM FL 14044` · <https://www.iwm.org.uk/collections/item/object/205167531> | 底裁 7.5% 去右下 IWM 水印（`800×513`），右舷清晰可见战时舷号 `I61`；注：`data/images.yaml` 文件头仍记 2026-11-18 IWM C 档原则，现与 Phase 5D 的 `ship-galatea-02`、`cmdr-edward-fegen` 同列 B 档 `other`，后续如需收紧 IWM 授权策略请一并复核。 |
| **`waralbum.ru` 直采（B 档 `other`）** | `cmdr-hellmuth-heye`（`pri=True`） | <https://waralbum.ru/69296/> | `261×365 → 1000×924` 无水印舰桥上校半身像，需后续复核原档来源与授权。 |
| **`waralbum.ru` 直采（B 档 `other`）** | `ship-orion-hsk-01`（`pri=False`） | <https://waralbum.ru/340706/> | `1600×922` 无水印 HSK-1 舷侧鱼雷发射管局部细节，非整舰外观，需复核原档来源与授权。 |
| **Phase 6D 发现的历史错标（未动）** | `guepard-class-beirut-1939` | `ship:guepard` 库内现有非主图（`1600×1088`） | A/B 双路盲审均发现其前景主导舰为**双烟囱法军巡洋舰**（Duguay-Trouin / Duquesne / Suffren 级特征），而非四烟囱猎豹级驱逐领舰；本轮按计划维持原状未删，建议下轮核实后移出或改注。 |

### 2. 剩余可挖池与 `no_clean_photo.json`（已更新至 **83 项**）

- **1–2 图舰与高撞片舰**：剩余 **116 艘 1 图舰**、**131 艘 2 图舰**；`dup ≥ 3` 共 **8 艘**（`cossack` 8片/4图 dup=6、`maori` 8片/3图 dup=6、`piorun` 9片/8图 dup=5、`sikh` 8片/5图 dup=5、`tone` 10片/13图 dup=4、`dorsetshire` 9片/9图 dup=3、`saumarez` 5片/3图 dup=3、`fiji` 4片/1图 dup=3），`dup == 2` 共 **31 艘**（`dup ≥ 2` 合计 **39 艘**）。
- **空切片**：`190` 片（`91` 艘有图舰占 `106` 片、`50` 艘零图舰占 `84` 片）；重点大舰仍有单缺片如 `victorious`/`yamato`/`dorsetshire`/`king-george-v`/`indianapolis`/`nagara`/`prinz-eugen`/`barham`/`gorizia`/`stewart`/`voroshilov`。
- **海战剩余薄池**：**3 场单图海战**（`badung-strait-1942`、`glorious-1940`、`malacca-strait-1945`）、**9 场双图海战**（`alexandria-1941`、`bay-of-biscay-1943`、`cape-palos-1938`、`constanta`、`kerch-feodosiya-1941`、`koh-chang-1941`、`second-sirte-1942`、`sunda-strait-1942`、`tallinn-1941`）、**16 张 `<700w` 海战图**。
- **武器剩余薄池**：**108 型单图武器**、**8 型 `<500w` 主图**（`120mm-50-m1933` 364、`330mm-50-mle1931` 335、`4_5in-qf-mk3` 444、`8_8cm-sk-l30` 441、`type-13-radar` 350、`type-279` 450、`type-279b` 450、`type-282` 450）。
- **11 艘剩余 `<600w` 低清主图舰**：`zh1`(394)、`komet`(425)、`lupo`(448)、`vouga`(483)、`u-100`(486)、`i-19`(500)、`maestrale`(513)、`enrico-tazzoli`(533)、`z43`(576)、`u-331`(592)、`guepard`(593)。
- **16 名剩余 `<350w` 低清指挥官**：`lev-vladimirsky`(170)、`carlo-cattaneo`(185)、`ralph-kerr`(192)、`ioannis-toumbas`(217)、`horia-macellariu`(228)、`luang-phrom-wiraphan`(230)、`robert-sherbrooke`(250)、`wolfgang-luth`(257)、`shintaro-hashimoto`(276)、`hiroaki-abe`(284)、`nobuei-morishita`(300)、`john-collins`(300)、`mochitsura-hashimoto`(303)、`gianfranco-gazzana-priaroggia`(320)、`stuart-murray`(343)、`oskar-kummetz`(264)。
- **7 个剩余整级空白舰级**（`no_clean_photo.json` 共 **83 项**：50 艘零图舰 / 21 型武器 / 12 名指挥官，`updated: "2026-12-25"`、`phase_last_checked: "phase6d"`，已补充 `alabordache.fr`/`collections.rmg.co.uk`/`history.navy.mil`/`navsource.net`/`maritimequest.com`/`combinedfleet.com`）：`admiralty-m-class`、`la-melpomene`、`marne`、`ro-100`、`type-1935`、`type-viia`、`type-xxiii`。
- **11 条真实无考日期 `ship 缺 date`**：`gambia-02-broadside`、`kaganovich-anchor`、`kongo-31-Kongo-midships-view`、`molotov-broadside`、`nagato-52`、`ramillies-05-interwar-turrets`、`sao-paulo-broadside`、`sao-paulo-harbor`、`serrano-anchor`、`serrano-patrol`、`tirpitz-extra-9-german-battleship-tirpitz-jpg`。
- **二线源可达性补充**：HTTP 200 新增 `alabordache.fr`、`collections.rmg.co.uk`、`combinedfleet.com`、`kchf.ru`（部分目录 404）；拦截不可直采：`ww2db.com`(403)、`picryl.com`(403)、`digitaltmuseum.se`(403)、`sa-kuva.fi`(404)、`marina.difesa.it`（SSL EOF）、`netmarine.net`（SSL 错误）；`trentoincina.it` 站内通用横幅 `cropped-cover-grande-per-yoko.jpg` 须过滤。

---

## 五、本地未跟踪 Phase 6 脚本与硬红线

- **Phase 6 新增脚本**（均位于未跟踪 `work/img_pipeline/`，严禁提交）：`phase6ab_discover.py`、`phase6c_battles_discover.py`、`phase6c_weapons_discover.py`、`phase6d_tier2_discover.py`、`phase6_slice_dedup.py`；并定点修复了 `phase5_install.py` 首图误抢主图逻辑。
- **硬红线延续**：绝不改动/回退/暂存 `astro.config.mjs`、`wrangler.toml` 与 `work/`；`data/images.yaml` 严禁 `yaml.dump()` 且保持纯 CRLF（串行写入）；`data/sources.yaml` 与 `data/slices/*.yaml` 保持纯 LF；`scripts/count_real_slice_gaps.py` 必须在 `astro build` 后执行；Windows Python 校验设 `$env:PYTHONIOENCODING='utf-8'`；git 固定 `C:\Program Files\Git\cmd\git.exe`。

---

## 六、下次开场话术（Phase 7 / 收口复核参考）

> 先读 `项目交接-Dockyard-2026-12-25-全站补图Phase6完结.md` 和 `docs/全站补图与影像治理大方案-2026-12-24.md`。Phase 0–6 已全部完结上线并同步 `origin/main`（提交 `5d7c4cca` / `52d1c54f` / `10d31c28`，Workers 版本 `aa8ca911-c2e4-404d-b236-4c3d82262aa5`）：`data/images.yaml` 5,833 条（A 5,451 / B 382，纯 CRLF），`public/img/` 5,832 文件 / 1,225.0 MB，单舰 950/1,000（4,862 图，空白舰级 7/435），Check 9 为 `缺 source_url 0 / 缺 date 11 / <600w 11 / 竖主图 0 / >1MB 0`，空切片 190（91 艘有图舰 106 片，`dup>=3` 8 艘），Wrangler 读取 10,694 / 20,000（有效资产 8,084）。请先复核 §四.1 的 3 条 B 档二线源（`ship-ilex-02` IWM FL 14044、`cmdr-hellmuth-heye` 与 `ship-orion-hsk-01` waralbum.ru）及错标图 `guepard-class-beirut-1939`，再决定是否继续针对 3 场单图海战、8 型 `<500w` 武器、11 艘 `<600w` 舰、16 名 `<350w` 指挥官、8 艘 `dup>=3` 舰与 7 个空白舰级做定向精挖。
