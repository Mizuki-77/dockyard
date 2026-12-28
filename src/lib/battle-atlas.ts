// ============================================================================
// 海战世界图鉴数据层（构建期加载 + 浏览器零解析成本 Payload）
//
// 从 data/battles/*.yaml 与 data/battle-replays/*.yaml 提取经纬度中心、
// 年份/时代、海区、所属行动、交战双方与结果摘要，并预投影至 Miller 坐标。
// ============================================================================
import fs from 'node:fs';
import path from 'node:path';
import YAML from 'yaml';
import { theaterLabel } from './catalog';
import { getBattles, operationOf, primaryImage } from './data';
import { localePath, tText } from './i18n';
import type { Lang } from './types';
import {
  ATLAS_LAT_MAX,
  ATLAS_LAT_MIN,
  ATLAS_LON_MIN,
  ATLAS_VIEW_H,
  ATLAS_VIEW_W,
  projectLatLon,
} from './world-land-data';

export type AtlasEra = 'ww1' | 'ww2' | 'cold_war' | 'modern';

export interface AtlasBattlePoint {
  id: string;
  href: string;
  name: string;
  subName: string;
  dateFrom: string;
  dateTo: string;
  dateLabel: string;
  year: number;
  era: AtlasEra;
  theater: string;
  theaterLabel: string;
  location: string;
  coords: string;
  operationId: string;
  operationName: string;
  operationHref: string;
  sides: string[];
  outcome: string;
  thumb: string;
  eventCount: number;
  lat: number;
  lon: number;
  x: number;
  y: number;
}

export interface AtlasYearSlot {
  year: number;
  era: AtlasEra;
  count: number;
  gapBefore: boolean;
}

export interface AtlasPreset {
  id: string;
  label: string;
  cx: number;
  cy: number;
  zoom: number;
}

export interface AtlasOceanLabel {
  text: string;
  x: number;
  y: number;
}

export interface BattleAtlasPayload {
  lang: Lang;
  viewW: number;
  viewH: number;
  total: number;
  ww1Count: number;
  ww2Count: number;
  coldWarCount: number;
  modernCount: number;
  battles: AtlasBattlePoint[];
  years: AtlasYearSlot[];
  presets: AtlasPreset[];
  graticuleD: string;
  equatorD: string;
  oceanLabels: AtlasOceanLabel[];
}

const REPLAY_DIR = path.join(process.cwd(), 'data', 'battle-replays');

interface ReplayMapBounds {
  lon_min?: number;
  lon_max?: number;
  lat_min?: number;
  lat_max?: number;
}

function readReplayCenter(battleId: string): { lat: number; lon: number } | null {
  const fp = path.join(REPLAY_DIR, `${battleId}.yaml`);
  if (!fs.existsSync(fp)) return null;
  try {
    const raw = YAML.parse(fs.readFileSync(fp, 'utf8')) as { map?: ReplayMapBounds } | null;
    const m = raw?.map;
    if (
      m &&
      typeof m.lat_min === 'number' &&
      typeof m.lat_max === 'number' &&
      typeof m.lon_min === 'number' &&
      typeof m.lon_max === 'number'
    ) {
      const lat = (m.lat_min + m.lat_max) / 2;
      let lon = (m.lon_min + m.lon_max) / 2;
      lon = ((((lon + 180) % 360) + 360) % 360) - 180;
      return { lat, lon };
    }
  } catch {
    return null;
  }
  return null;
}

function parseDmsFallback(raw?: string): { lat: number; lon: number } | null {
  if (!raw) return null;
  const re =
    /(\d+(?:\.\d+)?)\s*°\s*(?:(\d+(?:\.\d+)?)\s*[′']?\s*)?(?:(\d+(?:\.\d+)?)\s*[″"]?\s*)?([NSEW])/g;
  const hits = [...raw.matchAll(re)];
  if (hits.length < 2) return null;
  let lat: number | undefined;
  let lon: number | undefined;
  for (const h of hits.slice(0, 2)) {
    const deg = Number(h[1]);
    const mn = h[2] ? Number(h[2]) : 0;
    const sec = h[3] ? Number(h[3]) : 0;
    let v = deg + mn / 60 + sec / 3600;
    const hemi = h[4];
    if (hemi === 'S' || hemi === 'W') v = -v;
    if (hemi === 'N' || hemi === 'S') lat = v;
    else lon = v;
  }
  if (typeof lat === 'number' && typeof lon === 'number') return { lat, lon };
  return null;
}

function truncateText(text: string, maxLen: number): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLen) return clean;
  const slice = clean.slice(0, maxLen);
  const stop = Math.max(slice.lastIndexOf('。'), slice.lastIndexOf('. '), slice.lastIndexOf('；'));
  if (stop >= Math.floor(maxLen * 0.55)) {
    return slice.slice(0, stop + 1).trim();
  }
  return `${slice.trimEnd()}…`;
}

function formatDateLabel(from: string, to?: string | null): string {
  if (!to || to === from) return from;
  if (from.slice(0, 7) === to.slice(0, 7)) {
    return `${from}–${to.slice(8)}`;
  }
  if (from.slice(0, 4) === to.slice(0, 4)) {
    return `${from}–${to.slice(5)}`;
  }
  return `${from} – ${to}`;
}

function buildPreset(
  id: string,
  label: string,
  latMin: number,
  latMax: number,
  lonMin: number,
  lonMax: number,
  zoomCap = 12,
): AtlasPreset {
  if (id === 'global') {
    return { id, label, cx: ATLAS_VIEW_W / 2, cy: ATLAS_VIEW_H / 2, zoom: 1 };
  }
  const [x0, yMax] = projectLatLon(latMin, lonMin);
  const [x1, yMin] = projectLatLon(latMax, lonMax);
  const spanX = Math.max(24, Math.abs(x1 - x0));
  const spanY = Math.max(16, Math.abs(yMax - yMin));
  const rawZoom = Math.min(ATLAS_VIEW_W / spanX, ATLAS_VIEW_H / spanY);
  const zoom = Number(Math.max(1, Math.min(zoomCap, rawZoom)).toFixed(2));
  return {
    id,
    label,
    cx: Number(((x0 + x1) / 2).toFixed(1)),
    cy: Number(((yMin + yMax) / 2).toFixed(1)),
    zoom,
  };
}

function buildGraticule(): { graticuleD: string; equatorD: string } {
  const parts: string[] = [];
  for (let lon = -90; lon <= 240; lon += 30) {
    const x = (((lon - ATLAS_LON_MIN) / 360) * ATLAS_VIEW_W).toFixed(1);
    parts.push(`M${x} 0V${ATLAS_VIEW_H}`);
  }
  for (const lat of [-30, 30, 60]) {
    if (lat <= ATLAS_LAT_MIN || lat >= ATLAS_LAT_MAX) continue;
    const [, y] = projectLatLon(lat, 0);
    parts.push(`M0 ${y.toFixed(1)}H${ATLAS_VIEW_W}`);
  }
  const [, eqY] = projectLatLon(0, 0);
  const equatorD = `M0 ${eqY.toFixed(1)}H${ATLAS_VIEW_W}`;
  return { graticuleD: parts.join(''), equatorD };
}

export function getBattleAtlasPayload(lang: Lang): BattleAtlasPayload {
  const isEn = lang === 'en';
  const rawBattles = getBattles()
    .slice()
    .sort((a, b) => {
      const da = String(a.date?.from ?? '');
      const db = String(b.date?.from ?? '');
      return da !== db ? da.localeCompare(db) : a.id.localeCompare(b.id);
    });

  const battles: AtlasBattlePoint[] = [];
  const yearCounts = new Map<number, number>();

  for (const b of rawBattles) {
    const center = readReplayCenter(b.id) ?? parseDmsFallback(b.coordinates);
    if (!center) continue;
    const [x, y] = projectLatLon(center.lat, center.lon);
    const dateFrom = String(b.date?.from ?? '');
    const dateTo = b.date?.to ? String(b.date.to) : '';
    const year = Number(dateFrom.slice(0, 4)) || 1940;
    const era: AtlasEra =
      year <= 1918 ? 'ww1' : year <= 1945 ? 'ww2' : year <= 1991 ? 'cold_war' : 'modern';
    yearCounts.set(year, (yearCounts.get(year) ?? 0) + 1);

    const th = theaterLabel(b.theater);
    const op = operationOf(b.id);
    const thumb = primaryImage(`battle:${b.id}`)?.file ?? '';
    const rawOutcome = b.outcome
      ? tText(b.outcome, lang)
      : b.summary
        ? tText(b.summary, lang)
        : '';

    battles.push({
      id: b.id,
      href: localePath(`/battles/${b.id}/`, lang),
      name: isEn ? b.name.en || b.name.zh : b.name.zh,
      subName: isEn ? '' : (b.name.en ?? ''),
      dateFrom,
      dateTo,
      dateLabel: formatDateLabel(dateFrom, dateTo),
      year,
      era,
      theater: b.theater ?? 'other',
      theaterLabel: isEn ? th.en : th.zh,
      location: b.location ? tText(b.location, lang) : '',
      coords: isEn ? b.coordinates_en || b.coordinates || '' : b.coordinates || '',
      operationId: op?.id ?? '',
      operationName: op ? tText(op.name, lang) : '',
      operationHref: op ? localePath(`/operations/${op.id}/`, lang) : '',
      sides: (b.belligerents ?? []).map((s) => tText(s.label, lang)).filter(Boolean),
      outcome: truncateText(rawOutcome, isEn ? 132 : 70),
      thumb,
      eventCount: b.timeline?.length ?? 0,
      lat: Number(center.lat.toFixed(2)),
      lon: Number(center.lon.toFixed(2)),
      x: Number(x.toFixed(1)),
      y: Number(y.toFixed(1)),
    });
  }

  const sortedYears = [...yearCounts.keys()].sort((a, b) => a - b);
  const years: AtlasYearSlot[] = sortedYears.map((year, idx) => ({
    year,
    era: year <= 1918 ? 'ww1' : year <= 1945 ? 'ww2' : year <= 1991 ? 'cold_war' : 'modern',
    count: yearCounts.get(year) ?? 0,
    gapBefore: idx > 0 && year - sortedYears[idx - 1]! > 1,
  }));

  const presets: AtlasPreset[] = [
    buildPreset('global', isEn ? 'Global' : '全球', -58, 77, -115, 245, 1),
    buildPreset('atlantic', isEn ? 'Atlantic & N. Sea' : '大西洋与北海', 40, 74, -48, 34, 4.5),
    buildPreset('med', isEn ? 'Med & Black Sea' : '地中海与黑海', 30, 48, -6, 42, 6.2),
    buildPreset('indian', isEn ? 'Indian Ocean' : '印度洋', -36, 20, 48, 120, 3.8),
    buildPreset('pacific', isEn ? 'Pacific' : '太平洋', -22, 58, 108, 212, 2.7),
    buildPreset('solomons', isEn ? 'Solomons' : '所罗门群岛', -13, -4, 152, 169, 10.5),
    buildPreset('sea', isEn ? 'SE Asia & Leyte' : '东南亚与莱特湾', -11, 19, 98, 134, 6.5),
    buildPreset('south_atlantic', isEn ? 'South Atlantic' : '南大西洋与马岛', -56.5, -46.5, -67, -50, 7.2),
    buildPreset('persian_gulf', isEn ? 'Persian Gulf' : '波斯湾与霍尔木兹', 22.5, 30.5, 47.5, 58.5, 7.5),
    buildPreset('arabian_sea', isEn ? 'Arabian Sea (1971)' : '阿拉伯海与卡拉奇', 18.5, 26.5, 63.5, 73.5, 7.2),
    buildPreset('levant', isEn ? 'Eastern Med & Levant' : '东地中海与黎凡特', 30.0, 36.8, 30.5, 36.8, 7.8),
    buildPreset('south_china_sea', isEn ? 'South China Sea & Tonkin' : '南海、北部湾与西沙', 14.0, 22.5, 105.0, 116.5, 7.5),
    buildPreset('gulf_of_sidra', isEn ? 'Gulf of Sidra (1986)' : '锡德拉湾与中地中海', 30.0, 36.0, 14.0, 22.5, 7.5),
    buildPreset('korean_peninsula', isEn ? 'Korean Peninsula (1950)' : '朝鲜半岛与黄海/日本海', 33.5, 41.0, 123.5, 132.0, 7.2),
    buildPreset('caribbean_cuba', isEn ? 'Cuba & Sargasso (1962)' : '古巴与马尾藻海', 18.5, 29.0, -85.0, -64.0, 5.5),
    buildPreset('black_sea_crimea', isEn ? 'Black Sea & Crimea' : '黑海与克里米亚', 41.0, 46.5, 28.0, 41.5, 7.5),
    buildPreset('yellow_sea_nll', isEn ? 'Yellow Sea & Yeonpyeong' : '黄海与延坪岛', 36.8, 38.8, 124.2, 126.8, 7.8),
    buildPreset('eastern_black_sea', isEn ? 'Eastern Black Sea & Abkhazia' : '东黑海与阿布哈兹', 41.2, 44.2, 38.0, 42.2, 7.8),
    buildPreset('gulf_of_aden', isEn ? 'Gulf of Aden & Bab-el-Mandeb' : '亚丁湾与曼德海峡', 10.5, 15.5, 42.5, 51.5, 7.2),
  ];

  const oceanCoords: Array<{ lat: number; lon: number; zh: string; en: string }> = [
    { lat: 24, lon: -44, zh: '大西洋', en: 'ATLANTIC' },
    { lat: -22, lon: -24, zh: '南大西洋', en: 'SOUTH ATLANTIC' },
    { lat: 18, lon: 170, zh: '太平洋', en: 'PACIFIC' },
    { lat: -24, lon: 178, zh: '南太平洋', en: 'SOUTH PACIFIC' },
    { lat: -16, lon: 74, zh: '印度洋', en: 'INDIAN OCEAN' },
    { lat: 33.2, lon: 18.5, zh: '地中海', en: 'MEDITERRANEAN' },
    { lat: 57.5, lon: 2.0, zh: '北海', en: 'NORTH SEA' },
    { lat: 75.5, lon: 58, zh: '北冰洋', en: 'ARCTIC' },
  ];
  const oceanLabels: AtlasOceanLabel[] = oceanCoords.map((o) => {
    const [x, y] = projectLatLon(o.lat, o.lon);
    return {
      text: isEn ? o.en : o.zh,
      x: Number(x.toFixed(1)),
      y: Number(y.toFixed(1)),
    };
  });

  const { graticuleD, equatorD } = buildGraticule();
  const ww1Count = battles.filter((b) => b.era === 'ww1').length;
  const ww2Count = battles.filter((b) => b.era === 'ww2').length;
  const coldWarCount = battles.filter((b) => b.era === 'cold_war').length;
  const modernCount = battles.filter((b) => b.era === 'modern').length;

  return {
    lang,
    viewW: ATLAS_VIEW_W,
    viewH: ATLAS_VIEW_H,
    total: battles.length,
    ww1Count,
    ww2Count,
    coldWarCount,
    modernCount,
    battles,
    years,
    presets,
    graticuleD,
    equatorD,
    oceanLabels,
  };
}
