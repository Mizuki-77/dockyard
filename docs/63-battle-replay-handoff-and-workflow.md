# 海战战术态势推演系统：交接报告与制作工作流（SOP）

> 生成日期：2026-12-06  
> 适用仓库：`website-warships`（船坞 / Dockyard）  
> 目标读者：后续新会话的 Agent 与维护者——读完本文件即可直接为新海战制作同等质量的战术推演动画，无需回溯历史对话。

---

## 一、交接总览与当前状态

### 1. 本阶段完成内容

搭建了零外部地图依赖的战舰世界（WoWS）风格战术小地图推演引擎，并完成了全站 **7/7** 场海战的战术推演数据、视觉验收与线上部署：

- **引擎核心（3 个文件，后续加新海战一般无需改动）**：
  - `src/lib/replay.ts`：构建期加载并校验 `data/battle-replays/<battleId>.yaml`，标准化为前端零解析成本 Payload。
  - `src/components/BattleReplay.astro`：Canvas 战术地图渲染、WoWS 舰种图标与航向旋转、阶段运镜、炮火/鱼雷/空袭/雷达照明/爆炸特效、侧边栏舰艇档案联动与全屏演示模式。
  - `src/pages/battles/[id].astro`：自动根据当前海战 `id` 检测并挂载 `<BattleReplay>` 于 `#replay` 锚点。

### 2. 已上线 7 场海战清单与提交记录

| 序号 | 海战 | 推演数据文件 | 提交号 | 线上直达网址 |
| :--- | :--- | :--- | :--- | :--- |
| 1 | 中途岛海战 | `data/battle-replays/midway.yaml` | `dd41bf7` | https://archive.dockyard.workers.dev/battles/midway/#replay |
| 2 | 丹麦海峡海战 | `data/battle-replays/denmark-strait.yaml` | `9c8b467` | https://archive.dockyard.workers.dev/battles/denmark-strait/#replay |
| 3 | 追击俾斯麦最终战 | `data/battle-replays/last-battle.yaml` | `9c8b467` | https://archive.dockyard.workers.dev/battles/last-battle/#replay |
| 4 | 萨沃岛海战 | `data/battle-replays/savo-island.yaml` | `d525c76` | https://archive.dockyard.workers.dev/battles/savo-island/#replay |
| 5 | 塔萨法隆加海战 | `data/battle-replays/tassafaronga.yaml` | `d525c76` | https://archive.dockyard.workers.dev/battles/tassafaronga/#replay |
| 6 | 萨马岛海战 | `data/battle-replays/samar.yaml` | `d525c76` | https://archive.dockyard.workers.dev/battles/samar/#replay |
| 7 | 北角海战 | `data/battle-replays/north-cape.yaml` | `e41ab0e` | https://archive.dockyard.workers.dev/battles/north-cape/#replay |

- 线上主页：https://archive.dockyard.workers.dev/
- 最近一次线上部署：Cloudflare Workers 版本 `fee5f65a-aeff-4be1-a274-8b964d55d795`（所有页面 HTTP `200` 已验）。
- 当前后台进程：无残留预览服务或后台任务。

### 3. Git 分支与部署现状（重要提醒）

> **注意：全部推演引擎与 7 场海战动画目前都在 worktree 分支 `midway_battle_animation`，尚未合入 `main`，也尚未推送 `origin`！**

- 当前工作树路径：`C:\Users\mizuki\.gemini\antigravity\worktrees\website-warships\midway_battle_animation`（分支 `midway_battle_animation`，基线之上新增 4 个功能提交）。
- 主分支 `main`（位于 `D:/deepseek harness/website-warships`）仍停留在 `cb46982`。
- 线上 `https://archive.dockyard.workers.dev/` 是从 `midway_battle_animation` 部署的；**切勿在未合并前从 `main` 执行 `wrangler deploy`**，否则会覆盖掉全部 7 场动画。

---

## 二、推演引擎架构与 YAML 数据契约

### 1. 零代码接入规则

只要在 `data/battle-replays/` 下新增与 `data/battles/<battleId>.yaml` 同名的 `<battleId>.yaml`，`src/pages/battles/[id].astro` 在构建时会自动渲染战术推演板块，**无需修改任何前端或路由代码**。`data/battle-replays/` 独立于 `scripts/validate.py` 的海战/舰艇本体校验。

### 2. 核心 Schema 速查（对照 `src/lib/replay.ts`）

- **顶层元数据**：
  - `battle_id`：与 `data/battles/<id>.yaml` 一致
  - `title` / `subtitle` / `timezone_note` / `epoch_year` / `epoch_date`（如 `'12-26'`）
- **`map`**：
  - `lon_min`、`lon_max`、`lat_min`、`lat_max`、`ref_lat`、`grid_cols`（默认 10）、`grid_rows`（默认 10）
  - `landmasses`：`[{ id, name, en, kind: 'land' | 'ice', label_pos?: [lon, lat], min_zoom?, rings: [[[lon, lat], ...]], contours?: [...] }]`（`kind: 'ice'` 会自动渲染半透明蓝白虚线浮冰区，已用于丹麦海峡与北角）
  - `islands`：环礁专用（中途岛使用；普通陆地/群岛一律用 `landmasses`）
  - `markers`：`[{ id, name, en, lon, lat, kind: 'port' | 'airbase' }]`
- **`sides` 配色规范（保持全站统一）**：
  - 太平洋（美/日）与大西洋/北极（英/德）统一采用：
    - `allies`：`color: '#38bdf8'`, `accent: '#7dd3fc'`
    - `axis`：`color: '#f05a47'`, `accent: '#ff8a75'`
- **`phases`**：
  - `id`、`label`（建议 <= 7 个汉字以免窄屏时间轴裁切）、`full_label`、`from`、`to`（格式 `'MM-DD HH:MM'`，相邻阶段必须**严格首尾相连**）、`weight`（所有阶段之和为 1.0）、`camera: { lon, lat, zoom }`、`summary`
- **`ships`**：
  - `id`、`ship_id`（**仅填写在 `data/ships/<id>.yaml` 中真实存在的舰艇**，前端会自动生成 `/ships/<id>` 档案跳转链接）、`name`、`en`、`side`（`allies | axis`）、`type`（`CV | CVL | BB | CA | CL | DD | SS | AUX`）、`tier`（`primary | screen`）、`group`、`role`
  - `waypoints`：`[{ t, lon, lat, status, hp, note? }]`，时间必须严格单调递增；`status` 取值 `active | engaged | damaged | burning | sunk`
- **`flights`**：
  - 含航空战时填写 `{ id, name, side, kind: 'scout'|'dive'|'torpedo'|'bomber'|'fighter', count, start, end, note, path: [{ t, lon, lat }] }`
  - **纯水面战/夜战/极夜战直接写 `flights: []`**，前端会自动隐藏 `机群` 图层芯片
- **`engagements`**：
  - `{ t, duration_min, kind, side, from_lon?, from_lat?, lon, lat, label, major }`
  - `kind` 支持：`air_strike | torpedo | dogfight | sighting | scuttling | gunfire | explosion`
- **`events`**：
  - `{ t, major, side, title, text, focus?: { lon, lat, zoom } }`，时间线与 `major` 节点须与 `data/battles/<id>.yaml` 对齐

---

## 三、新增海战动画标准工作流（SOP）

后续每增加一场新海战的推演动画，按以下 6 步执行即可一次成稿：

### Step 1：史料与站内实体对齐

1. 通读 `data/battles/<id>.yaml`，锁定权威时区、`period`、参战舰艇表、`timeline`、`hits_received` 与精确沉没/交战坐标。
2. 扫描 `data/ships/*.yaml`，核对哪些参战舰已有站内档案，仅对真实存在的舰艇填写 `ship_id`。
3. 确定坐标与图幅：
   - 跨越 180° 日界线（如中途岛）使用连续 `0..360` 经度；其余海域一律使用标准 `-180..+180`。
   - 物理宽高比推荐 `1.20–1.70`，计算公式：`((lon_max - lon_min) * cos(ref_lat)) / (lat_max - lat_min)`。

### Step 2：权威矢量海岸线提取（严禁凭记忆手画）

本机已缓存 Natural Earth 1:10m 矢量数据，直接读取即可，无需重新下载：
- `%TEMP%\ne_10m_land.geojson`（约 10.16 MB）
- `%TEMP%\ne_10m_minor_islands.geojson`（约 1.32 MB）

标准处理管线：
1. 按略大于地图边界的裁剪框，对超大陆地多边形（如欧亚大陆、吕宋、棉兰老等）执行 **Sutherland-Hodgman 裁剪**，确保多边形沿图框边平滑闭合、绝不在海面拉出错误弦线。
2. 对每个多边形执行 **Douglas-Peucker 抽稀**（大海岸线 `eps ≈ 0.008–0.012`，小岛 `0.002–0.006`），坐标保留 4 位小数控制 YAML 体积。
3. 为主陆地生成 1 条简洁内缩等高线（`contours`）增强海图层次。

### Step 3：离线 Python 脚本生成 YAML

1. **不要手写上千行 YAML**，也不要把大脚本通过管道塞进 PowerShell 命令行。
2. 将生成脚本写到工作区外的临时/scratch 目录，运行 `python "<script>.py"` 生成 `data/battle-replays/<id>.yaml`。
3. 在脚本里实现按时间戳插值舰船位置的函数 `interp_ship(ship, t)`，自动生成所有 `engagements` 的 `(from_lon, from_lat)` 与 `(lon, lat)`，确保每条炮击/鱼雷/雷达线精准起止于移动舰体。
4. 统一用 `yaml.safe_dump(..., allow_unicode=True, sort_keys=False, width=140)` 落盘，彻底规避手工引号转义问题。

### Step 4：自动化几何与数据 QA（必须 0 错误才进构建）

在生成脚本末尾内嵌自动校验（参考最近一次的 `gen_north_cape.py` 做法）：
1. 重新 `yaml.safe_load` 校验可解析性。
2. 校验所有 `ship_id` 在 `data/ships/<id>.yaml` 中存在。
3. 校验 `phases` 首尾无缝衔接、航点/事件时间单调递增。
4. 校验裁剪后的大陆多边形在海区无异常跨海长跳段。
5. **核心防穿岛检查**：从起始到结束**每 2 分钟**插值采样全部舰船坐标，用射线法点在多边形内算法检测全部 `landmasses`（含 `land` 与 `ice`），强制做到 **0 触地 / 0 越界（OOB=0, collisions=0）**。若发现穿岛，补加外海绕行航点后重跑直到归零。

### Step 5：静态构建与浏览器真机验收

在工作区根目录执行（Windows PowerShell 5.1）：

```powershell
npm.cmd run validate
npm.cmd run check
npm.cmd run build
```

要求：`validate` 显示 `通过：0 错误 / 0 警告`、`check` 显示 `0 errors / 0 warnings`、`build` 成功生成静态页。

随后做真机视觉验收：
1. 临时启动 `npx.cmd astro preview --port 4321`（作为一次性任务，不设为常驻）。
2. 派 `browser` 子代理（默认 `Model: "flash"`）打开 `http://localhost:4321/battles/<id>/#replay`，检查 6 项：
   - 0 console errors / 0 page errors / 0 请求失败
   - 海岸线与岛屿轮廓无裁剪拉弦或破面、标注清晰
   - 经纬度格式正确、图层芯片与右上角图例无异常遮挡
   - 逐阶段拖动/跳转，核对炮火/鱼雷/空袭/雷达/爆炸特效及舰艇受损/起火/沉没状态
   - 侧边栏点击代表舰艇，验证 `查看本舰档案 →` 链接正确
   - `全屏演示` 进入与 `退出全屏` 布局无错位
3. 依据宿主 `BROWSER_HOST_FACTS` 核对无误后，**立刻终止临时 preview 进程**。

### Step 6：Git 提交与线上发布

1. 运行 `& "C:\Program Files\Git\cmd\git.exe" status --short` 确认工作区只包含预期新增文件、无临时脚本残留。
2. 提交并部署：
   ```powershell
   & "C:\Program Files\Git\cmd\git.exe" add data/battle-replays/<id>.yaml
   & "C:\Program Files\Git\cmd\git.exe" commit -m "feat(replay): add <Battle Name> tactical replay"
   npx.cmd wrangler deploy
   ```
3. 验证线上可访问（境内优先走本地代理 `127.0.0.1:10808`，失败则直连兜底）：
   ```powershell
   curl.exe -sL -x http://127.0.0.1:10808 -m 20 -o NUL -w "%{http_code}" https://archive.dockyard.workers.dev/battles/<id>/
   ```
4. 交付汇报时将完整明文网址逐行单独列出。

---

## 四、实战踩坑与避坑清单

1. **Windows 命令行 32,767 字符限制**：通过 PowerShell `here-string | python -` 传入大型生成脚本会直接报 `The filename or extension is too long`。务必先落盘成 `.py` 文件再执行。
2. **PowerShell 5.1 语法与执行策略**：不能用 `&&`/`||`（改用 `;` 并检查 `$LASTEXITCODE`）；必须使用 `npm.cmd` / `npx.cmd`（直接敲 `npm` 会被执行策略拦截 `.ps1`）；git 统一用绝对路径 `C:\Program Files\Git\cmd\git.exe`。
3. **YAML 单引号转义陷阱**：YAML 单引号字符串中不能写 `\'`，会令前端构建期 `yaml` 包直接抛错。由 Python `yaml.safe_dump` 自动序列化可彻底避免。
4. **直线插值穿岛问题**：两航点之间直线连线在群岛海峡（如萨沃岛周边）极易擦过岛角；务必依赖 2 分钟步长点在多边形内自动检测，不要肉眼目测坐标。
5. **高纬度经度压缩**：如北角海战位于 72.25°N，`cos(72.25°) ≈ 0.305`，`1° 经度 ≈ 18.3 海里` 而 `1° 纬度 = 60 海里`。反推方位、射程、航速与图幅比例时必须乘 `cos(lat)`。
6. **Windows 预览服务锁文件**：若本地开着 `astro dev` / `astro preview` 时去改 `data/` 或 `src/`，可能触发 `ReplaceFileW EIO (Win32 1175)`；改文件前先停服务，验收完立刻杀进程。

---

## 五、未完成项与可选优化（非阻塞）

### 高优待办
- **分支合并**：将 `midway_battle_animation`（相对 `main` 共新增 10+ 个文件、5 个提交）合入 `main` 并按需推送 `origin`，消除主分支与线上部署版本分叉的风险。

### 已知小瑕疵（均为视觉/代码微调，不影响任何核心功能）
1. `src/components/BattleReplay.astro:768` 存在 1 条既有 TypeScript 提示：参数 `speedKt` 声明但未使用（`astro check` 报 1 hint）。
2. 中等宽度视口下，若某场海战同时显示 `机群` 芯片与 4 种以上舰种图例，右上角图例胶囊可能轻微贴近/遮挡 `警戒圈` 芯片（北角因 `flights: []` 隐藏 `机群` 后无此现象）。
3. 北角海战默认 `07:00` 全景视野下，右下角 `＋` 缩放按钮轻微压到 `阿尔塔峡湾` 标签尾部；嵌入式紧凑时间轴下较长阶段名（如 `极夜出击与雷达捕捉`）会轻微截断。
4. 极密集近距混战（如北角 16:50–19:45）中，画布内事件横幅偶与邻近舰名标签擦边。

---

## 六、下次新会话开场话术（直接复制使用）

### 场景 A：为未来新增的海战制作战术推演动画

> 先阅读 `docs/63-battle-replay-handoff-and-workflow.md`，按里面的标准工作流为 `data/battles/<新海战id>.yaml` 制作战术态势推演（`data/battle-replays/<新海战id>.yaml`），完成后跑通几何 0 碰撞校验、静态检查、浏览器视觉验收、Git 提交并部署上线。

### 场景 B：合并分支回 `main` 或打磨小细节

> 先阅读 `docs/63-battle-replay-handoff-and-workflow.md`，先把 `midway_battle_animation` 分支安全合入 `main`（确认无冲突后按需推送）；另外顺手处理文档第五节里的那几项 UI 小瑕疵并重新构建部署。
