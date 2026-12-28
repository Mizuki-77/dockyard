// ============================================================================
// 战役动画推演数据层（构建期加载 + 标准化为浏览器零解析成本 Payload）
//
// 读取 data/battle-replays/<battleId>.yaml。
// 该目录独立于 data/battles/，不影响 scripts/validate.py 与现有战役页。
// ============================================================================
import fs from 'node:fs';
import path from 'node:path';
import YAML from 'yaml';
import { getShip } from './data';
import { localePath, tText } from './i18n';
import type { Lang } from './types';

export type ShipClass = 'CV' | 'CVL' | 'BB' | 'CA' | 'CL' | 'DD' | 'SS' | 'AUX';
export type ShipStatus = 'active' | 'engaged' | 'damaged' | 'burning' | 'sunk';
export type FlightKind = 'scout' | 'dive' | 'torpedo' | 'bomber' | 'fighter';
export type EngagementKind =
  | 'air_strike'
  | 'torpedo'
  | 'dogfight'
  | 'sighting'
  | 'scuttling'
  | 'gunfire'
  | 'missile'
  | 'explosion';
export type LandmassKind = 'land' | 'ice';
export type ReplaySide = 'allies' | 'axis';

export interface ReplayMarker {
  id: string;
  name: string;
  en: string;
  lon: number;
  lat: number;
  kind: 'port' | 'airbase';
}

export interface ReplayCamera {
  lon: number;
  lat: number;
  zoom: number;
}

export interface ReplayIslet {
  dxNm: number;
  dyNm: number;
  rxNm: number;
  ryNm: number;
  rot: number;
  polygon?: Array<[number, number]>;
}

export interface ReplayLandmass {
  id: string;
  name: string;
  en: string;
  kind: LandmassKind;
  labelPos?: [number, number];
  minZoom?: number;
  rings: Array<Array<[number, number]>>;
  contours: Array<Array<[number, number]>>;
}

export interface ReplayIsland {
  id: string;
  name: string;
  en: string;
  lon: number;
  lat: number;
  reefRadiusNm: number;
  airfield: boolean;
  damagedAtMin?: number;
  islets: ReplayIslet[];
}

export interface ReplaySideMeta {
  label: string;
  short: string;
  color: string;
  accent: string;
}

export interface ReplayPhase {
  id: string;
  label: string;
  fullLabel: string;
  from: string;
  to: string;
  fromMin: number;
  toMin: number;
  weight: number;
  u0: number;
  u1: number;
  camera: ReplayCamera;
  summary: string;
}

export interface ReplayWaypoint {
  t: string;
  min: number;
  lon: number;
  lat: number;
  status: ShipStatus;
  hp: number;
  note?: string;
}

export interface ReplayShip {
  id: string;
  shipId?: string;
  href?: string;
  name: string;
  en: string;
  side: ReplaySide;
  type: ShipClass;
  tier: 'primary' | 'screen';
  group: string;
  role: string;
  waypoints: ReplayWaypoint[];
}

export interface ReplayFlightPoint {
  t: string;
  min: number;
  lon: number;
  lat: number;
}

export interface ReplayFlight {
  id: string;
  name: string;
  side: ReplaySide;
  kind: FlightKind;
  count: number;
  start: string;
  end: string;
  startMin: number;
  endMin: number;
  note: string;
  path: ReplayFlightPoint[];
}

export interface ReplayEngagement {
  t: string;
  min: number;
  durationMin: number;
  kind: EngagementKind;
  side: ReplaySide;
  lon: number;
  lat: number;
  fromLon?: number;
  fromLat?: number;
  label: string;
  major: boolean;
}

export interface ReplayEvent {
  t: string;
  min: number;
  u: number;
  major: boolean;
  side?: ReplaySide;
  title: string;
  text: string;
  focus?: ReplayCamera;
}

export interface ReplayPayload {
  lang?: Lang;
  battleId: string;
  title: string;
  subtitle: string;
  timezoneNote: string;
  epochYear: number;
  epochMonth: number;
  epochDay: number;
  startMin: number;
  endMin: number;
  map: {
    lonMin: number;
    lonMax: number;
    latMin: number;
    latMax: number;
    refLat: number;
    gridCols: number;
    gridRows: number;
    landmasses: ReplayLandmass[];
    islands: ReplayIsland[];
    markers: ReplayMarker[];
  };
  sides: Record<ReplaySide, ReplaySideMeta>;
  phases: ReplayPhase[];
  ships: ReplayShip[];
  flights: ReplayFlight[];
  engagements: ReplayEngagement[];
  events: ReplayEvent[];
}

// ----------------------------------------------------------------- 原始 YAML 结构

interface RawSideMeta {
  label?: string;
  label_en?: string;
  name?: string;
  name_en?: string;
  en?: string;
  short?: string;
  short_en?: string;
  color: string;
  accent?: string;
}

interface RawReplayFile {
  battle_id: string;
  title: string;
  title_en?: string;
  subtitle?: string;
  subtitle_en?: string;
  timezone_note?: string;
  timezone_note_en?: string;
  epoch_year?: number;
  epoch_date: string;
  map: {
    lon_min: number;
    lon_max: number;
    lat_min: number;
    lat_max: number;
    ref_lat: number;
    grid_cols?: number;
    grid_rows?: number;
    landmasses?: Array<{
      id: string;
      name: string;
      en?: string;
      name_en?: string;
      kind?: LandmassKind;
      label_pos?: [number, number];
      min_zoom?: number;
      rings: Array<Array<[number, number]>>;
      contours?: Array<Array<[number, number]>>;
    }>;
    markers?: Array<{
      id: string;
      name: string;
      en?: string;
      name_en?: string;
      lon: number;
      lat: number;
      kind?: 'port' | 'airbase';
    }>;
    islands?: Array<{
      id: string;
      name: string;
      en?: string;
      name_en?: string;
      lon: number;
      lat: number;
      reef_radius_nm?: number;
      airfield?: boolean;
      damaged_at?: string;
      islets?: Array<{
        dx_nm?: number;
        dy_nm?: number;
        rx_nm?: number;
        ry_nm?: number;
        rot?: number;
        polygon?: Array<[number, number]>;
      }>;
    }>;
  };
  sides?: Partial<Record<ReplaySide, RawSideMeta>>;
  phases: Array<{
    id: string;
    label: string;
    label_en?: string;
    full_label?: string;
    full_label_en?: string;
    from: string;
    to: string;
    weight: number;
    camera: ReplayCamera;
    summary: string;
    summary_en?: string;
  }>;
  ships: Array<{
    id: string;
    ship_id?: string;
    name: string;
    en?: string;
    name_en?: string;
    side: ReplaySide;
    type: ShipClass;
    tier?: 'primary' | 'screen';
    group?: string;
    group_en?: string;
    role?: string;
    role_en?: string;
    waypoints: Array<{
      t: string;
      lon: number;
      lat: number;
      status?: ShipStatus;
      hp?: number;
      note?: string;
      note_en?: string;
    }>;
  }>;
  flights?: Array<{
    id: string;
    name: string;
    en?: string;
    name_en?: string;
    side: ReplaySide;
    kind: FlightKind;
    count?: number;
    start: string;
    end: string;
    note?: string;
    note_en?: string;
    path: Array<{ t: string; lon: number; lat: number }>;
  }>;
  engagements?: Array<{
    t: string;
    duration_min?: number;
    kind: EngagementKind;
    side: ReplaySide;
    lon: number;
    lat: number;
    from_lon?: number;
    from_lat?: number;
    label: string;
    label_en?: string;
    major?: boolean;
  }>;
  events?: Array<{
    t: string;
    major?: boolean;
    side?: ReplaySide;
    title: string;
    title_en?: string;
    text: string;
    text_en?: string;
    focus?: ReplayCamera;
  }>;
}

const ROOT = process.cwd();
const REPLAY_DIR = path.join(ROOT, 'data', 'battle-replays');
const IS_DEV = Boolean(import.meta.env?.DEV);

const prodCache = new Map<string, ReplayPayload | null>();
const devCache = new Map<string, { mtimeMs: number; payload: ReplayPayload }>();

/**
 * 把 'MM-DD HH:MM' 转成相对 epoch_date 00:00 的精确分钟数（UTC 算术，跨月安全）。
 */
export function parseReplayTime(
  ts: string,
  epochYear: number,
  epochMonth: number,
  epochDay: number,
): number {
  const m = String(ts).trim().match(/^(\d{1,2})-(\d{1,2})\s+(\d{1,2}):(\d{2})(?::(\d{2}))?$/);
  if (!m) {
    throw new Error(`[replay] 非法时间戳 "${ts}"，期望格式 'MM-DD HH:MM' 或 'MM-DD HH:MM:SS'`);
  }
  const mm = Number(m[1]);
  const dd = Number(m[2]);
  const hh = Number(m[3]);
  const min = Number(m[4]);
  const sec = Number(m[5] ?? 0);
  const year = epochMonth >= 11 && mm <= 2 ? epochYear + 1 : epochYear;
  const tMs = Date.UTC(year, mm - 1, dd, hh, min, sec);
  const baseMs = Date.UTC(epochYear, epochMonth - 1, epochDay, 0, 0, 0);
  return (tMs - baseMs) / 60000;
}

function minToNormalizedU(min: number, phases: ReplayPhase[]): number {
  if (phases.length === 0) return 0;
  if (min <= phases[0].fromMin) return 0;
  const last = phases[phases.length - 1];
  if (min >= last.toMin) return 1;
  for (const p of phases) {
    if (min >= p.fromMin && min <= p.toMin) {
      const span = Math.max(1e-6, p.toMin - p.fromMin);
      return p.u0 + ((min - p.fromMin) / span) * (p.u1 - p.u0);
    }
  }
  return 0;
}

function normalizeSide(side: ReplaySide, rawSide: RawSideMeta | undefined, lang: Lang): ReplaySideMeta {
  const defZh = side === 'allies' ? '盟军' : '轴心方';
  const defEn = side === 'allies' ? 'Allies' : 'Axis';
  const zhLabel = rawSide?.label || rawSide?.name || defZh;
  const enLabel =
    rawSide?.label_en ||
    rawSide?.en ||
    rawSide?.name_en ||
    (!rawSide?.label && !rawSide?.name ? defEn : undefined);
  const zhShort = rawSide?.short || zhLabel;
  const enShort = rawSide?.short_en || enLabel;
  return {
    label: tText(zhLabel, lang, enLabel),
    short: tText(zhShort, lang, enShort),
    color: rawSide?.color ?? (side === 'allies' ? '#3b82f6' : '#dc2626'),
    accent: rawSide?.accent ?? (side === 'allies' ? '#93c5fd' : '#fca5a5'),
  };
}

function compileReplay(raw: RawReplayFile, lang: Lang = 'zh'): ReplayPayload {
  const epochYear = raw.epoch_year ?? 1942;
  const em = String(raw.epoch_date).trim().match(/^(?:\d{4}-)?(\d{1,2})-(\d{1,2})$/);
  const epochMonth = em ? Number(em[1]) : 6;
  const epochDay = em ? Number(em[2]) : 3;
  const toMin = (s: string) => parseReplayTime(s, epochYear, epochMonth, epochDay);

  // 归一化阶段权重 -> [u0, u1]
  const rawWeights = raw.phases.map((p) => Math.max(0.01, Number(p.weight) || 0.2));
  const wSum = rawWeights.reduce((a, b) => a + b, 0);
  let cursor = 0;
  const phases: ReplayPhase[] = raw.phases.map((p, idx) => {
    const normW = rawWeights[idx] / wSum;
    const u0 = cursor;
    const u1 = idx === raw.phases.length - 1 ? 1 : cursor + normW;
    cursor = u1;
    const label = tText(p.label, lang, p.label_en);
    return {
      id: p.id,
      label,
      fullLabel: p.full_label || p.full_label_en
        ? tText(p.full_label ?? p.label, lang, p.full_label_en ?? p.label_en)
        : label,
      from: p.from,
      to: p.to,
      fromMin: toMin(p.from),
      toMin: toMin(p.to),
      weight: normW,
      u0,
      u1,
      camera: p.camera,
      summary: tText(p.summary, lang, p.summary_en),
    };
  });

  const startMin = phases[0]?.fromMin ?? 0;
  const endMin = phases[phases.length - 1]?.toMin ?? 1440;

  const landmasses: ReplayLandmass[] = (raw.map.landmasses ?? []).map((lm) => {
    const enName = lm.en ?? lm.name_en;
    return {
      id: lm.id,
      name: tText(lm.name, lang, enName),
      en: enName ?? lm.name,
      kind: lm.kind ?? 'land',
      labelPos: lm.label_pos,
      minZoom: lm.min_zoom,
      rings: lm.rings ?? [],
      contours: lm.contours ?? [],
    };
  });

  const markers: ReplayMarker[] = (raw.map.markers ?? []).map((mk) => {
    const enName = mk.en ?? mk.name_en;
    return {
      id: mk.id,
      name: tText(mk.name, lang, enName),
      en: enName ?? mk.name,
      lon: mk.lon,
      lat: mk.lat,
      kind: mk.kind ?? 'port',
    };
  });

  const islands: ReplayIsland[] = (raw.map.islands ?? []).map((isl) => {
    const enName = isl.en ?? isl.name_en;
    return {
      id: isl.id,
      name: tText(isl.name, lang, enName),
      en: enName ?? isl.name,
      lon: isl.lon,
      lat: isl.lat,
      reefRadiusNm: isl.reef_radius_nm ?? 5,
      airfield: Boolean(isl.airfield),
      damagedAtMin: isl.damaged_at ? toMin(isl.damaged_at) : undefined,
      islets: (isl.islets ?? []).map((x) => ({
        dxNm: x.dx_nm ?? 0,
        dyNm: x.dy_nm ?? 0,
        rxNm: x.rx_nm ?? 1,
        ryNm: x.ry_nm ?? 1,
        rot: x.rot ?? 0,
        polygon: x.polygon,
      })),
    };
  });

  const ships: ReplayShip[] = (raw.ships ?? []).map((s) => {
    const shipRec = s.ship_id ? getShip(s.ship_id) : undefined;
    const linked = shipRec ? localePath(`/ships/${s.ship_id}/`, lang) : undefined;
    const enName = s.en || s.name_en || shipRec?.name.en;
    let lastStatus: ShipStatus = 'active';
    let lastHp = 100;
    const waypoints: ReplayWaypoint[] = s.waypoints
      .map((w) => ({ w, min: toMin(w.t) }))
      .sort((a, b) => a.min - b.min)
      .map(({ w, min }) => {
        const status = w.status ?? lastStatus;
        const hp = typeof w.hp === 'number' ? w.hp : lastHp;
        lastStatus = status;
        lastHp = hp;
        return {
          t: w.t,
          min,
          lon: w.lon,
          lat: w.lat,
          status,
          hp,
          note: w.note || w.note_en ? tText(w.note ?? '', lang, w.note_en) : undefined,
        };
      });

    return {
      id: s.id,
      shipId: s.ship_id,
      href: linked,
      name: tText(s.name, lang, enName),
      en: enName ?? s.name,
      side: s.side,
      type: s.type,
      tier: s.tier ?? 'primary',
      group: tText(s.group ?? '', lang, s.group_en),
      role: tText(s.role ?? '', lang, s.role_en),
      waypoints,
    };
  });

  const flights: ReplayFlight[] = (raw.flights ?? []).map((f) => ({
    id: f.id,
    name: tText(f.name, lang, f.en ?? f.name_en),
    side: f.side,
    kind: f.kind,
    count: f.count ?? 1,
    start: f.start,
    end: f.end,
    startMin: toMin(f.start),
    endMin: toMin(f.end),
    note: tText(f.note ?? '', lang, f.note_en),
    path: f.path
      .map((pt) => ({ t: pt.t, min: toMin(pt.t), lon: pt.lon, lat: pt.lat }))
      .sort((a, b) => a.min - b.min),
  }));

  const engagements: ReplayEngagement[] = (raw.engagements ?? [])
    .map((e) => ({
      t: e.t,
      min: toMin(e.t),
      durationMin: e.duration_min ?? 25,
      kind: e.kind,
      side: e.side,
      lon: e.lon,
      lat: e.lat,
      fromLon: e.from_lon,
      fromLat: e.from_lat,
      label: tText(e.label, lang, e.label_en),
      major: Boolean(e.major),
    }))
    .sort((a, b) => a.min - b.min);

  const events: ReplayEvent[] = (raw.events ?? [])
    .map((ev) => {
      const min = toMin(ev.t);
      return {
        t: ev.t,
        min,
        u: minToNormalizedU(min, phases),
        major: Boolean(ev.major),
        side: ev.side,
        title: tText(ev.title, lang, ev.title_en),
        text: tText(ev.text, lang, ev.text_en),
        focus: ev.focus,
      };
    })
    .sort((a, b) => a.min - b.min);

  return {
    lang,
    battleId: raw.battle_id,
    title: tText(raw.title, lang, raw.title_en),
    subtitle: tText(raw.subtitle ?? '', lang, raw.subtitle_en),
    timezoneNote:
      tText(raw.timezone_note, lang, raw.timezone_note_en) ||
      (lang === 'en' ? 'local time' : '当地时间'),
    epochYear,
    epochMonth,
    epochDay,
    startMin,
    endMin,
    map: {
      lonMin: raw.map.lon_min,
      lonMax: raw.map.lon_max,
      latMin: raw.map.lat_min,
      latMax: raw.map.lat_max,
      refLat: raw.map.ref_lat,
      gridCols: raw.map.grid_cols ?? 10,
      gridRows: raw.map.grid_rows ?? 10,
      landmasses,
      islands,
      markers,
    },
    sides: {
      allies: normalizeSide('allies', raw.sides?.allies, lang),
      axis: normalizeSide('axis', raw.sides?.axis, lang),
    },
    phases,
    ships,
    flights,
    engagements,
    events,
  };
}

/** 读取某场战役的动画推演数据；没有对应 YAML 时返回 null。 */
export function getBattleReplay(battleId: string, lang: Lang = 'zh'): ReplayPayload | null {
  const cacheKey = `${battleId}:${lang}`;
  const filePath = path.join(REPLAY_DIR, `${battleId}.yaml`);
  if (!IS_DEV) {
    if (prodCache.has(cacheKey)) return prodCache.get(cacheKey) ?? null;
    if (!fs.existsSync(filePath)) {
      prodCache.set(cacheKey, null);
      return null;
    }
    const parsed = YAML.parse(fs.readFileSync(filePath, 'utf8')) as RawReplayFile;
    const payload = compileReplay(parsed, lang);
    prodCache.set(cacheKey, payload);
    return payload;
  }
  if (!fs.existsSync(filePath)) {
    devCache.delete(cacheKey);
    return null;
  }
  const mtimeMs = fs.statSync(filePath).mtimeMs;
  const hit = devCache.get(cacheKey);
  if (hit && hit.mtimeMs === mtimeMs) return hit.payload;
  const parsed = YAML.parse(fs.readFileSync(filePath, 'utf8')) as RawReplayFile;
  const payload = compileReplay(parsed, lang);
  devCache.set(cacheKey, { mtimeMs, payload });
  return payload;
}
