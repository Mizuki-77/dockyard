// ============================================================================
// 静态数据导出与战舰预览数据构造（供 /data/* 端点与 ShipPreview.astro 共用）
// ============================================================================
import {
  getShip,
  getArticle,
  getClass,
  buildShipView,
  primaryImage,
  imageCredit,
  primaryValue,
  enumLabel,
  getImagesFor,
  renderInlineBold,
  type Lang,
} from './data';
import { pickText, tText } from './i18n';

/** RFC 4180 CSV 转义 + UTF-8 BOM（确保 Windows Excel 直接打开中文不乱码） */
export function toCsv(headers: string[], rows: Array<Array<unknown>>): string {
  const esc = (v: unknown): string => {
    if (v === null || v === undefined) return '';
    const s = String(v);
    if (/[",\r\n]/.test(s)) {
      return `"${s.replace(/"/g, '""')}"`;
    }
    return s;
  };
  const lines = [headers.map(esc).join(',')];
  for (const r of rows) {
    lines.push(r.map(esc).join(','));
  }
  return '\uFEFF' + lines.join('\r\n') + '\r\n';
}

export function jsonResponse(data: unknown): Response {
  return new Response(JSON.stringify(data), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
}

export function csvResponse(csv: string): Response {
  return new Response(csv, {
    headers: { 'Content-Type': 'text/csv; charset=utf-8' },
  });
}

export interface ShipPreviewData {
  id: string;
  nameZh: string;
  nameEn: string;
  classId: string;
  classNameZh: string;
  classNameEn?: string;
  eraLabel: string;
  typeLabel: string;
  nationLabel: string;
  disputeCount: number;
  hero: {
    file: string;
    titleZh: string;
    credit: string;
    date: string;
  } | null;
  thumbs: Array<{ file: string; titleZh: string }>;
  intro: {
    leadHtml: string;
    paragraphs: Array<{ heading: string; html: string }>;
    moreCount: number;
    fallback?: boolean;
  } | null;
  history: {
    titleZh: string;
    rangeFrom: string;
    rangeTo: string;
    events: Array<{ date: string; html: string }>;
    totalCount: number;
    fallback?: boolean;
  } | null;
}

const VIEW_RANK = ['broadside', 'overhead', 'detail', 'deck', 'bow', 'stern', 'underwater', 'other'];
const viewRank = (v?: string) => {
  const i = VIEW_RANK.indexOf(v ?? 'other');
  return i < 0 ? VIEW_RANK.length : i;
};

/** 构造单艘战舰的索引预览数据，供 SSR（ShipPreview.astro）与 /data/[en/]ship-previews.json 共用 */
export function buildShipPreviewData(shipId: string, lang: Lang = 'zh'): ShipPreviewData | null {
  const ship = getShip(shipId);
  if (!ship) return null;

  const article = getArticle(shipId);
  const cls = ship.class ? getClass(ship.class) : undefined;
  const view = buildShipView(shipId);
  const hero = primaryImage(`ship:${shipId}`);
  const heroCredit = hero ? imageCredit(hero, lang) : '';

  const seenView = new Map<string, number>();
  const others = getImagesFor(`ship:${shipId}`)
    .filter((i) => i.file && i.id !== hero?.id)
    .sort((a, b) => viewRank(a.view) - viewRank(b.view))
    .filter((i) => {
      const v = i.view ?? 'other';
      const n = seenView.get(v) ?? 0;
      if (n >= 2) return false;
      seenView.set(v, n + 1);
      return true;
    })
    .slice(0, 4)
    .map((i) => ({ file: i.file!, titleZh: tText(i.title, lang) }));

  const nation = primaryValue(ship.id, 'identity.nation');
  const shipType = primaryValue(ship.id, 'identity.ship_type');
  const era = primaryValue(ship.id, 'identity.era');

  const firstSection = (article?.history ?? [])[0];
  const historyCount = (article?.history ?? []).reduce((n, s) => n + (s.events?.length ?? 0), 0);

  let intro: ShipPreviewData['intro'] = null;
  if (article?.intro?.lead) {
    let introFallback = false;
    const leadP = pickText(article.intro.lead, lang);
    if (leadP.fallback) introFallback = true;
    const paragraphs = (article.intro.paragraphs ?? []).slice(0, 2).map((p) => {
      const hp = pickText(p.heading, lang, p.heading_en);
      const tp = pickText(p.text, lang);
      if (hp.fallback || tp.fallback) introFallback = true;
      return { heading: hp.text, html: renderInlineBold(tp.text) };
    });
    intro = {
      leadHtml: renderInlineBold(leadP.text),
      paragraphs,
      moreCount: Math.max(0, (article.intro.paragraphs ?? []).length - 2),
      ...(introFallback ? { fallback: true } : {}),
    };
  }

  let history: ShipPreviewData['history'] = null;
  if (firstSection) {
    let histFallback = false;
    const titleP = pickText(firstSection.title, lang);
    if (titleP.fallback) histFallback = true;
    const events = (firstSection.events ?? []).map((e) => {
      const tp = pickText(e.text, lang);
      if (tp.fallback) histFallback = true;
      return { date: String(e.date), html: renderInlineBold(tp.text) };
    });
    history = {
      titleZh: titleP.text,
      rangeFrom: firstSection.range?.from ? String(firstSection.range.from) : '',
      rangeTo: firstSection.range?.to ? String(firstSection.range.to) : '',
      events,
      totalCount: historyCount,
      ...(histFallback ? { fallback: true } : {}),
    };
  }

  return {
    id: ship.id,
    nameZh: ship.name.zh,
    nameEn: ship.name.en ?? '',
    classId: cls?.id ?? '',
    classNameZh: cls?.name.zh ?? '',
    ...(cls?.name.en ? { classNameEn: cls.name.en } : {}),
    eraLabel: era ? enumLabel(era, lang) : '',
    typeLabel: shipType ? enumLabel(shipType, lang) : '',
    nationLabel: nation ? enumLabel(nation, lang) : '',
    disputeCount: view?.narratives.length ?? 0,
    hero: hero
      ? {
          file: hero.file ?? '',
          titleZh: tText(hero.title, lang),
          credit: heroCredit,
          date: hero.date ? String(hero.date) : '',
        }
      : null,
    thumbs: others,
    intro,
    history,
  };
}
