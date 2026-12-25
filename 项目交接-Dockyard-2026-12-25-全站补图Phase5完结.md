# 项目交接 · Dockyard（2026-12-25 · 全站补图 Phase 5 完结）

> 在线站点：<https://dockyard.top>
> GitHub 仓库：<https://github.com/Mizuki-77/dockyard>
> 线上运行 Workers Version ID：**`fff078a8-d885-4af6-9b71-1c3e2f10dc51`**（代码提交 **`a887957c`**，主台账提交 `f134eb72`）
> 前置阶段交接：`项目交接-Dockyard-2026-12-24-全站补图Phase4完结.md`（提交 `b7e179e` / `5b65152` / `47a74b1`，Workers `389960ca-cb3c-4c4f-8fff-872a60c396bb`）
> 主方案与台账：`docs/全站补图与影像治理大方案-2026-12-24.md`
> 推送状态：**已全量推送同步 `origin/main`**

---

## 一、全站影像资产终局快照（Phase 0–5 累计实测）

| 维度 | 千舰基准（`733fd4a`） | Phase 0–3 完结（`6bcac3a`） | Phase 4 完结（`b7e179e`） | Phase 5 完结（`a887957c`） |
|---|---:|---:|---:|---:|
| 海战与行动 | 43 / 60（71.7%） | 60 / 60（100%） | 60 / 60（100%，206 图） | **60 / 60（100%，227 图）**（`1 图 7 / 2 图 10 / 3+ 图 43`；单图海战 `13 → 7`） |
| 指挥官肖像 | 144 / 172（83.7%） | 160 / 172（93.0%） | 160 / 172（93.0%，165 图） | **160 / 172（93.0%，165 图）**（`edward-fegen` 升级 `175w → 539w`；`<350w` `18 → 17`；12 人诚实留白） |
| 武器与装备 | 253 / 333（76.0%） | 312 / 333（93.7%） | 312 / 333（93.7%，527 图） | **312 / 333（93.7%，547 图）**（`1 图 120 / 2 图 155 / 3+ 图 37`；单图武器 `135 → 120`，`<500w` 主图 `15 → 10`；21 型诚实留白） |
| 单舰覆盖 | 922 / 1,000（92.2%） | 946 / 1,000（94.6%） | 946 / 1,000（94.6%，4,580 图） | **948 / 1,000（94.8%，4,742 图）**（分布：`0=52 / 1=132 / 2=169 / 3–4=242 / 5–9=305 / 10+=100`） |
| 整级空白舰级 | 24 / 435 | 11 / 435 | 11 / 435 | **9 / 435**（破冰 **-2 级**：`aleksandr-sibiryakov`、`uragan`） |
| 时间轴空切片 | 293 / 2,939（10.0%） | 247 / 2,939（8.4%） | 219 / 2,939（7.5%） | **197 / 2,939（6.7%）**（有图 **2,742** 片；较 Phase 4 **-22 片**；有缺片舰 `167 → 148`，其中 `96` 艘有图舰占 `109` 片、`52` 艘零图舰占 `88` 片；`dup≥3` `10 → 8`、`dup≥2` `40`） |
| `data/images.yaml` 台账 | 5,134 条（A 4,836 / B 298） | 5,302 条（A 4,985 / B 317） | 5,478 条（A 5,144 / B 334） | **5,681 条**（A **5,325** / B **356**，Phase 5 净增 **+203**，累计 **+547**，纯 CRLF 无损） |
| 本地影像磁盘 | 5,133 文件 / 1,095.1 MB | 5,301 文件 / 1,123.4 MB | 5,477 文件 / 1,149.0 MB | **5,680 文件 / 1,191.4 MB**（100% 统一 `public/img/`；含 1 组 `yamato-03-main-gun-turret.jpg` 跨实体复用） |
| Check 9 健康指标 | `15 / 140 / 13 / 5 / 13` | `0 / 112 / 13 / 4 / 17` | `0 / 11 / 0 / 0 / 16` | **`缺 source_url 0 / 缺 date 11 / >1MB 0 / 竖主图 0 / <600w 12`** |
| 静态页与 Workers 余量 | 2,022 页 / `dist/` 7,386 | 2,022 页 / Workers 10,007 | 2,022 页 / `dist/` 7,730 / Workers 10,232 | **2,022 页 / `dist/` 7,933 文件**（Wrangler 读取 **10,505 / 20,000**，实际有效上传资产 **7,932** = 本次 1,028 + 已存 6,904） |

---

## 二、Phase 5（5A / 5B / 5C / 5D）执行明细

全部候选均经过 **dHash + 归一化 `source_url` 跨库去重** 与 **双路 2/2 独立视觉盲审**（A 路史实主体/时期 + B 路画质/水印/授权）：

| 批次 | 净增/变动 | 核心成果与质检拦截 |
|---|---|---|
| **5AB Wave 1**（高优 77 舰） | **+50 舰图** + `faulknor` 切片改绑 | 填平 `curacoa`、`iowa`、`kashima`、`lutzow`、`missouri`、`new-mexico`、`san-giorgio`、`st-louis` 等主力空切片；`data/slices/faulknor.yaml` `P2` 纯 LF 改绑 `faulknor-01-broadside-ww2 → ship-faulknor-02`。 |
| **5AB Wave 2A**（盟军/苏联 1 图舰） | **+40 舰图** + 3 次主图回正 | 批量增厚盟军/苏联驱逐与潜艇；`san-giorgio`、`kamikaze`（`ship-kamikaze-03` 1600×834）、`ashanti` 主图回正。 |
| **5AB Wave 2B**（轴心/法国/其他 1 图舰） | **+22 舰图** + 1 次主图回正 | 1 条去重跳过；增厚含 `ukuru` 1948 填平战后空切片；`weapon:13mm-76-t93` 主图回正为双联舰载炮（`wpn-13mm-76-t93-01`）。 |
| **5AB Wave 3**（72 艘 2 图大舰） | **+48 舰图** + 1 次主图回正（后期复核 **-2**） | 填平 `thonburi` `TB-1` 空切片；`artigliere` 回正为 `artigliere-01-cape-passero-1940`；后期 blind review 修正剔除 `ship-hai-chi-01`（下水人群照）与 `ship-yat-sen-01`（双烟囱误认照，真逸仙为单烟囱）。 |
| **5C-1 · 海战增厚** | **+21 海战图** | 重点覆盖单图/双图海战（含 `cape-palos-1938`、`cape-st-george-1943`、`pantelleria-1942`、`river-plate` 等），单图海战 **13 → 7**。 |
| **5C-2 · 武器增厚与重拉** | **+20 武器图** + 1 重拉 | 重点增厚单图武器与雷达/鱼雷/舰炮；免费重拉 `wpn-8_8cm-sk-l30-01`（`396 → 441w`）；单图武器 **135 → 120**，`<500w` 主图 **15 → 10**。 |
| **5D Batch 1 · 二线源 `waralbum.ru` / `navsource.narod.ru`** | **+3 舰图** + 3 重拉 | **破冰 2 个空白舰级**：`ship-aleksandr-sibiryakov-01`（`1600×1067`，B 档，`1942-08-25`）、`ship-uragan-01`（`1600×958`，B 档，`1942-09`）；`ship-opytny-02`（`1600×929`，B 档，`pri=True`）清出 `<600w`；免费重拉 `ajax-q148-01-1930s`（`558→600w` 清出 `<600w`）、`yat-sen-1930s`（`584→667w` 清出 `<600w`）、`ship-komet-01`（`395→425w`）。 |
| **5D Deep · 二线深挖** | **+0 图**（15/15 拒绝） | 全部 15 张候选被 2/2 盲审淘汰（姊妹舰/水印/错型号），零误入库。 |
| **5D Final · `iwm.org.uk` / `uboat.net`** | **+1 舰图** + **1 指挥官原位升级** + **-2 删除** | `ship-galatea-02`（`800×504`，B 档，`IWM A 29722`，已裁底边角标，`pri=True`，清出 `<600w` 并填平 `P1`/`P2`）；`cmdr-edward-fegen` 原位升级 `175×263 → 539×752`（B 档，`IWM HU 1915`，已裁底边角标）；同步删除 `ship-hai-chi-01` 与 `ship-yat-sen-01`。**IWM 官网馆藏页复核拦截 2 处同名/替任误认**：`TF_001`（`HU 117994` 实为一战陆军中尉 Charles Herbert George Martin，非海军少将 Benjamin Martin，已恢复冷却表）与 `TF_008`（`A 14342` 实为继任舰长 T.J.G. Marchant，非 Sherbrooke）。 |

---

## 三、终局 7 门验收与行尾不变量基线

- `scripts/validate.py --strict`（UTF-8）：**`通过：0 错误 / 0 警告`**（字段注册表 223 个 / 来源登记表 3,332 条）
- `scripts/audit_data.py`：**`0 条硬问题，0 条切片问题，0 条孤儿`**
- `scripts/check_image_integrity.py`：退出码 **`0`**，记录 **5,681**，阻断项 Checks 1 / 3 / 4 / 5 / 6 / 7 / 8 **全部 `0`**（Check 2 仅保留合法复用 `yamato-03-main-gun-turret.jpg` 1 组）；Check 9：`缺 source_url: 0`、`ship 缺 date: 11`、`ship 低清主图 (<600w): 12`、`ship 竖/方构图主图 (h>=0.95w): 0`、`单文件 >1MB: 0`
- `scripts/selftest.py`：**`自测全过（41 例）`**
- `npx.cmd astro check`（75 files）：**`0 errors / 0 warnings / 0 hints`**
- `npx.cmd astro build`：**`2022 page(s) built`**（`dist/` 共 **7,933** 文件）
- `scripts/count_real_slice_gaps.py`（build 后运行）：**`2,742 / 2,939` 有图、`197` 无图（7%）、`148 / 1,000` 舰有缺片**（12 艘重点舰 `curacoa`/`iowa`/`kashima`/`lutzow`/`missouri`/`new-mexico`/`san-giorgio`/`st-louis`/`thonburi`/`ukuru`/`galatea`/`faulknor` 空切片全部归零）
- 行尾不变量：`data/images.yaml` 纯 CRLF（`crlf=105871, bareLF=0, bareCR=0, PRELOAD=1`）；`data/sources.yaml` 纯 LF（`CR=0`）；`data/slices/faulknor.yaml` 纯 LF（`CR=0`）

---

## 四、剩余可挖池与诚实留白冷却表（`no_clean_photo.json` 共 85 项）

- **6A · 1–2 图舰艇与高撞片舰增厚**：剩余 **132 艘 1 图舰**、**169 艘 2 图舰**；高撞片舰 `dup ≥ 3` 共 **8 艘**（`cossack` 8片/2图 dup=6、`maori` 8片/2图 dup=6、`piorun` 9片/4图 dup=5、`sikh` 8片/3图 dup=5、`tone` 10片/6图 dup=4、`dorsetshire` 9片/5图 dup=3、`saumarez` 5片/2图 dup=3、`fiji` 4片/1图 dup=3），`dup ≥ 2` 共 **40 艘**。
- **6B · 有图舰剩余空切片**：**96 艘有图舰占 109 片**（另 52 艘零图舰占 88 片）。其中缺 2 片的 **13 艘**（`zulu` P0/P1、`sheffield` P0/P1、`alfredo-oriani` refit-radar/cobelligerent-france、`z20-karl-galster` Z20-3/Z20-4、`campbell` P0/P2、`f1-jagd` F1-2/F1-3、`karlsruhe` KA2/KA3、`konigsberg` K2/K3、`luigi-torelli` LT-2/LT-3、`oi` P1/P2、`thor` THO-2/THO-3、`u-552` U552-2/U552-3、`z4-richard-beitzen` Z4-2/Z4-3）；缺 1 片头部主力舰含 `victorious`(V0)、`yamato`(P0)、`dorsetshire`(P0)、`king-george-v`(K00)、`indianapolis`(P0)、`nagara`(P3)、`prinz-eugen`(E00)、`barham`(B0)、`gorizia`(refit-1942)、`stewart`(P1)、`voroshilov`(postwar-os24-missile-test) 等。
- **6C · 海战与武器增厚/升级**：**7 场单图海战**（`alexandria-1941`、`badung-strait-1942`、`bay-of-biscay-1943`、`dakar`、`glorious-1940`、`malacca-strait-1945`、`second-sirte-1942`）、**10 场双图海战**（`cape-palos-1938`、`constanta`、`empress-augusta-bay-1943`、`kerch-feodosiya-1941`、`koh-chang-1941`、`pantelleria-1942`、`river-plate`、`sunda-strait-1942`、`tallinn-1941`、`ushant-1944`）、**16 张 `<700w` 低清海战图**（`tassafaronga-05/06/08`、`battle-tallinn-1941-01`、`battle-eab-02-montpelier`、`samar-03/06`、`battle-scapa-flow-1939-02-survivors-list`、`battle-first-sirte-1941-02/03`、`eastern-solomons-1942-03-ryujo-aerial`、`koh-chang-1941-02-thonburi-aftermath`、`matapan-02-force-b`、`savo-10-war-art`、`taranto-03/04`）；**120 型单图武器** + **10 型 `<500w` 低清武器主图**。
- **6D · 二线源低清升级与留白破冰**（明细见下）：
- **12 艘剩余 `<600w` 低清主图舰**：`zh1`(394)、`komet`(425)、`lupo`(448)、`vouga`(483)、`u-100`(486)、`i-19`(500)、`ilex`(500)、`maestrale`(513)、`enrico-tazzoli`(533)、`z43`(576)、`u-331`(592)、`guepard`(593)。
- **17 名剩余 `<350w` 低清指挥官**：`lev-vladimirsky`(170)、`carlo-cattaneo`(185)、`ralph-kerr`(192)、`ioannis-toumbas`(217)、`horia-macellariu`(228)、`luang-phrom-wiraphan`(230)、`robert-sherbrooke`(250)、`wolfgang-luth`(257)、`hellmuth-heye`(261)、`oskar-kummetz`(264)、`shintaro-hashimoto`(276)、`hiroaki-abe`(284)、`nobuei-morishita`(300)、`john-collins`(300)、`mochitsura-hashimoto`(303)、`gianfranco-gazzana-priaroggia`(320)、`stuart-murray`(343)。
- **10 型剩余 `<500w` 低清武器主图**：`330mm-50-mle1931`(335)、`type-13-radar`(350)、`120mm-50-m1933`(364)、`381mm-50-m1934`(421)、`37mm-54-breda`(435)、`8_8cm-sk-l30`(441)、`4_5in-qf-mk3`(444)、`type-279`(450)、`type-279b`(450)、`type-282`(450)。
- **9 个剩余整级空白舰级**（`85` 项冷却表：52 艘零图舰 / 21 型武器 / 12 名指挥官，已全量更新 `checked: "2026-12-25"`, `phase_last_checked: "phase5d"`）：`admiralty-m-class`、`la-melpomene`、`marne`、`orion-hsk`、`ro-100`、`type-1935`、`type-viia`、`type-xxiii`、`x-class-sub`。
- **11 条真实无考日期、诚实留空的 `ship 缺 date`**：与 Phase 4 完全一致（`gambia-02-broadside`、`kaganovich-anchor`、`kongo-31-Kongo-midships-view`、`molotov-broadside`、`nagato-52`、`ramillies-05-interwar-turrets`、`sao-paulo-broadside`、`sao-paulo-harbor`、`serrano-anchor`、`serrano-patrol`、`tirpitz-extra-9-german-battleship-tirpitz-jpg`）。
- **二线源可达性实测（走代理 `127.0.0.1:10808`）**：
  - 可用（HTTP 200）：`commons.wikimedia.org`、`waralbum.ru`、`navsource.narod.ru`、`german-navy.de`、`uboat.net`、`iwm.org.uk`（注意底边角标裁剪、馆藏号核验与 B 档标识）、`kchf.ru`、`trentoincina.it`、`maritimequest.com`、`navsource.net`、`history.navy.mil`。
  - 拦截/不可用（未绕过）：`gallica.bnf.fr/SRU` (403)、`nimh-beeldbank.defensie.nl` (403)、`loc.gov` JSON API (403)、`awm.gov.au/api/v1/search` (404)、`europeana` (401)、`destroyerhistory.org`（停放页）。

---

## 五、本地未跟踪流水线工具链与硬红线

- **新增复用脚本**（均位于未跟踪 `work/img_pipeline/`，严禁提交）：`phase5_core.py`（反向 Wikimedia 分类发现 + dHash + 归档号去重 + 渐进式 JPG 编码 + contact sheet）、`phase5_install.py`（包装 `phase4c_yaml_ops.py` 块级纯 CRLF 安装器）、`phase5ab_discover.py`、`phase5c_battles_discover.py`、`phase5c_weapons_discover.py`、`phase5d_tier2_discover.py`、`phase5d_deep_discover.py`、`phase5d_tier2_final.py`。
- **硬红线延续**：绝不改动/回退/暂存 `astro.config.mjs`、`wrangler.toml` 与 `work/`；`data/images.yaml` 严禁 `yaml.dump()` 并保持纯 CRLF；`data/sources.yaml` 与 `data/slices/*.yaml` 保持纯 LF；`scripts/count_real_slice_gaps.py` 必须在 `astro build` 后执行；Windows Python 校验须设 `$env:PYTHONIOENCODING='utf-8'`；git 固定使用 `C:\Program Files\Git\cmd\git.exe`。
- **Phase 5 新增避坑**：(a) IWM 官网直查须带 Chrome UA，且必须核验官网馆藏页实体/编号后再裁底边角标；(b) `data/images.yaml` 文件头仍记有 2026-11-18 IWM 规则（官网直取副本定为 C 档），而 Phase 5D 实际以 B 档归档了 2 张直取 IWM 照片（`ship-galatea-02`、`cmdr-edward-fegen`），后续如收紧 IWM 授权策略须留意复核；(c) 严禁并发运行两个 `phase5_install.py` / `phase4c_yaml_ops.py` 写 `data/images.yaml`。

---

## 六、下次开场话术（直接复制即可开 Phase 6）

> 先读 `项目交接-Dockyard-2026-12-25-全站补图Phase5完结.md` 和 `docs/全站补图与影像治理大方案-2026-12-24.md`。Phase 0–5 已全部完结上线并同步 `origin/main`（代码提交 `a887957c`，主台账提交 `f134eb72`，Workers 版本 `fff078a8-d885-4af6-9b71-1c3e2f10dc51`）：`data/images.yaml` 5,681 条（A 5,325 / B 356，纯 CRLF），`public/img/` 5,680 文件 / 1,191.4 MB，单舰 948/1,000（4,742 图，空白舰级 9/435），Check 9 为 `缺 source_url 0 / 缺 date 11 / <600w 12 / 竖主图 0 / >1MB 0`，空切片 197（其中 96 艘有图舰占 109 片，`dup>=3` 8 艘），Wrangler 读取 10,505 / 20,000（有效资产 7,932）。请复用 `work/img_pipeline/`（含 `phase4c_yaml_ops.py`、`phase5_core.py`、`phase5_install.py` 与 `no_clean_photo.json`）启动 **Phase 6 继续扩图**，按 **6A（剩余 132 艘 1 图舰 / 169 艘 2 图舰批量增厚 + 8 艘 `dup>=3` 高撞片舰去重）+ 6B（96 艘有图舰 109 片剩余空切片补拍，优先 13 艘缺 2 片舰与主力大舰）→ 6C（7 场单图 / 10 场双图海战、120 型单图武器增厚与低清升级）→ 6D（二线源 12 艘 `<600w` 主图舰 / 17 名 `<350w` 指挥官 / 9 个空白舰级破冰）** 顺序推进。先从 6A + 6B 的第一批高收益名单开跑。
