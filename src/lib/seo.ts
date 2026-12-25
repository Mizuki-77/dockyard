// ============================================================================
// SEO 与 Schema.org JSON-LD 构建辅助（仅构建期运行）
// ============================================================================
import { localePath } from './i18n';
import type { ImageRec, Lang } from './types';

export const DEFAULT_SITE = 'https://dockyard.top';

export function normSite(site?: URL | string): string {
  const s = typeof site === 'string' ? site : site?.href ?? DEFAULT_SITE;
  return s.replace(/\/+$/, '');
}

/** 规范页面绝对地址（统一带尾斜杠，与 Astro build.format='directory' 及 canonical 一致） */
export function absUrl(site: string, path: string): string {
  const base = normSite(site);
  if (!path || path === '/') return `${base}/`;
  const clean = path.startsWith('/') ? path : `/${path}`;
  return clean.endsWith('/') ? `${base}${clean}` : `${base}${clean}/`;
}

/** 静态资源绝对地址（不加尾斜杠） */
export function absAsset(site: string, assetPath?: string): string | undefined {
  if (!assetPath) return undefined;
  if (/^https?:\/\//i.test(assetPath)) return assetPath;
  const base = normSite(site);
  return assetPath.startsWith('/') ? `${base}${assetPath}` : `${base}/${assetPath}`;
}

/** 去 Markdown 粗体、去 HTML 标签、折叠空白，生成干净的 meta description */
export function plainText(raw?: string | null, maxLen = 155): string {
  if (!raw) return '';
  const cleaned = String(raw)
    .replace(/<[^>]+>/g, ' ')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
  if (cleaned.length <= maxLen) return cleaned;
  return cleaned.slice(0, maxLen - 1).trimEnd() + '…';
}

export function publisherNode(site: string, lang: Lang = 'zh') {
  const base = normSite(site);
  const isEn = lang === 'en';
  return {
    '@type': 'Organization',
    '@id': `${base}/#organization`,
    name: isEn ? 'Dockyard' : '船坞 Dockyard',
    alternateName: isEn ? '船坞 Dockyard' : 'Dockyard Naval Archive',
    url: `${base}/`,
    logo: {
      '@type': 'ImageObject',
      url: `${base}/favicon.svg`,
    },
  };
}

export function buildBreadcrumb(
  site: string,
  items: Array<{ name: string; path?: string }>,
  lang: Lang = 'zh',
) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: it.name,
      ...(it.path ? { item: absUrl(site, localePath(it.path, lang)) } : {}),
    })),
  };
}

export function buildWebsiteJsonLd(
  site: string,
  statsSnap: { ships: number; classes: number; facts: number; sources: number },
  lang: Lang = 'zh',
) {
  const base = normSite(site);
  const isEn = lang === 'en';
  const homeUrl = absUrl(base, localePath('/', lang));
  return {
    '@context': 'https://schema.org',
    '@graph': [
      publisherNode(base, lang),
      {
        '@type': 'WebSite',
        '@id': `${base}${isEn ? '/en' : ''}/#website`,
        name: isEn
          ? 'Dockyard · WWI & WWII Naval Archive'
          : '船坞 Dockyard · 一战与二战战舰档案库',
        alternateName: isEn ? '船坞 Dockyard' : 'Dockyard',
        url: homeUrl,
        inLanguage: isEn ? 'en' : 'zh-CN',
        description: isEn
          ? `WWI & WWII warship and naval history archive indexing ${statsSnap.ships} warships, ${statsSnap.classes} ship classes, ${statsSnap.facts} sourced facts, and ${statsSnap.sources} references.`
          : `一战与二战战舰及海战历史档案库，收录 ${statsSnap.ships} 艘战舰、${statsSnap.classes} 个舰级、${statsSnap.facts} 条可溯源事实与 ${statsSnap.sources} 条文献来源。`,
        publisher: { '@id': `${base}/#organization` },
        potentialAction: {
          '@type': 'SearchAction',
          target: {
            '@type': 'EntryPoint',
            urlTemplate: `${base}${localePath('/search/', lang)}?q={search_term_string}`,
          },
          'query-input': 'required name=search_term_string',
        },
      },
    ],
  };
}

export function buildShipJsonLd(
  site: string,
  opts: {
    id: string;
    nameZh: string;
    nameEn?: string;
    classId?: string;
    classNameZh?: string;
    classNameEn?: string;
    description: string;
    hero?: ImageRec;
    updated?: string;
    lang?: Lang;
  },
) {
  const lang = opts.lang ?? 'zh';
  const isEn = lang === 'en';
  const base = normSite(site);
  const url = absUrl(base, localePath(`/ships/${opts.id}/`, lang));
  const img = absAsset(base, opts.hero?.file);
  const primaryName = isEn ? opts.nameEn || opts.nameZh : opts.nameZh;
  const altName = isEn
    ? opts.nameEn && opts.nameZh && opts.nameZh !== opts.nameEn
      ? opts.nameZh
      : undefined
    : opts.nameEn;
  const clsName = isEn ? opts.classNameEn || opts.classNameZh : opts.classNameZh;
  const crumbs: Array<{ name: string; path?: string }> = [
    { name: isEn ? 'Home' : '主页', path: '/' },
    { name: isEn ? 'Ships' : '战舰信息', path: '/ships/' },
  ];
  if (opts.classId && clsName) {
    crumbs.push({ name: clsName, path: `/classes/${opts.classId}/` });
  }
  crumbs.push({ name: primaryName, path: `/ships/${opts.id}/` });

  return {
    '@context': 'https://schema.org',
    '@graph': [
      buildBreadcrumb(base, crumbs, lang),
      {
        '@type': 'Article',
        headline: isEn ? `${primaryName} · Warship Archive` : `${primaryName} · 战舰档案`,
        ...(altName ? { alternativeHeadline: altName } : {}),
        description: opts.description,
        inLanguage: isEn ? 'en' : 'zh-CN',
        url,
        mainEntityOfPage: url,
        ...(img ? { image: [img] } : {}),
        ...(opts.updated ? { dateModified: opts.updated } : {}),
        publisher: publisherNode(base, lang),
        about: {
          '@type': 'Thing',
          additionalType: 'https://en.wikipedia.org/wiki/Warship',
          name: primaryName,
          ...(altName ? { alternateName: altName } : {}),
        },
      },
    ],
  };
}

export function buildClassJsonLd(
  site: string,
  opts: {
    id: string;
    nameZh: string;
    nameEn?: string;
    description: string;
    hero?: ImageRec;
    lang?: Lang;
  },
) {
  const lang = opts.lang ?? 'zh';
  const isEn = lang === 'en';
  const base = normSite(site);
  const url = absUrl(base, localePath(`/classes/${opts.id}/`, lang));
  const img = absAsset(base, opts.hero?.file);
  const primaryName = isEn ? opts.nameEn || opts.nameZh : opts.nameZh;
  const altName = isEn
    ? opts.nameEn && opts.nameZh && opts.nameZh !== opts.nameEn
      ? opts.nameZh
      : undefined
    : opts.nameEn;
  return {
    '@context': 'https://schema.org',
    '@graph': [
      buildBreadcrumb(
        base,
        [
          { name: isEn ? 'Home' : '主页', path: '/' },
          { name: isEn ? 'Ship Classes' : '舰级档案', path: '/classes/' },
          { name: primaryName, path: `/classes/${opts.id}/` },
        ],
        lang,
      ),
      {
        '@type': 'Article',
        headline: isEn ? `${primaryName} · Ship Class Archive` : `${primaryName} · 舰级档案`,
        ...(altName ? { alternativeHeadline: altName } : {}),
        description: opts.description,
        inLanguage: isEn ? 'en' : 'zh-CN',
        url,
        mainEntityOfPage: url,
        ...(img ? { image: [img] } : {}),
        publisher: publisherNode(base, lang),
      },
    ],
  };
}

export function buildWeaponJsonLd(
  site: string,
  opts: {
    id: string;
    label: string;
    designations?: string[];
    description: string;
    hero?: ImageRec;
    updated?: string;
    lang?: Lang;
  },
) {
  const lang = opts.lang ?? 'zh';
  const isEn = lang === 'en';
  const base = normSite(site);
  const url = absUrl(base, localePath(`/weapons/${opts.id}/`, lang));
  const img = absAsset(base, opts.hero?.file);
  return {
    '@context': 'https://schema.org',
    '@graph': [
      buildBreadcrumb(
        base,
        [
          { name: isEn ? 'Home' : '主页', path: '/' },
          { name: isEn ? 'Weapons' : '武器与装备', path: '/weapons/' },
          { name: opts.label, path: `/weapons/${opts.id}/` },
        ],
        lang,
      ),
      {
        '@type': 'Article',
        headline: isEn
          ? `${opts.label} · Weapon & Equipment Archive`
          : `${opts.label} · 武器装备档案`,
        description: opts.description,
        inLanguage: isEn ? 'en' : 'zh-CN',
        url,
        mainEntityOfPage: url,
        ...(img ? { image: [img] } : {}),
        ...(opts.updated ? { dateModified: opts.updated } : {}),
        publisher: publisherNode(base, lang),
        about: {
          '@type': 'Thing',
          name: opts.label,
          ...(opts.designations?.length ? { alternateName: opts.designations } : {}),
        },
      },
    ],
  };
}

export function buildBattleJsonLd(
  site: string,
  opts: {
    id: string;
    nameZh: string;
    nameEn?: string;
    startDate?: string | number;
    endDate?: string | number | null;
    locationZh?: string;
    locationEn?: string;
    description: string;
    hero?: ImageRec;
    opId?: string;
    opNameZh?: string;
    opNameEn?: string;
    lang?: Lang;
  },
) {
  const lang = opts.lang ?? 'zh';
  const isEn = lang === 'en';
  const base = normSite(site);
  const url = absUrl(base, localePath(`/battles/${opts.id}/`, lang));
  const img = absAsset(base, opts.hero?.file);
  const primaryName = isEn ? opts.nameEn || opts.nameZh : opts.nameZh;
  const altName = isEn
    ? opts.nameEn && opts.nameZh && opts.nameZh !== opts.nameEn
      ? opts.nameZh
      : undefined
    : opts.nameEn;
  const opName = isEn ? opts.opNameEn || opts.opNameZh : opts.opNameZh;
  const location = isEn ? opts.locationEn || opts.locationZh : opts.locationZh;
  const crumbs: Array<{ name: string; path?: string }> = [
    { name: isEn ? 'Home' : '主页', path: '/' },
    { name: isEn ? 'Battles' : '海战历史', path: '/battles/' },
  ];
  if (opts.opId && opName) {
    crumbs.push({ name: opName, path: `/operations/${opts.opId}/` });
  }
  crumbs.push({ name: primaryName, path: `/battles/${opts.id}/` });

  return {
    '@context': 'https://schema.org',
    '@graph': [
      buildBreadcrumb(base, crumbs, lang),
      {
        '@type': 'Event',
        name: primaryName,
        ...(altName ? { alternateName: altName } : {}),
        ...(opts.startDate !== undefined ? { startDate: String(opts.startDate) } : {}),
        ...(opts.endDate ? { endDate: String(opts.endDate) } : {}),
        ...(location
          ? { location: { '@type': 'Place', name: location } }
          : {}),
        description: opts.description,
        inLanguage: isEn ? 'en' : 'zh-CN',
        url,
        ...(img ? { image: [img] } : {}),
        organizer: publisherNode(base, lang),
      },
    ],
  };
}

export function buildOperationJsonLd(
  site: string,
  opts: {
    id: string;
    nameZh: string;
    nameEn?: string;
    codename?: string;
    startDate?: string | number;
    endDate?: string | number | null;
    description: string;
    hero?: ImageRec;
    phases: Array<{ name: string; startDate?: string | number; battleId?: string }>;
    lang?: Lang;
  },
) {
  const lang = opts.lang ?? 'zh';
  const isEn = lang === 'en';
  const base = normSite(site);
  const url = absUrl(base, localePath(`/operations/${opts.id}/`, lang));
  const img = absAsset(base, opts.hero?.file);
  const primaryName = isEn ? opts.nameEn || opts.nameZh : opts.nameZh;
  const altName = opts.codename ?? (isEn && opts.nameEn && opts.nameZh !== opts.nameEn ? opts.nameZh : undefined);
  return {
    '@context': 'https://schema.org',
    '@graph': [
      buildBreadcrumb(
        base,
        [
          { name: isEn ? 'Home' : '主页', path: '/' },
          { name: isEn ? 'Battles' : '海战历史', path: '/battles/' },
          { name: isEn ? 'Operations' : '行动序列', path: '/operations/' },
          { name: primaryName, path: `/operations/${opts.id}/` },
        ],
        lang,
      ),
      {
        '@type': 'Event',
        name: primaryName,
        ...(altName ? { alternateName: altName } : {}),
        ...(opts.startDate !== undefined ? { startDate: String(opts.startDate) } : {}),
        ...(opts.endDate ? { endDate: String(opts.endDate) } : {}),
        description: opts.description,
        inLanguage: isEn ? 'en' : 'zh-CN',
        url,
        ...(img ? { image: [img] } : {}),
        subEvent: opts.phases.map((p) => ({
          '@type': 'Event',
          name: p.name,
          ...(p.startDate !== undefined ? { startDate: String(p.startDate) } : {}),
          ...(p.battleId ? { url: absUrl(base, localePath(`/battles/${p.battleId}/`, lang)) } : {}),
        })),
      },
    ],
  };
}

export function buildCommanderJsonLd(
  site: string,
  opts: {
    id: string;
    nameZh: string;
    nameEn?: string;
    jobTitle?: string;
    birthDate?: string | number;
    deathDate?: string | number;
    nationality?: string;
    description: string;
    portrait?: ImageRec;
    lang?: Lang;
  },
) {
  const lang = opts.lang ?? 'zh';
  const isEn = lang === 'en';
  const base = normSite(site);
  const url = absUrl(base, localePath(`/commanders/${opts.id}/`, lang));
  const img = absAsset(base, opts.portrait?.file);
  const primaryName = isEn ? opts.nameEn || opts.nameZh : opts.nameZh;
  const altName = isEn
    ? opts.nameEn && opts.nameZh && opts.nameZh !== opts.nameEn
      ? opts.nameZh
      : undefined
    : opts.nameEn;
  return {
    '@context': 'https://schema.org',
    '@graph': [
      buildBreadcrumb(
        base,
        [
          { name: isEn ? 'Home' : '主页', path: '/' },
          { name: isEn ? 'Commanders' : '战舰指挥官', path: '/commanders/' },
          { name: primaryName, path: `/commanders/${opts.id}/` },
        ],
        lang,
      ),
      {
        '@type': 'Person',
        name: primaryName,
        ...(altName ? { alternateName: altName } : {}),
        ...(opts.jobTitle ? { jobTitle: opts.jobTitle } : {}),
        ...(opts.birthDate !== undefined ? { birthDate: String(opts.birthDate) } : {}),
        ...(opts.deathDate !== undefined ? { deathDate: String(opts.deathDate) } : {}),
        ...(opts.nationality ? { nationality: opts.nationality } : {}),
        description: opts.description,
        url,
        ...(img ? { image: img } : {}),
      },
    ],
  };
}
