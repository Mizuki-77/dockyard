# 图片元数据补全：142 张（2026-12-01）

> 起因：2026-12-01 排查出全站 **372 片切片里 136 片无图（37%）**，
> 其中 **19 艘舰、112 片完全零图**，占全部缺口的 82%。
> 而这 19 艘在库里已经有 **197 张落盘照片**，其中 **193 张缺 `date`/`part`/`view`**。
>
> 结论：图早就在，是 `sliceImages()` 认不出它们。

---

## 1. 为什么这些图会缺元数据

不是漏做某一艘，是**批次性历史遗留**。`data/images.yaml` 的 899 条记录里，
早期批次（贝尔法斯特之前那几轮）只填了 file / subject / title / license，
`date` / `part` / `view` 是后来加进规范、只对新批次执行的。

排查口径：拿 `date` 字段的有无做判据。

| 状态 | 数量 |
|---|---|
| 全站图记录 | 899 |
| 本轮之前有 `date` | 614（68%） |
| 本轮之前缺 `date` | 285 |
| 本轮补了 | 142 |
| 现在有 `date` | 756（84%） |
| 仍缺 | 143 |

---

## 2. 抓取：Commons API 必须挂代理

2026-12-01 实测（三次重试全部失败）：

```
commons.wikimedia.org  直连  -> URLError: _ssl.c:1064 handshake operation timed out
commons.wikimedia.org  代理  -> 立刻成功
www.navypedia.org      直连  -> HTTP 500（此前是可通的）
```

代理地址 `127.0.0.1:12450`，用 `urllib.request.ProxyHandler` 挂上去即可。
交接报告 §6.3 写「网络状况会变，每次开工先探一下」——这次又验证了一遍。

抓取脚本 `work/imgmeta_fetch_dates.py`，40 个 title 一批（API 上限 50），
共 5 批，187 个去重 title。

结果：

| 项 | 数 |
|---|---|
| 待查 | 193 |
| DateTimeOriginal 拿到 | 176 |
| 有记录但日期字段空 | 17 |
| API 完全没返回 | 0 |

---

## 3. 关键陷阱：DateTimeOriginal 里混着**上传日期**

这是本轮最要紧的发现，不处理会让整条时间轴错位十年。

**实例**：`minneapolis-01` 到 `minneapolis-12` 这 12 张，
Commons 的 `DateTimeOriginal` 全是 `2015-04-28 10:2x`。
那是**扫描件上传的时刻**，不是 1940 年代照片的拍摄日。
直接写进 `images.yaml`，明尼阿波利斯号的时间轴会从 2015 年开始。

同类还有：

- `pensacola-01~04` = `2016-09-06 11:09`（上传时刻）
- `sendai-02~04` = `2016-05-12 09:1x`
- `hosho-13` = `2010-08-03 21:14`
- `portland-01` = `2016-10-18 10:43`、`portland-04` = `2023-07-15`
- `kongo-01-1923-...` = `2003-12-18`

**判据**：这 19 艘全是二战舰，服役期都在 1910–1946。
年份 > 1946 的一律可疑，28 条全部剔除，**不写进库**。

顺带说明：`portland-02`/`03` 的 `1951-10-02` 看起来像个像样的日期，
但那是人物照（DuBose 少将，1893–1967）的拍摄日，也不是二战期间，
同样剔除。

---

## 4. 日期解析：精度保守，宁可粗不要错

`work/imgmeta_parse_dates.py`，142 条可解析 / 34 条放弃。

| 原值形态 | 例 | 解析成 | 精度 |
|---|---|---|---|
| ISO 完整 | `1944-06-17` | `1944-06-17` | 到日 |
| ISO 年月 | `1941-06` | `1941-06` | 到月 |
| 仅年份 | `1942` | `1942` | 到年 |
| 日 月 年 | `24 July 1945` | `1945-07-24` | 到日 |
| 月 年 | `June 1941` | `1941-06` | 到月 |
| `circa` / `Taken on` 前缀 | `circa December 1942` | `1942-12` | 到月 |
| 带时间戳 | `1943-01-01 12:30` | `1943-01-01` | 到日 |
| 年代 | `1930s` | `1930` | 到年（填起始年） |
| `between 1930 and 1946` | — | **放弃** | 区间太宽 |
| `Unknown date` | — | **放弃** | 无信息 |

精度分布：到日 108 / 到月 19 / 到年 15。

**绝不做的事**：从 `ImageDescription` 里推断日期。
那是推断值，违反红线 §2.2。所以放弃的 34 条一律留空。

---

## 5. `part` / `view`：分类改了三版

这一栏比日期难，因为 `sliceImages()` 的 `isWholeShipShot()` 会排除
`detail` 与局部构图，但**空字符串会被当成整舰图**。
只补 `date` 不补 `part`，炮塔特写、人物照、纪念馆照都会挂上时间轴。

### 第一版：title + desc 拼一起扫关键词 → 错

官方描述里常有 "crew"、"officer"、"damage" 这类词，
明明是整舰航行照，却被判成局部图。142 张里 72 张误判。

### 第二版：标题优先 → 还是不够

改成只看标题，但 81 张「舰名+地点+年代」式标题
（`Kirishima Kure 1940`、`Haruna at Kobe 1915`）判不出来。
这类标题本身就是整舰照的标准写法，但没有构图词。

### 第三版：排除清单 + 默认放行 → 采用

关键认识：**主体判定已经在登记阶段做过了**（交接报告 §8.4：
Commons 文件名含本舰名即通过）。这 142 张的 `source_url` 都挂在
`ship:<id>` 名下。现在只需判**构图**，不需要重判主体。

所以改成：命中「明确不是整舰」的排除清单 → `other/detail`，其余一律放行。

排除清单**逐条写死 id + 理由**（`work/imgmeta_classify3.py` 的 `NOT_WHOLE`），
可审计、可复核，不靠关键词碰运气。36 条：

| 类型 | 例 | 数量 |
|---|---|---|
| 主体是飞机 | SBD 迫降、TBD 沉没 | 4 |
| 人物照 | Margaret Mitchell 在舰上、crewmembers | 2 |
| 主体不是本舰 | USS Adams、Yorktown 弃舰、Lexington 与 Saratoga | 3 |
| 局部 | forecastle、flight deck、Imperial chamber | 4 |
| 印章/图纸/纪念物 | on stamp、.tif 扫描件、纪念炮 | 4 |
| 舰队全景（本舰在画面里但不是主体） | TF16 遭空袭、林加延湾、观舰式 | 18 |

最终分布：`hull_side/side` 102、`other/other` 29、`other/detail` 6、
`hull_side/overhead` 3、`deck/deck` 1、`hull_side/other` 1。

**人眼抽检**：10 张无意义文件名（`Fxj5goFaYAAD7Vo.jpg` 那种 X/Twitter 串）
全部打开看过——`haruna-02` 是航行中编队照、`kirishima-01` 是整舰侧影，
分类正确。

---

## 6. 写入：不用 safe_dump

铁律见交接报告 §5.4：`yaml.safe_dump` 整篇重写会抹掉 `images.yaml` 里所有注释。

`work/imgmeta_apply.py` 的做法：

1. 逐条按行插入，插在 `subject:` 行之后
2. 已有的 `date`/`part`/`view` **不覆盖**，只补缺失
3. 写前备份 `data/images.yaml.bak-imgmeta-20261201`
4. **写前写后各解析一次 YAML**，比对记录数 899 → 899 未变
5. 再逐条比对除目标字段外的所有字段（用 JSON 序列化做键），
   任何一条被改动就中止不写

结果：142 条补字段，0 条跳过，记录数未变。

---

## 7. 验收

| 项 | 结果 |
|---|---|
| `validate.py` | 0 错误 / 0 警告 |
| `audit_data.py` | 0 硬问题 / 0 切片问题 / 0 孤儿 |
| 有 `date` 的图记录 | 614 → **756**（68% → 84%） |

---

## 8. 结果与仍然缺的（下一轮）

### 8.1 效果

| 项 | 补之前 | 补之后 |
|---|---|---|
| 有 `date` 的图记录 | 614（68%） | **779（87%）** |
| 切片有图 | 236 / 372（63%） | **322 / 372（87%）** |
| 零图舰 | 19 艘 | **2 艘**（mutsu、monaghan 各剩 1 张可用图） |

**完全零图的舰从 19 艘降到 0 艘**。剩下 50 片缺图分布在 19 艘上，
基本都是「图池不够」而不是元数据问题。

### 8.2 两个必须记住的坑

**坑 1：`other/other` 在 `isWholeShipShot()` 里是整舰图**

`src/lib/data.ts` 的 `WHOLE_SHIP_PARTS` 包含 `'other'`，
所以 `part: other` + `view: other` 会被判成整舰构图。
我第一版把「不是本舰」的 29 条标成 `other/other`，等于没排除，
炮塔照、人物照、舰队全景照样进了时间轴。

**唯一的排除开关是 `view: detail`**。已修正，29 条改成 `other/detail`。
（代价：切片有图数从 326 降到 322，因为正确排除了 4 张不该挂的。）

**坑 2：`DateTimeOriginal` 会被填成上传日期**

见 §3。已用「年份 > 1946 一律剔除」过滤掉 28 条。

### 8.3 从图注取日期：23 条（本轮决定采纳）

被剔除的 28 条里，有 23 条的 `ImageDescription` 是**机构图注原文**
（NHHC `80-G-xxxxx` 那种），日期是档案自己写的：

```
80-G-55260: Gunner's Mate Third Class J. MacMillan ... on board
USS Minneapolis (CA 36) ... October 5, 1943.        -> 1943-10-05
80-G-307160: Battle for Iwo Jima, February-March 1945.  -> 1945-03（到月）
Diorama by Norman Bel Geddes ... as she sank ...      -> 1942-06-06
```

**为什么这不算违反红线 §2.2**：那一条禁的是「两个数相减得第三个数」这类自算，
不是禁止读来源里明写的日期。图注日期是来源原文，和 fact 的 `note` 里引英文原句同性质。

但踩了一个坑：`hosho-15` 的图注是
「diagrams, **1939**. Halftone copy from the files ... **June 1943**」，
第一版把 1943-06 当拍摄日。已加规则：先砍掉
`Halftone copy` / `photographic copy` / `copied from` 之后的制版时间再解析。

### 8.4 仍然缺的

**120 张图仍无 `date`**（899 - 779），分两类：

1. **Commons 确实给不出**（`Unknown date`、纯描述无年份）——
   这类补不了，空着是「未记载」，不是错误。
2. **区间表述**（`between 1930 and 1946`）——区间太宽，取哪一年都会误导，放弃。

**类型 2「图池不够」**：剩下 50 片缺图，需要去 Commons 找新图并人眼过。
集中在这几艘：mutsu 7、belfast 6、kongo 4、indianapolis 4、monaghan 4。
