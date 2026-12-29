// ============================================================================
// 数据层（构建期）—— 读 data/ 下的 YAML 并附上"取主值需要的外部信息"。
// 这里可以 import node: 模块；纯逻辑全在 resolve.ts，浏览器侧复用那一份。
// ============================================================================
import fs from 'node:fs';
import path from 'node:path';
import YAML from 'yaml';

import type {
  ArticleFile,
  BattleFile,
  BiText,
  ClassFile,
  CommanderBattleLink,
  CommanderFile,
  CommanderTenure,
  Fact,
  FieldDef,
  ImageKind,
  ImageRec,
  ImageRegFile,
  Lang,
  Narrative,
  OperationFile,
  OperationPhase,
  ShipFile,
  SourceDef,
  WeaponArticleFile,
} from './types';

import { pickText, sliceNoteLeadForLang, tText } from './i18n';
import {
  allFacts,
  candidatesAt,
  dateNum,
  enumLabel,
  formatFact,
  isDisputed,
  normDate,
  pickPrimary,
  qualLabel,
  toResolved,
  type PrimaryDeps,
  type ResolvedFact,
} from './resolve';

export * from './resolve';
export type { BattleFile, BiText, ClassFile, Fact, FieldDef, ImageKind, ImageRec, Lang, Narrative, ShipFile, SourceDef };
export type { ArticleFile, ArticleSection, ArticleEvent, ArticlePara } from './types';
export type { WeaponArticleFile } from './types';
export type { OperationFile, OperationPhase } from './types';
export type {
  CommanderFile,
  CommanderTenure,
  CommanderBattleLink,
  CommanderIntroPara,
  CommanderTimelineEvent,
} from './types';

const ROOT = process.cwd();
const DATA = path.join(ROOT, 'data');
const IS_DEV = Boolean(import.meta.env?.DEV);

export const DEFAULT_IMG_BASE = 'https://img.dockyard.top';

/**
 * 图片域名前缀：
 * - `astro dev` 默认返回 `''`，直接读本地 `public/img/`；
 * - `astro build` 默认返回 `'https://img.dockyard.top'`（Cloudflare R2 自定义域）；
 * - 显式设 `PUBLIC_IMG_BASE=""` 可退回同源 `/img/`（离线构建 / 临时隧道预览）。
 */
export function getImgBase(): string {
  const envVal = process.env.PUBLIC_IMG_BASE;
  if (envVal !== undefined) return envVal.trim().replace(/\/+$/, '');
  return IS_DEV ? '' : DEFAULT_IMG_BASE;
}

export function imgUrl(pathOrUrl: string): string {
  if (!pathOrUrl || /^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  const base = getImgBase();
  if (!base || !pathOrUrl.startsWith('/img/')) return pathOrUrl;
  return `${base}${pathOrUrl}`;
}

interface StatsSnapshot {
  ships: number;
  classes: number;
  fields: number;
  sources: number;
  narratives: number;
  facts: number;
}

interface DataCache {
  yaml: Map<string, unknown>;
  yamlDev: Map<string, { mtimeMs: number; data: unknown }>;
  reg?: FieldRegFile;
  fieldById?: Map<string, FieldDef>;
  fieldOrder?: Map<string, number>;
  groupById?: Map<string, GroupDef>;
  groupsSorted?: GroupDef[];
  src?: SourcesRegFile;
  sourceById?: Map<string, SourceDef>;
  ships?: ShipFile[];
  shipById?: Map<string, ShipFile>;
  shipsByClass?: Map<string, ShipFile[]>;
  classes?: ClassFile[];
  classById?: Map<string, ClassFile>;
  narratives?: ShipNarrative[];
  narrativesByShip?: Map<string, ShipNarrative[]>;
  battles?: BattleFile[];
  battleById?: Map<string, BattleFile>;
  operations?: OperationFile[];
  operationById?: Map<string, OperationFile>;
  operationByBattle?: Map<string, OperationFile>;
  commanders?: CommanderFile[];
  commanderById?: Map<string, CommanderFile>;
  commandersByShip?: Map<string, ShipCommanderEntry[]>;
  commandersByBattle?: Map<string, BattleCommanderEntry[]>;
  rawCommanderFacts?: RawCommanderNote[];
  slicesByShip: Map<string, Slice[]>;
  weaponIdx?: Map<string, WeaponSummary>;
  imgs?: ImageRec[];
  imageById?: Map<string, ImageRec>;
  imagesBySubject?: Map<string, ImageRec[]>;
  arts?: Map<string, ArticleFile>;
  wepArts?: Map<string, WeaponArticleFile>;
  treeByMode: Map<string, TreeGroup[]>;
  stats?: StatsSnapshot;
}

const CACHE_KEY = '__DOCKYARD_DATA_CACHE__';
const cache: DataCache =
  ((globalThis as Record<string, unknown>)[CACHE_KEY] as DataCache | undefined) ??
  ((globalThis as Record<string, unknown>)[CACHE_KEY] = {
    yaml: new Map(),
    yamlDev: new Map(),
    slicesByShip: new Map(),
    treeByMode: new Map(),
  } as DataCache);

// ------------------------------------------------------------------ 读取

function readYaml<T>(file: string): T | null {
  const p = path.join(DATA, file);
  if (!IS_DEV) {
    if (cache.yaml.has(p)) return cache.yaml.get(p) as T | null;
    if (!fs.existsSync(p)) {
      cache.yaml.set(p, null);
      return null;
    }
    const parsed = YAML.parse(fs.readFileSync(p, 'utf8'), { uniqueKeys: false }) as T;
    cache.yaml.set(p, parsed);
    return parsed;
  }
  if (!fs.existsSync(p)) {
    cache.yamlDev.delete(p);
    return null;
  }
  const mtimeMs = fs.statSync(p).mtimeMs;
  const hit = cache.yamlDev.get(p);
  if (hit && hit.mtimeMs === mtimeMs) return hit.data as T;
  const parsed = YAML.parse(fs.readFileSync(p, 'utf8'), { uniqueKeys: false }) as T;
  cache.yamlDev.set(p, { mtimeMs, data: parsed });
  return parsed;
}

function readDir<T>(dir: string): T[] {
  const p = path.join(DATA, dir);
  if (!fs.existsSync(p)) return [];
  return fs
    .readdirSync(p)
    .filter((f) => f.endsWith('.yaml') || f.endsWith('.yml'))
    .map((f) => readYaml<T>(path.join(dir, f)))
    .filter((x): x is T => x !== null);
}

// ------------------------------------------------------------- 字段注册表

export interface GroupDef {
  id: string;
  label: BiText;
  order: number;
}

interface FieldRegFile {
  units: Record<string, string>;
  rejected_units?: Record<string, string>;
  namespaces: Record<string, string>;
  groups: GroupDef[];
  fields: FieldDef[];
}

function reg(): FieldRegFile {
  if (!IS_DEV && cache.reg) return cache.reg;
  const r = readYaml<FieldRegFile>('fields.yaml');
  if (!r) throw new Error('data/fields.yaml 缺失');
  if (!IS_DEV) {
    cache.reg = r;
    cache.fieldById = new Map(r.fields.map((f) => [f.id, f]));
    cache.fieldOrder = new Map(r.fields.map((f, i) => [f.id, i]));
    cache.groupById = new Map(r.groups.map((g) => [g.id, g]));
    cache.groupsSorted = [...r.groups].sort((a, b) => a.order - b.order);
  }
  return r;
}

export function getFields(): FieldDef[] {
  return [...reg().fields];
}

export function getField(id: string): FieldDef | undefined {
  if (!IS_DEV) {
    if (!cache.fieldById) reg();
    return cache.fieldById!.get(id);
  }
  return reg().fields.find((f) => f.id === id);
}

export function getGroups(): GroupDef[] {
  if (!IS_DEV) {
    if (!cache.groupsSorted) reg();
    return [...cache.groupsSorted!];
  }
  return [...reg().groups].sort((a, b) => a.order - b.order);
}

export function getGroup(id: string): GroupDef | undefined {
  if (!IS_DEV) {
    if (!cache.groupById) reg();
    return cache.groupById!.get(id);
  }
  return reg().groups.find((g) => g.id === id);
}

export function getUnits() {
  return reg().units;
}

export function getNamespaces() {
  return reg().namespaces;
}

// ------------------------------------------------------------- 来源登记表

interface SourcesRegFile {
  tiers: Record<string, { label: BiText; desc: string; desc_en?: string }>;
  roles?: Record<string, { label?: BiText; desc?: string }>;
  sources: SourceDef[];
  todo?: string[];
}

function srcReg(): SourcesRegFile {
  if (!IS_DEV && cache.src) return cache.src;
  const r = readYaml<SourcesRegFile>('sources.yaml');
  if (!r) throw new Error('data/sources.yaml 缺失');
  if (!IS_DEV) {
    cache.src = r;
    cache.sourceById = new Map(r.sources.map((s) => [s.id, s]));
  }
  return r;
}

export function getSources(): SourceDef[] {
  return [...srcReg().sources];
}

export function getSource(id: string): SourceDef | undefined {
  if (!IS_DEV) {
    if (!cache.sourceById) srcReg();
    return cache.sourceById!.get(id);
  }
  return srcReg().sources.find((s) => s.id === id);
}

export function getTiers(): { id: string; label: BiText; desc: string; desc_en?: string }[] {
  const t = srcReg().tiers;
  return Object.entries(t).map(([id, v]) => ({ id, label: v.label, desc: v.desc, desc_en: v.desc_en }));
}

export function getSourceRoles() {
  return srcReg().roles ?? {};
}

const TIER_RANK: Record<string, number> = { A: 4, B: 3, C: 2, D: 1, E: 0 };

/** pickPrimary 需要的外部信息（注册表在构建期只读一次）。 */
export const deps: PrimaryDeps = {
  tierOf: (id) => TIER_RANK[getSource(id)?.tier ?? 'E'] ?? 0,
  fetchedOf: (id) => getSource(id)?.fetched ?? '',
};

// ------------------------------------------------------------------ 舰艇

function loadShips(): ShipFile[] {
  if (!IS_DEV && cache.ships) return cache.ships;
  const list = readDir<ShipFile>('ships').sort((a, b) => a.id.localeCompare(b.id));
  if (!IS_DEV) {
    cache.ships = list;
    cache.shipById = new Map(list.map((s) => [s.id, s]));
    const byClass = new Map<string, ShipFile[]>();
    for (const s of list) {
      if (!s.class) continue;
      const arr = byClass.get(s.class) ?? [];
      arr.push(s);
      byClass.set(s.class, arr);
    }
    cache.shipsByClass = byClass;
  }
  return list;
}

export function getShips(): ShipFile[] {
  return [...loadShips()];
}

export function getShip(id: string): ShipFile | undefined {
  if (!IS_DEV) {
    if (!cache.shipById) loadShips();
    return cache.shipById!.get(id);
  }
  return loadShips().find((s) => s.id === id);
}

function loadClasses(): ClassFile[] {
  if (!IS_DEV && cache.classes) return cache.classes;
  const list = readDir<ClassFile>('classes').sort((a, b) => a.id.localeCompare(b.id));
  if (!IS_DEV) {
    cache.classes = list;
    cache.classById = new Map(list.map((c) => [c.id, c]));
  }
  return list;
}

export function getClasses(): ClassFile[] {
  return [...loadClasses()];
}

export function getClass(id: string): ClassFile | undefined {
  if (!IS_DEV) {
    if (!cache.classById) loadClasses();
    return cache.classById!.get(id);
  }
  return loadClasses().find((c) => c.id === id);
}

// ------------------------------------------------------------------ 叙事

export type ShipNarrative = Narrative & { ship?: string; battle?: string };

function loadNarratives(): ShipNarrative[] {
  if (!IS_DEV && cache.narratives) return cache.narratives;
  const files = readDir<{ ship?: string; battle?: string; narratives: Narrative[] }>('narratives');
  const all = files.flatMap((f) =>
    (f.narratives ?? []).map((n) => ({ ...n, ship: f.ship, battle: f.battle })),
  );
  if (!IS_DEV) {
    cache.narratives = all;
    const byShip = new Map<string, ShipNarrative[]>();
    for (const n of all) {
      if (!n.ship) continue;
      const arr = byShip.get(n.ship) ?? [];
      arr.push(n);
      byShip.set(n.ship, arr);
    }
    cache.narrativesByShip = byShip;
  }
  return all;
}

export function getNarratives(shipId?: string): ShipNarrative[] {
  if (!IS_DEV) {
    if (!cache.narratives) loadNarratives();
    if (!shipId) return [...cache.narratives!];
    return [...(cache.narrativesByShip!.get(shipId) ?? [])];
  }
  const all = loadNarratives();
  return shipId ? all.filter((n) => n.ship === shipId) : [...all];
}

export function getNarrativesForBattle(battleId: string, refs?: string[]): ShipNarrative[] {
  const refSet = new Set(refs ?? []);
  const seen = new Set<string>();
  const out: ShipNarrative[] = [];
  for (const n of getNarratives()) {
    if (n.battle === battleId || refSet.has(n.id)) {
      if (!seen.has(n.id)) {
        seen.add(n.id);
        out.push(n);
      }
    }
  }
  return out;
}

// ------------------------------------------------------------------ 战役

function loadBattles(): BattleFile[] {
  if (!IS_DEV && cache.battles) return cache.battles;
  const list = readDir<BattleFile>('battles').sort((a, b) =>
    String(a.date?.from ?? '').localeCompare(String(b.date?.from ?? '')),
  );
  if (!IS_DEV) {
    cache.battles = list;
    cache.battleById = new Map(list.map((b) => [b.id, b]));
  }
  return list;
}

export function getBattles(): BattleFile[] {
  return [...loadBattles()];
}

export function getBattle(id: string): BattleFile | undefined {
  if (!IS_DEV) {
    if (!cache.battleById) loadBattles();
    return cache.battleById!.get(id);
  }
  return loadBattles().find((b) => b.id === id);
}

// -------------------------------------------------------------- 战役系列

function loadOperations(): OperationFile[] {
  if (!IS_DEV && cache.operations) return cache.operations;
  const list = readDir<OperationFile>('operations').sort((a, b) =>
    String(a.date?.from ?? '').localeCompare(String(b.date?.from ?? '')),
  );
  if (!IS_DEV) {
    cache.operations = list;
    cache.operationById = new Map(list.map((o) => [o.id, o]));
    const byBattle = new Map<string, OperationFile>();
    for (const o of list) {
      for (const p of o.phases ?? []) {
        if (p.battle && !byBattle.has(p.battle)) byBattle.set(p.battle, o);
      }
    }
    cache.operationByBattle = byBattle;
  }
  return list;
}

export function getOperations(): OperationFile[] {
  return [...loadOperations()];
}

export function getOperation(id: string): OperationFile | undefined {
  if (!IS_DEV) {
    if (!cache.operationById) loadOperations();
    return cache.operationById!.get(id);
  }
  return loadOperations().find((o) => o.id === id);
}

/** 某场战役属于哪个系列。没写 operation 字段的返回 undefined。 */
export function operationOf(battleId: string): OperationFile | undefined {
  if (!IS_DEV) {
    if (!cache.operationByBattle) loadOperations();
    return cache.operationByBattle!.get(battleId);
  }
  return loadOperations().find((o) => (o.phases ?? []).some((p) => p.battle === battleId));
}

/** 把系列里的每一站解析成「完整战斗对象 + 定位」，供总览页与导航用。 */
export interface ResolvedPhase {
  phase: OperationPhase;
  battle?: BattleFile;
}

export function resolvePhases(op: OperationFile): ResolvedPhase[] {
  return (op.phases ?? []).map((p) => ({
    phase: p,
    battle: p.battle ? getBattle(p.battle) : undefined,
  }));
}

// ---------------------------------------------------------------- 指挥官

/** 指挥官国家显示顺序（与全站舰艇索引一致）。 */
export const COMMANDER_NATION_ORDER = [
  'germany',
  'united_kingdom',
  'united_states',
  'japan',
  'italy',
  'france',
  'soviet_union',
  'austria_hungary',
  'russian_empire',
  'australia',
  'netherlands',
  'poland',
  'canada',
  'new_zealand',
  'norway',
  'romania',
  'greece',
  'finland',
  'sweden',
  'spain',
  'china',
  'brazil',
  'argentina',
  'chile',
  'turkey',
  'thailand',
  'yugoslavia',
  'denmark',
  'india',
  'portugal',
  'iran',
  'pakistan',
  'israel',
  'egypt',
  'syria',
  'vietnam',
  'libya',
  'south_korea',
  'north_korea',
  'iraq',
  'russia',
  'georgia',
  'singapore',
  'indonesia',
  'malaysia',
  'saudi_arabia',
  'algeria',
  'other',
] as const;

export const COMMANDER_NATION_LABELS: Record<string, string> = {
  germany: '德国',
  united_kingdom: '英国',
  united_states: '美国',
  japan: '日本',
  italy: '意大利',
  france: '法国',
  soviet_union: '苏联',
  austria_hungary: '奥匈帝国',
  russian_empire: '俄罗斯帝国',
  australia: '澳大利亚',
  netherlands: '荷兰',
  poland: '波兰',
  canada: '加拿大',
  new_zealand: '新西兰',
  norway: '挪威',
  romania: '罗马尼亚',
  greece: '希腊',
  finland: '芬兰',
  sweden: '瑞典',
  spain: '西班牙',
  china: '中国',
  brazil: '巴西',
  argentina: '阿根廷',
  chile: '智利',
  turkey: '土耳其',
  thailand: '泰国',
  yugoslavia: '南斯拉夫',
  denmark: '丹麦',
  india: '印度',
  portugal: '葡萄牙',
  iran: '伊朗',
  pakistan: '巴基斯坦',
  israel: '以色列',
  egypt: '埃及',
  syria: '叙利亚',
  vietnam: '越南',
  libya: '利比亚',
  south_korea: '韩国',
  north_korea: '朝鲜',
  iraq: '伊拉克',
  russia: '俄罗斯',
  georgia: '格鲁吉亚',
  singapore: '新加坡',
  indonesia: '印度尼西亚',
  malaysia: '马来西亚',
  saudi_arabia: '沙特阿拉伯',
  algeria: '阿尔及利亚',
  other: '其他',
};

/**
 * 各国战舰历史知名度序表：同国内指挥官按所辖最知名战舰排序。
 * 未显式列入的新增舰艇自动按舰种层级兜底。
 */
const SHIP_FAME_ORDER: Record<string, string[]> = {
  germany: [
    'bismarck',
    'tirpitz',
    'scharnhorst',
    'gneisenau',
    'prinz-eugen',
    'admiral-hipper',
    'blucher',
    'admiral-graf-spee',
    'admiral-scheer',
    'lutzow',
    'schleswig-holstein',
    'schlesien',
    'nurnberg',
    'leipzig',
    'konigsberg',
    'koln',
    'karlsruhe',
    'emden',
    'z1-leberecht-maass',
    'z2-georg-thiele',
    'z4-richard-beitzen',
    'z5-paul-jacobi',
    'z6-theodor-riedel',
    'z7-hermann-schoemann',
    'z10-hans-lody',
    'z14-friedrich-ihn',
    'z16-friedrich-eckoldt',
    'z17-diether-von-roeder',
    'z21-wilhelm-heidkamp',
    'z20-karl-galster',
    'z23',
    'z24',
    'z25',
    'z29',
    'z30',
    'z31',
    'z32',
    'z39',
    'z35',
    'z36',
    'z43',
    'zh1',
    'altmark',
    'atlantis',
    'kormoran',
    'pinguin',
    'thor',
    'orion-hsk',
    'komet',
    'bremse',
    'f1-jagd',
    't22',
    't23',
    't24',
    't28',
    't35',
    't21',
    'jaguar',
    'seeadler',
    't4',
    'u-47',
    'u-99',
    'u-100',
    'u-48',
    'u-110',
    'u-96',
    'u-552',
    'u-556',
    'u-181',
    'u-505',
    'u-2540',
    'u-995',
    'u-234',
    'u-73',
    'u-81',
    'u-331',
    'u-123',
    'u-459',
    'u-29',
    'u-9',
    'u-2336',
    'z22-anton-schmitt',
    'z15-erich-steinbrinck',
    'z27',
    't25',
    't26',
    'u-74',
    'u-125',
    'u-559',
    'bayern',
    'konig',
    'kaiser',
    'helgoland',
    'nassau',
    'derfflinger',
    'lutzow-1913',
    'seydlitz',
    'moltke',
    'von-der-tann',
    'blucher-1908',
    'scharnhorst-1906',
    'gneisenau-1906',
    'emden-1908',
    'u-35',
    'u-20',
    'u-9-1910',
    'friedrich-der-grosse',
    'ostfriesland',
    'grosser-kurfurst',
    'baden-1915',
    'hindenburg-1915',
    'dresden-1907',
    'leipzig-1905',
    'konigsberg-1905',
    'nurnberg-1906',
    'magdeburg',
    'breslau',
    'u-155',
    'barbaros-hayreddin',
    'v-25',
    'b-97',
    'wiesbaden',
    'wolf-1913',
    'z9-wolfgang-zenker',
    'z11-bernd-von-arnim',
    'z12-erich-giese',
    'z13-erich-koellner',
    'z18-hans-ludemann',
    'z19-hermann-kunne',
    'michel',
    'widder',
    'stier',
    'sachsen-f219',
  ],
  united_kingdom: [
    'hood',
    'warspite',
    'prince-of-wales',
    'king-george-v',
    'duke-of-york',
    'rodney',
    'nelson',
    'queen-elizabeth',
    'barham',
    'valiant',
    'malaya',
    'anson',
    'howe',
    'renown',
    'repulse',
    'royal-oak',
    'resolution',
    'royal-sovereign',
    'vanguard',
    'revenge',
    'ramillies',
    'ark-royal',
    'illustrious',
    'victorious',
    'formidable',
    'indomitable',
    'eagle',
    'glorious',
    'implacable',
    'indefatigable',
    'furious',
    'courageous',
    'hermes',
    'argus',
    'unicorn',
    'colossus',
    'ocean',
    'venerable',
    'audacity',
    'activity',
    'avenger',
    'campania',
    'emperor',
    'pegasus',
    'belfast',
    'edinburgh',
    'sheffield',
    'southampton',
    'newcastle',
    'birmingham-rn',
    'glasgow',
    'gloucester',
    'liverpool',
    'manchester',
    'exeter',
    'york',
    'norfolk',
    'dorsetshire',
    'suffolk',
    'cumberland',
    'london',
    'devonshire',
    'sussex',
    'kent',
    'berwick',
    'cornwall',
    'hawkins',
    'frobisher',
    'ajax',
    'achilles',
    'orion',
    'neptune',
    'arethusa',
    'penelope',
    'galatea',
    'emerald',
    'fiji',
    'jamaica',
    'trinidad',
    'nigeria',
    'kenya',
    'mauritius',
    'swiftsure',
    'dido',
    'cleopatra',
    'euryalus',
    'naiad',
    'sirius',
    'cairo',
    'carlisle',
    'curacoa',
    'enterprise-rn',
    'dragon',
    'cossack',
    'eskimo',
    'tartar',
    'ashanti',
    'bedouin',
    'jervis',
    'kelly',
    'javelin',
    'kingston',
    'kashmir',
    'onslow',
    'opportune',
    'petard',
    'barfleur',
    'hardy',
    'saumarez',
    'savage',
    'zulu',
    'maori',
    'sikh',
    'glowworm',
    'electra',
    'encounter',
    'echo',
    'havock',
    'hero',
    'ilex',
    'lively',
    'lance',
    'matchless',
    'virago',
    'verulam',
    'venus',
    'vigilant',
    'express',
    'campbeltown',
    'worcester',
    'vanoc',
    'faulknor',
    'foxhound',
    'campbell',
    'mackay',
    'nubian',
    'ardent',
    'acasta',
    'achates',
    'bulldog',
    'anthony',
    'jupiter',
    'musketeer',
    'scorpion',
    'ledbury',
    'bramham',
    'calpe',
    'starling',
    'wild-goose',
    'spey',
    'duckworth',
    'amethyst',
    'aubrietia',
    'dianthus',
    'roberts',
    'erebus',
    'abdiel',
    'welshman',
    'jervis-bay',
    'upholder',
    'turbulent',
    'unbroken',
    'truant',
    'thrasher',
    'torbay',
    'ursula',
    'safari',
    'tally-ho',
    'seal',
    'venturer',
    'trenchant',
    'seraph',
    'rorqual',
    'x-6',
    'duncan-rn',
    'legion',
    'hasty',
    'breconshire',
    'rawalpindi',
    'dreadnought',
    'iron-duke',
    'orion-1910',
    'agincourt',
    'lion',
    'queen-mary',
    'tiger',
    'invincible',
    'indefatigable-1909',
    'bellerophon',
    'colossus-1910',
    'king-george-v-1911',
    'inflexible-1907',
    'princess-royal',
    'new-zealand-1911',
    'good-hope',
    'defence',
    'arethusa-1913',
    'onslow-1916',
    'e-11',
    'k-13',
    'campania-1914',
    'engadine',
    'lord-clive',
    'chester-1915',
    'glasgow-1909',
    'swift-1907',
    'bermuda',
    'ceylon',
    'newfoundland',
    'charybdis',
    'bonaventure',
    'bellona',
    'terror',
    'abercrombie',
    'afridi',
    'dreadnought-s101',
    'hermes-r12',
    'invincible-r05',
    'conqueror-s48',
    'sheffield-d80',
    'coventry-d118',
    'ardent-f184',
    'queen-elizabeth-r08',
    'daring-d32',
    'astute-s119',
    'vanguard-s28',
  ],
  united_states: [
    'enterprise',
    'missouri',
    'iowa',
    'new-jersey',
    'wisconsin',
    'washington',
    'north-carolina',
    'south-dakota',
    'massachusetts',
    'alabama',
    'indiana',
    'arizona',
    'oklahoma',
    'nevada',
    'texas',
    'new-york',
    'arkansas',
    'midway-cv41',
    'yorktown',
    'hornet',
    'lexington-cv2',
    'saratoga',
    'wasp',
    'ranger',
    'langley-cv1',
    'essex',
    'lexington',
    'yorktown-cv10',
    'hornet-cv12',
    'wasp-cv18',
    'hancock',
    'bennington',
    'ticonderoga',
    'bunker-hill',
    'intrepid',
    'franklin',
    'indianapolis',
    'alaska',
    'guam',
    'baltimore',
    'boston',
    'canberra-ca70',
    'quincy-ca71',
    'pittsburgh',
    'johnston',
    'samuel-b-roberts',
    'fletcher',
    'o-bannon',
    'nicholas',
    'kidd',
    'the-sullivans',
    'laffey-dd724',
    'laffey-dd459',
    'england',
    'buckley',
    'pillsbury',
    'borie',
    'ward',
    'reuben-james',
    'stewart',
    'cushing',
    'shaw',
    'porter',
    'sims',
    'neosho',
    'curtiss',
    'vestal',
    'long-island',
    'bogue',
    'card',
    'guadalcanal',
    'suwannee',
    'liscome-bay',
    'fanshaw-bay',
    'gambier-bay',
    'st-lo',
    'white-plains',
    'kalinin-bay',
    'kitkun-bay',
    'west-virginia',
    'pennsylvania',
    'colorado',
    'california',
    'tennessee',
    'maryland',
    'new-mexico',
    'idaho',
    'mississippi',
    'helena',
    'st-louis',
    'cleveland',
    'montpelier',
    'san-diego',
    'san-juan',
    'juneau',
    'marblehead',
    'richmond',
    'raleigh',
    'phoenix',
    'boise',
    'honolulu',
    'brooklyn',
    'savannah',
    'nashville',
    'philadelphia',
    'san-francisco',
    'louisville',
    'houston',
    'portland',
    'atlanta',
    'princeton',
    'independence',
    'cabot',
    'belleau-wood',
    'san-jacinto',
    'langley-cvl27',
    'bataan',
    'monterey',
    'cowpens',
    'wichita',
    'new-orleans',
    'astoria',
    'minneapolis',
    'tuscaloosa',
    'quincy',
    'vincennes',
    'northampton',
    'chester',
    'chicago',
    'augusta',
    'pensacola',
    'salt-lake-city',
    'birmingham',
    'mobile',
    'santa-fe',
    'denver',
    'columbia',
    'heermann',
    'hoel',
    'melvin',
    'mcdermut',
    'newcomb',
    'albert-w-grant',
    'buchanan',
    'lardner',
    'gearing',
    'john-c-butler',
    'dennis',
    'raymond',
    'benham',
    'wilson',
    'maury',
    'patterson',
    'bagley',
    'ralph-talbot',
    'blue',
    'helm',
    'perkins',
    'drayton',
    'lamson',
    'monaghan',
    'hammann',
    'flasher',
    'rasher',
    'silversides',
    'archerfish',
    'barb',
    'tang',
    'wahoo',
    'harder',
    'sailfish',
    'tambor',
    'albacore',
    'cavalla',
    'darter',
    'dace',
    'sealion-ii',
    'threadfin',
    'hackleback',
    'nautilus',
    'torsk',
    'jallao',
    'randolph',
    'block-island',
    'detroit',
    'charles-ausburne',
    'spence',
    'foote',
    'bailey',
    'coghlan',
    'dale',
    'farenholt',
    'duncan',
    'dunlap',
    'craven',
    'lang',
    'sterett',
    'john-d-ford',
    'growler',
    'batfish',
    'south-carolina',
    'delaware',
    'michigan-bb27',
    'florida-bb30',
    'olympia-c6',
    'connecticut',
    'oregon-bb3',
    'utah-bb31',
    'san-diego-acr6',
    'chester-cl1',
    'cassin-dd43',
    'fanning-dd37',
    'jacob-jones-dd61',
    'l-2-ss41',
    'shangri-la',
    'bon-homme-richard',
    'boxer',
    'antietam',
    'lake-champlain',
    'sangamon',
    'santee',
    'chenango',
    'commencement-bay',
    'oakland',
    'reno',
    'biloxi',
    'st-paul',
    'somers',
    'forrestal',
    'enterprise-cvn65',
    'nimitz',
    'long-beach',
    'ticonderoga-cg47',
    'spruance',
    'oliver-hazard-perry',
    'nautilus-ssn571',
    'los-angeles',
    'ohio',
    'gerald-r-ford-cvn78',
    'zumwalt-ddg1000',
    'jack-h-lucas-ddg125',
    'america-lha6',
    'san-antonio-lpd17',
    'independence-lcs2',
    'seawolf-ssn21',
    'virginia-ssn774',
  ],
  japan: [
    'yamato',
    'musashi',
    'akagi',
    'kaga',
    'hiryu',
    'soryu',
    'zuikaku',
    'shokaku',
    'taiho',
    'shinano',
    'unryu',
    'amagi',
    'katsuragi',
    'nagato',
    'mutsu',
    'kongo',
    'haruna',
    'hiei',
    'kirishima',
    'fuso',
    'yamashiro',
    'ise',
    'hyuga',
    'junyo',
    'hiyo',
    'ryujo',
    'hosho',
    'zuiho',
    'shoho',
    'ryuho',
    'chitose',
    'chiyoda',
    'taiyo',
    'unyo',
    'chuyo',
    'kaiyo',
    'shinyo',
    'nisshin',
    'mizuho',
    'akitsushima',
    'akashi',
    'okinoshima',
    'yukikaze',
    'shimakaze',
    'shigure',
    'yudachi',
    'ayanami',
    'fubuki',
    'hibiki',
    'akatsuki',
    'ikazuchi',
    'inazuma',
    'hatsuyuki',
    'shirayuki',
    'murakumo',
    'ushio',
    'yahagi',
    'atago',
    'takao',
    'chokai',
    'maya',
    'mogami',
    'mikuma',
    'tone',
    'chikuma',
    'myoko',
    'haguro',
    'nachi',
    'ashigara',
    'kumano',
    'suzuya',
    'aoba',
    'furutaka',
    'kinugasa',
    'kako',
    'oyodo',
    'agano',
    'noshiro',
    'sakawa',
    'kuma',
    'kiso',
    'kitakami',
    'oi',
    'yubari',
    'jintsu',
    'nagara',
    'natori',
    'yura',
    'kinu',
    'sendai',
    'naka',
    'abukuma',
    'isuzu',
    'tama',
    'tenryu',
    'tatsuta',
    'katori',
    'kashima',
    'kashii',
    'akizuki',
    'teruzuki',
    'fuyutsuki',
    'suzutsuki',
    'hatsuzuki',
    'wakatsuki',
    'isokaze',
    'hamakaze',
    'amatsukaze',
    'naganami',
    'yugumo',
    'asashimo',
    'kagero',
    'shiranui',
    'arashi',
    'hagikaze',
    'nowaki',
    'tanikaze',
    'maikaze',
    'hatsukaze',
    'akigumo',
    'makigumo',
    'kiyoshimo',
    'takanami',
    'makinami',
    'oyashio',
    'kuroshio',
    'asashio',
    'oshio',
    'arashio',
    'kasumi',
    'natsugumo',
    'shiratsuyu',
    'murasame',
    'samidare',
    'kawakaze',
    'suzukaze',
    'asagumo',
    'michishio',
    'yamagumo',
    'hatsuharu',
    'hatsushimo',
    'wakaba',
    'matsu',
    'take',
    'mutsuki',
    'kikuzuki',
    'yunagi',
    'kamikaze',
    'minekaze',
    'shimushu',
    'ukuru',
    'chidori',
    'i-400',
    'i-401',
    'i-201',
    'i-19',
    'i-25',
    'i-58',
    'i-168',
    'i-16',
    'i-26',
    'i-52',
    'i-8',
    'ro-500',
    'amagiri',
    'yugiri',
    'onami',
    'tokitsukaze',
    'i-17',
    'ro-100',
    'mikasa',
    'satsuma',
    'kawachi',
    'shikishima',
    'izumo',
    'asama',
    'tsukuba',
    'chikuma-1911',
    'wakamiya',
    'kaba',
    'urakaze',
    'natsushio',
    'hayashio',
    'minegumo',
    'arare',
    'harusame',
    'yamakaze',
    'umikaze',
    'niizuki',
    'shimotsuki',
    'harutsuki',
    'yoizuki',
    'natsuzuki',
    'hanazuki',
    'izumo-ddh183',
    'kongo-ddg173',
    'soryu-ss501',
  ],
  italy: [
    'vittorio-veneto',
    'roma',
    'littorio',
    'giulio-cesare',
    'conte-di-cavour',
    'andrea-doria',
    'caio-duilio',
    'zara',
    'pola',
    'fiume',
    'gorizia',
    'trento',
    'trieste',
    'bolzano',
    'duca-degli-abruzzi',
    'giuseppe-garibaldi',
    'duca-daosta',
    'eugenio-di-savoia',
    'attilio-regolo',
    'scipione-africano',
    'pompeo-magno',
    'raimondo-montecuccoli',
    'muzio-attendolo',
    'bartolomeo-colleoni',
    'giovanni-delle-bande-nere',
    'alberto-di-giussano',
    'alberico-da-barbiano',
    'luigi-cadorna',
    'armando-diaz',
    'alfredo-oriani',
    'vittorio-alfieri',
    'giosue-carducci',
    'vincenzo-gioberti',
    'luca-tarigo',
    'nicoloso-da-recco',
    'ugolino-vivaldi',
    'camicia-nera',
    'carabiniere',
    'aviere',
    'lanciere',
    'maestrale',
    'grecale',
    'libeccio',
    'scirocco',
    'fulmine',
    'lupo',
    'circe',
    'scire',
    'leonardo-da-vinci',
    'axum',
    'giuseppe-miraglia',
    'san-giorgio',
    'eritrea',
    'euro',
    'espero',
    'artigliere',
    'alpino',
    'pegaso',
    'gabbiano',
    'ramb-iii',
    'enrico-tazzoli',
    'comandante-cappellini',
    'luigi-torelli',
    'alagi',
    'galileo-galilei',
    'cigno',
    'calatafimi',
    'dante-alighieri',
    'leonardo-da-vinci-1911',
    'regina-elena',
    'benedetto-brin',
    'pisa-1907',
    'giuseppe-garibaldi-1899',
    'quarto',
    'carlo-mirabello',
    'mas-15',
    'antonio-da-noli',
    'cavour-c550',
  ],
  france: [
    'richelieu',
    'jean-bart',
    'dunkerque',
    'strasbourg',
    'bretagne',
    'provence',
    'lorraine',
    'courbet',
    'paris',
    'algerie',
    'bearn',
    'commandant-teste',
    'suffren',
    'colbert',
    'foch',
    'dupleix',
    'duquesne',
    'tourville',
    'la-galissonniere',
    'gloire',
    'montcalm',
    'georges-leygues',
    'jean-de-vienne',
    'marseillaise',
    'emile-bertin',
    'lamotte-picquet',
    'duguay-trouin',
    'primauguet',
    'jeanne-darc',
    'pluton',
    'le-terrible',
    'le-fantasque',
    'le-malin',
    'le-triomphant',
    'laudacieux',
    'lindomptable',
    'mogador',
    'volta',
    'milan',
    'valmy',
    'chevalier-paul',
    'kersaint',
    'albatros',
    'guepard',
    'tigre',
    'lynx',
    'leopard',
    'le-hardi',
    'bourrasque',
    'siroco',
    'ouragan',
    'fougueux',
    'boulonnais',
    'la-combattante',
    'la-melpomene',
    'savorgnan-de-brazza',
    'dumont-durville',
    'amiral-charner',
    'commandant-duboc',
    'aconit',
    'surcouf',
    'casabianca',
    'beveziers',
    'rubis',
    'minerve',
    'junon',
    'narval',
    'ajax-q148',
    'persee',
    'sidi-ferruch',
    'tahure',
    'marne',
    'danton',
    'jean-bart-1911',
    'leon-gambetta',
    'bouvet',
    'suffren-1899',
    'france-1912',
    'edgar-quinet',
    'jeanne-darc-1899',
    'foudre',
    'casque',
    'curie-q87',
    'chacal',
    'clemenceau',
    'le-redoutable-s611',
    'charles-de-gaulle-r91',
    'forbin-d620',
    'aquitaine-d650',
    'le-triomphant-s616',
  ],
  soviet_union: [
    'marat',
    'oktyabrskaya-revolyutsiya',
    'parizhskaya-kommuna',
    'aurora',
    'kirov',
    'maksim-gorky',
    'molotov',
    'voroshilov',
    'kaganovich',
    'kalinin',
    'krasny-kavkaz',
    'krasny-krym',
    'chervona-ukraina',
    'komintern',
    'tashkent',
    'moskva',
    'kharkov',
    'leningrad',
    'minsk',
    'baku',
    'tbilisi',
    'yakov-sverdlov',
    'gremyashchy',
    'soobrazitelny',
    'ognevoy',
    'opytny',
    'besposhchadny',
    'gordy',
    'sokrushitelny',
    'gnevny',
    'storozhevoy',
    'smyshleny',
    'skory',
    'sposobny',
    'nezamozhnik',
    'valerian-kuybyshev',
    'marti',
    'uragan',
    'shtorm',
    's-13',
    's-56',
    'k-21',
    'l-3',
    'l-4',
    'd-2',
    'd-3',
    'shch-307',
    'shch-402',
    'm-171',
    'm-172',
    'aleksandr-sibiryakov',
    'bodry',
    'slavny',
    'shch-305',
    'shch-206',
    'tuman',
    'sverdlov',
    'moskva-1123',
    'kiev',
    'kirov-1144',
    'slava-1164',
    'sovremenny',
    'udaloy',
    'k-3-leninsky-komsomol',
    'tk-208-dmitry-donskoy',
  ],
  austria_hungary: [
    'viribus-unitis',
    'szent-istvan',
    'tegetthoff',
    'radetzky',
    'sankt-georg',
    'novara',
    'u-5-ah',
    'tatra',
    'admiral-spaun',
  ],
  russian_empire: [
    'imperatritsa-mariya',
    'imperatritsa-ekaterina-velikaya',
    'slava',
    'potemkin',
    'rurik-1906',
    'varyag',
    'tsesarevich',
    'retvizan',
    'askold',
    'bayan-1907',
    'derzky',
    'bars',
  ],
  australia: [
    'australia',
    'canberra',
    'shropshire',
    'sydney',
    'perth',
    'hobart',
    'stuart',
    'vampire',
    'arunta',
    'napier',
    'voyager',
    'vendetta',
    'australia-1911',
    'sydney-1912',
    'hobart-ddg39',
  ],
  netherlands: [
    'de-ruyter',
    'java',
    'tromp',
    'kortenaer',
    'o-19',
    'k-xiv',
    'sumatra',
    'isaac-sweers',
    'witte-de-with',
    'evertsen',
    'piet-hein',
    'o-21',
  ],
  poland: ['blyskawica', 'piorun', 'grom', 'orzel', 'burza', 'garland', 'kujawiak', 'warszawa-271'],
  canada: ['haida', 'huron', 'uganda', 'sackville', 'ontario', 'athabaskan', 'iroquois-ddh280'],
  new_zealand: ['achilles', 'leander', 'gambia', 'canterbury-f421'],
  norway: ['stord', 'eidsvold', 'norge', 'svenner', 'oslo-f300'],
  romania: ['regina-maria', 'marasti', 'regele-ferdinand', 'amiral-murgescu', 'marasesti-111'],
  greece: ['georgios-averof', 'vasilissa-olga', 'papanikolis', 'adrias', 'glavkos-s110'],
  finland: ['vainamoinen', 'ilmarinen', 'vetehinen', 'helsinki-60'],
  sweden: ['sverige', 'drottning-victoria', 'gotland', 'halland-j18', 'sjoormen-a11'],
  spain: ['canarias', 'baleares', 'almirante-cervera', 'libertad', 'lepanto', 'sanchez-barcaiztegui', 'principe-de-asturias-r11', 'alvaro-de-bazan-f101'],
  china: ['chung-king', 'ning-hai', 'ping-hai', 'yat-sen', 'hai-chi', 'anshan-101', 'jinan-105', 'harbin-112', 'jiujiang-516', 'changzheng-1-401', 'changzheng-6-406', 'yingtan-531', 'changcheng-237', 'changcheng-352', 'huangshi-535', 'yukan-927', 'subchaser-271', 'subchaser-281', 'minesweeper-389', 'minesweeper-396', 'fujian-18', 'shandong-17', 'liaoning-16', 'nanchang-101', 'kunming-172', 'lanzhou-170', 'hainan-31', 'xuzhou-530'],
  brazil: ['minas-gerais-a11', 'minas-geraes', 'sao-paulo', 'bahia', 'niteroi-f40'],
  argentina: ['rivadavia', 'moreno', 'veinticinco-de-mayo', 'hercules-d1', 'san-luis-s32'],
  chile: ['almirante-latorre', 'serrano', 'almirante-williams-ddg19'],
  turkey: ['yavuz', 'yavuz-f240', 'hamidiye', 'barbaros-hayreddin', 'mecidiye', 'breslau', 'nusret'],
  thailand: ['thonburi', 'songkhla', 'chonburi', 'makut-rajakumarn-433'],
  yugoslavia: ['dubrovnik', 'zagreb', 'split-vpbr31'],
  denmark: ['niels-juel', 'peder-skram', 'peder-skram-f352'],
  india: ['bengal', 'sutlej', 'vikrant-r11', 'vikrant-iac1', 'kolkata-d63', 'rajput-d51', 'nilgiri-f33', 'khukri-f149', 'nirghat-k89', 'nipat-k86'],
  portugal: ['afonso-de-albuquerque', 'vouga', 'vasco-da-gama-f330'],
  iran: ['sahand-f74', 'sabalan-f73', 'alvand-f71', 'paykan-p224', 'joshan-p225'],
  pakistan: ['ghazi-s130', 'hangor-s131', 'khaibar-d163'],
  israel: ['eilat-k40', 'reshef-saar4', 'mivtach-saar3'],
  egypt: ['komar-504-egypt', 'komar-501-egypt'],
  syria: ['yarmouk-t43', 'osa-21-syria'],
  vietnam: ['tran-binh-trong-hq05', 'ly-thuong-kiet-hq16', 'tran-khanh-du-hq04', 'nhut-tao-hq10', 't-333-p4', 't-336-p4'],
  libya: ['ean-zaquit-419', 'waheed-418'],
  south_korea: ['baekdusan-pc701', 'ulsan-ff951', 'sejong-the-great-ddg991', 'yeongju-pcc779', 'chamsuri-357', 'chamsuri-325'],
  north_korea: ['kpa-pt-21', 'kpa-pt-22', 'kpa-deungsansol-684', 'kpa-deungsansol-388', 'kpa-sinhung-pt-1999'],
  iraq: ['ibn-khaldun-507', 'nisan-r14-iraq', 'tammuz-r16-iraq'],
  russia: ['pyotr-velikiy-099', 'admiral-gorshkov-454', 'severodvinsk-k560', 'yury-dolgorukiy-k535', 'steregushchiy-530', 'novorossiysk-b261', 'mirazh-617', 'suzdalets-071'],
  georgia: ['tbilisi-p302', 'giorgi-toreli-p21'],
  singapore: ['formidable-68', 'endurance-207'],
  indonesia: ['raden-eddy-martadinata-331', 'makassar-590'],
  malaysia: ['jebat-ffg29', 'tunku-abdul-rahman-ssk'],
  saudi_arabia: ['al-riyadh-812', 'al-jubail-828'],
  algeria: ['kalaat-beni-abbes-474', 'erradii-910'],
};

const SHIP_TYPE_FAME_TIER: Record<string, number> = {
  battleship: 0,
  battlecruiser: 0,
  aircraft_carrier: 0,
  light_carrier: 1,
  heavy_cruiser: 1,
  light_cruiser: 2,
  armored_cruiser: 2,
  protected_cruiser: 2,
  coastal_defence_ship: 2,
  monitor: 2,
  escort_carrier: 2,
  seaplane_carrier: 2,
  helicopter_cruiser: 1,
  amphibious_assault: 2,
  guided_missile_cruiser: 1,
  guided_missile_destroyer: 2,
  destroyer_leader: 3,
  destroyer: 3,
  ballistic_missile_submarine: 1,
  nuclear_attack_submarine: 2,
  submarine: 3,
  guided_missile_frigate: 3,
  destroyer_escort: 4,
  torpedo_boat: 4,
  missile_boat: 4,
  frigate: 4,
  corvette: 4,
  minelayer: 4,
  auxiliary: 4,
};

/** 返回战舰在同国（或全库）内的知名度排序位次，越小越靠前。 */
export function getShipFameRank(shipId: string, nation?: string): number {
  if (nation && SHIP_FAME_ORDER[nation]) {
    const idx = SHIP_FAME_ORDER[nation].indexOf(shipId);
    if (idx !== -1) return idx;
  }
  for (const arr of Object.values(SHIP_FAME_ORDER)) {
    const idx = arr.indexOf(shipId);
    if (idx !== -1) return idx;
  }
  const sh = getShip(shipId);
  if (sh) {
    const cls = sh.class ? getClass(sh.class) : undefined;
    const tf = allFacts(sh, cls).find((f) => f.field === 'identity.ship_type');
    const st = typeof tf?.value === 'string' ? tf.value : '';
    const tier = SHIP_TYPE_FAME_TIER[st] ?? 5;
    return 1000 + tier * 100;
  }
  return 9000;
}

function isFlagCommandRole(role?: string): boolean {
  return /司令|长官|分队|战队|中队|特混|编队|集群|舰队/.test(String(role ?? ''));
}

/**
 * 全部指挥官档案。
 *
 * 排序：先按国家（德 / 英 / 美 / 日 / 波…），再按同国内所辖最知名战舰排序；
 * 同舰多位指挥官时，坐镇旗舰的舰队/编队司令优先于单舰舰长，同为舰长时有战役关联者优先，
 * 再按该舰最早任职时间与英文名稳定排序。
 */
function loadCommanders(): CommanderFile[] {
  if (!IS_DEV && cache.commanders) return cache.commanders;
  const list = readDir<CommanderFile>('commanders');
  const nationRank = (n?: string) => {
    const idx = COMMANDER_NATION_ORDER.indexOf((n ?? 'other') as (typeof COMMANDER_NATION_ORDER)[number]);
    return idx === -1 ? 99 : idx;
  };
  const topShipMeta = (c: CommanderFile) => {
    const tenures = c.relations?.ships ?? [];
    if (tenures.length === 0) {
      return { rank: 9999, flagTier: 1, earliestFrom: '9999' };
    }
    let bestRank = 9999;
    for (const t of tenures) {
      const r = getShipFameRank(t.ship, c.nation);
      if (r < bestRank) bestRank = r;
    }
    const onBest = tenures.filter((t) => getShipFameRank(t.ship, c.nation) === bestRank);
    const hasFlag = onBest.some((t) => isFlagCommandRole(t.role));
    let earliestFrom = '9999';
    for (const t of onBest) {
      const fr = String(t.from ?? '9999');
      if (fr < earliestFrom) earliestFrom = fr;
    }
    return { rank: bestRank, flagTier: hasFlag ? 0 : 1, earliestFrom };
  };
  list.sort((a, b) => {
    const dn = nationRank(a.nation) - nationRank(b.nation);
    if (dn !== 0) return dn;
    const ma = topShipMeta(a);
    const mb = topShipMeta(b);
    if (ma.rank !== mb.rank) return ma.rank - mb.rank;
    if (ma.flagTier !== mb.flagTier) return ma.flagTier - mb.flagTier;
    if (ma.flagTier === 1) {
      const db = (b.relations?.battles?.length ?? 0) - (a.relations?.battles?.length ?? 0);
      if (db !== 0) return db;
    }
    if (ma.earliestFrom !== mb.earliestFrom) {
      return ma.earliestFrom.localeCompare(mb.earliestFrom);
    }
    return String(a.name.en).localeCompare(String(b.name.en));
  });
  if (!IS_DEV) {
    cache.commanders = list;
    cache.commanderById = new Map(list.map((c) => [c.id, c]));
    const byShip = new Map<string, ShipCommanderEntry[]>();
    const byBattle = new Map<string, BattleCommanderEntry[]>();
    for (const c of list) {
      for (const t of c.relations?.ships ?? []) {
        const arr = byShip.get(t.ship) ?? [];
        arr.push({ commander: c, tenure: t });
        byShip.set(t.ship, arr);
      }
      for (const b of c.relations?.battles ?? []) {
        const arr = byBattle.get(b.battle) ?? [];
        arr.push({ commander: c, link: b });
        byBattle.set(b.battle, arr);
      }
    }
    for (const arr of byShip.values()) {
      arr.sort((a, b) => String(a.tenure.from ?? '').localeCompare(String(b.tenure.from ?? '')));
    }
    cache.commandersByShip = byShip;
    cache.commandersByBattle = byBattle;
  }
  return list;
}

export function getCommanders(): CommanderFile[] {
  return [...loadCommanders()];
}

export function getCommander(id: string): CommanderFile | undefined {
  if (!IS_DEV) {
    if (!cache.commanderById) loadCommanders();
    return cache.commanderById!.get(id);
  }
  return loadCommanders().find((c) => c.id === id);
}

/**
 * 某艘舰的指挥官列表（反查）。
 *
 * 数据只在指挥官文件里写 relation.ships，舰文件不知道谁指挥过它。
 * 这个函数就是反向索引 —— 舰页要显示「历任指挥官」时调它。
 * 返回按任期起点排序，早的在前。
 */
export interface ShipCommanderEntry {
  commander: CommanderFile;
  tenure: CommanderTenure;
}

export function getCommandersOfShip(shipId: string): ShipCommanderEntry[] {
  if (!IS_DEV) {
    if (!cache.commandersByShip) loadCommanders();
    return [...(cache.commandersByShip!.get(shipId) ?? [])];
  }
  const out: ShipCommanderEntry[] = [];
  for (const c of loadCommanders()) {
    for (const t of c.relations?.ships ?? []) {
      if (t.ship === shipId) out.push({ commander: c, tenure: t });
    }
  }
  return out.sort((a, b) => String(a.tenure.from ?? '').localeCompare(String(b.tenure.from ?? '')));
}

/**
 * 某场战役的指挥官（反查）。
 *
 * 注意：这里只返回「指挥官文件里显式写了这场战役」的人。
 * 一艘舰参战不等于它的舰长一定在指挥官文件里被关联到这场战役 ——
 * 若某人在战役当天的确指挥某艘参战舰，那是数据的事，不是这里补齐。
 */
export interface BattleCommanderEntry {
  commander: CommanderFile;
  link: CommanderBattleLink;
}

export function getCommandersOfBattle(battleId: string): BattleCommanderEntry[] {
  if (!IS_DEV) {
    if (!cache.commandersByBattle) loadCommanders();
    return [...(cache.commandersByBattle!.get(battleId) ?? [])];
  }
  const out: BattleCommanderEntry[] = [];
  for (const c of loadCommanders()) {
    for (const b of c.relations?.battles ?? []) {
      if (b.battle === battleId) out.push({ commander: c, link: b });
    }
  }
  return out;
}

/**
 * 指挥官在本站指挥过的舰，解析成完整 ShipFile（用于人物页上的舰卡）。
 * 引用了不存在的舰 id 时返回 undefined 并跳过 —— 构建期不该因此崩，
 * 但 validate 会把它当错误报出来。
 */
export interface CommanderShipRef {
  ship: ShipFile;
  tenure: CommanderTenure;
}

export function resolveCommanderShips(c: CommanderFile): CommanderShipRef[] {
  const out: CommanderShipRef[] = [];
  for (const t of c.relations?.ships ?? []) {
    const sh = getShip(t.ship);
    if (sh) out.push({ ship: sh, tenure: t });
  }
  return out;
}

export interface CommanderBattleRef {
  battle: BattleFile;
  link: CommanderBattleLink;
}

export function resolveCommanderBattles(c: CommanderFile): CommanderBattleRef[] {
  const out: CommanderBattleRef[] = [];
  for (const b of c.relations?.battles ?? []) {
    const bt = getBattle(b.battle);
    if (bt) out.push({ battle: bt, link: b });
  }
  return out;
}

/**
 * 某艘舰上**没有**被收录成指挥官档案的 commander fact。
 *
 * 为什么需要：data/ships 的 service.commander 记录了 37 条，
 * 但只有 13 人被建成了完整档案（有维基条目、能写出实质内容）。
 * 剩下 24 条也要在舰页显示出来，否则读者会以为这艘舰只有那几个人当过舰长。
 * 这个函数把「有档案的」剔掉，剩下的留给页面用一行简表呈现。
 */
export interface RawCommanderNote {
  shipId: string;
  /** 原始 fact 的 value（含军衔与括号注记） */
  raw: string;
  rawEn?: string;
  from?: string;
  to?: string;
  src: string[];
  note?: string;
  noteEn?: string;
}

export function getRawCommanderFacts(): RawCommanderNote[] {
  if (!IS_DEV && cache.rawCommanderFacts) return [...cache.rawCommanderFacts];
  const covered = new Set<string>();
  for (const c of loadCommanders()) {
    for (const t of c.relations?.ships ?? []) {
      covered.add(`${t.ship}|${c.id}`);
    }
  }
  const out: RawCommanderNote[] = [];
  for (const sh of loadShips()) {
    const cls = sh.class ? getClass(sh.class) : undefined;
    for (const f of allFacts(sh, cls)) {
      if (f.field !== 'service.commander') continue;
      out.push({
        shipId: sh.id,
        raw: String(f.value ?? ''),
        rawEn: typeof f.value_en === 'string' && f.value_en.trim() ? f.value_en.trim() : undefined,
        from: f.from,
        to: f.to,
        src: f.src ?? [],
        note: f.note,
        noteEn: typeof f.note_en === 'string' && f.note_en.trim() ? f.note_en.trim() : undefined,
      });
    }
  }
  if (!IS_DEV) cache.rawCommanderFacts = out;
  return [...out];
}

const KANJI_FOLD: Record<string, string> = {
  賀: '贺', 衛: '卫', 輝: '辉', 幹: '干', 頼: '赖', 馬: '马', 島: '岛',
  儀: '仪', 澤: '泽', 國: '国', 長: '长', 東: '东', 櫻: '樱', 龍: '龙',
  廣: '广', 勝: '胜', 實: '实', 誠: '诚', 豐: '丰', 萬: '万', 與: '与',
  岡: '冈', 鶴: '鹤', 蒼: '苍', 飛: '飞', 陽: '阳', 陸: '陆', 奧: '奥',
  門: '门', 艦: '舰', 軍: '军', 總: '总', 戰: '战', 隊: '队', 號: '号',
};

function foldZh(s: string): string {
  return String(s || '').replace(/./g, (ch) => KANJI_FOLD[ch] ?? ch);
}

/** 从原始 service.commander fact 文本解析军衔、人名与附注。 */
export function parseRawCommander(v: string): { rank: string; name: string; extra: string } {
  let s = String(v || '').trim();
  let extra = '';
  if (s.includes('→')) {
    const idx = s.indexOf('→');
    extra = `→ ${s.slice(idx + 1).trim()}`;
    s = s.slice(0, idx).trim();
  }
  const m = s.match(/[（(]([^）)]*)[）)]/);
  if (m && m.index !== undefined) {
    extra = extra || m[1].trim();
    s = (s.slice(0, m.index) + ' ' + s.slice(m.index + m[0].length)).trim();
  }
  const RANKS = [
    '海军上校 / 少将', '海军上校', '海军中校', '海军少校', '海军少将',
    'Kapitän zur See', 'Kpt.z.S.', 'kmdr por.', 'kmdr',
    'Vice Admiral', 'Rear Admiral', 'Lt. Cmdr.', 'Lieutenant Commander',
    'Captain', 'Capt.', 'Commander', 'Cmdr.', 'Cdr.', 'Lieutenant', 'Lt.',
  ];
  let rank = '';
  for (const r of RANKS) {
    if (s.startsWith(r + ' ') || s.startsWith(r + '.')) {
      rank = r.replace(/\.$/, '');
      s = s.slice(r.length).trim().replace(/^\.\s*/, '');
      break;
    }
  }
  let name = s.replace(/(,\s*(?:[A-Z]{2,4}\*?|[A-Z][a-z]{1,3}\*?)\s*)+$/, '').trim();
  name = name.replace(/[,\s]+$/, '');
  return { rank, name, extra };
}

/**
 * 判断某艘舰的一条原始 service.commander fact 是否已被指挥官档案覆盖，
 * 避免同一人在总表或舰页同时出现在「有档案」与「无传记资料」两处。
 */
export function isRawCommanderCovered(
  shipId: string,
  raw: string,
  commanders?: CommanderFile[],
): boolean {
  const list = commanders ?? loadCommanders();
  const shipCmdrs = list.filter((c) =>
    (c.relations?.ships ?? []).some((t) => t.ship === shipId),
  );
  if (shipCmdrs.length === 0) return false;

  const seg = raw.includes('→') ? raw.split('→')[0].trim() : raw.trim();
  const segZh = foldZh(seg);
  const segLower = seg.toLowerCase();
  const segLatinWords = segLower
    .replace(/[^a-z]+/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  for (const c of shipCmdrs) {
    const zh = foldZh(c.name.zh ?? '').trim();
    if (zh.length >= 2 && segZh.includes(zh)) return true;

    const en = String(c.name.en ?? '')
      .toLowerCase()
      .replace(/[^a-z\s-]+/g, ' ')
      .trim();
    const parts = en.split(/\s+/).filter(Boolean);
    if (parts.length === 0) continue;
    const first = parts[0];
    const last = parts[parts.length - 1];
    const lastFlat = last.replace(/-/g, ' ').split(/\s+/);
    const hasLast = lastFlat.every((w) => segLatinWords.includes(w));
    const hasFirst = segLatinWords.includes(first);
    const hasFirstInit = segLatinWords.some((w) => w.startsWith(first[0]) && w !== last);
    if (hasLast && (hasFirst || hasFirstInit)) return true;
    // 兼容日文姓前名后写法（如 Aruga Kosaku / Otsuka Miki）
    if (parts.length >= 2) {
      const hasRevSurname = segLatinWords.includes(first);
      const hasRevGiven = segLatinWords.includes(last) || segLatinWords.some((w) => w.startsWith(last[0]) && w !== first);
      if (hasRevSurname && hasRevGiven) return true;
    }
    // 兼容括号内中文或全名命中
    const full = String(c.name.full ?? '').toLowerCase();
    if (last.length >= 4 && segLower.includes(last) && full && segLower.includes(first[0])) {
      if (segLatinWords.includes(last)) return true;
    }
  }
  return false;
}

// ------------------------------------------------------- 单舰视图装配

export interface FactView {
  field: string;
  group: string;
  about?: string;
  label: BiText;
  /** 已格式化的主值文本 */
  text: string;
  raw: unknown;
  unit?: string;
  /** 命中该字段的时间窗条数 >1 且值不同 */
  disputed: boolean;
  /** 该字段在整条生命里换过值 */
  varies: boolean;
  confidence?: 'A' | 'B' | 'C';
  src: string[];
  note?: string;
  /** 该字段全部时间窗（时间轴交互用） */
  windows: { from?: string; to?: string }[];
}

export interface ShipView {
  id: string;
  name: BiText;
  classId?: string;
  className?: BiText;
  facts: ResolvedFact[];
  narratives: ShipNarrative[];
  /** 单舰与舰级出现过的全部日期边界，时间轴用 */
  range: { from: string; to: string };
  slices: Slice[];
}

export interface Slice {
  code: string;
  title: string;
  titleEn?: string;
  from: string;
  to?: string;
  note?: string;
  noteEn?: string;
  /**
   * 手工指定这一片用哪张图（填 images.yaml 的 id）。
   * 不填就走自动匹配：在该片时间窗内找这张舰的照片，见 sliceImages()。
   */
  image?: string;
}

export function buildShipView(shipId: string): ShipView | null {
  const ship = getShip(shipId);
  if (!ship) return null;
  const cls = ship.class ? getClass(ship.class) : undefined;
  const facts = allFacts(ship, cls);
  const slices = readSlices(shipId);

  // 时间轴上下界只看「有意义的日期」，不看 to 为空（无限延续）造成的哨兵值。
  // 上界取 max(所有 from) 与 max(所有显式 to)，因为一条 to 为空的记录
  // 并不代表历史延续到 9999 年——它只代表「此后无新记载」。
  //
  // 两类排除在外：
  //   identity.*  设计案（Plan Z / Ersatz Hannover）的日期是文书日期，
  //               不是舰的状态起始，算进去会从建造计划那年开始。
  //   带 about 的  weapon.* / mount.* 挂在 `about: weapon:x` / `mount:x` 上，
  //               它们的 valid 窗口说的是「这型武器/这个炮位何时存在」，
  //               不是「这艘舰何时是那样」。
  //               2026-11-22 修：飞龙与光辉的武器 fact 带 1932/1930 的日期，
  //               把舰的时间轴起点拉到了开工之前十多年。
  //               判据用 f.about 而非字段名前缀 —— 舰自身的武备状态字段
  //               （armament.mount.summary 等）没有 about，仍要参与。
  const dated = facts.filter(
    (f) => !f.field.startsWith('identity.') && !f.about,
  );
  let lo = Infinity;
  let hi = -Infinity;
  for (const f of dated) {
    const a = dateNum(f.from, 'start');
    lo = Math.min(lo, a);
    hi = Math.max(hi, a);
    if (f.to) hi = Math.max(hi, dateNum(f.to, 'end'));
  }
  if (!Number.isFinite(lo)) lo = dateNum('1900', 'start');
  if (!Number.isFinite(hi)) hi = dateNum('1950', 'end');

  // 切片必须落在时间轴范围内，否则那一片在页面上永远拖不到。
  //
  // 2026-11-29 修：利根的 P9（1945-11-21 至 1948-09-30，浮起与拆解）起点比
  // 最后一条 fact（1945-07-24）晚了四个月，加上 3 个月余量后仍在轴右端之外 ——
  // 点那格切片会被 clamp 回 MAX，页面上永远显示 P8。
  // 同类先例：enterprise E8（到 1960）、illustrious I8（到 1957）、
  // haruna P8、king-george-v K7 都是这个毛病，只是没人点到过。
  //
  // 把切片边界并入上下界。切片本来就是「这段时间归这一片」，它不属于
  // 任何 fact，但它是页面要展示的内容。
  for (const s of slices) {
    const a = dateNum(s.from, 'start');
    if (Number.isFinite(a)) {
      lo = Math.min(lo, a);
      hi = Math.max(hi, a);
    }
    if (s.to) {
      const b = dateNum(s.to, 'end');
      if (Number.isFinite(b)) hi = Math.max(hi, b);
    }
  }
  // 末端留 3 个月余量，免得最后一个节点贴在轨道最右边。
  // 注意不能直接 hi + 900：YYYYMMDD 不是十进制天数，19410614+900 会变成
  // 19411514（第 15 个月），必须按月进位。
  const hiPad = addMonths(hi, 3);

  return {
    id: ship.id,
    name: ship.name,
    classId: ship.class,
    className: cls?.name,
    facts,
    narratives: getNarratives(shipId),
    range: { from: numToDate(lo), to: numToDate(hiPad) },
    slices,
  };
}

/** YYYYMMDD + n 个月，按月进位，不产生非法日期。 */
function addMonths(n: number, months: number): number {
  const y = Math.floor(n / 10000);
  const m = Math.floor((n % 10000) / 100);
  const d = n % 100;
  const total = y * 12 + (m - 1) + months;
  const ny = Math.floor(total / 12);
  const nm = (total % 12) + 1;
  const daysInMonth = new Date(Date.UTC(ny, nm, 0)).getUTCDate();
  return ny * 10000 + nm * 100 + Math.min(d, daysInMonth);
}

function numToDate(n: number): string {
  const y = Math.floor(n / 10000);
  const m = Math.floor((n % 10000) / 100);
  const d = n % 100;
  return `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
}

// ------------------------------------------------------------ 状态切片

/**
 * 切片定义写在 data/slices/<ship>.yaml，因为它只对某一艘舰成立
 * （同级舰的改装节奏不同，切片边界不能继承）。
 */
function unwrapSliceBi(v: unknown, siblingEn?: unknown): { zh: string; en?: string } {
  const sib = typeof siblingEn === 'string' && siblingEn.trim() ? siblingEn.trim() : undefined;
  if (typeof v === 'string') return { zh: v, en: sib };
  if (v && typeof v === 'object') {
    const o = v as { zh?: unknown; en?: unknown };
    const zh = typeof o.zh === 'string' ? o.zh : '';
    const en =
      sib ?? (typeof o.en === 'string' && o.en.trim() ? o.en.trim() : undefined);
    return { zh: zh || en || '', en };
  }
  return { zh: sib ?? '', en: sib };
}

function readSlices(shipId: string): Slice[] {
  if (!IS_DEV && cache.slicesByShip.has(shipId)) {
    return [...cache.slicesByShip.get(shipId)!];
  }
  const raw = readYaml<{
    ship: string;
    slices: (Omit<Slice, 'title' | 'note' | 'titleEn' | 'noteEn'> & {
      title: string | BiText;
      title_en?: string;
      note?: string | BiText;
      note_en?: string;
    })[];
  }>(path.join('slices', `${shipId}.yaml`));
  const out: Slice[] = raw
    ? (raw.slices ?? []).map((s) => {
        const titleBi = unwrapSliceBi(s.title, s.title_en);
        const noteBi =
          s.note !== undefined || s.note_en !== undefined
            ? unwrapSliceBi(s.note, s.note_en)
            : undefined;
        return {
          ...s,
          title: titleBi.zh,
          titleEn: titleBi.en,
          note: noteBi ? noteBi.zh : undefined,
          noteEn: noteBi?.en,
          from: normDate(s.from)!,
          to: normDate(s.to),
        };
      })
    : [];
  if (!IS_DEV) cache.slicesByShip.set(shipId, out);
  return [...out];
}

// ------------------------------------------------------- 字段视图装配

/** 在某一天上取某字段的主值。 */
export function viewAt(facts: ResolvedFact[], field: string, t: number, about?: string) {
  const items = candidatesAt(facts, field, t, about);
  return {
    items,
    primary: pickPrimary(items, deps),
    disputed: isDisputed(items),
  };
}

export interface TimelinePayload {
  range: { from: string; to: string };
  /**
   * 切片除了文字，还带一张该时期的照片。
   * 不能把整个 ImageRec 塞进去：payload 会序列化到页面脚本里，
   * 每条图记录带着 license_raw、credit 那种几百字符的法律声明，
   * 九片切片就是几 KB 的屎山。这里只挑页面要显示的字段。
   *
   * 2026-11-29：note 拆成两个字段送进浏览器 ——
   *   noteLead  首句，常年显示在配图下方
   *   noteFull  清洗过 markdown 的全文，收进折叠面板
   * 原来的 `note` 保留原样（未清洗），但页面**不再直接用它**，
   * 免得哪天有人又把手伸回去渲染出四个星号。
   */
  slices: (Slice & {
    pic?: SlicePic;
    noteLead?: string;
    noteFull?: string;
    titleFallback?: boolean;
    noteFallback?: boolean;
  })[];
  groups: { id: string; label: BiText }[];
  fields: {
    id: string;
    group: string;
    about?: string;
    label: BiText;
    /** 每个时间窗一条，浏览器按 t 自己算命中 */
    windows: {
      from?: string;
      to?: string;
      text: string;
      disputed: boolean;
      own?: boolean;
      conf?: string;
      note?: string;
      src: string[];
    }[];
  }[];
}

/** 切片配图在 payload 里的精简形态。 */
export interface SlicePic {
  file: string;
  title: string;
  credit: string;
  tier: 'A' | 'B' | 'C';
  url?: string;
  note?: string;
  /** in_range = 照片日期落在切片窗内；nearest = 窗外最近一张，页面要注明 */
  how: 'explicit' | 'in_range' | 'nearest';
}

/**
 * 生成要塞给浏览器的时间轴数据。
 * 只包含"存在于数据里"的字段，不列空字段 —— 页面上不出现一排"—"。
 */
export function buildTimelinePayload(view: ShipView, lang: Lang = 'zh'): TimelinePayload {
  const isEn = lang === 'en';
  const groups = getGroups();
  const groupOrder = new Map(groups.map((g, i) => [g.id, i]));

  // 字段（含限定词 qual）-> 时间窗 -> 命中条目
  const buckets = new Map<string, { field: string; qual?: Record<string, unknown>; list: ResolvedFact[] }>();
  for (const f of view.facts) {
    // weapon / mount 实体单独成节，不进主时间轴表
    if (f.about) continue;
    const qKeys = f.qual ? Object.keys(f.qual).sort() : [];
    const qualKey = qKeys.length > 0 ? JSON.stringify(qKeys.map((k) => [k, f.qual![k]])) : '';
    const key = `${f.field}::${qualKey}`;
    let entry = buckets.get(key);
    if (!entry) {
      entry = { field: f.field, qual: qKeys.length > 0 ? f.qual : undefined, list: [] };
      buckets.set(key, entry);
    }
    entry.list.push(f);
  }

  const out: TimelinePayload['fields'] = [];

  for (const { field, qual, list: all } of buckets.values()) {
    const def = getField(field);
    if (!def) continue;

    // 保留单舰与舰级两层窗口，按 (origin, from~to) 分组，由客户端按时刻执行「单舰覆盖舰级」。
    const byWin = new Map<string, ResolvedFact[]>();
    for (const f of all) {
      const k = `${f.origin}::${f.from ?? ''}~${f.to ?? ''}`;
      const arr = byWin.get(k) ?? [];
      arr.push(f);
      byWin.set(k, arr);
    }

    const windows = [...byWin.values()].map((win) => {
      const primary = pickPrimary(win, deps)!;
      const own = primary.origin === 'ship' ? true : undefined;
      if (def.multi) {
        const texts = [...new Set(win.map((w) => formatFact(w, lang)))];
        const srcs = [...new Set(win.flatMap((w) => w.src))];
        return {
          from: primary.from,
          to: primary.to,
          text: texts.join(' · '),
          disputed: false,
          own,
          conf: primary.confidence,
          note: tText(primary.note, lang, primary.note_en) || undefined,
          src: srcs,
        };
      }
      const uniq = new Set(win.map((w) => JSON.stringify(w.value)));
      return {
        from: primary.from,
        to: primary.to,
        text: formatFact(primary, lang),
        disputed: uniq.size > 1,
        own,
        conf: primary.confidence,
        note: tText(primary.note, lang, primary.note_en) || undefined,
        src: primary.src,
      };
    });

    // 有多个窗口的字段按时间排序（同起点单舰优先）
    windows.sort(
      (a, b) =>
        dateNum(a.from, 'start') - dateNum(b.from, 'start') ||
        (b.own ? 1 : 0) - (a.own ? 1 : 0),
    );

    const qZh = qualLabel(qual, 'zh');
    const qEn = qualLabel(qual, 'en');
    const baseEn = def.label.en?.trim() || def.label.zh;
    const label: BiText = qZh
      ? { zh: `${def.label.zh}（${qZh}）`, en: qEn ? `${baseEn} (${qEn})` : baseEn }
      : { zh: def.label.zh, en: baseEn };

    out.push({
      id: field,
      group: def.group,
      label,
      windows,
    });
  }

  out.sort((a, b) => {
    const ga = groupOrder.get(a.group) ?? 99;
    const gb = groupOrder.get(b.group) ?? 99;
    if (ga !== gb) return ga - gb;
    const la = isEn ? a.label.en || a.label.zh : a.label.zh;
    const lb = isEn ? b.label.en || b.label.zh : b.label.zh;
    return la.localeCompare(lb, lang);
  });

  const usedGroups = new Set(out.map((f) => f.group));
  const groupsOut = groups
    .filter((g) => usedGroups.has(g.id))
    .map((g) => ({ id: g.id, label: g.label }));

  // 每片切片配一张图。自动匹配的逻辑在 sliceImages()，这里只做瘦身：
  // 塞进 payload 的图只留页面真正显示的字段。
  const pics = sliceImages(view.id, view.slices);
  const slicesOut = pics.map(({ slice, image, how }) => {
    const titlePicked = pickText({ zh: slice.title, en: slice.titleEn }, lang);
    const notePicked = pickText({ zh: slice.note ?? '', en: slice.noteEn }, lang);
    return {
      ...slice,
      title: titlePicked.text,
      ...(titlePicked.fallback ? { titleFallback: true } : {}),
      ...(notePicked.fallback ? { noteFallback: true } : {}),
      // 首句与全文分别送：页面在配图下方只显示首句，全文进 <details>。
      // 全文与首句相同时（note 本来就一句话）页面会自动不渲染折叠按钮。
      noteLead: sliceNoteLead(notePicked.text, lang),
      noteFull: sliceNoteText(notePicked.text),
      pic:
        image && image.file
          ? {
              file: image.file,
              title: tText(image.title, lang),
              credit: imageCredit(image, lang),
              tier: image.license_tier,
              url: image.source_url,
              note: tText(image.note, lang, image.note_en) || undefined,
              how: how === 'none' ? ('in_range' as const) : how,
            }
          : undefined,
    };
  });

  return { range: view.range, slices: slicesOut, groups: groupsOut, fields: out };
}

// ------------------------------------------------------------ 武器实体

export interface WeaponEntity {
  id: string;
  label: string;
  labelEn?: string;
  facts: ResolvedFact[];
  /** 该武器在某舰上的炮位 */
  mounts: MountEntity[];
}

export function weaponLabel(w: { label: string; labelEn?: string }, lang: Lang = 'zh'): string {
  return lang === 'en' ? w.labelEn || w.label : w.label;
}

export function sourceTitle(s: { title: string; title_en?: string }, lang: Lang = 'zh'): string {
  return lang === 'en' ? s.title_en || s.title : s.title;
}

export interface MountEntity {
  id: string;
  label: string;
  labelEn?: string;
  facts: ResolvedFact[];
  weaponId?: string;
}

/**
 * 从某**舰级**文件里抽出 weapon / mount 实体。
 *
 * ⚠️ 只读舰级。舰级页（/classes/[id]）用它是对的 —— 那里本来就只展示
 *    这一级共有的武器。但**单舰页不能用它**：本项目的武器数据存放位置
 *    不统一，赤城/加贺/苍龙/飞龙与三艘美军航母把武器写在 ships/ 下，
 *    只读舰级会让那些舰的「武器配置」区整块消失。
 *    单舰请用 getShipEntities(ship, cls)。
 *
 * 2026-11-22 注：这里原本带废弃标记，但舰级页是合法调用方，
 * 标废弃会在每个调用点产生噪音警告，掩盖真正的类型错误。
 * 改成注释说明用错场景，不标废弃。
 */
function extractEntities(
  rawFacts: Fact[] | undefined,
  origin: 'class' | 'ship',
): { weapons: WeaponEntity[] } {
  const weapons = new Map<string, ResolvedFact[]>();
  const mounts = new Map<string, ResolvedFact[]>();

  for (const raw of rawFacts ?? []) {
    const f = toResolved(raw, origin);
    const about = f.about ?? '';
    if (about.startsWith('weapon:')) {
      const id = about.slice(7);
      const arr = weapons.get(id) ?? [];
      arr.push(f);
      weapons.set(id, arr);
    } else if (about.startsWith('mount:')) {
      const id = about.slice(6);
      const arr = mounts.get(id) ?? [];
      arr.push(f);
      mounts.set(id, arr);
    }
  }

  const mountToWeapon = new Map<string, string>();
  for (const [id, facts] of mounts) {
    const w = facts.find((f) => f.field === 'mount.weapon');
    if (w && typeof w.value === 'string') mountToWeapon.set(id, w.value);
  }

  const weaponEntities: WeaponEntity[] = [...weapons.entries()].map(([id, facts]) => {
    const desig = facts.find((f) => f.field === 'weapon.designation');
    const val = typeof desig?.value === 'string' ? desig.value : id;
    const valEn =
      typeof desig?.value_en === 'string' && desig.value_en.trim()
        ? desig.value_en.trim()
        : !/[\u4e00-\u9fff]/.test(val)
          ? val
          : undefined;
    return {
      id,
      label: val,
      labelEn: valEn,
      facts: sortFacts(facts),
      mounts: [...mounts.entries()]
        .filter(([mid]) => mountToWeapon.get(mid) === `weapon:${id}`)
        .map(([mid, mf]) => mkMount(mid, mf)),
    };
  });

  return { weapons: weaponEntities.sort((a, b) => a.label.localeCompare(b.label)) };
}

export function getEntities(cls: ClassFile | undefined) {
  if (!cls) return { weapons: [], mounts: [] };
  return extractEntities(cls.facts, 'class');
}

function mkMount(id: string, facts: ResolvedFact[]): MountEntity {
  const name = facts.find((f) => f.field === 'mount.label_name');
  const desig = facts.find((f) => f.field === 'mount.turret_designation');
  const parts = [
    typeof name?.value === 'string' ? name.value : id,
    typeof desig?.value === 'string' ? desig.value : null,
  ].filter(Boolean);
  const hasEn =
    (typeof name?.value_en === 'string' && name.value_en.trim().length > 0) ||
    (typeof desig?.value_en === 'string' && desig.value_en.trim().length > 0);
  const partsEn = hasEn
    ? [
        (typeof name?.value_en === 'string' && name.value_en.trim()) ||
          (typeof name?.value === 'string' ? name.value : id),
        (typeof desig?.value_en === 'string' && desig.value_en.trim()) ||
          (typeof desig?.value === 'string' ? desig.value : null),
      ].filter(Boolean)
    : undefined;
  return {
    id,
    label: parts.join(' · '),
    labelEn: partsEn ? partsEn.join(' · ') : undefined,
    facts: sortFacts(facts),
  };
}

/**
 * 单舰页专用：把「单舰自己的」和「舰级继承的」weapon / mount 实体合并。
 *
 * 为什么需要这一层（2026-11-21 修的 bug）：
 *
 * 本项目里武器数据的存放位置**不统一**，这是历史遗留：
 *   - 俾斯麦级 / 光辉级 / KGV 级：武器写在 data/classes/*.yaml（舰级）
 *   - 赤城 / 加贺 / 苍龙 / 飞龙：武器写在 data/ships/*.yaml（单舰）
 *   - 约克城级：舰级；企业号 / 约克城 / 大黄蜂三舰：单舰
 *
 * 旧的 getEntities(cls) 只读舰级，于是 12 艘舰里有 8 艘的「武器配置」区
 * **整块没有渲染** —— 页面不报错，只是那一段消失了。直到做「舰→武器」
 * 跳转时统计链接数才发现：赤城页 0 个武器链接，而它明明有 6 个武器实体。
 *
 * 合并规则与 fact 继承一致（框架 §3.6）：单舰层命中即覆盖舰级层，
 * 不与舰级值构成分歧。这里按 weapon id 合并，同 id 时单舰 fact 优先。
 */
export function getShipEntities(
  ship: ShipFile | undefined,
  cls: ClassFile | undefined,
) {
  const weapons = new Map<string, ResolvedFact[]>();
  const mounts = new Map<string, ResolvedFact[]>();

  // 先吃舰级，再吃单舰 —— 后写入的同 id 会覆盖先写入的（Map.set 语义），
  // 于是「单舰覆盖舰级」自动成立，不需要额外的去重逻辑。
  //
  // ⚠️ 2026-11-26 补：id 层面覆盖成立，但**字段层面**此前没落实。
  // 同一个 weapon id 在两层都有 fact 时，两层的同字段 fact 会一起留下，
  // mergeFactRows() 按字段分组后会并列显示两值并打「存在争议」——
  // 那不是分歧，是同一实体在两个层次各记了一次。见循环后的字段级覆盖。
  const sources: { facts: Fact[]; origin: 'ship' | 'class' }[] = [];
  if (cls) sources.push({ facts: cls.facts ?? [], origin: 'class' });
  if (ship) sources.push({ facts: ship.facts ?? [], origin: 'ship' });

  for (const { facts, origin } of sources) {
    for (const raw of facts) {
      const f = toResolved(raw, origin);
      const about = f.about ?? '';
      if (about.startsWith('weapon:')) {
        const id = about.slice(7);
        const arr = weapons.get(id) ?? [];
        arr.push(f);
        weapons.set(id, arr);
      } else if (about.startsWith('mount:')) {
        const id = about.slice(6);
        const arr = mounts.get(id) ?? [];
        arr.push(f);
        mounts.set(id, arr);
      }
    }
  }

  // 同值去重（2026-11-26 补）：
  // 上面按 weapon id 累加时，同一个 id 若在舰级与单舰两层都有 fact，两层的
  // **同字段同值** fact 会一起留下，mergeFactRows() 不做去重，页面就会渲染成
  // 「203 mm / 203 mm」这种同一件事写两遍的样子。
  //
  // ⚠️ 只去重**值完全相同**的：值不同的一律保留。
  // 反例（实测）：ark-royal 的 2pdr 八联装 mount.count，舰级记 4 座（1938-11-16 起）、
  // 单舰记 6 座（1941-05-01 起）—— 这是时序演进，不是分歧，更不是重复。
  // 按框架 §3.2 规则 3「命中多条时间窗 ≠ 分歧」，两条都必须留下。
  // 早先写成「舰级一律让位给单舰」的版本会删掉「建成时 4 座」，已改回本规则。
  //
  // 触发实例：8in-55-mk15 实体合并后，new-orleans 级与本舰对 bore/nation/
  // category/caliber_length/weight/rate_of_fire 各记了一条相同的值。
  for (const map of [weapons, mounts]) {
    for (const [id, facts] of map) {
      const shipPairs = new Set(
        facts
          .filter((f) => f.origin === 'ship')
          .map((f) => `${f.field}\u0000${JSON.stringify(f.value)}`),
      );
      if (shipPairs.size === 0) continue;
      map.set(
        id,
        facts.filter(
          (f) =>
            f.origin !== 'class' ||
            !shipPairs.has(`${f.field}\u0000${JSON.stringify(f.value)}`),
        ),
      );
    }
  }

  const mountToWeapon = new Map<string, string>();
  for (const [id, facts] of mounts) {
    const w = facts.find((f) => f.field === 'mount.weapon');
    if (w && typeof w.value === 'string') mountToWeapon.set(id, w.value);
  }

  const weaponEntities: WeaponEntity[] = [...weapons.entries()].map(([id, facts]) => {
    const desig = facts.find((f) => f.field === 'weapon.designation');
    const val = typeof desig?.value === 'string' ? desig.value : id;
    const valEn =
      typeof desig?.value_en === 'string' && desig.value_en.trim()
        ? desig.value_en.trim()
        : !/[\u4e00-\u9fff]/.test(val)
          ? val
          : undefined;
    return {
      id,
      label: val,
      labelEn: valEn,
      facts: sortFacts(facts),
      mounts: [...mounts.entries()]
        .filter(([mid]) => mountToWeapon.get(mid) === `weapon:${id}`)
        .map(([mid, mf]) => mkMount(mid, mf)),
    };
  });

  return { weapons: weaponEntities.sort((a, b) => a.label.localeCompare(b.label)) };
}

/** fact 列表按字段注册顺序排，页面表格才不会乱序。 */
export function sortFacts(facts: ResolvedFact[]): ResolvedFact[] {
  const idx = !IS_DEV
    ? (cache.fieldOrder ?? (reg(), cache.fieldOrder!))
    : new Map(reg().fields.map((f, i) => [f.id, i]));
  return [...facts].sort(
    (a, b) => (idx.get(a.field) ?? 9999) - (idx.get(b.field) ?? 9999),
  );
}

// ------------------------------------------------------------ 武器总表

/**
 * 全站武器总表 —— 「武器与装备」左树和武器详情页都读这一份。
 *
 * 为什么要在舰级/单舰之间再做一层合并：
 *   同一门 20 mm Oerlikon 同时登记在光辉级和英王乔治五世级里，
 *   两边参数有出入（弹重 0.123 vs 0.12、初速 844 vs 844、aa_max 3048 vs 未记）。
 *   左树上出现两个「20 mm Oerlikon」会让人以为这是两种炮。
 *   所以这里按 weapon id 合并：参数不合并（各舰级保留自己的值，页面并列显示），
 *   但「这一型炮一共装过哪几艘船」是合并后的信息。
 */
export interface WeaponSummary {
  id: string;
  /** 合并后的显示名：取首个有值的 designation，但不代表其他舰级的写法不算数 */
  label: string;
  /** 合并后的英文显示名（取首个带 value_en 或纯拉丁文的 designation） */
  labelEn?: string;
  /** 全部 designation 写法（不同舰级可能记法不同，全部保留） */
  designations: string[];
  /** 全部英文 designation 写法（去重） */
  designationsEn: string[];
  /** 出现过的 category 值（去重） */
  categories: string[];
  /** 出现过的 nation 值（去重） */
  nations: string[];
  /** 事实来源：每个舰级/单舰各自的 fact 组，页面按类分块显示 */
  sources: {
    ownerId: string;
    ownerName: string;
    ownerNameEn?: string;
    ownerKind: 'class' | 'ship';
    facts: ResolvedFact[];
    mounts: MountEntity[];
  }[];
  /** 装过的舰级 id（去重） */
  classIds: string[];
  /** 装过的单舰 id（去重） */
  shipIds: string[];
  /** 实际装舰涉及的去重舰级 id（把单舰来源归并回所属舰级，避免同级多艘单舰被计成「多级」） */
  fittedClassIds: string[];
  /** 实际装舰的去重单舰 id（把舰级展开为下属单舰并与单舰来源合并去重） */
  fittedShipIds: string[];
}

export function getWeaponIndex(): Map<string, WeaponSummary> {
  if (!IS_DEV && cache.weaponIdx) return cache.weaponIdx;

  const idx = new Map<string, WeaponSummary>();

  function add(
    ownerId: string,
    ownerName: string,
    ownerNameEn: string | undefined,
    ownerKind: 'class' | 'ship',
    weapons: WeaponEntity[],
  ) {
    for (const w of weapons) {
      const cur =
        idx.get(w.id) ??
        ({
          id: w.id,
          label: w.label,
          labelEn: w.labelEn,
          designations: [],
          designationsEn: [],
          categories: [],
          nations: [],
          sources: [],
          classIds: [],
          shipIds: [],
          fittedClassIds: [],
          fittedShipIds: [],
        } as WeaponSummary);

      if (!cur.labelEn && w.labelEn) cur.labelEn = w.labelEn;

      cur.sources.push({
        ownerId,
        ownerName,
        ownerNameEn,
        ownerKind,
        facts: w.facts,
        mounts: w.mounts,
      });

      const desig = w.facts.find((f) => f.field === 'weapon.designation');
      if (typeof desig?.value === 'string' && !cur.designations.includes(desig.value)) {
        cur.designations.push(desig.value);
      }
      const enDesig =
        typeof desig?.value_en === 'string' && desig.value_en.trim()
          ? desig.value_en.trim()
          : typeof desig?.value === 'string' && !/[\u4e00-\u9fff]/.test(desig.value)
            ? desig.value
            : '';
      if (enDesig && !cur.designationsEn.includes(enDesig)) {
        cur.designationsEn.push(enDesig);
      }
      for (const [field, bucket] of [
        ['weapon.category', cur.categories],
        ['weapon.nation', cur.nations],
      ] as const) {
        const f = w.facts.find((x) => x.field === field);
        if (typeof f?.value === 'string' && !bucket.includes(f.value)) bucket.push(f.value);
      }

      if (ownerKind === 'class') {
        if (!cur.classIds.includes(ownerId)) cur.classIds.push(ownerId);
      } else if (!cur.shipIds.includes(ownerId)) {
        cur.shipIds.push(ownerId);
      }

      idx.set(w.id, cur);
    }
  }

  for (const c of loadClasses()) {
    add(c.id, c.name.zh, c.name.en, 'class', extractEntities(c.facts, 'class').weapons);
  }
  const allShips = loadShips();
  for (const s of allShips) {
    // 只采集单舰文件自身显式声明（origin === 'ship'）的武器实体；
    // 绝不调 getShipEntities(s, cls)，否则每艘继承舰级武器的单舰都会重复入表。
    const own = extractEntities(s.facts, 'ship').weapons;
    if (own.length > 0) add(s.id, s.name.zh, s.name.en, 'ship', own);
  }

  const shipsByClass = new Map<string, string[]>();
  const classByShip = new Map<string, string>();
  for (const s of allShips) {
    if (s.class) {
      classByShip.set(s.id, s.class);
      const arr = shipsByClass.get(s.class) ?? [];
      arr.push(s.id);
      shipsByClass.set(s.class, arr);
    }
  }
  for (const w of idx.values()) {
    const fCls = new Set<string>(w.classIds);
    const fShips = new Set<string>(w.shipIds);
    for (const cid of w.classIds) {
      for (const sid of shipsByClass.get(cid) ?? []) fShips.add(sid);
    }
    for (const sid of w.shipIds) {
      const cid = classByShip.get(sid);
      fCls.add(cid ?? `ship:${sid}`);
    }
    w.fittedClassIds = [...fCls];
    w.fittedShipIds = [...fShips];
  }

  if (!IS_DEV) cache.weaponIdx = idx;
  return idx;
}

export function getWeapon(id: string): WeaponSummary | undefined {
  return getWeaponIndex().get(id);
}

// ------------------------------------------------------------------ 图片

function loadImages(): ImageRec[] {
  if (!IS_DEV && cache.imgs) return cache.imgs;
  const r = readYaml<ImageRegFile>('images.yaml');
  const imgBase = getImgBase();
  const rawList = r?.images ?? [];
  const list = imgBase
    ? rawList.map((i) =>
        i.file && i.file.startsWith('/img/')
          ? { ...i, file: `${imgBase}${i.file}` }
          : i,
      )
    : rawList;
  if (!IS_DEV) {
    cache.imgs = list;
    cache.imageById = new Map(list.map((i) => [i.id, i]));
    const bySub = new Map<string, ImageRec[]>();
    for (const i of list) {
      const arr = bySub.get(i.subject) ?? [];
      arr.push(i);
      bySub.set(i.subject, arr);
    }
    cache.imagesBySubject = bySub;
  }
  return list;
}

export function getImages(): ImageRec[] {
  return [...loadImages()];
}

/** 按 subject 取图，如 'ship:bismarck'。 */
export function getImagesFor(subject: string): ImageRec[] {
  if (!IS_DEV) {
    if (!cache.imagesBySubject) loadImages();
    return [...(cache.imagesBySubject!.get(subject) ?? [])];
  }
  return loadImages().filter((i) => i.subject === subject);
}

/** 按 id 精确取一张图。
 *  首页大图这类「就是要这一张」的场景用它——比 subject + primary 更直接，
 *  也不会因为以后给该舰加了新图、primary 标记变化而悄悄换掉首页。 */
export function getImage(id: string): ImageRec | undefined {
  if (!IS_DEV) {
    if (!cache.imageById) loadImages();
    return cache.imageById!.get(id);
  }
  return loadImages().find((i) => i.id === id);
}

/** 某对象的主图。
 *  优先取标了 primary: true 的（人对"哪张最适合当门面"的判断）；
 *  没有标记时退化为：A 档优先，其次第一条。
 *  不按授权档排序选主图——合法授权不等于好看，很多时候 B 档的实照比 A 档的模型照更像这个舰。
 */
export function primaryImage(subject: string): ImageRec | undefined {
  const list = getImagesFor(subject);
  const flagged = list.find((i) => i.primary && i.file);
  if (flagged) return flagged;
  return list.find((i) => i.license_tier === 'A' && i.file) ?? list.find((i) => i.file) ?? list[0];
}

/** 图注用：作者 + 授权 + 收藏机构，缺项自动省略。
 *  credit 字段在 Commons 上常是一整段法律声明（Bundesarchiv 那句有 200 多字符），
 *  直接铺在图注里会盖掉三条街的版面，所以压成「首个句号之前」再加省略号。
 */
function translateCreditToEn(text: string): string {
  return text
    .replace(/（修复：([^）]+)）/g, ' (restored by $1)')
    .replace(/\(修复：([^)]+)\)/g, ' (restored by $1)')
    .replace(/修复：/g, 'Restored by ')
    .replace(/维基共享资源（Wikimedia Commons）/g, 'Wikimedia Commons')
    .replace(/维基共享资源/g, 'Wikimedia Commons')
    .replace(/美国国家档案馆（NARA）/g, 'U.S. National Archives (NARA)')
    .replace(/美国国家档案馆/g, 'U.S. National Archives (NARA)')
    .replace(/维多利亚州立图书馆/g, 'State Library Victoria')
    .replace(/英国帝国战争博物馆（IWM）/g, 'Imperial War Museums (IWM)')
    .replace(/帝国战争博物馆/g, 'Imperial War Museums (IWM)')
    .replace(/英国国家海事博物馆/g, 'National Maritime Museum (UK)')
    .replace(/美国海军历史与遗产司令部（NHHC）/g, 'Naval History and Heritage Command (NHHC)')
    .replace(/美国海军历史与遗产司令部/g, 'Naval History and Heritage Command (NHHC)')
    .replace(/德国联邦档案馆（Bundesarchiv）/g, 'Bundesarchiv')
    .replace(/德国联邦档案馆/g, 'Bundesarchiv')
    .replace(/日本防卫研究所/g, 'National Institute for Defense Studies')
    .replace(/吴市海事历史科学馆/g, 'Yamato Museum (Kure)')
    .replace(/(\S+)\s*系列/g, '$1 series')
    .replace(/公有领域/g, 'Public domain')
    .replace(/作者不详|佚名/g, 'Unknown author');
}

export function imageCredit(img: ImageRec, lang: Lang = 'zh'): string {
  const bits: string[] = [];
  const norm = (s: string) => (lang === 'en' ? translateCreditToEn(s) : s);
  if (img.author) bits.push(norm(stripHtml(img.author)));
  if (img.license_raw) bits.push(norm(stripHtml(img.license_raw)));
  else if (img.license) bits.push(img.license.toUpperCase());
  const credit = shorten(img.credit);
  if (credit && credit !== img.author) bits.push(norm(credit));
  return bits.join(' · ');
}

/**
 * 去掉 Commons extmetadata 里夹带的 HTML。
 *
 * `Artist` 字段本来就是 HTML 片段（`<div class="fn value"><span
 * style="display:none">Unknown author</span>Unknown author</div>`），
 * 直接渲染就会在页面上打出这串标签。
 * 这里剥标签 + 解实体 + 去重复（Commons 常把同一名字放两份：
 * 一份给屏幕阅读器、一份给显示）。
 */
export function stripHtml(s: string | undefined): string {
  if (!s) return '';
  let t = s
    .replace(/<[^>]*>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  // 「Unknown author Unknown author」→「Unknown author」
  const half = Math.floor(t.length / 2);
  if (t.length % 2 === 1 && t.slice(0, half) === t.slice(half + 1)) {
    t = t.slice(0, half);
  } else if (t.length % 2 === 0 && t.slice(0, half) === t.slice(half)) {
    t = t.slice(0, half);
  }
  return t;
}

/** 机构署名压缩：超过 52 字符就截到第一个句号 / 分号，再不行硬截。 */
export function shorten(s: string | undefined, max = 52): string {
  if (!s) return '';
  const t = s.replace(/\s+/g, ' ').trim();
  if (t.length <= max) return t;
  const cut = t.slice(0, max);
  const stop = Math.max(cut.lastIndexOf('.'), cut.lastIndexOf(';'), cut.lastIndexOf(','));
  return (stop > max * 0.5 ? cut.slice(0, stop) : cut).replace(/[\s,;.]+$/, '') + '…';
}

// ---------------------------------------------------- 切片说明：首句 / 全文

/**
 * 切片说明文字（全文用）。**去掉 markdown 标记，并把空白摊平**。
 *
 * 为什么去掉 markdown（2026-11-29）：本站正文渲染的是纯文本 + 段落，
 * 不解析 markdown。`data/slices/*.yaml` 里有 172 片写了 `**强调**`，
 * 页面上会原样显示成四个星号。同一个坑 2026-11-22 在 articles 那边踩过，
 * 见 work/strip_markdown_bold.py。
 *
 * 为什么摊平换行：这些 note 是用 YAML `>-` 块标量写的。折叠规则会让
 * **缩进更深的续行保留成真换行**（普通折行才变空格），于是同一段话里
 * 「空袭吴港，」和「   **直击 3 发…」之间是一个 \n。直接 pre-wrap 渲染
 * 会出现一堆断在半句的怪行。摊平之后是连续文本，段落感靠标点维持，
 * 反正这些 note 本来就是「一段话」而不是 markdown 章节。
 */
export function sliceNoteText(note?: string): string {
  if (!note) return '';
  return note
    .replace(/\*\*/g, '')
    .replace(/`/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/** 只去 markdown 标记，保留段落（`\n\n`）与段内换行。首句抽取用。 */
function sliceNoteRaw(note?: string): string {
  if (!note) return '';
  return note.replace(/\*\*/g, '').replace(/`/g, '');
}

/** 句末符。分号单独一档，见 sliceNoteLead()。 */
const NOTE_HARD_STOP = new Set(['。', '！', '？']);
const NOTE_SOFT_STOP = new Set(['；']);
/** 首句最少留这么多字才允许断 —— 低于它就继续往右扫下一句。 */
const LEAD_MIN = 24;
/** 首句的软上限（排版用）。句号类收口可以超到这里，最多到 LEAD_HARD_MAX。 */
const LEAD_MAX = 90;
/**
 * 硬上限。为什么要允许超软上限：本站的「建造期」那类 note 常写成
 * 「1935-11-16 订购；1936-07-01 开工；承造 Blohm & Voss…；1939-02-14 下水。」
 * 一整句用分号列举，句号在 130 字之后。按 90 字硬截会切出
 * 「1933-08-03 订购；1934-07-16 开工；」这种残句 —— 信息量还不如不给。
 */
const LEAD_HARD_MAX = 170;

/**
 * 切片说明的「首句」，显示在配图下方；全文收进折叠面板。
 *
 * 为什么不能整段都铺出来：372 片切片的 note 中位 241 字、最长 1,161 字。
 * 也不能只留首句不给全文：这些 note 里放的是「为什么这么判」的辨析，
 * 藏掉就等于把项目的可追溯性藏掉了。
 *
 * 规则（用 work/_preview_slice_lead.py 把 372 条全跑过三轮才定下来）：
 *   1. 先按 sliceNoteText() 清洗
 *   2. 只取第一段（`\n\n` 之前），段内换行按空格摊平
 *   3. **先找句号类（。！？）**，找不到才退回分号
 *      —— 第一版把分号也当句末符，俾斯麦 S00 被切成「1935-11-16 订购；」。
 *      中文数据里分号是列举分隔符，不是句子终点。
 *   4. 长度不足 LEAD_MIN 就继续往右扫：iowa P2 的 note 开头是
 *      「1943-02-22 服役。」（12 字），单独拿出来等于什么都没说。
 *   5. 段落/全文就到 LEAD_MAX 以内，直接整段返回
 *   6. 都没有，退到最后一个逗号/破折号/空格处收口并加省略号
 */
export function sliceNoteLead(note?: string, lang: Lang = 'zh'): string {
  const text = sliceNoteRaw(note).trim();
  if (!text) return '';
  if (lang === 'en') return sliceNoteLeadForLang(text, 'en');

  const firstPara = text.split(/\n\s*\n/)[0] ?? '';
  const flat = firstPara.replace(/\s+/g, ' ').trim();
  if (!flat) return '';
  if (flat.length <= LEAD_MIN) return flat;

  /** 在某集合里找第一个合格的收口位置；scanTo 可放宽到硬上限。 */
  const findStop = (set: Set<string>, scanTo: number): number => {
    const n = Math.min(flat.length, scanTo);
    for (let i = 0; i < n; i++) {
      if (set.has(flat[i]!) && i + 1 >= LEAD_MIN) return i + 1;
    }
    return -1;
  };

  const hard = findStop(NOTE_HARD_STOP, LEAD_HARD_MAX);
  // 句号收口也要守硬上限：有的 note 一整段只有一个句号在 300 字之后，
  // 那种「首句」比全文还难读，宁可退到下面的软截。
  if (hard > 0 && hard <= LEAD_HARD_MAX) return flat.slice(0, hard);

  // 全文都没有合适的句号类：才有可能拿分号收口。取**最后一个**分号，
  // 且必须同时满足「够长」与「没超硬上限」——
  // 例句：musashi P5 全文只有分号，最后一个在 312 字处，
  // 直接返回就是拿一整段当首句。
  let soft = -1;
  const scanTo = Math.min(flat.length, LEAD_HARD_MAX);
  for (let i = 0; i < scanTo; i++) {
    if (NOTE_SOFT_STOP.has(flat[i]!) && i + 1 >= LEAD_MIN) soft = i + 1;
  }
  if (soft > LEAD_MIN * 1.4 && soft <= LEAD_MAX) return flat.slice(0, soft);

  if (flat.length <= LEAD_MAX) return flat;

  const head = flat.slice(0, LEAD_MAX);
  const cut = Math.max(
    head.lastIndexOf('，'),
    head.lastIndexOf('、'),
    head.lastIndexOf('—'),
    head.lastIndexOf(' '),
  );
  const body = cut > LEAD_MAX * 0.5 ? head.slice(0, cut) : head;
  return body.replace(/[，,、\s—]+$/, '') + '…';
}


// ---------------------------------------------------- 切片配图（时间条用）

/**
 * 每一条状态切片配一张图。
 *
 * 不靠手工给 30 多个切片逐一配图——那样每加一艘船就要重配一遍，而且
 * 只要有人补了一张更贴切的照片，切片还是挂老图。这里改成按时间窗自动匹配：
 *
 *   1. 切片里显式写了 image: 就用它（人工意见永远优先）；
 *   2. 否则在 ship:<id> 的图里找 date 落在 [from, to] 内的；
 *   3. 同窗口多张时，优先 primary → A 档 → 日期最接近切片中点的；
 *   4. 一个都没有就返回 undefined，页面显示「该时期无影像」，不拿邻期的图顶。
 *
 * 标签日期只到年（"1941"）或到月（"1941-05"）时按区间处理，
 * 不能当字符串比大小——"1941" 在字典序上小于 "1941-05"，直接比会把全年的图判掉。
 */
export interface SliceImage {
  slice: Slice;
  image?: ImageRec;
  /** 自动匹配时用的匹配方式，便于页面说明「这张是按年份对上的」。 */
  how: 'explicit' | 'in_range' | 'nearest' | 'none';
}

/** 把 "1941" / "1941-05" / "1941-05-24" / "1941-1944" 展开成 [起, 止] 两个可比较的日期数。 */
function dateSpan(s?: string): [number, number] | null {
  if (!s) return null;
  const str = String(s).trim();

  // 明文区间 "1941-1944"。
  //
  // 为什么单列一条（2026-12-04 补）：`audit_data.py` 第 6 节早先就写了
  // 「1941-1944 区间，dateSpan 支持」，据此放行；但 dateSpan 只认到月份的
  // 正则根本吃不下四位年份，返回 null，于是 `data/images.yaml` 里 51 条
  // 区间日期（其中 19 条是 ship: 的整舰构图）**永远匹配不上切片**，
  // 而所有校验都报绿。这是 §3.12 同一类静默失效，所以两端必须对齐：
  // 要么审计不放行，要么这里真的支持。选后者 —— 区间是来源原话，不该被丢。
  const rng = str.match(/^(\d{4})-(\d{4})$/);
  if (rng) {
    const y1 = Number(rng[1]);
    const y2 = Number(rng[2]);
    if (y2 < y1) return null;
    return [dayNum(`${y1}-01-01`), dayNum(`${y2}-12-31`)];
  }

  const m = str.match(/^(\d{4})(?:-(\d{1,2}))?(?:-(\d{1,2}))?$/);
  if (!m) return null;
  const y = Number(m[1]);
  const mo = m[2] ? Number(m[2]) : null;
  const d = m[3] ? Number(m[3]) : null;
  const pad = (n: number) => String(n).padStart(2, '0');
  if (d !== null) {
    const one = dayNum(`${y}-${pad(mo!)}-${pad(d)}`);
    return [one, one];
  }
  if (mo !== null) {
    const first = dayNum(`${y}-${pad(mo)}-01`);
    const lastDay = new Date(Date.UTC(y, mo, 0)).getUTCDate();
    return [first, dayNum(`${y}-${pad(mo)}-${pad(lastDay)}`)];
  }
  return [dayNum(`${y}-01-01`), dayNum(`${y}-12-31`)];
}

function dayNum(s: string): number {
  const p = s.split('-').map(Number);
  return Date.UTC(p[0]!, (p[1] ?? 1) - 1, p[2] ?? 1) / 86400000;
}

/** 区间是否有交集（切片与图片标签都可能是年 / 月 / 日精度）。 */
function spanOverlap(a: [number, number], b: [number, number]): boolean {
  return a[0] <= b[1] && b[0] <= a[1];
}

/** 区间距离：0 表示相交，否则是相隔天数。 */
function spanGap(a: [number, number], b: [number, number]): number {
  if (spanOverlap(a, b)) return 0;
  return a[1] < b[0] ? b[0] - a[1] : a[0] - b[1];
}

/**
 * 切片缩略图的构图分类。
 *
 * 为什么需要这个（2026-11-22 用户反馈）：
 * 时间轴每片只有 74px 高，object-fit: cover 会居中裁一条横带。
 * 挂一张「炮塔特写」或「雷达天线」进去，裁完只剩一块钢板；
 * 挂一张「飞行甲板作业」进去，看到的是甲板和飞机，不是这艘舰。
 *
 * 用户的话：「时间轴上最好放的是战舰的全景图或侧舷图，放武器照片
 * 或太小的局部图没有太多意义」。
 *
 * 所以切片配图必须优先整舰构图。这里把「什么算整舰」写死一份，
 * 不依赖 part/view 的字面值 —— 那两列是登记时逐条判断的，
 * 有 None、有 other、有各种拼写。
 */
const WHOLE_SHIP_PARTS = new Set([
  'hull_side', 'hull', 'whole', 'full_ship', 'full', 'overall',
  'action', 'deck', 'flight_deck', 'bow', 'stern', 'other',
  'launch', 'damage', 'battle_damage', 'wreck',
]);
const LOCAL_PARTS = new Set([
  'turret', 'superstructure', 'bridge', 'propeller', 'catapult',
  'aircraft_handling', 'weapon', 'radar',
  'detail', 'aa', 'aa_gun', 'crew', 'interior', 'main_battery',
  'torpedo', 'mount', 'torpedo_tube', 'armament', 'deck_detail',
  'hull_bottom', 'aviation', 'deck_plan',
]);

const IMAGE_KINDS = new Set<ImageKind>(['plan', 'profile', 'detail', 'action']);
const PLAN_PARTS = new Set([
  'plan', 'plans', 'drawing', 'blueprint',
  'line_drawing', 'profile_drawing', 'general_plan', 'schematic',
]);
const PLAN_VIEWS = new Set([
  'plan', 'plans', 'drawing', 'blueprint',
  'line_drawing', 'schematic', 'elevation',
]);
const ACTION_PARTS = new Set(['action', 'launch', 'damage', 'battle_damage', 'wreck']);
const ACTION_VIEWS = new Set(['combat', 'ceremony', 'launch', 'drydock']);
const PLAN_ZH_RE = /线图|总图|图纸|蓝图|三视图|侧视线图|剖面图|布置图|设计图|识别图|立面图/;
const PLAN_EN_RE =
  /\b(general\s+plans?|booklet\s+of\s+general\s+plans?|line\s+drawings?|deck\s+plans?|profile\s+drawings?|ship\s+plans?|blueprints?|schematics?|orthographic|inboard\s+profile|outboard\s+profile|recognition\s+drawings?)\b/i;
const PLAN_ID_RE = /(?:^|-)plans?$/i;

/**
 * 统一解析图片分类（线图图纸 / 侧舷全舰 / 舰桥武备细节 / 建造服役与海战）。
 * 优先使用台账显式 kind；缺省时按既有 part/view/title/id 零破坏推断。
 */
export function resolveImageKind(im: ImageRec): ImageKind {
  if (im.kind && IMAGE_KINDS.has(im.kind)) return im.kind;
  const part = String(im.part ?? '').toLowerCase();
  const view = String(im.view ?? '').toLowerCase();
  const titleZh = String(im.title?.zh ?? '');
  const titleEn = String(im.title?.en ?? '');
  const id = String(im.id ?? '');
  if (
    PLAN_PARTS.has(part) ||
    PLAN_VIEWS.has(view) ||
    PLAN_ZH_RE.test(titleZh) ||
    PLAN_EN_RE.test(titleEn) ||
    PLAN_ID_RE.test(id)
  ) {
    return 'plan';
  }
  if (view === 'detail' || LOCAL_PARTS.has(part)) return 'detail';
  if (ACTION_PARTS.has(part) || ACTION_VIEWS.has(view)) return 'action';
  return 'profile';
}

/** 这张图能不能体现「整艘舰的外形」。 */
function isWholeShipShot(im: ImageRec): boolean {
  // 显式或推断为线图/图纸的一律不占服役时间轴的历史实拍切片
  if (im.kind === 'plan' || resolveImageKind(im) === 'plan') return false;
  const part = String(im.part ?? '');
  const view = String(im.view ?? '');
  // detail 一律视为局部：它表达的正是「只拍了某个部件」
  if (view === 'detail') return false;
  if (LOCAL_PARTS.has(part)) return false;
  if (view === 'deck') return true; // 俯视甲板仍能看出整舰轮廓
  return WHOLE_SHIP_PARTS.has(part) || part === '' || part === 'undefined';
}

export function sliceImages(shipId: string, slices: Slice[]): SliceImage[] {
  const all = getImagesFor(`ship:${shipId}`).filter((i) => i.file);
  const byId = new Map(all.map((i) => [i.id, i]));

  // 切片配图只在「整舰构图」里挑。手工指定的 slice.image 不受此限 ——
  // 那是作者刻意选的具体某张，可能就是要那个细节。
  const imgs = all.filter(isWholeShipShot);

  /**
   * 已分配给前几个切片的图，用于尽量让相邻切片不撞图。
   *
   * 为什么需要（2026-11-22 发现）：俾斯麦 S2 / S3 / S5 三片都挂了同一张
   * 「英军侦察机航拍」—— 因为那张图日期覆盖范围宽、又是 primary。
   * 时间轴上连续三格是同一张图，读者以为图没加载出来。
   *
   * 规则不是禁止重复（图池小的舰做不到），而是**优先选没用过的**：
   * 用过的只在没有别的可选时才回退。
   */
  const used = new Set<string>();

  return slices.map((slice) => {
    if (slice.image) {
      const hit = byId.get(slice.image);
      if (hit) {
        used.add(hit.id);
        return { slice, image: hit, how: 'explicit' as const };
      }
      // 手工填了 id 但图不在本舰名下：不悄悄忽略，退到自动并把 how 标成 none，
      // 页面会因此显示「该时期无影像」，比挂错图好查。
    }

    const span = dateSpan(slice.from);
    if (span) {
      const toSpan = dateSpan(slice.to);
      // 末尾切片没有 to（「至今」）时，窗口上界必须放到无穷远。
      //
      // 为什么（2026-12-04 修）：原来写的是 `toSpan ? toSpan[1] : span[1]`，
      // 而 span 是**单个日期**展开的 [d, d]，于是「1990-10-27 至今」这一片的
      // 窗口退化成 1990-10-27 那一天 —— 之后任何照片都落不进窗内，
      // 也过不了 nearest 的 365 天容差，那一片就永远空着。
      // 衣阿华 P7（1990-10-27）与密苏里 P7（1992-04-01）都是这么空掉的，
      // 而这两舰在 1990 年代的照片其实是有的。
      // 这不是「缺图」，是窗口算错，属于 §3.11 同一类静默失效。
      const win: [number, number] = [
        span[0],
        toSpan ? toSpan[1] : dayNum('9999-12-31'),
      ];

      // 先找相交的
      const inRange = imgs
        .map((im) => ({ im, sp: dateSpan(im.date) }))
        .filter((x): x is { im: ImageRec; sp: [number, number] } => Boolean(x.sp) && spanOverlap(win, x.sp!));

      if (inRange.length > 0) {
        // 同窗口内挑：primary 优先，其次 A 档，再其次与切片起点最近的
        const mid = win[0];
        inRange.sort((a, b) => {
          const pa = a.im.primary ? 0 : 1;
          const pb = b.im.primary ? 0 : 1;
          if (pa !== pb) return pa - pb;
          const ta = a.im.license_tier === 'A' ? 0 : 1;
          const tb = b.im.license_tier === 'A' ? 0 : 1;
          if (ta !== tb) return ta - tb;
          return Math.abs(a.sp[0] - mid) - Math.abs(b.sp[0] - mid);
        });
        // 优先挑本舰还没用过的
        const fresh = inRange.find((x) => !used.has(x.im.id));
        const pick = fresh ?? inRange[0]!;
        used.add(pick.im.id);
        return { slice, image: pick.im, how: 'in_range' as const };
      }

      // 没有相交的：找时间上最近的一张。
      //
      // 容差分两档，按图片日期的精度决定 —— 这是 2026-11-22 的修正：
      //
      //  - 图片只有年份（date: 1942）：按「同一年内」接受，即切片窗口与该年
      //    有交集就可用。理由：早期舰照的原始档案往往只标到年，甚至只有
      //    一个「1930s」。严格按天数算，加贺 1928-1935 那几片永远无图，
      //    因为那年代的照片没有精确日期。
      //
      //  - 图片有月或日（date: 1942-06-04）：仍要求 365 天内。
      //    这条保留是因为它防的是真实错误：KGV 的 1942 那一片曾经挂上
      //    1945-08 的日本投降照——那两天的舰上多了一整套雷达和防空平台，
      //    外形差得远。宁可显示「该时期无影像」，也不要让模型制作者
      //    照着一张不属于这个时期的照片去改模型。
      const cand = imgs
        .map((im) => ({ im, sp: dateSpan(im.date) }))
        .filter((x): x is { im: ImageRec; sp: [number, number] } => Boolean(x.sp))
        .map((x) => ({ ...x, gap: spanGap(win, x.sp) }))
        .filter((x) => {
          if (x.gap <= 365) return true;
          const precision = String(x.im.date ?? '').trim().length;
          if (precision === 4) {
            const yearOfDay = (d: number) =>
              d >= 2932896 ? 9999 : new Date(d * 86400000).getUTCFullYear();
            const imgYear = yearOfDay(x.sp[0]);
            const wFrom = yearOfDay(win[0]);
            const wTo = yearOfDay(win[1]);
            return imgYear >= wFrom && imgYear <= wTo;
          }
          return false;
        })
        .sort((a, b) => a.gap - b.gap);
      if (cand.length > 0) {
        const fresh = cand.find((x) => !used.has(x.im.id));
        const pick = fresh ?? cand[0]!;
        used.add(pick.im.id);
        return { slice, image: pick.im, how: 'nearest' as const };
      }
    }

    return { slice, how: 'none' as const };
  });
}


// ------------------------------------------------------------------ 正文

function loadArticlesMap(): Map<string, ArticleFile> {
  if (!IS_DEV && cache.arts) return cache.arts;
  const map = new Map<string, ArticleFile>();
  for (const d of readDir<ArticleFile>('articles')) {
    if (d?.ship) map.set(d.ship, d);
  }
  if (!IS_DEV) cache.arts = map;
  return map;
}

export function getArticles(): ArticleFile[] {
  return [...loadArticlesMap().values()];
}

export function getArticle(shipId: string): ArticleFile | undefined {
  return loadArticlesMap().get(shipId);
}

// ------------------------------------------------------------ 武器正文

function loadWeaponArticlesMap(): Map<string, WeaponArticleFile> {
  if (!IS_DEV && cache.wepArts) return cache.wepArts;
  const map = new Map<string, WeaponArticleFile>();
  for (const d of readDir<WeaponArticleFile>('weapon-articles')) {
    if (d?.weapon) map.set(d.weapon, d);
  }
  if (!IS_DEV) cache.wepArts = map;
  return map;
}

export function getWeaponArticles(): WeaponArticleFile[] {
  return [...loadWeaponArticlesMap().values()];
}

export function getWeaponArticle(weaponId: string): WeaponArticleFile | undefined {
  return loadWeaponArticlesMap().get(weaponId);
}


// ------------------------------------------------------------------ 分类
//
// 分类是三层：主维度（时代 / 国家 / 舰种）→ 舰种子层 → 舰级 → 单舰。
// 之所以先定时代而不是舰种：按历史时间顺序排列（一战 → 战间期 → 二战 → 冷战 → 现代），
// 这样「一战/二战/冷战里有哪些战列舰」一目了然，也符合读者的浏览直觉。
// 舰种仍然保留为第二层和独立入口。
//
// 每个主维度的分组都带一个 sub 子层（舰种），这样一屏能直接看出
// 「二战 → 战列舰 → 俾斯麦级 → 俾斯麦」的完整路径。

export type TreeMode = 'era' | 'nation' | 'type';

/** 主维度的显示顺序与标签。未列进这里的一律排到末尾。 */
const ERA_ORDER = ['ww1', 'interwar', 'ww2', 'cold_war', 'modern'];
const TYPE_ORDER = [
  'battleship',
  'battlecruiser',
  'aircraft_carrier',
  'light_carrier',
  'escort_carrier',
  'seaplane_carrier',
  'helicopter_cruiser',
  'amphibious_assault',
  'guided_missile_cruiser',
  'heavy_cruiser',
  'light_cruiser',
  'armored_cruiser',
  'protected_cruiser',
  'guided_missile_destroyer',
  'destroyer_leader',
  'destroyer',
  'destroyer_escort',
  'torpedo_boat',
  'missile_boat',
  'guided_missile_frigate',
  'frigate',
  'corvette',
  'ballistic_missile_submarine',
  'nuclear_attack_submarine',
  'submarine',
  'monitor',
  'coastal_defence_ship',
  'minelayer',
  'auxiliary',
  'other',
];
export const NATION_ORDER = [
  'germany',
  'united_kingdom',
  'united_states',
  'japan',
  'italy',
  'france',
  'soviet_union',
  'austria_hungary',
  'russian_empire',
  'australia',
  'netherlands',
  'poland',
  'canada',
  'new_zealand',
  'norway',
  'romania',
  'greece',
  'finland',
  'sweden',
  'spain',
  'china',
  'brazil',
  'argentina',
  'chile',
  'turkey',
  'thailand',
  'yugoslavia',
  'denmark',
  'india',
  'portugal',
  'iran',
  'pakistan',
  'israel',
  'egypt',
  'syria',
  'vietnam',
  'libya',
  'south_korea',
  'north_korea',
  'iraq',
  'russia',
  'georgia',
  'singapore',
  'indonesia',
  'malaysia',
  'saudi_arabia',
  'algeria',
  'other',
];

const MODE_ORDER: Record<TreeMode, string[]> = {
  era: ERA_ORDER,
  type: TYPE_ORDER,
  nation: NATION_ORDER,
};

/** 主维度对应的字段；秩序表里没有的取值 = 未分类。 */
const MODE_FIELD: Record<TreeMode, string> = {
  era: 'identity.era',
  type: 'identity.ship_type',
  nation: 'identity.nation',
};

/**
 * 服役年份 → 时代。舰艇数据里没写 identity.era 时用它兜底。
 * 边界取「服役期落在哪个战争/年代」，不是设计年份：
 * 一艘 1943 年服役、跑到 1980 年的舰算二战，因为它的服役身份是二战舰。
 */
export function eraFromYear(year: number): string | undefined {
  if (!Number.isFinite(year)) return undefined;
  if (year <= 1918) return 'ww1';
  if (year <= 1938) return 'interwar';
  if (year <= 1945) return 'ww2';
  if (year <= 1991) return 'cold_war';
  return 'modern';
}

export interface TreeClass {
  id: string;
  name: BiText;
  /** 第二层（一般是舰种）的标签，卡片左侧 kicker 用 */
  kicker?: string;
  /** 主维度中该舰级的另一个身份，例如按国家看时的舰种 / 按舰种看时的国家 */
  sub?: string;
  subLabel?: string;
  ships: { id: string; name: BiText }[];
}

export interface TreeSub {
  key: string;
  label: string;
  count: number;
  classes: TreeClass[];
}

export interface TreeGroup {
  key: string;
  label: string;
  count: number;
  subs: TreeSub[];
  /** 没有归入任何舰级的单舰 */
  loose: { id: string; name: BiText }[];
}

const WW2_START_MS = Date.UTC(1939, 8, 1);
const WW2_END_MS = Date.UTC(1945, 8, 2);

function parseDateBoundMs(d: string | undefined, edge: 'start' | 'end'): number {
  const s = d ? normDate(d) : undefined;
  if (!s) return edge === 'start' ? Date.UTC(1800, 0, 1) : Date.UTC(2100, 0, 1);
  const parts = s.split('-').map(Number);
  const y = parts[0];
  if (!Number.isFinite(y)) return edge === 'start' ? Date.UTC(1800, 0, 1) : Date.UTC(2100, 0, 1);
  const m = parts[1] ?? (edge === 'start' ? 1 : 12);
  const day = parts[2] ?? (edge === 'start' ? 1 : 28);
  return Date.UTC(y, m - 1, day);
}

function ww2OverlapDays(from?: string, to?: string): number {
  const s = Math.max(parseDateBoundMs(from, 'start'), WW2_START_MS);
  const e = Math.min(parseDateBoundMs(to, 'end'), WW2_END_MS);
  return e >= s ? (e - s) / 86_400_000 + 1 : 0;
}

/** 取某舰某字段的主值（单舰优先，其次舰级）。 */
export function primaryValue(shipId: string, field: string): string | undefined {
  const ship = getShip(shipId);
  if (!ship) return undefined;
  const cls = ship.class ? getClass(ship.class) : undefined;
  const shipFacts = (ship.facts ?? []).filter((f) => f.field === field);
  const clsFacts = (cls?.facts ?? []).filter((f) => f.field === field);
  const raw = shipFacts.length > 0 ? shipFacts : clsFacts;
  if (raw.length === 0) return undefined;
  const origin = shipFacts.length > 0 ? 'ship' : 'class';
  let items = raw.map((f) => toResolved(f, origin));
  if (
    field === 'identity.nation' &&
    items.length > 1 &&
    new Set(items.map((f) => String(f.value))).size > 1
  ) {
    const scored = items.map((f) => ({ f, ov: ww2OverlapDays(f.from, f.to) }));
    const maxOv = Math.max(...scored.map((x) => x.ov));
    if (maxOv > 0) {
      items = scored.filter((x) => x.ov === maxOv).map((x) => x.f);
    }
  }
  const best = pickPrimary(items, deps);
  if (!best) return undefined;
  return typeof best.value === 'string' ? best.value : String(best.value);
}

/** 舰级取主值（只查舰级自身 facts）。 */
function classPrimaryValue(cls: ClassFile, field: string): string | undefined {
  const raw = (cls.facts ?? []).filter((f) => f.field === field && !f.about);
  if (raw.length === 0) return undefined;
  const items = raw.map((f) => toResolved(f, 'class'));
  const best = pickPrimary(items, deps);
  if (!best) return undefined;
  return typeof best.value === 'string' ? best.value : String(best.value);
}

/** 取某舰某维度的值；era 允许从服役年份推。 */
function dimValue(shipId: string, mode: TreeMode): string {
  const direct = primaryValue(shipId, MODE_FIELD[mode]);
  if (direct) return direct;
  if (mode === 'era') {
    const y = primaryValue(shipId, 'construction.commissioned');
    const year = y ? Number(String(y).slice(0, 4)) : NaN;
    const era = eraFromYear(year);
    if (era) return era;
  }
  return '';
}

/** 舰级某维度的值：先看舰级自身，再看成员舰是否全一致；不一致就返回空。 */
function classDimValue(cls: ClassFile, mode: TreeMode, ships: ShipFile[]): string {
  if (mode !== 'era') {
    const own = classPrimaryValue(cls, MODE_FIELD[mode]);
    if (own) return own;
  } else {
    const own = classPrimaryValue(cls, 'identity.era');
    if (own) return own;
  }
  const keys = new Set(
    ships.filter((s) => s.class === cls.id).map((s) => dimValue(s.id, mode)),
  );
  keys.delete('');
  return keys.size === 1 ? [...keys][0] : '';
}

/**
 * 把已收录的舰艇组织成三层树：主维度 → 舰种 → 舰级 → 单舰。
 * 归组优先看舰级自身声明，没有就退回看成员舰是否全一致，
 * 仍不一致归到「未分类」而不是瞎猜。
 */
export function buildTree(mode: TreeMode, lang: Lang = 'zh'): TreeGroup[] {
  const cacheKey = `${mode}:${lang}`;
  if (!IS_DEV && cache.treeByMode.has(cacheKey)) {
    return [...cache.treeByMode.get(cacheKey)!];
  }
  const isEn = lang === 'en';
  const uncat = isEn ? 'Uncategorized' : '未分类';
  const ships = loadShips();
  const classes = loadClasses();
  // 第二层固定用舰种（主维度本身就是舰种时，改用时代）
  const subMode: TreeMode = mode === 'type' ? 'era' : 'type';
  const subLabel = mode === 'type' ? (isEn ? 'Era' : '时代') : isEn ? 'Type' : '舰种';

  const groupOf = new Map<string, string>();
  const subOf = new Map<string, string>();
  for (const c of classes) {
    groupOf.set(c.id, classDimValue(c, mode, ships));
    subOf.set(c.id, classDimValue(c, subMode, ships));
  }

  const buckets = new Map<string, TreeGroup>();
  const subsOf = new Map<string, Map<string, TreeSub>>();

  const ensureGroup = (key: string): TreeGroup => {
    let g = buckets.get(key);
    if (!g) {
      g = { key, label: key ? enumLabel(key, lang) : uncat, count: 0, subs: [], loose: [] };
      buckets.set(key, g);
      subsOf.set(key, new Map());
    }
    return g;
  };
  const ensureSub = (g: TreeGroup, key: string): TreeSub => {
    const m = subsOf.get(g.key)!;
    let s = m.get(key);
    if (!s) {
      s = { key, label: key ? enumLabel(key, lang) : uncat, count: 0, classes: [] };
      m.set(key, s);
      g.subs.push(s);
    }
    return s;
  };

  for (const c of classes) {
    const classMembers = ships.filter((s) => s.class === c.id);
    const otherField = mode === 'nation' ? 'identity.ship_type' : 'identity.nation';
    const otherLabel = mode === 'nation' ? (isEn ? 'Type' : '舰种') : isEn ? 'Nation' : '国家';

    if ((mode === 'nation' || mode === 'era') && classMembers.length > 0) {
      const byKey = new Map<string, ShipFile[]>();
      const fallbackKey = groupOf.get(c.id) ?? '';
      for (const s of classMembers) {
        const k = dimValue(s.id, mode) || fallbackKey;
        const arr = byKey.get(k) ?? [];
        arr.push(s);
        byKey.set(k, arr);
      }
      for (const [k, groupShips] of byKey.entries()) {
        const g = ensureGroup(k);
        const sub = ensureSub(g, subOf.get(c.id) ?? '');
        const members = groupShips.map((s) => ({ id: s.id, name: s.name }));
        let sub2 = classPrimaryValue(c, otherField);
        if (!sub2 && members.length > 0) {
          const keys = new Set(members.map((m) => primaryValue(m.id, otherField) ?? ''));
          keys.delete('');
          if (keys.size === 1) sub2 = [...keys][0];
        }
        sub.classes.push({
          id: c.id,
          name: c.name,
          kicker: subLabel,
          sub: sub2 ? enumLabel(sub2, lang) : undefined,
          subLabel: otherLabel,
          ships: members,
        });
        sub.count += members.length;
        g.count += members.length;
      }
      continue;
    }

    const g = ensureGroup(groupOf.get(c.id) ?? '');
    const sub = ensureSub(g, subOf.get(c.id) ?? '');
    const members = classMembers.map((s) => ({ id: s.id, name: s.name }));

    // 卡片副标题：主维度之外，再给一个身份（按舰种/时代看时给国家，按国家看时给舰种）
    let sub2 = classPrimaryValue(c, otherField);
    if (!sub2 && members.length > 0) {
      const keys = new Set(members.map((m) => primaryValue(m.id, otherField) ?? ''));
      keys.delete('');
      if (keys.size === 1) sub2 = [...keys][0];
    }

    sub.classes.push({
      id: c.id,
      name: c.name,
      kicker: subLabel,
      sub: sub2 ? enumLabel(sub2, lang) : undefined,
      subLabel: otherLabel,
      ships: members,
    });
    sub.count += members.length;
    g.count += members.length;
  }

  for (const s of ships) {
    if (s.class && classes.some((c) => c.id === s.class)) continue;
    const g = ensureGroup(dimValue(s.id, mode));
    g.loose.push({ id: s.id, name: s.name });
    g.count += 1;
  }

  const order = MODE_ORDER[mode];
  const rank = (key: string): number => {
    if (!key) return 9999; // 未分类永远垫底
    const i = order.indexOf(key);
    return i < 0 ? 900 + key.charCodeAt(0) : i;
  };

  const arr = [...buckets.values()].filter((g) => g.count > 0);
  arr.sort((a, b) => rank(a.key) - rank(b.key));
  const subOrder = MODE_ORDER[subMode];
  for (const g of arr) {
    g.subs = g.subs.filter((s) => s.count > 0);
    g.subs.sort((a, b) => {
      // 子层按对应副维度顺序表排，未分类垫底
      const ra = a.key ? subOrder.indexOf(a.key) : 9999;
      const rb = b.key ? subOrder.indexOf(b.key) : 9999;
      const fa = ra < 0 ? 900 : ra;
      const fb = rb < 0 ? 900 : rb;
      return fa - fb || b.count - a.count;
    });
    for (const s of g.subs) {
      s.classes.sort((a, b) => {
        if (b.ships.length !== a.ships.length) return b.ships.length - a.ships.length;
        const na = isEn ? a.name.en || a.name.zh : a.name.zh;
        const nb = isEn ? b.name.en || b.name.zh : b.name.zh;
        return na.localeCompare(nb, lang);
      });
    }
  }
  if (!IS_DEV) cache.treeByMode.set(cacheKey, arr);
  return [...arr];
}

/** 某舰级的成员舰（给舰级页复用）。 */
export function shipsOfClass(classId: string): ShipFile[] {
  if (!IS_DEV) {
    if (!cache.shipsByClass) loadShips();
    return [...(cache.shipsByClass!.get(classId) ?? [])];
  }
  return loadShips().filter((s) => s.class === classId);
}

// ------------------------------------------------------------------ 统计

export function stats(): StatsSnapshot {
  if (!IS_DEV && cache.stats) return { ...cache.stats };
  const ships = loadShips();
  const classes = loadClasses();
  const facts =
    ships.reduce((n, s) => n + (s.facts?.length ?? 0), 0) +
    classes.reduce((n, c) => n + (c.facts?.length ?? 0), 0);
  const res: StatsSnapshot = {
    ships: ships.length,
    classes: classes.length,
    fields: reg().fields.length,
    sources: srcReg().sources.length,
    narratives: loadNarratives().length,
    facts,
  };
  if (!IS_DEV) cache.stats = res;
  return { ...res };
}

// ============================================================== 对比器索引

/**
 * 对比器预生成索引（框架 §3.4）。
 *
 * 「对比器 = 取两艘舰、遍历 compare: true 的字段、各自解析主值、表格渲染。
 *  不需要为每对舰艇写任何定制代码。」—— 索引就是把这句话需要的东西
 * 一次性在构建期算好，塞进页面脚本里。
 *
 * 三个必须写进 payload 的东西，漏一个页面就废：
 *
 *  1. `fields` —— 只有 compare: true **且属于舰体层**的字段。武器/炮位层的
 *     `weapon.bore` 之类不进来（那是另一套实体，另一套索引）。
 *  2. `deps`  —— pickPrimary() 在浏览器里要 tierOf / fetchedOf 两个函数，
 *     而 data.ts 的 deps 是构建期对象、直接闭包 getSources()。
 *     浏览器里没有 fs，不把这两张表序列化过去，主值规则当场退化成
 *     「取第一条」——这跟框架 §3.9 承诺的完全不是一回事。
 *  3. `cells` —— 每舰每字段的**全部时间窗**，不是只有主值。
 *     时间轴要能拖，就必须让浏览器自己按 t 过滤，所以窗口边界和
 *     comparable 标记都得带过去。
 *
 * 体积：实测约 39 KB（note 截断到 160 字符）。整页内联，不开额外请求。
 */
export interface CompareField {
  id: string;
  label: BiText;
  group: string;
  unit: string | null;
  better: 'higher' | 'lower' | 'context' | 'none';
  type: string;
  /** 字段级 note（口径要求、量纲提醒），渲染在行标题的悬浮说明里 */
  note?: string;
}

export interface CompareCell {
  from?: string;
  to?: string;
  /** 已格式化的显示文本（值 + 单位） */
  text: string;
  /** 原始数值，着色排序用；非数值字段为 null */
  num: number | null;
  conf?: string;
  src: string[];
  /** 来源自己承认口径对不上 → 不参与高低判定，也不参与「最值」高亮 */
  incomparable?: boolean;
  /** 这一条是单舰覆盖舰级的值（页面上可标「本舰自有」） */
  own?: boolean;
  /** 同一时间窗内有多个不同值 —— 真分歧，不是时序演进 */
  disputed?: boolean;
  /**
   * 该时间窗内的全部并列说法（含主值本身），只在 disputed 时给。
   * 页面把它做成可展开的「另有 N 说」——点开能看到 42,900 t 这种
   * 落选但保留的说法。只给主值等于把本站最值钱的特性藏起来。
   */
  alts?: { text: string; conf?: string; src: string[]; note?: string }[];
  note?: string;
}

export interface CompareShip {
  id: string;
  name: BiText;
  classId?: string;
  className?: BiText;
  /** 该舰时间轴上可拖动的边界（服役 → 沉没/退役），YYYY-MM-DD */
  span: { from: string; to: string };
  /** 该舰的状态切片，滑块上标代号用 */
  slices: { code: string; title: string; from: string; to?: string }[];
  /** 主图（表头缩略图），没有就是 undefined */
  pic?: { file: string; title: string; credit: string };
}

export interface CompareIndex {
  ships: CompareShip[];
  fields: CompareField[];
  groups: { id: string; label: BiText }[];
  /** 序列化的 PrimaryDeps —— 浏览器侧 pickPrimary 靠这两张表复现主值规则 */
  deps: { tier: Record<string, number>; fetched: Record<string, string> };
  /** cells[shipId][fieldId] = 该字段的全部时间窗（同一窗内多值已合并为主值） */
  cells: Record<string, Record<string, CompareCell[]>>;
  /** 双舰同时在世的交集；空表示没有交集，界面不启用「同步时刻」 */
  overlap?: { from: string; to: string };
}

/** 舰体层字段：applies_to 缺省即 [class, ship]。 */
function isHullField(f: FieldDef): boolean {
  const at = f.applies_to ?? ['class', 'ship'];
  return at.includes('class') || at.includes('ship');
}

/** 只取能上表格的类型：数值 / 整数 / 枚举 / 布尔 / 日期。
 *  string / table / ref 拼成一张表没有意义（装备清单合成一格只会失真）。 */
function isComparableType(t: string): boolean {
  return t === 'number' || t === 'integer' || t === 'enum' || t === 'bool' || t === 'date';
}

export function buildCompareIndex(lang: Lang = 'zh'): CompareIndex {
  const isEn = lang === 'en';
  const groups = getGroups();
  const groupOrder = new Map(groups.map((g, i) => [g.id, i]));

  const fields = getFields()
    .filter((f) => f.compare && isHullField(f) && isComparableType(f.type))
    .sort((a, b) => {
      const ga = groupOrder.get(a.group) ?? 99;
      const gb = groupOrder.get(b.group) ?? 99;
      if (ga !== gb) return ga - gb;
      const la = isEn ? a.label.en || a.label.zh : a.label.zh;
      const lb = isEn ? b.label.en || b.label.zh : b.label.zh;
      return la.localeCompare(lb, lang);
    })
    .map<CompareField>((f) => ({
      id: f.id,
      label: f.label,
      group: f.group,
      unit: f.unit,
      better: f.better,
      type: f.type,
      note: tText(f.note, lang, f.note_en) || undefined,
    }));
  const fieldIds = new Set(fields.map((f) => f.id));

  const ships: CompareShip[] = [];
  const cells: Record<string, Record<string, CompareCell[]>> = {};

  for (const s of getShips()) {
    const cls = s.class ? getClass(s.class) : undefined;
    const view = buildShipView(s.id);
    if (!view) continue;

    // span 用「服役 → 结局」而不是 view.range：range 为了时间轴留了 3 个月余量、
    // 还含建造期。对比器的滑块应该是「这艘船活着的时间」，所以单独算。
    const comm = primaryValue(s.id, 'construction.commissioned');
    const fate = primaryValue(s.id, 'construction.fate_date');
    const span = {
      from: comm ? (normDate(comm) ?? view.range.from) : view.range.from,
      to: fate ? (normDate(fate) ?? view.range.to) : view.range.to,
    };

    const perField: Record<string, CompareCell[]> = {};
    const factsByField = new Map<string, ResolvedFact[]>();
    for (const f of view.facts) {
      if (f.about || !fieldIds.has(f.field)) continue;
      const arr = factsByField.get(f.field) ?? [];
      arr.push(f);
      factsByField.set(f.field, arr);
    }

    for (const fid of fieldIds) {
      const all = factsByField.get(fid);
      if (!all || all.length === 0) continue;

      // 这里**不能**照抄 buildTimelinePayload 的「单舰层出现过就只用单舰层」。
      //
      // 那条规则对「整条生命只看一个主值」是对的，对**按时刻查询**是错的：
      // KGV 的 aviation.aircraft.capacity 在单舰层有一条 1944-07-01 起的 0
      //（拆弹射器后不再载机），但舰级那条「2 架水上飞机」覆盖的是 1940–1944。
      // 若在索引阶段就把舰级值丢掉，拖动滑块回到 1942 年时这一格会变成空，
      // 而实际上那时候是真有 2 架水机的。
      //
      // 正确做法：**全量带过去**，交给浏览器按 t 过滤 —— 也就是 resolve.ts 的
      // candidatesAt()：先按时间窗筛，筛完若单舰层有命中就只用单舰层。
      // 这样「单舰覆盖舰级」的语义在每一个时刻上都成立，而不是整条生命一刀切。
      const byWin = new Map<string, ResolvedFact[]>();
      for (const f of all) {
        const k = `${f.origin}::${f.from ?? ''}~${f.to ?? ''}`;
        const arr = byWin.get(k) ?? [];
        arr.push(f);
        byWin.set(k, arr);
      }

      const out: CompareCell[] = [];
      for (const win of byWin.values()) {
        const primary = pickPrimary(win, deps);
        if (!primary) continue;
        const raw = primary.value;
        const num =
          typeof raw === 'number' && Number.isFinite(raw) ? raw : null;
        // 同一时间窗里出现两个不同值 = 真分歧（框架 §3.2 规则 4）。
        // 注意这跟「命中多条时间窗」完全是两回事：tirpitz 编制 1941→2065、
        // 1943→2608 是时序演进，不是争议；同一窗内 41700 vs 43978 才是争议。
        const distinctVals = new Set(win.map((w) => JSON.stringify(w.value)));
        const disputed = distinctVals.size > 1;
        out.push({
          from: primary.from,
          to: primary.to,
          text: formatFact(primary, lang),
          num,
          conf: primary.confidence,
          src: primary.src,
          incomparable: primary.comparable === false ? true : undefined,
          own: primary.origin === 'ship' ? true : undefined,
          disputed: disputed ? true : undefined,
          alts: disputed
            ? (() => {
                const scored = win.map((w) => ({
                  w,
                  tier: w.src.length ? Math.max(...w.src.map((s) => deps.tierOf(s))) : -1,
                  hasNote: w.note ? 1 : 0,
                  fetched: w.src.map((s) => deps.fetchedOf(s)).sort().pop() ?? '',
                  key: [...w.src].sort().join(','),
                }));
                scored.sort(
                  (a, b) =>
                    b.tier - a.tier ||
                    b.hasNote - a.hasNote ||
                    (a.fetched < b.fetched ? 1 : a.fetched > b.fetched ? -1 : 0) ||
                    a.key.localeCompare(b.key),
                );
                const seen = new Set<string>();
                return scored
                  .map((x) => x.w)
                  .filter((w) => {
                    const t = formatFact(w, lang);
                    if (seen.has(t)) return false;
                    seen.add(t);
                    return true;
                  })
                  .map((w) => ({
                    text: formatFact(w, lang),
                    conf: w.confidence,
                    src: w.src,
                    note: shorten(tText(w.note, lang, w.note_en), 120) || undefined,
                  }));
              })()
            : undefined,
          note: shorten(tText(primary.note, lang, primary.note_en), 160) || undefined,
        });
      }
      if (out.length === 0) continue;
      out.sort((a, b) => dateNum(a.from, 'start') - dateNum(b.from, 'start'));
      perField[fid] = out;
    }

    cells[s.id] = perField;

    const img = primaryImage(`ship:${s.id}`);
    ships.push({
      id: s.id,
      name: s.name,
      classId: s.class,
      className: cls?.name,
      span,
      slices: (view.slices ?? []).map((x) => ({
        code: x.code,
        title: tText({ zh: x.title, en: x.titleEn }, lang),
        from: x.from,
        to: x.to,
      })),
      pic: img?.file
        ? { file: img.file, title: tText(img.title, lang), credit: imageCredit(img, lang) }
        : undefined,
    });
  }

  ships.sort((a, b) => {
    const na = isEn ? a.name.en || a.name.zh : a.name.zh;
    const nb = isEn ? b.name.en || b.name.zh : b.name.zh;
    return na.localeCompare(nb, lang);
  });

  // deps 序列化：只带「真的被某条 fact 引用过」的来源，别把 171 条全搬进页面。
  const usedSrc = new Set<string>();
  for (const perField of Object.values(cells)) {
    for (const arr of Object.values(perField)) {
      for (const c of arr) for (const s of c.src) usedSrc.add(s);
    }
  }
  const tier: Record<string, number> = {};
  const fetched: Record<string, string> = {};
  for (const id of usedSrc) {
    const src = getSource(id);
    tier[id] = TIER_RANK[src?.tier ?? 'E'] ?? 0;
    fetched[id] = src?.fetched ?? '';
  }

  const usedGroups = new Set(fields.map((f) => f.group));
  const groupsOut = groups
    .filter((g) => usedGroups.has(g.id))
    .map((g) => ({ id: g.id, label: g.label }));

  // 双舰交集只在「两艘都有明确服役与结局日期」时才算得准。
  // 这里先给整站范围的交集（全舰同时在世），页面选了具体两艘再按它们算。
  let lo = '0000-00-00';
  let hi = '9999-12-31';
  for (const s of ships) {
    if (s.span.from > lo) lo = s.span.from;
    if (s.span.to < hi) hi = s.span.to;
  }
  const overlap = lo <= hi ? { from: lo, to: hi } : undefined;

  return { ships, fields, groups: groupsOut, deps: { tier, fetched }, cells, overlap };
}

/**
 * 补齐中文舰名「号」后缀：
 * - 裸舰名（如「大和」「雪风」）补成「大和号」「雪风号」；
 * - 已含「号」的完整称谓（如「企业号」「U-995 号（拉博博物馆艇）」「大黄蜂号（CV-12）」「T21 号鱼雷艇」「彗星号辅助巡洋舰」）
 *   或已以「舰 / 艇 / 丸 / 括号」结尾的称谓原样返回，避免拼出「…）号」「…艇号」。
 */
export function formatShipNameZh(zh: string): string {
  if (zh.includes('号') || /[舰艇丸）)]$/.test(zh)) return zh;
  return `${zh}号`;
}
