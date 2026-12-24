# 项目交接 · Dockyard（2026-12-24 · 全站补图 Phase 4 完结与 Phase 5 扩图交接）

> 在线站点：<https://dockyard.top>
> GitHub 仓库：<https://github.com/Mizuki-77/dockyard>
> 线上运行 Workers Version ID：**`389960ca-cb3c-4c4f-8fff-872a60c396bb`**（代码提交 **`b7e179e`**，台账提交 **`5b65152`**）
> 前置阶段交接：`项目交接-Dockyard-2026-12-24-全站补图Phase0至3完结.md`（提交 `6bcac3a` / `272b6c5`，Workers `234a1caa-d39d-4679-a01a-01e610d51633`）
> 主方案与台账：`docs/全站补图与影像治理大方案-2026-12-24.md`
> 推送状态：**已全量推送同步 `origin/main`**（涵盖 Phase 4 全部提交 `6f42450..5b65152` 及本交接报告提交）

---

## 一、全站影像资产终局快照（Phase 0–4C 累计实测）

| 维度 | 千舰基准（`733fd4a`） | Phase 0–3 完结（`6bcac3a`） | Phase 4 完结（`b7e179e`） |
|---|---:|---:|---:|
| 海战与行动 | 43 / 60（71.7%） | 60 / 60（100%） | **60 / 60（100%）**（共 **206** 图；Phase 4C 新增 +7 实战图并高清重替 2 张） |
| 指挥官肖像 | 144 / 172（83.7%） | 160 / 172（93.0%） | **160 / 172（93.0%）**（共 **165** 图；12 人诚实留白） |
| 武器与装备 | 253 / 333（76.0%） | 312 / 333（93.7%） | **312 / 333（93.7%）**（共 **527** 图；Phase 4C 纠歧替换 `wpn-13mm-76-t93-01`；21 型诚实留白） |
| 单舰覆盖 | 922 / 1,000（92.2%） | 946 / 1,000（94.6%） | **946 / 1,000（94.6%）**（共 **4,580** 图；分布：0 图 54 / 1 图 176 / 2 图 176 / 3–4 图 194 / 5–9 图 304 / 10+ 图 96） |
| 整级空白舰级 | 24 / 435 | 11 / 435 | **11 / 435**（`-13` 级） |
| 时间轴空切片 | 293 / 2,939（10.0%） | 247 / 2,939（8.4%） | **219 / 2,939（7.5%）**（`-74` 片，有图 **2,720** 片；有缺片舰 `209 → 181 → 167`，其中 54 艘零图舰占 91 片，**113 艘有图舰占 128 片**） |
| `data/images.yaml` 台账 | 5,134 条（A 4,836 / B 298） | 5,302 条（A 4,985 / B 317） | **5,478 条**（A **5,144** / B **334**，累计 **+344** 净增，Phase 4 净增 **+176**，纯 CRLF 无损） |
| 本地影像磁盘 | 5,133 文件 / 1,095.1 MB（分裂两目录） | 5,301 文件 / 1,123.4 MB | **5,477 文件 / 1,149.0 MB**（100% 统一在 `public/img/`；Phase 4C 瘦身后净减 `-9.1 MB`；含 1 组 `yamato-03-main-gun-turret.jpg` 跨实体复用） |
| Check 9 健康指标 | `缺 source_url 15 / 缺 date 140 / >1MB 13 / 竖主图 5 / <600w 13` | `0 / 112 / 13 / 4 / 17` | **`缺 source_url 0 / 缺 date 11 / >1MB 0 / 竖主图 0 / <600w 16`** |
| 静态页与 Workers 余量 | 2,022 页 / `dist/` 7,386 文件 | 2,022 页 / Workers 10,007 资产 | **2,022 页 / `dist/` 7,730 文件**（Workers 实测上传总资产 **10,232 / 20,000**，安全余量 **~9,768** 槽位） |

---

## 二、Phase 4（4A / 4B / 4C）执行与部署台账

| 阶段 | 核心产出与关键变更 | Git Commit | Workers Version ID |
|---|---|---|---|
| **Phase 4A · 一战单图大舰增厚** | **+119 图**（A 114 / B 5，覆盖 60/68 艘一战单图主力/巡洋舰，剩余 8 艘诚实留 1 图）；空切片 `247 → 241 (-6)`（有缺片舰 `181 → 176`）；台账 `5,302 → 5,421`（纯 CRLF） | `6f42450` + 台账 `74aeda4` | `845fa1ed-054b-4bb2-a8b7-2a1693c9702f` |
| **Phase 4B · 二战单图/战功薄舰与空撞片补拍** | **+44 张** 2/2 盲审整舰照（A 33 / B 11，覆盖 32 艘舰）；解绑 4 份纯 LF `data/slices/*.yaml`（`ontario`/`yat-sen`/`camicia-nera`/`gloucester`）共 5 处重复硬绑定；二战 20 艘目标单图大舰 `20 → 11`（含 3 艘海防舰计 14），≥3 战薄舰（1–2 图）`33 → 24`（全量口径 25 艘）；空切片 `241 → 225 (-16)`（`176 → 170`）；台账 `5,421 → 5,465` | `a6be0bf` + 台账 `015576e` | `5356cd20-e1c0-40ee-b625-c8789718f0c0` |
| **Phase 4C · 大图/缺日期/竖构图/低清与史实纠偏治理** | ① **13 张** `>1 MB` 文件全部瘦身归零（均 ≤841 KB progressive JPEG；`yamato-33-plans` 2386KB→443KB，其余 12 张保持原分辨率），全库体积反降 `-9.1 MB`；② 核实并补齐 **101 条 `date:`**（`ship 缺 date`: `112 → 11`）；③ 史实纠偏：删除误标双烟囱船照 `ship-yat-sen-1931`（真逸仙为单烟囱），修正 `mutsu-13` 日期 `1930 → 1940-04`，修正 `hammann-02`（中途岛模型沙盘照改 `part: other / view: detail` 并诚实注明），免费重拉原尺寸图 2 张（`giosue-carducci` `500→600w` 清出 `<600w`、`matapan-02` `500→640w`）；④ 2/2 盲审新增 **+14 图**（7 舰：`jallao`/`u-234`/`wahoo` 新横构图主图 + `ajax-q148`/`guepard`×2/`suzutsuki`；7 海战：`tassafaronga-10`、`samar-14/15`、`matapan-03`、`eastern-solomons-1942-04/05/06`）+ 原位高清/纠歧替换 **3 项**（`wpn-13mm-76-t93-01`、`tassafaronga-09`、`battle-eab-01`）+ 零成本整舰主图切换 **6 艘**（`m-171`/`shch-307`/`z14-friedrich-ihn`/`vincenzo-gioberti`/`colbert`/`soobrazitelny`）。效果：`>1MB: 13→0`、`竖/方主图: 4→0`、`ship 缺 date: 112→11`、`<600w 主图: 17→16`、空切片 `225→219 (-6)`（`mutsu`/`sendai`/`u-234` 全部清零，有缺片舰 `170→167`）、台账 `5,465→5,478` | `b7e179e` + 台账 `5b65152` | `389960ca-cb3c-4c4f-8fff-872a60c396bb` |

> 剩余 **11 条** `ship 缺 date` 均为真实无考日期、诚实留空：`gambia-02-broadside`、`kaganovich-anchor`、`kongo-31-Kongo-midships-view`、`molotov-broadside`、`nagato-52`、`ramillies-05-interwar-turrets`、`sao-paulo-broadside`、`sao-paulo-harbor`、`serrano-patrol`、`serrano-anchor`、`tirpitz-extra-9-german-battleship-tirpitz-jpg`。

---

## 三、终局 7 门验收与行尾不变量基线

- `scripts/validate.py --strict`（`$env:PYTHONIOENCODING='utf-8'`）：**`0 错误 / 0 警告`**
- `scripts/audit_data.py`：**`0 条硬问题 / 0 条切片问题 / 0 条孤儿`**
- `scripts/check_image_integrity.py`：退出码 **`0`**，阻断项 Checks 0/1/3/4/5/6/7/8 **全部 `0`**；Check 9：`缺 source_url: 0`、`ship 缺 date: 11`、`ship 低清主图 (<600w): 16`、`ship 竖/方构图主图 (h>=0.95w): 0`、`单文件 >1MB: 0`
- `scripts/selftest.py`：**`41 / 41`** 通过
- `npx.cmd astro check`：**`0 errors / 0 warnings`**
- `npx.cmd astro build`：**`2022 page(s) built`**；`python scripts/count_real_slice_gaps.py`（须 build 后运行）：**`2,720 / 2,939`** 有图、**`219`** 空片、**`167 / 1,000`** 舰有缺片
- 行尾不变量：`data/images.yaml` 纯 CRLF（`crlf=101891, bareLF=0, bareCR=0, PRELOAD=1`）；`data/sources.yaml` 纯 LF（`CR=0`）；编辑过的 `data/slices/*.yaml` 保持纯 LF

---

## 四、下轮继续扩图（Phase 5）精准作战池与推荐路线

按投入产出比与图源可达性排序：

### 1. 5A · 1 图 / 2 图单舰批量增厚（最立竿见影、图源最丰的主战场）
- 全站现有 **176 艘 1 图舰**（二战 160 / 一战 15 / 战间期 1）与 **176 艘 2 图舰**（其中 **73 艘主力/巡洋/航母级大舰**仅 2 图：`light_cruiser 33`、`battleship 13`、`battlecruiser 7`、`escort_carrier 5`、`armored_cruiser 4`、`heavy_cruiser 3`、`seaplane_carrier 3`、`aircraft_carrier 2`、`coastal_defence_ship 2`、`protected_cruiser 1`）。
- **第一波高收益目标（1 → 3–4 图）**：1 图驱逐舰 **79 艘** + 大型驱逐舰 **10 艘** + 潜艇 **38 艘** + 护卫/雷击/敷设/辅助舰 **26 艘**（`frigate 8` / `auxiliary 6` / `torpedo_boat 5` / `minelayer 4` / `corvette 2` / `destroyer_escort 1`）。高产海军池：
  - 日本：驱逐 18 + 潜艇 6
  - 英国：驱逐 17 + 潜艇 8 + 护卫 3
  - 德国：潜艇 10 + 驱逐 9
  - 美国：驱逐 8 + 潜艇 3
  - 意大利：驱逐 7 + 潜艇 4
  - 法国：大驱 5 + 驱逐 3
  - 苏联：驱逐 4；荷兰：驱逐 3
  - NHHC / NARA / Commons / IWM / Bundesarchiv / Gallica / NavSource 存量充足。
- **第二波主力增厚（2 → 4–5 图）**：73 艘仅 2 图主力/巡洋/航母，优先 13 艘战列舰 + 7 艘战巡 + 2 艘舰队航母 + 5 艘护航航母 + 3 艘重巡 + 33 艘轻巡。
- **第三波重点补遗**：
  - 剩余 **25 艘高频参战薄舰（≥3 战且 1–2 图）**：`alfredo-oriani`（8 战 2 图）、`kagero`（7 战 2 图）、`alpino`（6 战 1 图）、`hasty`（5 战 1 图）、`kasumi`/`oyashio`（5 战 2 图）、`faulknor`/`giosue-carducci`/`hatsuyuki`/`ilex`/`lanciere`/`vittorio-alfieri`（4 战 1 图）、`aviere`（4 战 2 图）、`hatsukaze`/`kamikaze`/`makinami`/`tokitsukaze`/`z29`（3 战 1 图）、`fubuki`/`fulmine`/`legion`/`lively`/`maori`/`muzio-attendolo`/`ugolino-vivaldi`（3 战 2 图）。
  - 剩余 **23 艘单图大舰**：WWI **8 艘**（`arethusa-1913`、`defence`、`gneisenau-1906`、`helgoland`、`konig`、`konigsberg-1905`、`radetzky`、`satsuma`）；WWII **15 艘**（`akitsushima`、`alberico-da-barbiano`、`arethusa`、`baleares`、`erebus`、`fiji`、`galatea`、`hamidiye`、`kashima`、`libertad`、`niels-juel`、`norge`、`oi`、`peder-skram`、`taiyo`）——Commons 基本已摸底，宜走二线档案源。

### 2. 5B · 113 艘有图舰的 128 个剩余空切片 & 40 艘高撞片舰精准补拍
- 219 个空切片中，91 个属 54 艘诚实留白零图舰；可攻克核心是 **113 艘有图舰上的 128 个空切片**。
- **37 艘有图主力/航母/巡洋级大舰空切片**（最高曝光度）：
  - 缺 2 片（5 艘）：`sheffield`（P0,P1）、`galatea`（P1,P2）、`karlsruhe`（KA2,KA3）、`konigsberg`（K2,K3）、`oi`（P1,P2）。
  - 缺 1 片名舰（32 艘）：`yamato`（P0）、`illustrious`（I8）、`victorious`（V0）、`king-george-v`（K00）、`iowa`（P5）、`missouri`（P4）、`indianapolis`（P0）、`prinz-eugen`（E00）、`barham`（B0）、`kaga`（K00）、`dorsetshire`（P0）、`nagara`（P3）、`lutzow`（L4）、`new-mexico`（P3）、`st-louis`（P3）、`voroshilov`（`postwar-os24-missile-test`）、`gorizia`（`refit-1942`）、`fiume`（`ww2-matapan`）、`euryalus`（P2）、`nigeria`（P2）、`tatsuta`（P2）、`iron-duke`（P1）、`kalinin`（`far-east-commissioning`）、`libertad`（P2）、`kuma`（P1）、`kashima`（P1）、`curacoa`（P0）、`san-giorgio`（SG-1）、`akitsushima`（AK1）、`giuseppe-miraglia`（GM-2）、`taiyo`（TY0）、`thonburi`（TB-1）。
  - *提示：动手前先查对应 `data/slices/<ship>.yaml` 确切起止年份，部分 `P0`/`K00`/`V0`/`E00` 可能是舾装、封存或改装期，按年份直搜命中率极高。*
- **其余 ≥2 空片有图舰（10 艘）**：`zulu`（P0,P1）、`alfredo-oriani`（`refit-radar`,`cobelligerent-france`）、`z20-karl-galster`（Z20-3,Z20-4）、`ashanti`（P0,P2）、`campbell`（P0,P2）、`f1-jagd`（F1-2,F1-3）、`luigi-torelli`（LT-2,LT-3）、`thor`（THO-2,THO-3）、`u-552`（U552-2,U552-3）、`z4-richard-beitzen`（Z4-2,Z4-3）。
- **高撞片舰去重增厚**（`dup >= 3` 共 **10 艘**，`dup >= 2` 共 **40 艘**）：`maori`（8/8 仅 2 图，dup=6）、`cossack`（8/8 仅 2 图，dup=6）、`sikh`（8/8 仅 3 图，dup=5）、`piorun`（9/9 仅 4 图，dup=5）、`tone`（10/10 仅 6 图，dup=4）、`faulknor`（4/4 仅 1 图，dup=3）、`fiji`（4/4 仅 1 图，dup=3）、`saumarez`（5/5 仅 2 图，dup=3）、`zulu`（6/8 仅 3 图，dup=3）、`dorsetshire`（8/9 仅 5 图，dup=3）。

### 3. 5C · 海战 & 武器图库增厚与低清升级
- **13 场单图海战**（扩至 3–4 图）：`alexandria-1941`、`badung-strait-1942`、`bay-of-biscay-1943`、`cape-palos-1938`、`cape-st-george-1943`、`dakar`、`glorious-1940`、`malacca-strait-1945`、`pantelleria-1942`、`river-plate`、`second-sirte-1942`、`sydney-vs-kormoran-1941`、`ushant-1944`。
- **9 场双图海战**：`barents-sea`、`cape-bon-1941`、`cape-esperance-1942`、`constanta`、`empress-augusta-bay-1943`、`kerch-feodosiya-1941`、`koh-chang-1941`、`sunda-strait-1942`、`tallinn-1941`。
- **16 张 `<700w` 低清海战图**：`tassafaronga-05/06/08`、`samar-03/06`、`taranto-03/04`、`battle-first-sirte-1941-02/03`、`battle-tallinn-1941-01`、`battle-eab-02-montpelier`、`matapan-02-force-b`、`savo-10-war-art`、`battle-scapa-flow-1939-02-survivors-list`、`koh-chang-1941-02-thonburi-aftermath`、`eastern-solomons-1942-03-ryujo-aerial`。
- **135 型单图武器**（按大口径舰炮/知名舰载机/雷达优先增厚至 2–3 图）+ **15 型 `<500w` 低清武器图**（`mk3-fc-radar` 300w、`330mm-50-mle1931` 335w、`type-13-radar` 350w、`120mm-50-m1933` 364w、`8_8cm-sk-l30` 396w、`381mm-50-m1934` 421w、`37mm-54-breda` 435w、`4_5in-qf-mk3` 444w、`type-279/279b/282/285/293` 450w、`6in-50-mk11` 450w、`8_8cm-sk-c35` 496w）。

### 4. 5D · 非 Commons 二线档案源专项攻坚（低清孤照 / 指挥官 / 留白破冰）
- Commons 在 Phase 3/4C 已基本摸底，继续突破需切入二线档案源：`navsource.org`、`navsource.narod.ru`、`waralbum.ru`、`destroyerhistory.org`、`maritimequest`、`tracesofwar`、`Gallica BnF`、`AWM`、`NHHC`、`NIMH Beeldbank`，以及浏览器侧合规低频查询 `uboat.net`。
- **16 艘 `<600w` 低清主图舰**：`zh1`(394)、`komet`(395)、`opytny`(415)、`lupo`(448)、`galatea`(450)、`vouga`(483)、`u-100`(486)、`i-19`(500)、`ilex`(500)、`maestrale`(513)、`enrico-tazzoli`(533)、`ajax-q148`(558)、`z43`(576)、`yat-sen`(584)、`u-331`(592)、`guepard`(593)。
- **18 名 `<350w` 低清指挥官肖像**：`lev-vladimirsky`(170)、`edward-fegen`(175)、`carlo-cattaneo`(185)、`ralph-kerr`(192)、`ioannis-toumbas`(217)、`horia-macellariu`(228)、`luang-phrom-wiraphan`(230)、`robert-sherbrooke`(250)、`wolfgang-luth`(257)、`hellmuth-heye`(261)、`oskar-kummetz`(264)、`shintaro-hashimoto`(276)、`hiroaki-abe`(284)、`nobuei-morishita`(300)、`john-collins`(300)、`mochitsura-hashimoto`(303)、`gianfranco-gazzana-priaroggia`(320)、`stuart-murray`(343)（只收单人清照，不拿远景小脸合影降级替换）。
- **87 项诚实留白复核**（`work/img_pipeline/no_clean_photo.json`：54 艘零图舰、21 型武器、12 名指挥官），优先冲破剩余 **11 个整级空白舰级**：`admiralty-m-class`、`aleksandr-sibiryakov`、`la-melpomene`、`marne`、`orion-hsk`、`ro-100`、`type-1935`、`type-viia`、`type-xxiii`、`uragan`、`x-class-sub`。

---

## 五、可复用流水线工具链与硬红线 / 避坑清单

### 1. 本地未跟踪工具链（`work/img_pipeline/`，新会话直接复用）
- `phase4c_yaml_ops.py`：**块级纯 CRLF 编辑器**（`load_raw_crlf`、`save_raw_crlf`、`set_fields`、`delete_block`、`append_items_crlf`），内置 `bareLF=0`、`bareCR=0`、`# PRELOAD` 数量守恒、`CSafeLoader` 校验、防重 ID 与防双 `primary: true` 断言。**严禁对 `data/images.yaml` 用 `yaml.dump()`**。
- `common.py`：代理（`http://127.0.0.1:10808`）、Commons/多语维基发现、3×3 盲审拼版、`save_processed_jpg`。
- `phase4c_discover.py` & `phase4c_install.py`：6 线程并发发现、`dhash64_safe`（`get_flattened_data()`）、归一化 `source_url` 跨舰去重、支持 `ship_add` / `battle_add` / `replace_inplace` 断点落盘（Phase 4C 实测端到端 ~14 分钟完结）。
- `no_clean_photo.json`：87 项诚实留白冷却表。

### 2. 硬红线与实操避坑
1. **严禁改动、回退或暂存**：`astro.config.mjs`、`wrangler.toml`、未追踪目录 `work/`。
2. **双路 2/2 独立视觉盲审**：主会话不直接批量读图；派 2 路只读 `research` 子代理看紧凑 3×3 contact sheet，严查档号/URL 跨条目撞图（如 `80-G-xxxxx` 同图不同文件名）及史实特征（烟囱数、舷号、模型沙盘）。
3. **`count_real_slice_gaps.py` 顺序**：读的是 `dist/ships/*/index.html`，必须先跑 `npx.cmd astro build` 再跑它。
4. **Windows 环境与编码**：运行 `scripts/validate.py` 或任何 Python 校验脚本必须带 `$env:PYTHONIOENCODING='utf-8'`（防德语 `ß` 触发 GBK `UnicodeEncodeError`）；长脚本用 `python -u` 无缓冲输出；git 一律用 `C:\Program Files\Git\cmd\git.exe`。
5. **行尾与顶层结构**：`data/images.yaml` 顶层是 `{"images": [...]}`（不是裸列表），保持纯 CRLF；`data/sources.yaml` 与编辑过的 `data/slices/*.yaml` 保持纯 LF。

---

## 六、下次开场话术（直接复制即可开 Phase 5）

> 先读 `项目交接-Dockyard-2026-12-24-全站补图Phase4完结.md` 和 `docs/全站补图与影像治理大方案-2026-12-24.md`。Phase 0–4C 已全部完结上线并同步 `origin/main`（代码提交 `b7e179e`，台账提交 `5b65152`，Workers 版本 `389960ca-cb3c-4c4f-8fff-872a60c396bb`）：`data/images.yaml` 5,478 条（A 5,144 / B 334，纯 CRLF），`public/img/` 5,477 文件 / 1,149.0 MB，Check 9 为 `缺 source_url 0 / 缺 date 11 / <600w 16 / 竖主图 0 / >1MB 0`，空切片 219（其中 113 艘有图舰占 128 片），Workers 总资产 10,232 / 20,000。请复用 `work/img_pipeline/`（尤其 `phase4c_yaml_ops.py`、`phase4c_discover.py`、`phase4c_install.py` 与 `no_clean_photo.json`）启动 **Phase 5 继续扩图**，按 **5A（1–2 图舰艇批量增厚）+ 5B（有图大舰剩余空切片与高撞片补拍）→ 5C（单图海战/武器增厚与低清升级）→ 5D（二线源低清主图/指挥官/空白舰级破冰）** 顺序推进。先从 5A + 5B 的第一批高收益名单开跑。
