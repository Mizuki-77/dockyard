# 第二批配图收割：belfast / indianapolis / mutsu / monaghan（2026-12-01~02）

> 承接 `docs/59-image-harvest-commons.md`。第一批收割了 9 艘重点舰（188 张），
> 剩 36 片切片无图。本轮针对缺口最大的 4 艘再收一批。

---

## 1. 本轮起点

第一批之后，切片无图从 136 片降到 36 片，集中在 15 艘。
其中 4 艘最严重：monaghan 4、belfast 6、indianapolis 4、mutsu 4。

查 Commons 分类图量，发现**还是没收全**：

| 舰 | Commons 有 | 已收 | 可挖 |
|---|---|---|---|
| indianapolis | 69 | 5 | **64** |
| belfast | 12 + 子类 271 | 4 | **279（含大量内景）** |
| mutsu | 47 | 12 | 35 |
| monaghan | 7 | 3 | 4 |

---

## 2. 分类要展开子类

belfast 的根分类只有 12 个文件，但有 3 个子类：

```
HMS Belfast (C35)                       12 文件
  ├─ HMS Belfast (C35) in service        63 文件   ← 服役照，有用
  ├─ HMS Belfast (C35) as museum ship   （跳过）
  └─ Interior of HMS Belfast (C35)      208 文件   ← 舰内舱室，时间轴不需要
```

**Interior 那 208 张全部排除**：时间轴配图要的是「整舰外形」，
舰内舱室照挂在时间轴上一片漆黑，对模型制作者毫无意义。

产物：392 个候选 → 关键词过滤 254 → 按日期拆成「历史照 103 / 现代照 145」。

---

## 3. 一个必须记住的坑：缩略图目录不能复用

第一次拼 contact sheet 时，我把第二批的缩略图也写进 `work/collect2/thumbs/`，
而那个目录里已经躺着上一轮 254 条候选的 `0000.jpg`…`0253.jpg`。
新列表顺序不同，**同名文件被当成同一张**，结果拼版里的图和标题完全对不上 ——
我差点按错的图做收录判断。

改法：`thumbs_hist/` 独立目录，文件名按新的 idx 重算。

**这条要记进方法论**：人眼过筛的前提是「图与标题一定对应」，
图片缓存目录混用会静默打乱这个前提，而且不会报错。

---

## 4. 人眼过筛：103 → 35

9 张 contact sheet 逐格看过。排除 68 张：

| 类型 | 例 | 数量 |
|---|---|---|
| 电影截图 | `Hawai Mare oki kaisen (3x - BB Mutsu xx)` 12 张连拍 | 12 |
| 图纸 / 蓝图 | 印第安纳波利斯建造图纸 | 8 |
| 人物照 / 合影 | 舰长肖像、军官合影、海葬 | 12 |
| 局部特写 | 结冰炮管、甲板小艇、除冰作业 | 10 |
| 主体不是本舰 | 燃烧的别舰、航母甲板、医疗船、邮轮 | 12 |
| 现代活动 | 1985 年促销活动、2024 年纪念碑说明牌 | 6 |
| 无法辨识 | 远处小点、树丛遮挡 | 8 |

**二次核对**：pick 出 39 张后又查了描述，再剔 4 张主体不对的：

- `File:USS Montpelier (CL-57) at Mare Island 1944.jpg` —— 描述明写主体是 Montpelier
- `File:Aquitania and USS Indianapolis at Statue of Liberty.jpg` —— 主体是邮轮
- `File:B1a042a1edc00fe5b05407d380d7fb9-Sagiri.jpg` —— 主体是驱逐舰狭雾
- `File:Fuso Mitajiri.jpg` —— 主体是扶桑

最终 **35 张**：belfast 17 / indianapolis 14 / mutsu 4。

---

## 5. 日期解析：三个 bug

`collect_write.py` 的 `norm_date()` 只认 ISO，`27 May 1952` / `circa 1937` /
`between 1939 and 1945` 全被丢掉。结果 belfast 17 张里 12 张没日期 ——
图收了等于没收，时间轴照样挂不上。

写了 `work/fix_dates2.py` 重新解析，改三处：

**bug 1：年份上限写死 1946**
贝尔法斯特号 **1963 年才退役**，1962 年访珍珠港、1952 年朝鲜炮击
都是真实服役照，被这个上限挡掉了 10 张。
上限改成 **1970**（仍能排除 2013/2015/2016/2023/2025 的上传日期）。

**bug 2：circa 判断顺序错了**
`circa 1937` 先被「月 年」规则 `^([A-Za-z]+)\s+(\d{4})$` 吃掉，
而 "circa" 不是月份名，直接返回空。
改成 **circa 必须在最前面判**。

**bug 3：撇号没处理**
`late 1930's` 里那个 `'` 让 `(\d{4})s?` 匹配失败。

修完：补 date 16 条 + 改 date 5 条 + 手工 1 条（`circa 1921–22` → 1921）。

**仍然放弃的 4 条**：`between 1939 and 1945`，跨度 6 年，
取哪一年都会让时间轴说谎，保持空着（空着是「未记载」，不是错误）。

---

## 6. 结果

| 项 | 第一批后 | 现在 |
|---|---|---|
| 图记录 | 1087 | **1122** |
| 切片有图 | 336 / 372（90%） | **348 / 372（93%）** |
| 有缺片的舰 | 15 艘 | **14 艘** |
| 图记录总数（全站） | 899（起点） | **1122** |

### 四艘重点舰

| 舰 | 之前 | 现在 |
|---|---|---|
| belfast | 2/8 | **8/8** |
| indianapolis | 3/7 | **6/7** |
| mutsu | 3/7 | **6/7** |
| monaghan | 0/4 | 0/4（素材确实没有） |

**monaghan 补不了**：Commons 分类只有 7 个文件，
去掉人物照、飞机、潜艇残骸、名单扫描件后，剩 0 张能用的整舰照。
这艘要走第三方站，本轮没做。

---

## 7. 顺带加的检查

`audit_data.py` 新增**第 6 节：images.yaml 的 date 格式**。

起因是发现 21 条 date 写成 `1930s` / `unknown` / `post-war`。
`src/lib/data.ts` 的 `dateSpan()` 只认 `YYYY / YYYY-MM / YYYY-MM-DD`，
解析不了返回 null，**那些图永远匹配不上切片，而所有校验都不报错**。
这与交接报告 §3.1「武器配置区不报错就整块消失」是同一类坑。

已修 21 条（`1930s`→`1930`、删 5 条 `unknown`/`post-war`），并加了检查。
负向测试过：注入一条 `date: 1930s` 立刻报硬问题，还原后归零。

---

## 8. 验收

| 项 | 结果 |
|---|---|
| `validate.py` | 0 错误 / 0 警告 |
| `selftest.py` | 32 例全过 |
| `audit_data.py` | 0 硬问题 / 0 切片问题 / 0 孤儿 |
| `astro check` | 0 / 0 / 0 |
| 构建 | 212 页 |

备份：`images.yaml.bak-datefix-20261201` / `.bak-collect2-20261201` /
`.bak-date2-20261201` / `.bak-circa-20261201`、`audit_data.py.bak-imgdate-20261201`。

---

## 9. 剩下的 24 片

| 舰 | 缺片 | 原因 |
|---|---|---|
| monaghan | 4 | Commons 无整舰照，需第三方站 |
| minneapolis | 3 | 1930 年代与 1947 年后无图 |
| norfolk | 3 | 1944-12 之后无图 |
| piorun / iowa / missouri | 各 2 | 战后改装期无图 |
| tone / musashi / indianapolis / mutsu / new-orleans / portland / sendai / hammann | 各 1 | 建造期或沉没后 |

这些要么是 Commons 素材上限，要么需要第三方站。
下一轮如果要继续，优先级：monaghan > minneapolis > norfolk。
