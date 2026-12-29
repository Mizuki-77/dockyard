// ============================================================================
// 本站分类表 —— 不进 data/
// ----------------------------------------------------------------------------
// 为什么要单独放这里，而不是写进 data/classes/*.yaml 的 fact：
//
// 「主炮 / 副炮 / 防空炮」不是史料里的字段，是**本站给模型制作者做的检索分类**。
// 同一门 5.25 in 在英舰上既是副炮又是高平两用炮，皇家海军自己的文件里叫
// "secondary armament" 或 "HA/LA mounting"，并没有一个「role」栏。
// 把它写成 fact 就等于把本站的推断塞进数据层，违反框架 §两条红线 的第二条
// （推断值不进 data/，只记布尔事实）。
//
// 所以：data/ 里只留 weapon.category（naval_gun / anti_aircraft_gun / torpedo …，
// 这是有出处的粗类），下面这张表负责把「粗类 + 型号」映射成树上的位置。
// 表格改了不影响任何一条数据的可信度，页面也会标明这是本站分类。
//
// 新增武器时：先看 ROLE_BY_WEAPON 有没有登记；没有就按 category 退化，
// 退化结果会进「其他」，页面会显示出来 —— 不会静默消失。
// ============================================================================

/** 武器树的第一层。顺序即显示顺序。 */
export type WeaponRole =
  | 'main_battery'
  | 'secondary_battery'
  | 'anti_aircraft'
  | 'missile'
  | 'torpedo'
  | 'rocket'
  | 'radar'
  | 'fire_control'
  | 'aircraft'
  | 'other';

export const ROLE_ORDER: WeaponRole[] = [
  'main_battery',
  'secondary_battery',
  'anti_aircraft',
  'missile',
  'torpedo',
  'rocket',
  'radar',
  'fire_control',
  'aircraft',
  'other',
];

export const ROLE_LABEL: Record<
  WeaponRole,
  { zh: string; en: string; hint: string; hintEn: string }
> = {
  main_battery: {
    zh: '主炮',
    en: 'Main battery',
    hint: '舰艇主战火炮，涵盖驱逐舰、巡洋舰及战列舰主炮，口径最高达 46 cm。',
    hintEn: 'Primary surface guns spanning destroyer, cruiser, and battleship calibres up to 46 cm.',
  },
  secondary_battery: {
    zh: '副炮',
    en: 'Secondary battery',
    hint: '辅助对海火力，多数型号兼顾对空射击能力（高平两用）。',
    hintEn: 'Secondary surface armament, many designs dual-purpose for anti-aircraft defence.',
  },
  anti_aircraft: {
    zh: '防空炮',
    en: 'Anti-aircraft',
    hint: '专职防空火炮与近防炮系统，涵盖 20 mm 级轻型机关炮、近防炮至大口径重型高射炮。',
    hintEn: 'Dedicated anti-aircraft guns and CIWS from 20 mm autocannons to heavy high-angle batteries.',
  },
  missile: {
    zh: '导弹',
    en: 'Missiles',
    hint: '舰载反舰、舰空、反潜、巡航及潜射弹道导弹系统，涵盖悬臂架、倾斜发射筒、垂发及发射井。',
    hintEn: 'Shipborne anti-ship, surface-to-air, ASW, cruise, and submarine-launched ballistic missile systems.',
  },
  torpedo: {
    zh: '鱼雷',
    en: 'Torpedo',
    hint: '舰载鱼雷兵器及配套发射管，含 533 mm 与 610 mm 等主要制式。',
    hintEn: 'Shipborne torpedoes and launchers, including 533 mm and 610 mm standards.',
  },
  rocket: {
    zh: '火箭',
    en: 'Rocket',
    hint: '舰载无制导火箭兵器，如英制 UP 与日制 12 cm 防空喷进炮。',
    hintEn: 'Unguided shipborne rocket launchers such as British UP and Japanese 12 cm AA rockets.',
  },
  radar: {
    zh: '雷达',
    en: 'Radar',
    hint: '对空搜索、对海搜索及炮术火控雷达，按各国海军制式型号归类。',
    hintEn: 'Air-search, surface-search, and fire-control radar sets grouped by naval designation.',
  },
  fire_control: {
    zh: '火控',
    en: 'Fire control',
    hint: '射击指挥仪、光学测距仪及火控解算装置，用于目标解算与火炮诸元引导。',
    hintEn: 'Directors, optical rangefinders, and ballistic computers for targeting and gunlaying.',
  },
  aircraft: {
    zh: '舰载机',
    en: 'Aircraft',
    hint: '航空母舰舰载作战机型，以及主力舰、巡洋舰搭载的水上侦察机。',
    hintEn: 'Carrier-borne combat aircraft and catapult floatplanes carried by cruisers and capital ships.',
  },
  other: {
    zh: '其他',
    en: 'Other',
    hint: '反潜深弹、舰壳声呐、扫雷具及其他辅助舰载装备。',
    hintEn: 'Depth charges, hull sonars, minesweeping gear, and other auxiliary shipboard equipment.',
  },
};

/**
 * 单件武器的分类。
 *
 * 判据不是「历史上怎么叫」，是「模型制作者会把它放在模型哪个部位」：
 * 一个 10.5 cm SK C/33 的模型件属于上层建筑两侧的高炮平台，
 * 所以进「防空炮」而不是「副炮」，哪怕它同时承担对舰任务。
 */
const ROLE_BY_WEAPON: Record<string, WeaponRole> = {
  // ---- 德国 ----
  '38cm-sk-c34': 'main_battery',
  '28cm-sk-c34': 'main_battery', // 沙恩霍斯特级战列舰/战列巡洋舰主炮
  '28cm-sk-c28': 'main_battery', // 德意志级装甲舰（袖珍战列舰）28 cm/52 SK C/28 三联主炮
  '28cm-sk-l40': 'main_battery', // 德意志级前无畏战列舰（石勒苏益格-荷尔斯泰因 / 西里西亚）28 cm/40 SK L/40 双联主炮
  '15cm-sk-c25': 'main_battery', // 柯尼斯堡级（K 级）与莱比锡级轻巡洋舰 15 cm/60 SK C/25 三联主炮
  '15cm-sk-l45': 'main_battery', // 埃姆登号轻巡洋舰 15 cm/45 SK L/45 单装主炮
  '15cm-tbtsk-c36': 'main_battery', // 1936A 型驱逐舰 15 cm/48 TbtsK C/36 主炮
  '12_7cm-sk-c34': 'main_battery', // 德国二战驱逐舰主力 12.7 cm/45 SK C/34 单装主炮
  '120mm-45-wf-mk6': 'main_battery', // 荷兰/德军 ZH1（杰拉德·卡伦伯格级）12 cm/45 Wilton-Fijenoord Mark 6/8 主炮
  '15cm-sk-c28': 'secondary_battery',
  '20-3cm-sk-c34': 'main_battery', // 希佩尔级重巡主炮（欧根亲王）
  '10_5cm-sk-c33': 'anti_aircraft', // 重型高炮，双联 LC/37 炮座
  '10_5cm-sk-c32': 'main_battery', // IX 型远洋潜艇 10.5 cm/45 SK C/32 潜艇甲板主炮
  '10_5cm-sk-c28': 'main_battery', // 1924 型猛兽级鱼雷艇 10.5 cm/55 SK C/28 单装主炮
  '8_8cm-sk-c31': 'anti_aircraft', // 德意志级装甲舰早期 8.8 cm/78 SK C/31 双联高炮（Dopp LC/31）
  '8_8cm-sk-c32': 'anti_aircraft', // 柯尼斯堡级与莱比锡级轻巡洋舰 8.8 cm/76 SK C/32 双联高炮（Dop. L. C/32）
  '8_8cm-sk-c35': 'main_battery', // VII 型潜艇 8.8 cm/45 SK C/35 潜艇甲板主炮
  '37mm-sk-c30': 'anti_aircraft',
  '37mm-flak-m42': 'anti_aircraft', // 3.7 cm/69 Flak M42 后期自动高炮（Z20 等后期改装驱逐舰实装）
  '20mm-c30': 'anti_aircraft',
  '20mm-c38': 'anti_aircraft', // 含四联 Vierling
  'g7a-t1': 'torpedo',
  'g7e-t2': 'torpedo', // 53.3 cm G7e T2 电动力鱼雷
  'g7es-t5': 'torpedo', // 53.3 cm G7es T5「鹪鹩」（Zaunkönig）声自导鱼雷
  'he60': 'aircraft', // Heinkel He 60 德国早期舰载水上侦察机
  'fumo-22': 'radar', // Seetakt / FMG 39G 早期对海搜索雷达
  'c38-director': 'fire_control', // 德制 C/38 火控系统与 Drehhaube / SL-6·SL-8 指挥仪

  // ---- 美国 ----
  '16in-50-mk7': 'main_battery', // 衣阿华级战列舰主炮
  '16in-45-mk6': 'main_battery', // 北卡罗来纳级 / 南达科他级战列舰主炮（16"/45 Mark 6）
  '16in-45-us-mk1': 'main_battery', // 科罗拉多级战列舰主炮（Mark 1 / 5 / 8）
  '14in-50-us-mk7': 'main_battery', // 田纳西级 / 新墨西哥级战列舰主炮（Mark 4 / 7 / 11）
  '14in-45-us-mk1': 'main_battery', // 宾夕法尼亚级战列舰主炮
  '12in-50-mk8': 'main_battery', // 阿拉斯加级大型巡洋舰主炮（12"/50 Mark 8）
  '12in-50-us-mk7': 'main_battery', // 怀俄明级战列舰主炮（12"/50 Mark 7）
  '8in-55-mk9': 'main_battery', // 彭萨科拉 / 北安普敦 / 波特兰 / 新奥尔良早期重巡主炮
  '8in-55-mk15': 'main_battery', // 新奥尔良后期 / 威奇塔 / 巴尔的摩重巡主炮
  '6in-47-mk16': 'main_battery', // 克利夫兰级轻巡主炮
  '6in-53-mk12': 'main_battery', // 奥马哈级轻巡洋舰主炮（6"/53 Marks 12/14/15/18，炮塔与炮廓兼用）
  '5in38-mk12': 'secondary_battery', // 约克城级等美军航母的 5 英寸高平两用炮
  '5in-54-mk16': 'secondary_battery', // 中途岛级大型航空母舰专用 5"/54 Mark 16 高平两用副炮
  '5in51-mk7': 'secondary_battery', // 标准型战列舰早期 5"/51 炮廓副炮
  '3in-50-mk22': 'main_battery', // 巴克利级等护航驱逐舰主炮（3"/50 Mark 22 高平两用炮）
  '3in-50-mk21': 'main_battery', // 猫鲨级潜艇湿式 3"/50 Mark 21 甲板炮
  '4in-50-us-mk9': 'main_battery', // 白鱼级等美军舰队潜艇 4"/50 Mark 9 湿式甲板炮
  '5in-25-mk17': 'main_battery', // 丁鲷级与战末改装舰队潜艇 5"/25 Mark 17 湿式甲板炮
  '6in-53-mk13': 'main_battery', // 一角鲸级巡洋潜艇 6"/53 Mark 13/18 重型湿式甲板炮
  '21in-mk14': 'torpedo', // 21" (533 mm) Mark 14 潜艇蒸汽鱼雷
  '21in-mk18': 'torpedo', // 21" (533 mm) Mark 18 潜艇无航迹电动力鱼雷
  '50cal-m2': 'anti_aircraft', // 12.7 mm (.50 cal) M2 勃朗宁高射机枪
  'fm2-wildcat': 'aircraft',
  'f6f-hellcat': 'aircraft',
  'sb2c-helldiver': 'aircraft',
  'soc-seagull': 'aircraft', // Curtiss SOC Seagull 海鸥水上侦察机
  'os2u-kingfisher': 'aircraft', // Vought OS2U Kingfisher 翠鸟水上侦察机
  'sc1-seahawk': 'aircraft', // Curtiss SC-1 Seahawk 海鹰水上侦察机
  'hedgehog-mk10': 'other',
  'sg-radar': 'radar', // SG / SG-1 厘米波对海搜索雷达
  'sk-radar': 'radar', // SK / SK-2 对空搜索雷达
  'sc-radar': 'radar', // SC / SC-2 对空搜索雷达
  'mk4-fd-radar': 'radar', // Mk 4 (FD) 副炮与高炮火控雷达
  'mk3-fc-radar': 'radar', // Mk 3 (FC) 主炮火控雷达
  'mk8-fh-radar': 'radar', // Mk 8 (FH) 厘米波主炮火控雷达
  'mk12-22-radar': 'radar', // Mk 12 / Mk 22 副炮高炮火控雷达组合
  'mk13-radar': 'radar', // Mk 13 厘米波主炮火控雷达
  'sp-sm-radar': 'radar', // SM / SP 战斗机引导测高雷达
  'cxam-radar': 'radar', // CXAM / CXAM-1 早期舰载对空搜索雷达
  'mk37-director': 'fire_control', // Mark 37 GFCS 高平两用火控指挥仪
  'mk33-director': 'fire_control', // Mark 33 GFCS 高平两用火控指挥仪
  'mk34-director': 'fire_control', // Mark 34 巡洋舰主炮火控指挥仪
  'mk51-director': 'fire_control', // Mark 51 光学高炮火控指挥仪
  'k-gun-dc': 'other', // Mark 6 K 炮深弹投射机与舰艉深弹滑轨
  'qc-sonar': 'other', // QC / QGA 系列舰壳主动声呐

  // ---- 日本 ----
  '46cm-45-t94': 'main_battery', // 大和型战列舰主炮
  '41cm-45-3ns': 'main_battery', // 长门型战列舰主炮
  '36cm-45-t41': 'main_battery', // 金刚 / 扶桑 / 伊势型战列舰主炮
  '20cm-3ns-no2': 'main_battery', // 妙高 / 高雄 / 最上 / 利根型重巡主炮
  '15_5cm-60-3ns': 'main_battery', // 最上 / 大淀型主炮（亦作大和型副炮）
  '14cm-50-3ns': 'main_battery', // 球磨 / 长良 / 川内型主炮（亦作伊势 / 凤翔副炮）
  '14cm-40-11ns': 'main_battery', // 巡潜乙型等日军远洋潜艇十一年式 40 口径 14 cm 潜艇甲板炮
  '127cm-50-3ns': 'main_battery', // 白露型等日军舰队驱逐舰主炮
  '12cm-45-3ns': 'main_battery', // 峰风 / 神风 / 睦月型等早期日军驱逐舰主炮（三年式 45 口径 12 cm）
  '20cm-3ns': 'secondary_battery', // 赤城/加贺的 20 cm 炮廓炮
  '15cm-50-t41': 'secondary_battery', // 金刚 / 扶桑型副炮（亦作阿贺野型主炮）
  '8cm-60-t98': 'anti_aircraft', // 阿贺野型轻巡洋舰专用九八式 60 口径 8 厘米双联高角炮（实际口径 76.2 mm）
  '10cm-65-t98': 'anti_aircraft', // 九八式 65 口径 10 厘米双联高角炮（大淀型 / 秋月型防空主力）
  'type-93-torpedo': 'torpedo', // 610 mm 九三式酸素鱼雷
  'type-95-torpedo': 'torpedo', // 53.3 cm 九五式潜用酸素鱼雷
  '12cm-aa-rocket': 'rocket', // 12 cm 二十八联装防空喷进炮
  '8cm-40-t41': 'secondary_battery', // 四一式 40 口径 8 cm (76.2 mm) 早期反鱼雷艇速射炮
  'type-21-radar': 'radar', // 二一号电探（二式一号二型对空对海警戒雷达）
  'type-13-radar': 'radar', // 一三号电探（三式一号电探三型对空警戒雷达）
  'type-22-radar': 'radar', // 二二号电探（假称二号二型对海搜索与射控雷达）
  'e27-rwr': 'radar', // E27 逆探（被动雷达告警接收机）
  'e7k': 'aircraft', // 川西九四式水上侦察机（E7K1 / E7K2）
  'f1m': 'aircraft', // 三菱零式水上观测机（F1M2）
  'e8n': 'aircraft', // 中岛九五式水上侦察机（E8N1 / E8N2）
  'e13a': 'aircraft', // 爱知零式水上侦察机（E13A1）
  'yokosuka-e14y': 'aircraft', // 横须贺零式小型水上侦察机（E14Y1「格伦」）
  'aichi-m6a1': 'aircraft', // 爱知 M6A1「晴岚」潜载水上攻击机
  'b6n-tenzan': 'aircraft', // 中岛天山舰上攻击机（B6N1 / B6N2）
  'd4y-suisei': 'aircraft', // 横须贺彗星舰上轰炸机（D4Y1 / D4Y2 / D4Y3）
  'type-94-director': 'fire_control', // 九四式高射装置
  'type-91-director': 'fire_control', // 九一式高射装置
  'type-98-director': 'fire_control', // 九八式方位盘与射击盘
  'type-93-sonar': 'other', // 九三式水中探信仪

  // ---- 英国 ----
  '15in-42-mk1': 'main_battery', // 胡德
  '14in-45-mk7': 'main_battery', // 英王乔治五世级
  '16in-45-mk1': 'main_battery', // 纳尔逊级
  '8in-50-mk8': 'main_battery', // 郡级重巡
  '7_5in-45-mk6': 'main_battery', // 霍金斯级重巡洋舰 7.5"/45 BL Mark VI 单装主炮
  '6in-45-mk7': 'main_battery', // BL 6"/45 Mark VII 单装炮（杰维斯湾号武装商船巡洋舰等主炮）
  '4in-40-mk19': 'main_battery', // QF 4"/40 Mark XIX 高平两用炮（河级反潜护卫舰主炮）
  'x-craft-side-charge': 'torpedo', // X 级袖珍潜艇 2 吨阿马托尔可分离定时侧挂水雷
  '6in-50-mk23': 'main_battery', // 城级轻巡
  '6in-50-mk22': 'secondary_battery', // 纳尔逊级副炮
  '47in-45-mk12': 'main_battery', // 部族级 / J/K/N 级驱逐舰双联主炮
  '47in-45-mk11': 'main_battery', // L/M 级驱逐舰双联全封闭 4.7"/45 QF Mark XI 主炮
  '47in-45-mk9': 'main_battery', // A–I / O / Q–W 级驱逐舰单装 4.7"/45 QF Mark IX 主炮
  '47in-40-mk8': 'secondary_battery', // 纳尔逊级的 4.7 英寸高炮（对舰为辅、对空为主）
  '525in-50-mk1': 'secondary_battery', // 高平两用副炮
  '45in-45-mk1': 'secondary_battery', // 皇家方舟号双用途炮
  '4in-45-mk9': 'secondary_battery', // 声望级 4"/45 BL Mark IX 三联装副炮
  '4_5in-qf-mk3': 'anti_aircraft', // 光辉级舷台炮，主要对空
  '2pdr-mk8': 'anti_aircraft', // 八联 pom-pom
  '40mm-bofors': 'anti_aircraft',
  '20mm-oerlikon': 'anti_aircraft',
  'up-rocket': 'rocket',
  '3pdr-hotchkiss': 'other', // 47 mm 礼炮
  '21in-mk9': 'torpedo', // 21" (53.3 cm) Mark IX / IX** 舰用鱼雷
  '21in-mk8-sub': 'torpedo', // 21" (533 mm) Mark VIII / VIII** 潜艇主力鱼雷
  '24_5in-mk1': 'torpedo', // 24.5" (62.2 cm) Mark I 氧富集鱼雷（纳尔逊级专用）
  '4in-40-mk12': 'main_battery', // QF 4"/40 (102 mm) Mark XII / XXII 潜艇甲板炮
  '6in-45-mk12': 'secondary_battery', // 伊丽莎白女王级 6"/45 BL Mark XII 炮廓副炮
  '6in-50-mk17': 'secondary_battery', // 鹰号航母 6"/50 BL Mark XVII 单装反舰副炮
  '4in-45-mk5': 'anti_aircraft', // 4"/45 QF Mark V 单装高角炮
  '3in-40-12pdr': 'anti_aircraft', // QF 12-pounder 12 cwt (76.2 mm/40) Mark V 高平炮
  '5_5in-50-mk1': 'secondary_battery', // 胡德号 5.5"/50 BL Mark I 副炮
  'type-274': 'radar', // Type 274 厘米波主炮火控雷达
  'type-283': 'radar', // Type 283 齐射拦阻射击火控雷达
  'type-286': 'radar', // Type 286 / 286M / 286P 对空对海搜索雷达
  'barracuda': 'aircraft', // Fairey Barracuda 梭鱼鱼雷/俯冲轰炸机
  'seafire': 'aircraft', // Supermarine Seafire 海火舰载战斗机
  'sea-hurricane': 'aircraft', // Hawker Sea Hurricane 海飓风舰载战斗机
  'firefly': 'aircraft', // Fairey Firefly 萤火虫舰载战斗侦察机
  'afct': 'fire_control', // 海军部火控台（Admiralty Fire Control Table）
  'dct': 'fire_control', // 主炮射击指挥塔（Director Control Tower）
  'asdic': 'other', // ASDIC 主动反潜声呐（Type 124 / 128 / 144）

  // ---- 意大利 ----
  '381mm-50-m1934': 'main_battery', // 利托里奥级 381 mm/50 Ansaldo / OTO M1934·M1939 主炮
  '152mm-55-m1934': 'secondary_battery', // 152 mm/55 Ansaldo M1934 / OTO M1936 副炮（亦作阿布鲁齐公爵级主炮）
  '90mm-50-m1939': 'anti_aircraft', // 90 mm/50 Ansaldo M1938 / OTO M1939 四轴稳定高炮
  '37mm-54-breda': 'anti_aircraft', // 37 mm/54 Breda M1932/1938/1939 中口径高炮
  '20mm-65-breda': 'anti_aircraft', // 20 mm/65 Breda M1935/1939/1940 轻型高炮
  'ro43': 'aircraft', // IMAM Ro.43 舰载水上侦察机
  're2000-catapult': 'aircraft', // Reggiane Re.2000 Catapultabile 舰载弹射战斗机
  'ec3-ter-gufo': 'radar', // EC 3/ter「猫头鹰（Gufo）」舰载搜索雷达
  'rm-optical-director': 'fire_control', // 意军中央火控站（Centrale Automatica San Giorgio）与双联测距塔
  '203mm-53-m1927': 'main_battery', // 203 mm/53 Ansaldo M1927 / OTO M1929 重巡主炮（扎拉级、博尔扎诺号）
  '100mm-47-oto': 'secondary_battery', // 100 mm/47 OTO M1924/1927/1928 双联高平副炮（意军巡洋舰通用）
  '120mm-50-m1936': 'main_battery', // 120 mm/50 Ansaldo M1926 / OTO M1931·M1936 驱逐舰主炮
  '533mm-si270': 'torpedo', // 533 mm SI 270 / W 270 意制舰用鱼雷
  '13_2mm-breda': 'anti_aircraft', // 13.2 mm/75.7 Breda M1931 防空机枪
  '320mm-44-m1934': 'main_battery', // 加富尔伯爵级 / 安德烈亚·多利亚级 320 mm/44 M1934·M1936 扩膛主炮
  '120mm-50-m1933': 'secondary_battery', // 加富尔伯爵级 120 mm/50 OTO M1933 双联装甲副炮
  '135mm-45-m1938': 'secondary_battery', // 安德烈亚·多利亚级 135 mm/45 OTO M1937·M1938 三联副炮（亦作罗马统帅级主炮）
  '203mm-50-m1924': 'main_battery', // 特伦托级 203 mm/50 Ansaldo M1924 重巡主炮
  '152mm-53-m1929': 'main_battery', // 奥斯塔公爵级 152 mm/53 Ansaldo M1926 / OTO M1929 轻巡主炮
  'slc-maiale': 'torpedo', // SLC（Siluro a Lenta Corsa /「猪猡」）意制 533 mm 人操鱼雷
  '100mm-47-oto-sub': 'main_battery', // 100 mm/47 OTO M1931/1935/1938 意大利潜艇甲板炮
  '450mm-si200': 'torpedo', // 450 mm (17.7") SI 200 / W 200 意制鱼雷艇与空投轻型鱼雷
  '254mm-45-m1907': 'main_battery', // 圣乔治级装甲巡洋舰 254 mm/45 Armstrong Model 1907/1908 双联主炮
  '120mm-45-m1926': 'main_battery', // 涡轮级驱逐舰 / 厄立特里亚号等 120 mm/45 Schneider-Canet-Armstrong / OTO M1918–1931 舰炮

  // ---- 法国 ----
  '380mm-45-mle1935': 'main_battery', // 黎塞留级 380 mm/45 Modèle 1935 四联主炮
  '330mm-50-mle1931': 'main_battery', // 敦刻尔克级 330 mm/50 Modèle 1931 四联主炮
  '152mm-55-mle1930': 'secondary_battery', // 152 mm/55 Modèle 1930 副炮（亦作拉·加利索尼埃级主炮）
  '130mm-45-mle1932': 'secondary_battery', // 敦刻尔克级 130 mm/45 Modèle 1932 高平两用副炮
  '100mm-45-mle1930': 'anti_aircraft', // 100 mm/45 Modèle 1930/1933 双联重型高炮
  '37mm-50-mle1925': 'anti_aircraft', // 37 mm/50 Modèle 1925/1933 半自动高炮
  '13_2mm-hotchkiss': 'anti_aircraft', // 13.2 mm/76 Hotchkiss Modèle 1929 防空机枪
  'loire-130': 'aircraft', // Loire 130 舰载水上侦察飞艇
  'french-optical-director': 'fire_control', // 法国海军多层光学火控指挥塔与立体测距体系
  '340mm-45-mle1912': 'main_battery', // 布列塔尼级 340 mm/45 Modèle 1912 双联主炮
  '138_6mm-55-mle1910': 'secondary_battery', // 布列塔尼级 138.6 mm/55 Modèle 1910 炮廓副炮
  '138_6mm-50-mle1929': 'main_battery', // 莫加多尔级 138.6 mm/50 Modèle 1929 双联主炮
  '550mm-23dt': 'torpedo', // 550 mm 23DT 法制舰用重型鱼雷
  '203mm-50-mle1924': 'main_battery', // 阿尔及利亚 / 絮弗伦级 203 mm/50 Modèle 1924 双联重巡主炮
  '90mm-50-mle1926': 'anti_aircraft', // 90 mm/50 Modèle 1926/1930 重型高炮（科尔贝 / 福煦 / 杜普莱克斯 / 拉·加利索尼埃级）
  '75mm-50-mle1922': 'anti_aircraft', // 75 mm/50 Modèle 1922/1924/1927 单装高炮（絮弗伦号等）
  '155mm-50-mle1920': 'secondary_battery', // 贝阿恩号等 155 mm/50 Modèle 1920 单装炮廓/巡洋舰炮
  'ln401': 'aircraft', // Loire-Nieuport LN.401 / LN.411 法国舰载俯冲轰炸机
  '305mm-45-mle1906': 'main_battery', // 孤拔级 305 mm/45 Modèle 1906-1910 双联主炮
  '130mm-40-mle1919': 'main_battery', // 豺级 / 暴风级 / 敏捷级 130 mm/40 Modèle 1919/1924 单装主炮
  '138_6mm-40-mle1923': 'main_battery', // 猎豹级 138.6 mm/40 Modèle 1923 单装超驱主炮
  '138_6mm-40-mle1927': 'main_battery', // 鹰级 / 沃克兰级 / 布干维尔级 138.6 mm/40 Modèle 1927 单装主炮

  // ---- 苏联 ----
  '305mm-52-m1907': 'main_battery', // 甘古特级 305 mm/52 Pattern 1907 三联主炮
  '120mm-50-m1905': 'secondary_battery', // 甘古特级 120 mm/50 Pattern 1905 Vickers 炮廓副炮
  '76_2mm-55-34k': 'anti_aircraft', // 76.2 mm/55 Pattern 1935 (34-K) 高炮
  '45mm-46-21k': 'anti_aircraft', // 45 mm/46 21-K 半自动高炮
  '37mm-67-70k': 'anti_aircraft', // 37 mm/67 70-K 全自动高炮
  '12_7mm-dshk': 'anti_aircraft', // 12.7 mm/79 DShK 高射机枪
  'kor1-be2': 'aircraft', // Beriev KOR-1 (Be-2) 舰载水上侦察机
  'soviet-fire-control': 'fire_control', // 苏联海军 KDP2-6 / PUS 光学测距与中央火控体系
  '180mm-57-b1p': 'main_battery', // 基洛夫级 / 马克西姆·高尔基级 180 mm/57 B-1-P 三联主炮（MK-3-180 炮塔）
  '100mm-56-b34': 'anti_aircraft', // 100 mm/56 B-34 1940 年式单装高平两用重型高炮
  '533mm-53-38': 'torpedo', // 533 mm 53-38 / 53-38U 苏联主力舰用重型鱼雷
  'redut-k': 'radar', // Редут-К（Redut-K）苏联首型自研舰载对空警戒雷达（莫洛托夫号实战装备）
  '180mm-60-b1k': 'main_battery', // 红高加索号 180 mm/60 B-1-K 1931 年式单装主炮（MK-1-180 炮塔）
  '130mm-55-m1913': 'main_battery', // 斯维特兰娜级 130 mm/55 1913 年式舰炮（奥布霍夫 / 维克斯）
  '130mm-50-b13': 'main_battery', // 130 mm/50 B-13 1936 年式单装舰炮（苏联二战驱逐舰与驱逐领舰主力主炮）
  '130mm-50-b2lm': 'main_battery', // 130 mm/50 B-2LM 双联装甲主炮塔（塔什干号实装）
  '100mm-51-b24': 'main_battery', // 100 mm/51 B-24 / B-24PL 苏联潜艇甲板炮
  '152mm-45-canet': 'main_battery', // 帕拉达级（阿芙乐尔号）与博加特里级早期 152 mm/45 1892 年式加纳（Canet）主炮
  '102mm-60-m1911': 'main_battery', // 诺维克系驱逐舰与 D 级潜艇 102 mm/60 1911 年式奥布霍夫主炮

  // ---- 补全未显式登记武器（消除跨舰 category 冲突与退化） ----
  'arado-196': 'aircraft',
  'fumb-4': 'radar',
  'fumb-7': 'radar',
  'fumo-213': 'radar',
  'fumo-23': 'radar',
  'fumo-26': 'radar',
  'fumo-27': 'radar',
  '11in75-mk1': 'anti_aircraft',
  '21in-mk15': 'torpedo',
  '5in25-mk10': 'anti_aircraft',
  'avenger': 'aircraft',
  'corsair': 'aircraft',
  'f4f-wildcat': 'aircraft',
  'sbd-dauntless': 'aircraft',
  'tbd-devastator': 'aircraft',
  '127cm-89': 'anti_aircraft',
  '12cm-10ns': 'anti_aircraft',
  '13mm-76-t93': 'anti_aircraft',
  '25mm-96': 'anti_aircraft',
  '8cm-40-3ns': 'anti_aircraft',
  'a5m4': 'aircraft',
  'a6m2': 'aircraft',
  'b4y1': 'aircraft',
  'b5n2': 'aircraft',
  'd3a1': 'aircraft',
  '4in-45-mk16': 'anti_aircraft',
  'vickers-50': 'anti_aircraft',
  'albacore': 'aircraft',
  'fairy-iiif': 'aircraft',
  'flycatcher': 'aircraft',
  'fulmar': 'aircraft',
  'roc': 'aircraft',
  'sea-gladiator': 'aircraft',
  'seafox': 'aircraft',
  'skua': 'aircraft',
  'swordfish': 'aircraft',
  'walrus': 'aircraft',
  'hacs-mk4': 'fire_control',
  'pom-pom-director-mk3': 'fire_control',
  'type-271': 'radar',
  'type-272': 'radar',
  'type-273': 'radar',
  'type-277': 'radar',
  'type-279': 'radar',
  'type-279b': 'radar',
  'type-279m': 'radar',
  'type-281': 'radar',
  'type-281b': 'radar',
  'type-282': 'radar',
  'type-284': 'radar',
  'type-285': 'radar',
  'type-293': 'radar',
  'type-79b': 'radar',
  'type-79z': 'radar',

  // ---- 中小海军二期预登记 ----
  '28cm-sk-l50': 'main_battery',
  '140mm-56-skoda': 'main_battery',
  '120mm-46-skoda': 'main_battery',
  '150mm-45-bofors': 'main_battery',
  '152mm-55-bofors': 'main_battery',
  '152mm-50-vickers-spain': 'main_battery',
  '203mm-45-armstrong': 'main_battery',
  '190mm-52-oto': 'main_battery',

  // ---- 二战终局收官预登记 ----
  '76mm-48-bofors': 'main_battery',
  '120mm-45-vickers-spain': 'main_battery',
  '102mm-45-m1917': 'main_battery',
  '240mm-43-bofors': 'main_battery',
  '120mm-45-vickers-g': 'main_battery',
  '100mm-45-mle1917': 'main_battery',

  // ---- 一战主力全明星方案 B 预登记（20 型） ----
  '12in-45-mk10': 'main_battery',
  '13_5in-45-mk5': 'main_battery',
  '12in-45-mk13': 'main_battery',
  '28cm-sk-l45': 'main_battery',
  '30_5cm-sk-l50': 'main_battery',
  '38cm-sk-l45': 'main_battery',
  '21cm-sk-l45': 'main_battery',
  '21cm-sk-l40': 'main_battery',
  '10_5cm-sk-l40': 'main_battery',
  '45cm-c06-torpedo': 'torpedo',
  '50cm-g7-torpedo': 'torpedo',
  '8_8cm-sk-l30': 'main_battery',
  '10_5cm-utof-l45': 'main_battery',
  '30_5cm-45-skoda-k10': 'main_battery',
  '10cm-50-skoda-k11': 'main_battery',
  '305mm-40-m1895': 'main_battery',
  '240mm-50-mle1902': 'secondary_battery',
  '305mm-46-m1909': 'main_battery',
  '12in-45-us-mk5': 'main_battery',
  '12in-40-t41': 'main_battery',

  // ---- 一战二期千舰里程碑预登记（23 型） ----
  '12in-50-mk11': 'main_battery',
  '6in-50-mk11': 'main_battery',
  '9_2in-47-mk10': 'main_battery',
  '9_2in-50-mk11': 'main_battery',
  '7_5in-50-mk2': 'secondary_battery',
  '4in-40-mk4': 'main_battery',
  '21in-rn-ww1-torpedo': 'torpedo',
  '18in-rn-ww1-torpedo': 'torpedo',
  '10_5cm-sk-l45': 'main_battery',
  '24cm-45-skoda-k07': 'secondary_battery',
  '24cm-40-k97': 'main_battery',
  '19cm-42-skoda': 'secondary_battery',
  '45cm-whitehead-torpedo': 'torpedo',
  '28cm-mrk-l40': 'main_battery',
  '254mm-50-m1908': 'main_battery',
  '203mm-50-m1905': 'secondary_battery',
  '8in-35-us-mk3': 'main_battery',
  '5in-40-us-mk2': 'secondary_battery',
  '194mm-40-mle1896': 'main_battery',
  '164mm-45-mle1896': 'secondary_battery',
  '12in-45-t41': 'main_battery',
  '10in-45-t41': 'secondary_battery',
  '12in-50-t41': 'main_battery',

  // ---- 一战三期大扩编预登记（35 型） ----
  '13in-35-us-mk1': 'main_battery',
  '8in-45-us-mk6': 'secondary_battery',
  '7in-45-us-mk2': 'secondary_battery',
  '6in-50-us-mk6': 'secondary_battery',
  '5in-50-us-mk6': 'main_battery',
  '3in-50-us-mk5': 'secondary_battery',
  '18in-us-bliss-leavitt': 'torpedo',
  '21in-us-bliss-leavitt': 'torpedo',
  '3in-23-us-mk4': 'secondary_battery',
  '305mm-45-mle1893': 'main_battery',
  '274mm-45-mle1893': 'secondary_battery',
  '138_6mm-45-mle1893': 'secondary_battery',
  '194mm-50-mle1902': 'main_battery',
  '100mm-45-mle1893': 'main_battery',
  '65mm-50-mle1902': 'secondary_battery',
  '305mm-40-a1900': 'main_battery',
  '190mm-45-v1908': 'secondary_battery',
  '152mm-40-a1899': 'secondary_battery',
  '120mm-50-a1909': 'main_battery',
  '57mm-43-nordenfelt': 'main_battery',
  '15cm-40-t41': 'secondary_battery',
  '20cm-45-t41': 'main_battery',
  '12cm-40-t41': 'main_battery',
  '45cm-t44-torpedo': 'torpedo',
  '203mm-45-m1892': 'main_battery',
  '75mm-50-canet': 'secondary_battery',
  '450mm-m1912-torpedo': 'torpedo',
  '18in-40-mk1': 'main_battery',
  '12in-35-mk8': 'main_battery',
  '4in-50-mk7': 'secondary_battery',
  '4_7in-40-qf-mk4': 'main_battery',
  '8_8cm-sk-l45': 'main_battery',
  '66mm-45-skoda-k09': 'secondary_battery',
  '47mm-40-hotchkiss': 'main_battery',
  'carbonit-mine': 'other',

  // ---- 二战明星满编 1,100 舰扩编预登记（1 型） ----
  '88mm-45-bofors': 'main_battery',

  // ---- 冷战一期扩编预登记（33 型） ----
  // 美国 (12)
  'rim-7-sea-sparrow': 'missile',
  '20mm-phalanx-ciws': 'anti_aircraft',
  'f14-tomcat': 'aircraft',
  'rur-5-asroc': 'missile',
  'rim-66-standard': 'missile',
  'rgm-84-harpoon': 'missile',
  'bgm-109-tomahawk': 'missile',
  '5in-54-mk45': 'main_battery',
  'an-spy1-radar': 'radar',
  '76mm-62-mk75': 'main_battery',
  'mk48-torpedo': 'torpedo',
  'ugm-96-trident-1': 'missile',
  // 苏联 (11)
  '152mm-57-b38': 'main_battery',
  'ka-25-hormone': 'aircraft',
  'p-500-bazalt': 'missile',
  '30mm-ak630-ciws': 'anti_aircraft',
  'p-700-granit': 'missile',
  's-300f-fort': 'missile',
  'urpk-5-rastrub': 'missile',
  '130mm-70-ak130': 'main_battery',
  'p-270-moskit': 'missile',
  '533mm-53-65': 'torpedo',
  'r-39-rif': 'missile',
  // 英国 (4)
  'sea-harrier-frs1': 'aircraft',
  'gws-30-sea-dart': 'missile',
  'gws-20-seacat': 'missile',
  '4_5in-55-mk8': 'main_battery',
  // 法国 (4)
  'mm38-am39-exocet': 'missile',
  '100mm-55-mle1953': 'main_battery',
  'super-etendard': 'aircraft',
  'm20-msbs': 'missile',
  // 中国 (2)
  'sy-1-anti-ship-missile': 'missile',
  '130mm-58-type76': 'main_battery',

  // ---- 冷战二期扩编预登记（28 型） ----
  // 美国 (6)
  'ugm-27-polaris': 'missile',
  'mk37-torpedo': 'torpedo',
  'f4-phantom-ii': 'aircraft',
  'a6-intruder': 'aircraft',
  'rim-24-tartar': 'missile',
  '5in-54-mk42': 'main_battery',
  // 苏联 (8)
  'su-33-flanker-d': 'aircraft',
  '3k95-kinzhal': 'missile',
  'm-1-volna': 'missile',
  '76mm-59-ak726': 'main_battery',
  'r-13-slbm': 'missile',
  '533mm-t-5-nuclear-torpedo': 'torpedo',
  '650mm-65-76-kit': 'torpedo',
  's-10-granat': 'missile',
  // 英/法/中 (8)
  'blackburn-buccaneer': 'aircraft',
  'gws-25-seawolf': 'missile',
  'westland-lynx-has2': 'aircraft',
  '4_5in-45-mk6': 'main_battery',
  'sa-321-super-frelon': 'aircraft',
  '533mm-f17-torpedo': 'torpedo',
  '533mm-yu-3-torpedo': 'torpedo',
  'jl-1-slbm': 'missile',
  // 德/日/意/印 (5)
  'sh-3-sea-king': 'aircraft',
  'otomat-mk2': 'missile',
  'aspide-albatros': 'missile',
  '127mm-54-oto-compatto': 'main_battery',
  'hawker-sea-hawk': 'aircraft',
  // 伊朗/祈祷螳螂 (1)
  'sea-killer-mk2': 'missile',

  // ---- 冷战三期扩编预登记（25 型） ----
  // 美国 (4)
  'av-8b-harrier-ii': 'aircraft',
  'ch-46-sea-knight': 'aircraft',
  'mk46-torpedo': 'torpedo',
  'ugm-73-poseidon': 'missile',
  // 苏联 (6)
  'm-11-shtorm': 'missile',
  '9k33-osa-m': 'missile',
  'r-29rm-shtil': 'missile',
  '533mm-test-71': 'torpedo',
  'p-15-termit': 'missile',
  '30mm-ak230-ciws': 'anti_aircraft',
  // 英/法/中 (8)
  'gws-1-seaslug': 'missile',
  'spearfish-torpedo': 'torpedo',
  'masurca-sam': 'missile',
  'malafon-asw': 'missile',
  'crotale-naval': 'missile',
  'hq-61b-sam': 'missile',
  '100mm-56-type79': 'main_battery',
  '533mm-yu-1-torpedo': 'torpedo',
  // 德/日/西 (3)
  '533mm-dm2a1-seeschlange': 'torpedo',
  '533mm-type80-torpedo': 'torpedo',
  '20mm-meroka-ciws': 'anti_aircraft',
  // 印巴 1971 (2)
  'limbo-mk10-mortar': 'other',
  '550mm-e14-e15-torpedo': 'torpedo',
  // 中东 1967-1973 (2)
  '25mm-2m-3': 'anti_aircraft',
  'gabriel-mk1': 'missile',

  // ---- 冷战四期扩编预登记（25 型） ----
  // 美国 (4)
  'ch-53d-sea-stallion': 'aircraft',
  'uum-44-subroc': 'missile',
  'sh-2f-seasprite': 'aircraft',
  '3in-50-mk33': 'anti_aircraft',
  // 苏联 (7)
  'va-111-shkval': 'torpedo',
  'p-70-ametist': 'missile',
  'p-35-progress': 'missile',
  '57mm-ak725': 'anti_aircraft',
  'rbu-6000-asw-rocket': 'rocket',
  'ka-29-helix-b': 'aircraft',
  'p-120-malakhit': 'missile',
  // 英国 (1)
  '21in-mk24-tigerfish': 'torpedo',
  // 中国 (6)
  'yj-8a-anti-ship-missile': 'missile',
  'hq-7-sam': 'missile',
  '100mm-56-type61': 'main_battery',
  '85mm-52-90k': 'main_battery',
  '37mm-type61': 'anti_aircraft',
  '57mm-70-type66': 'main_battery',
  // 荷/瑞/澳 (5)
  '30mm-goalkeeper-ciws': 'anti_aircraft',
  '120mm-50-bofors': 'main_battery',
  'rb-08a-missile': 'missile',
  '533mm-torped-61': 'torpedo',
  'ikara-asw-missile': 'missile',
  // 越/苏制轻武器 (2)
  '450mm-45-36nu-torpedo': 'torpedo',
  '14_5mm-2m-7': 'anti_aircraft',

  // ---- 冷战五期扩编预登记（20 型） ----
  // 美国 (3)
  'rim-2-terrier': 'missile',
  'ah-1w-supercobra': 'aircraft',
  'ssm-n-8-regulus': 'missile',
  // 苏联 (8)
  'yak-38-forger': 'aircraft',
  '100mm-59-ak100': 'main_battery',
  '533mm-53-39': 'torpedo',
  'r-27-zyb-slbm': 'missile',
  'p-6-anti-ship-missile': 'missile',
  '130mm-58-sm2-1': 'main_battery',
  '76mm-62-ak176': 'main_battery',
  '400mm-set-40': 'torpedo',
  // 英国 (3)
  '6in-50-qf-mk26': 'main_battery',
  '3in-70-mk6': 'anti_aircraft',
  '4in-60-vickers-mkq': 'main_battery',
  // 法国 (1)
  '127mm-54-mle1948': 'main_battery',
  // 中国 (1)
  '37mm-type76': 'anti_aircraft',
  // 德/挪/瑞 (4)
  '533mm-sst4-torpedo': 'torpedo',
  'penguin-mk1-missile': 'missile',
  'rbs-15-missile': 'missile',
  '57mm-70-bofors-mk1': 'main_battery',

  // ---- 现代海军一期扩编预登记（30 型） ----
  // 美国 (8)
  'f35c-lightning-ii': 'aircraft',
  'fa18e-super-hornet': 'aircraft',
  'rim-116-ram': 'missile',
  '155mm-62-ags': 'main_battery',
  'rim-174-sm6': 'missile',
  '57mm-70-mk110': 'main_battery',
  'mv22-osprey': 'aircraft',
  'f35b-lightning-ii': 'aircraft',
  // 中国 (8)
  'j15-flying-shark': 'aircraft',
  'hq-10-sam': 'missile',
  '30mm-type1130-ciws': 'anti_aircraft',
  'hhq-9-sam': 'missile',
  '130mm-70-hpj38': 'main_battery',
  'yj-18-anti-ship-missile': 'missile',
  'hq-16-sam': 'missile',
  '76mm-62-hpj26': 'main_battery',
  // 俄罗斯 (5)
  '3m-54-kalibr': 'missile',
  'p-800-oniks': 'missile',
  '130mm-59-a192': 'main_battery',
  '3m-30-bulava-slbm': 'missile',
  'kh-35-uran-missile': 'missile',
  // 英/法 (5)
  'aster-15-30-sam': 'missile',
  'ugm-133-trident-ii': 'missile',
  'rafale-m': 'aircraft',
  'mdcn-scalp-naval': 'missile',
  'm51-slbm': 'missile',
  // 欧亚盟国 (4)
  'rim-162-essm': 'missile',
  'brahmos-missile': 'missile',
  'mig-29k-fulcrum-d': 'aircraft',
  'barak-8-sam': 'missile',
  // 现代二期 (25)
  'mh60r-seahawk': 'aircraft',
  'nh90-nfh-helicopter': 'aircraft',
  'f21-artemis-torpedo': 'torpedo',
  '100mm-55-hpj87': 'main_battery',
  'yj-83-anti-ship-missile': 'missile',
  'yu-6-torpedo': 'torpedo',
  'jl-2-slbm': 'missile',
  'ka-27-helix-helicopter': 'aircraft',
  '100mm-59-a190': 'main_battery',
  '2m39-poseidon-torpedo': 'torpedo',
  'k-15-sagarika-slbm': 'missile',
  'rim-161-sm3': 'missile',
  'type-12-ssm': 'missile',
  'type-07-vla-asroc': 'missile',
  'type-18-torpedo': 'torpedo',
  'haeseong-ssm-700k': 'missile',
  'red-shark-k-asroc': 'missile',
  'mu90-impact-torpedo': 'torpedo',
  '127mm-64-oto-vulcano': 'main_battery',
  'dm2a4-seehake-torpedo': 'torpedo',
  'nsm-naval-strike-missile': 'missile',
  '57mm-70-bofors-mk3': 'main_battery',
  'tb3-bayraktar-ucav': 'aircraft',
  '114mm-55-mk8-mod1': 'main_battery',
  'cht-02d-torpedo': 'torpedo',
  // 现代三期 (25)
  'aw101-merlin-helicopter': 'aircraft',
  '100mm-55-creusot-loire': 'main_battery',
  'mm40-exocet-block3': 'missile',
  'z-9c-naval-helicopter': 'aircraft',
  'c-802-noor-missile': 'missile',
  's-300fm-rif-m': 'missile',
  'pantsir-m-ciws': 'anti_aircraft',
  '3k96-poliment-redut': 'missile',
  '3m22-zircon-missile': 'missile',
  'rum-139-vl-asroc': 'missile',
  'rim-156-sm2': 'missile',
  'sh-60k-seahawk': 'aircraft',
  'hyunmoo-iv-4-slbm': 'missile',
  'black-shark-torpedo': 'torpedo',
  'camm-sea-ceptor': 'missile',
  'mk54-torpedo': 'torpedo',
  'torped-62-torpedo': 'torpedo',
  'atmaca-anti-ship-missile': 'missile',
  '76mm-62-oto-strales': 'main_battery',
  'nulka-active-decoy': 'anti_aircraft',
  'vl-mica-sam': 'missile',
  'barak-1-sam': 'missile',
  'gabriel-mk5-missile': 'missile',
  'c-dome-naval-sam': 'missile',
  'an-seq-3-laws': 'anti_aircraft',
  // 现代四期 (25)
  'ugm-109-tomahawk': 'missile',
  'pap-104-mine-disposal': 'other',
  'an-slq-48-mnv': 'other',
  '30mm-ds30m-mk2': 'anti_aircraft',
  '25mm-mk38-bushmaster': 'anti_aircraft',
  'westland-super-lynx-mk99': 'aircraft',
  'aw159-wildcat-helicopter': 'aircraft',
  'sting-ray-mod1-torpedo': 'torpedo',
  'k-saam-haegung': 'missile',
  'umkhonto-ir-sam': 'missile',
  'hisar-d-rf-sam': 'missile',
  'gokdeniz-35mm-ciws': 'anti_aircraft',
  'sayyad-3-naval-sam': 'missile',
  'abu-mahdi-ashm': 'missile',
  'gj-11-naval-ucav': 'aircraft',
  'yj-21-hypersonic-ashm': 'missile',
  'type-12-lightweight-torpedo': 'torpedo',
  'paket-nk-torpedo': 'torpedo',
  '3s90m-shtil-1-sam': 'missile',
  'sm39-exocet-slm': 'missile',
  '20mm-narwhal-rws': 'anti_aircraft',
  'simbad-rc-mistral': 'missile',
  'a244-s-torpedo': 'torpedo',
  '40mm-70-bofors-mk4': 'main_battery',
  '30mm-marlin-ws': 'anti_aircraft',
};

/** 粗类兜底：型号没登记时按 weapon.category 退化。 */
const ROLE_BY_CATEGORY: Record<string, WeaponRole> = {
  naval_gun: 'secondary_battery', // 没登记的主力炮会落这里，页面标「其他」
  coastal_gun: 'other',
  anti_aircraft_gun: 'anti_aircraft',
  ciws: 'anti_aircraft',
  anti_ship_missile: 'missile',
  surface_to_air_missile: 'missile',
  cruise_missile: 'missile',
  ballistic_missile: 'missile',
  asw_missile: 'missile',
  torpedo: 'torpedo',
  depth_charge: 'other',
  mine: 'other',
  rocket: 'rocket',
  radar: 'radar',
  fire_control: 'fire_control',
  aircraft: 'aircraft',
  helicopter: 'aircraft',
  other: 'other',
};

export function roleOf(weaponId: string, categoryValue?: unknown): WeaponRole {
  const direct = ROLE_BY_WEAPON[weaponId];
  if (direct) return direct;
  if (typeof categoryValue === 'string') {
    const byCat = ROLE_BY_CATEGORY[categoryValue];
    if (byCat) return byCat;
  }
  return 'other';
}

/** 该分类是不是本站推断出来的（用于页面上打标）。 */
export function roleIsCurated(weaponId: string): boolean {
  return Boolean(ROLE_BY_WEAPON[weaponId]);
}

// ---------------------------------------------------------------- 国别

export const NATION_LABEL: Record<string, { zh: string; en: string }> = {
  germany: { zh: '德国', en: 'Germany' },
  united_kingdom: { zh: '英国', en: 'United Kingdom' },
  united_states: { zh: '美国', en: 'United States' },
  japan: { zh: '日本', en: 'Japan' },
  italy: { zh: '意大利', en: 'Italy' },
  france: { zh: '法国', en: 'France' },
  soviet_union: { zh: '苏联', en: 'Soviet Union' },
  austria_hungary: { zh: '奥匈帝国', en: 'Austria-Hungary' },
  russian_empire: { zh: '俄罗斯帝国', en: 'Russian Empire' },
  australia: { zh: '澳大利亚', en: 'Australia' },
  netherlands: { zh: '荷兰', en: 'Netherlands' },
  poland: { zh: '波兰', en: 'Poland' },
  canada: { zh: '加拿大', en: 'Canada' },
  new_zealand: { zh: '新西兰', en: 'New Zealand' },
  norway: { zh: '挪威', en: 'Norway' },
  romania: { zh: '罗马尼亚', en: 'Romania' },
  greece: { zh: '希腊', en: 'Greece' },
  finland: { zh: '芬兰', en: 'Finland' },
  sweden: { zh: '瑞典', en: 'Sweden' },
  spain: { zh: '西班牙', en: 'Spain' },
  china: { zh: '中国', en: 'China' },
  brazil: { zh: '巴西', en: 'Brazil' },
  argentina: { zh: '阿根廷', en: 'Argentina' },
  chile: { zh: '智利', en: 'Chile' },
  turkey: { zh: '土耳其', en: 'Turkey' },
  thailand: { zh: '泰国', en: 'Thailand' },
  yugoslavia: { zh: '南斯拉夫', en: 'Yugoslavia' },
  denmark: { zh: '丹麦', en: 'Denmark' },
  india: { zh: '印度', en: 'India' },
  portugal: { zh: '葡萄牙', en: 'Portugal' },
  iran: { zh: '伊朗', en: 'Iran' },
  pakistan: { zh: '巴基斯坦', en: 'Pakistan' },
  israel: { zh: '以色列', en: 'Israel' },
  egypt: { zh: '埃及', en: 'Egypt' },
  syria: { zh: '叙利亚', en: 'Syria' },
  vietnam: { zh: '越南', en: 'Vietnam' },
  libya: { zh: '利比亚', en: 'Libya' },
  south_korea: { zh: '韩国', en: 'South Korea' },
  north_korea: { zh: '朝鲜', en: 'North Korea' },
  iraq: { zh: '伊拉克', en: 'Iraq' },
  russia: { zh: '俄罗斯', en: 'Russia' },
  georgia: { zh: '格鲁吉亚', en: 'Georgia' },
  singapore: { zh: '新加坡', en: 'Singapore' },
  indonesia: { zh: '印度尼西亚', en: 'Indonesia' },
  malaysia: { zh: '马来西亚', en: 'Malaysia' },
  saudi_arabia: { zh: '沙特阿拉伯', en: 'Saudi Arabia' },
  algeria: { zh: '阿尔及利亚', en: 'Algeria' },
  other: { zh: '其他', en: 'Other' },
};

export function nationLabel(v?: unknown): { zh: string; en: string } {
  if (typeof v === 'string' && NATION_LABEL[v]) return NATION_LABEL[v];
  return { zh: '未标注', en: 'Unspecified' };
}

// ---------------------------------------------------------------- 海区

/**
 * 海战树的第一层：海区。
 *
 * 为什么不从 location 文本里猜：location 是给人读的一句话
 *（「丹麦海峡，格陵兰与冰岛之间」），拿它做分组键会把同一片海切成七八个组。
 * 所以每份 battle 文件显式写 theater:，这里只负责把它翻译成中文并排序。
 */
export const THEATER_ORDER = [
  'atlantic',
  'north_sea',
  'mediterranean',
  'indian_ocean',
  'pacific',
  'arctic',
  'baltic',
  'black_sea',
  'other',
];

export const THEATER_LABEL: Record<string, { zh: string; en: string }> = {
  atlantic: { zh: '大西洋', en: 'Atlantic' },
  north_sea: { zh: '北海', en: 'North Sea' },
  mediterranean: { zh: '地中海', en: 'Mediterranean' },
  indian_ocean: { zh: '印度洋', en: 'Indian Ocean' },
  pacific: { zh: '太平洋', en: 'Pacific' },
  arctic: { zh: '北极海域', en: 'Arctic' },
  baltic: { zh: '波罗的海', en: 'Baltic' },
  black_sea: { zh: '黑海', en: 'Black Sea' },
  other: { zh: '其他海域', en: 'Other' },
};

export function theaterLabel(id?: string): { zh: string; en: string } {
  if (id && THEATER_LABEL[id]) return THEATER_LABEL[id];
  return THEATER_LABEL.other!;
}

export function theaterRank(id?: string): number {
  const i = THEATER_ORDER.indexOf(id ?? 'other');
  return i < 0 ? THEATER_ORDER.length : i;
}
