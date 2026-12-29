// ============================================================================
// 共享类型 —— 服务端（build）与浏览器（时间轴交互）都要用，故独立成文件。
// ============================================================================

export type Lang = 'zh' | 'en';

export interface BiText {
  zh: string;
  en?: string;
}

/** 兼容纯字符串与双语映射字段（供 i18n.ts 的 pickText 统一消费）。 */
export type TextField = string | BiText;

export interface Fact {
  field: string;
  value: unknown;
  /** 并列英译值（string 类字段用；不改动 value 本体以保障分歧哈希稳定）。 */
  value_en?: string;
  unit?: string;
  src: string[];
  valid: { from?: string | number | Date; to?: string | number | Date };
  confidence?: 'A' | 'B' | 'C';
  note?: string;
  note_en?: string;
  qual?: Record<string, string>;
  about?: string;
  /**
   * 这条 fact 不进对比器的优劣判定。默认缺省 = 可比。
   *
   * 只在**来源自己承认口径不是该字段要求的那个**时才用，典型是
   * 胡德号的 displacement.standard = 42,670（navypedia 自己写的是 "normal"）。
   * 数值照样显示、照样可以追溯，但对比器不能拿它排高低——否则会把
   * 「口径不同的两个数」当作「同一件事的两种说法」，正是本站存在的理由。
   *
   * 不要拿它当「数据可疑」的垃圾桶：值本身没问题，是口径对不上。
   */
  comparable?: boolean;
}

export interface FieldDef {
  id: string;
  label: BiText;
  type: string;
  unit: string | null;
  group: string;
  compare: boolean;
  better: 'higher' | 'lower' | 'context' | 'none';
  values?: string[];
  qual_keys?: string[];
  qual_values?: Record<string, string[]>;
  note?: string;
  note_en?: string;
  /**
   * 这个字段挂在哪些实体上。缺省 = [class, ship]（舰体字段）。
   * 对比器只取含 class / ship 的那些 —— weapon / mount / image / kit
   * 的字段属于另一套实体（`weapon.bore` 之类），横向比舰时不能混进来。
   */
  applies_to?: string[];
  /**
   * 同一时间窗内允许多条并存（不同型号各占一条），校验器不判它们为分歧。
   * 例：sensors.radar.installed —— 一艘船同时装三型雷达是常态。
   */
  multi?: boolean;
}

export interface SourceDef {
  id: string;
  title: string;
  title_en?: string;
  url: string;
  type: string;
  tier: 'A' | 'B' | 'C' | 'D' | 'E';
  role: string[];
  operator?: string;
  lang?: string;
  access?: string;
  ua?: string;
  status?: 'ok' | 'not_fetched' | 'blocked' | 'gone';
  fetched?: string;
  license?: string;
  note?: string;
  note_en?: string;
  local_copy?: string;
}

export interface TierDef {
  label: BiText;
  desc: string;
  desc_en?: string;
}

export interface Position {
  id: string;
  claim: BiText;
  held_by: string[];
  evidence?: string;
  evidence_en?: string;
  source_refs?: string[];
}

export interface Narrative {
  id: string;
  question: BiText;
  positions: Position[];
  status: 'disputed' | 'settled' | 'minority';
  current_consensus?: string | null;
  note?: string;
  note_en?: string;
}

export interface ShipFile {
  id: string;
  name: BiText;
  class?: string;
  note?: string;
  note_en?: string;
  open_ended_note?: string;
  open_ended_note_en?: string;
  facts: Fact[];
}

export interface ClassFile {
  id: string;
  name: BiText;
  class_of?: string[];
  note?: string;
  note_en?: string;
  open_ended_note?: string;
  open_ended_note_en?: string;
  facts: Fact[];
}

// ---------------------------------------------------------------- 指挥官

/**
 * 指挥官（2026-11-23 新增实体层）。
 *
 * 为什么单独建一层而不复用 fact：
 *   本站的 fact 是「某字段在某时间窗的值」。指挥官这个实体承载的东西
 *   （传记、生卒、照片、履历年表、与舰/战役的多对多关系）不是某个字段
 *   的取值，塞进 fact 会让 service.commander 那条记录变成一坨字典。
 *
 * 与舰的关系是**多对多**：一个人可能指挥过多艘舰（Vian 两任哥萨克号），
 * 一艘舰有多任指挥官。关系存在指挥官这边（relation.ships），
 * 由 data.ts 反向建索引，舰页就不必自己维护指挥官列表。
 */
export interface CommanderTenure {
  /** 本站舰 id（必须存在于 data/ships/） */
  ship: string;
  /** 在这艘舰上的职务，如「舰长」「第 4 驱逐舰分队指挥官」 */
  role: string;
  role_en?: string;
  from?: string;
  to?: string;
  note?: string;
  note_en?: string;
}

export interface CommanderBattleLink {
  /** 本站战役 id（必须存在于 data/battles/） */
  battle: string;
  /** 在这场战役中的身份/作为 */
  role: string;
  role_en?: string;
  note?: string;
  note_en?: string;
}

export interface CommanderIntroPara {
  heading: string;
  heading_en?: string;
  text: string;
  text_en?: string;
}

export interface CommanderTimelineEvent {
  date: string;
  text: string;
  text_en?: string;
  src: string[];
  note?: string;
  note_en?: string;
}

export interface CommanderFile {
  id: string;
  name: {
    zh: string;
    en: string;
    /** 全名含勋衔（英文原式） */
    full?: string;
  };
  /** 最终军衔，保留原制式（Admiral of the Fleet / Kpt.z.S. / kmdr por.） */
  rank_final?: string;
  rank_final_en?: string;
  /**
   * 担任本站所录舰长职务时的军衔（2026-11-23 加）。
   *
   * 为什么需要两个字段：这个栏目叫「战舰指挥官」，读者关心的是
   * 「他指挥那艘舰时是什么身份」。Topp 当提尔皮茨舰长时是
   * Kapitän zur See，后来才升 Vizeadmiral —— 卡片上只显示后者，
   * 会让人误以为他以上将身份在舰上待过。
   *
   * 卡片优先显示 rank_at_post，没有才退回 rank_final。
   */
  rank_at_post?: string;
  rank_at_post_en?: string;
  /** 国籍/海军：united_kingdom / germany / poland */
  nation?: string;
  /** 卡片用的一句话身份（30 字内） */
  summary_zh?: string;
  summary_en?: string;
  /** 生卒。查不到就整块不写，不填 approx */
  life?: {
    born?: string;
    born_place?: string;
    born_place_en?: string;
    died?: string;
    died_place?: string;
    died_place_en?: string;
  };
  intro?: CommanderIntroPara[];
  timeline?: CommanderTimelineEvent[];
  relations?: {
    ships?: CommanderTenure[];
    battles?: CommanderBattleLink[];
  };
  /** 传记资料来源（不计入 fact，但页面要列出来） */
  src?: string[];
  /** 备注：数据缺口的诚实声明 */
  note?: string;
  note_en?: string;
}

// ---------------------------------------------------------------- 图片

export type ImageKind = 'plan' | 'profile' | 'detail' | 'action';

export interface ImageRec {
  id: string;
  file?: string;
  title: BiText;
  /** ship:<id> / weapon:<id> / battle:<id> / general */
  subject: string;
  /** 图库展示与时间轴过滤分类（可选；旧记录缺省时由 resolveImageKind 自动推断） */
  kind?: ImageKind;
  part?: string;
  view?: string;
  date?: string;
  license: string;
  license_tier: 'A' | 'B' | 'C';
  license_raw?: string;
  author?: string;
  credit?: string;
  source_url?: string;
  download_url?: string;
  width?: number;
  height?: number;
  note?: string;
  note_en?: string;
  /**
   * 合影标记（2026-11-23 加，指挥官肖像用）。
   *
   * 有些历史人物没留下单人肖像，只有合影。用户的要求是
   * 「合影也行，只要清楚能看到就行，标注就好」—— 所以合影可以用，
   * 但必须让读者知道画面里哪个是他。
   * 标了这个字段的记录，note 开头必须是「这张是合影。××是…」，
   * 人物页会把那一段单独渲染成提示条。
   *
   * 依据要求：标注方位必须来自图片的官方图注（如 IWM 的
   * "left to right: ..."），不能凭看脸猜。
   */
  group_shot?: boolean;
  /** 人工指定为门面图。不给就按 A 档优先 + 落盘顺序退化。 */
  primary?: boolean;
}

export interface ImageRegFile {
  version?: number;
  updated?: string;
  note?: string;
  images: ImageRec[];
}

// ---------------------------------------------------------------- 战役

export interface BattleShip {
  name: string;
  name_en?: string;
  /** 指向 data/ships/<id>.yaml。没有这一项时战役页只显示纯文本，不可点 */
  ship_id?: string;
  role?: BiText;
  /**
   * 关于这场战斗里这一艘舰的补充说明。
   * 目前主要用来写「本站尚未收录该舰单页」，让读者知道那不是漏做了链接，
   * 而不是看到一个点不开的舰名去猜。
   */
  note?: string;
  note_en?: string;
}

export interface Belligerent {
  side: 'axis' | 'allies' | 'neutral' | string;
  label: BiText;
  ships: BattleShip[];
}

export interface ForceLine {
  side: string;
  guns?: BiText;
  note?: BiText;
}

export interface BattleEvent {
  /** 战役内的时间标记，'05:52' 或 '05:52:30'。同一天内不需要日期。 */
  time?: string;
  text: BiText;
  src: string[];
  /**
   * 关键节点标记。事件流支持「概览 / 逐条」两种密度：
   * 概览只显示 major: true 的条目，逐条显示全部。
   *
   * 为什么不按时间间隔自动抽稀：中途岛那种「一小时内六波攻击」的段落，
   * 抽稀会把转折点砍掉、留下无关紧要的相邻条。**哪几条是骨架，只有写的人知道。**
   * 不标的话默认在概览里隐藏；一场战斗至少要有 3–5 条 major，否则概览视图就是空的。
   */
  major?: boolean;
}

export interface BattleLoss {
  side: string;
  ships_lost?: BiText;
  killed?: number;
  survivors?: number;
  note?: BiText;
  note_en?: string;
}

export interface BattleFile {
  id: string;
  name: BiText;
  date: { from: string | number; to?: string | number | null };
  period?: BiText;
  /**
   * 海区：atlantic / north_sea / mediterranean / indian_ocean / pacific /
   * arctic / baltic / black_sea / other。给「海战历史」左树做第一层分组用。
   *
   * 不能从 location 文本里猜：location 是给人读的一句话
   *（「丹麦海峡，格陵兰与冰岛之间」），拿它当分组键会把同一片海切碎。
   */
  theater?: string;
  location?: BiText;
  coordinates?: string;
  coordinates_en?: string;
  scale?: BiText;
  summary?: BiText;
  belligerents?: Belligerent[];
  forces?: ForceLine[];
  timeline: BattleEvent[];
  hits_received?: BattleEvent[];
  consequences?: BattleEvent[];
  losses?: BattleLoss[];
  outcome?: BiText;
  narrative_refs?: string[];
  /** 所属行动（战役系列）的 id，如 'rheinubung'。 */
  operation?: string;
}

// ---------------------------------------------------------------- 战役系列

/**
 * 战役系列：把同一场作战里先后发生的几场战斗串成一条线。
 *
 * 与 BattleFile 的区别是「层级」不是「内容」——德国海军把一次出击称为一个
 * Unternehmen（行动），莱茵演习里包含丹麦海峡交战、追击、最终战三个环节，
 * 三者各有独立的参战兵力和判决，硬塞进一个时间轴会变成一锅粥。
 * 所以 series 只存「顺序 + 每一站的定位」，战斗本身仍归 battles。
 */
export interface OperationPhase {
  /** 指向 data/battles/<id>.yaml；为空时这一站还没有独立战史页。 */
  battle?: string;
  label: BiText;
  date: { from: string | number; to?: string | number | null };
  summary: BiText;
  src?: string[];
}

export interface OperationFile {
  id: string;
  name: BiText;
  /** 德方行动代号原文，如 Rheinübung。 */
  codename?: string;
  /** 行动代号英文展示（当 codename 含中文时使用）。 */
  codename_en?: string;
  date: { from: string | number; to?: string | number | null };
  belligerents?: Belligerent[];
  summary?: BiText;
  objective?: BiText;
  phases: OperationPhase[];
  outcome?: BiText;
  forces?: ForceLine[];
  narratives?: string[];
  src?: string[];
}

// ---------------------------------------------------------------- 舰艇正文

export interface ArticlePara {
  /**
   * 小标题。现阶段保持 string + 并列 heading_en（Phase 1 起模板统一经 pickText 读取，
   * 同时兼容字符串与 BiText，避免现有模板渲染出 [object Object]）。
   */
  heading?: string;
  heading_en?: string;
  text: BiText;
  src?: string[];
}

export interface ArticleEvent {
  date: string | number;
  text: BiText;
  src?: string[];
}

export interface ArticleSection {
  id: string;
  title: BiText;
  range?: { from?: string | number | null; to?: string | number | null };
  lead?: BiText;
  events: ArticleEvent[];
}

export interface ArticleFile {
  ship: string;
  updated?: string;
  intro: {
    lead?: BiText;
    paragraphs?: ArticlePara[];
  };
  history: ArticleSection[];
}

// ---------------------------------------------------------------- 武器正文

/**
 * 武器条目正文。结构与舰艇正文同形（简介段落 + 历史分节），
 * 但用 weapon 而不是 ship 作 key —— 武器是独立实体，
 * 同一门炮装在三艘舰上也只有这一份正文。
 */
export interface WeaponArticleFile {
  weapon: string;
  updated?: string;
  intro: {
    lead?: BiText;
    paragraphs?: ArticlePara[];
  };
  /**
   * 武器不一定有「历史」意义上的服役史（很多炮从设计到退役横跨几十年，
   * 中间没有可拆的战役节点），所以这一段允许为空，
   * 但页面会明确写「本站尚未整理该武器的服役史」，不留白块。
   */
  history?: ArticleSection[];
  /** 派生自哪些舰级 / 出自哪个国家，用于面包屑与交叉链接 */
  nations?: string[];
}

