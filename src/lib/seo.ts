// ============================================================================
// SEO 与 Schema.org JSON-LD 构建辅助（仅构建期运行）
// ============================================================================
import type { ImageRec } from './types';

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

export function publisherNode(site: string) {
  const base = normSite(site);
  return {
    '@type': 'Organization',
    '@id': `${base}/#organization`,
    name: '船坞 Dockyard',
    alternateName: 'Dockyard Naval Archive',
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
) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: it.name,
      ...(it.path ? { item: absUrl(site, it.path) } : {}),
    })),
  };
}

export function buildWebsiteJsonLd(
  site: string,
  statsSnap: { ships: number; classes: number; facts: number; sources: number },
) {
  const base = normSite(site);
  return {
    '@context': 'https://schema.org',
    '@graph': [
      publisherNode(base),
      {
        '@type': 'WebSite',
        '@id': `${base}/#website`,
        name: '船坞 Dockyard · 一战与二战战舰档案库',
        alternateName: 'Dockyard',
        url: `${base}/`,
        inLanguage: 'zh-CN',
        description: `一战与二战战舰及海战历史档案库，收录 ${statsSnap.ships} 艘战舰、${statsSnap.classes} 个舰级、${statsSnap.facts} 条可溯源事实与 ${statsSnap.sources} 条文献来源。`,
        publisher: { '@id': `${base}/#organization` },
        potentialAction: {
          '@type': 'SearchAction',
          target: {
            '@type': 'EntryPoint',
            urlTemplate: `${base}/search/?q={search_term_string}`,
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
    description: string;
    hero?: ImageRec;
    updated?: string;
  },
) {
  const base = normSite(site);
  const url = absUrl(base, `/ships/${opts.id}/`);
  const img = absAsset(base, opts.hero?.file);
  const crumbs: Array<{ name: string; path?: string }> = [
    { name: '主页', path: '/' },
    { name: '战舰信息', path: '/ships/' },
  ];
  if (opts.classId && opts.classNameZh) {
    crumbs.push({ name: opts.classNameZh, path: `/classes/${opts.classId}/` });
  }
  crumbs.push({ name: opts.nameZh, path: `/ships/${opts.id}/` });

  return {
    '@context': 'https://schema.org',
    '@graph': [
      buildBreadcrumb(base, crumbs),
      {
        '@type': 'Article',
        headline: `${opts.nameZh} · 战舰档案`,
        ...(opts.nameEn ? { alternativeHeadline: opts.nameEn } : {}),
        description: opts.description,
        inLanguage: 'zh-CN',
        url,
        mainEntityOfPage: url,
        ...(img ? { image: [img] } : {}),
        ...(opts.updated ? { dateModified: opts.updated } : {}),
        publisher: publisherNode(base),
        about: {
          '@type': 'Thing',
          additionalType: 'https://en.wikipedia.org/wiki/Warship',
          name: opts.nameZh,
          ...(opts.nameEn ? { alternateName: opts.nameEn } : {}),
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
  },
) {
  const base = normSite(site);
  const url = absUrl(base, `/classes/${opts.id}/`);
  const img = absAsset(base, opts.hero?.file);
  return {
    '@context': 'https://schema.org',
    '@graph': [
      buildBreadcrumb(base, [
        { name: '主页', path: '/' },
        { name: '舰级档案', path: '/classes/' },
        { name: opts.nameZh, path: `/classes/${opts.id}/` },
      ]),
      {
        '@type': 'Article',
        headline: `${opts.nameZh} · 舰级档案`,
        ...(opts.nameEn ? { alternativeHeadline: opts.nameEn } : {}),
        description: opts.description,
        inLanguage: 'zh-CN',
        url,
        mainEntityOfPage: url,
        ...(img ? { image: [img] } : {}),
        publisher: publisherNode(base),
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
  },
) {
  const base = normSite(site);
  const url = absUrl(base, `/weapons/${opts.id}/`);
  const img = absAsset(base, opts.hero?.file);
  return {
    '@context': 'https://schema.org',
    '@graph': [
      buildBreadcrumb(base, [
        { name: '主页', path: '/' },
        { name: '武器与装备', path: '/weapons/' },
        { name: opts.label, path: `/weapons/${opts.id}/` },
      ]),
      {
        '@type': 'Article',
        headline: `${opts.label} · 武器装备档案`,
        description: opts.description,
        inLanguage: 'zh-CN',
        url,
        mainEntityOfPage: url,
        ...(img ? { image: [img] } : {}),
        ...(opts.updated ? { dateModified: opts.updated } : {}),
        publisher: publisherNode(base),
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
    description: string;
    hero?: ImageRec;
    opId?: string;
    opNameZh?: string;
  },
) {
  const base = normSite(site);
  const url = absUrl(base, `/battles/${opts.id}/`);
  const img = absAsset(base, opts.hero?.file);
  const crumbs: Array<{ name: string; path?: string }> = [
    { name: '主页', path: '/' },
    { name: '海战历史', path: '/battles/' },
  ];
  if (opts.opId && opts.opNameZh) {
    crumbs.push({ name: opts.opNameZh, path: `/operations/${opts.opId}/` });
  }
  crumbs.push({ name: opts.nameZh, path: `/battles/${opts.id}/` });

  return {
    '@context': 'https://schema.org',
    '@graph': [
      buildBreadcrumb(base, crumbs),
      {
        '@type': 'Event',
        name: opts.nameZh,
        ...(opts.nameEn ? { alternateName: opts.nameEn } : {}),
        ...(opts.startDate !== undefined ? { startDate: String(opts.startDate) } : {}),
        ...(opts.endDate ? { endDate: String(opts.endDate) } : {}),
        ...(opts.locationZh
          ? { location: { '@type': 'Place', name: opts.locationZh } }
          : {}),
        description: opts.description,
        inLanguage: 'zh-CN',
        url,
        ...(img ? { image: [img] } : {}),
        organizer: publisherNode(base),
      },
    ],
  };
}

export function buildOperationJsonLd(
  site: string,
  opts: {
    id: string;
    nameZh: string;
    codename?: string;
    startDate?: string | number;
    endDate?: string | number | null;
    description: string;
    hero?: ImageRec;
    phases: Array<{ name: string; startDate?: string | number; battleId?: string }>;
  },
) {
  const base = normSite(site);
  const url = absUrl(base, `/operations/${opts.id}/`);
  const img = absAsset(base, opts.hero?.file);
  return {
    '@context': 'https://schema.org',
    '@graph': [
      buildBreadcrumb(base, [
        { name: '主页', path: '/' },
        { name: '海战历史', path: '/battles/' },
        { name: '行动序列', path: '/operations/' },
        { name: opts.nameZh, path: `/operations/${opts.id}/` },
      ]),
      {
        '@type': 'Event',
        name: opts.nameZh,
        ...(opts.codename ? { alternateName: opts.codename } : {}),
        ...(opts.startDate !== undefined ? { startDate: String(opts.startDate) } : {}),
        ...(opts.endDate ? { endDate: String(opts.endDate) } : {}),
        description: opts.description,
        inLanguage: 'zh-CN',
        url,
        ...(img ? { image: [img] } : {}),
        subEvent: opts.phases.map((p) => ({
          '@type': 'Event',
          name: p.name,
          ...(p.startDate !== undefined ? { startDate: String(p.startDate) } : {}),
          ...(p.battleId ? { url: absUrl(base, `/battles/${p.battleId}/`) } : {}),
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
  },
) {
  const base = normSite(site);
  const url = absUrl(base, `/commanders/${opts.id}/`);
  const img = absAsset(base, opts.portrait?.file);
  return {
    '@context': 'https://schema.org',
    '@graph': [
      buildBreadcrumb(base, [
        { name: '主页', path: '/' },
        { name: '战舰指挥官', path: '/commanders/' },
        { name: opts.nameZh, path: `/commanders/${opts.id}/` },
      ]),
      {
        '@type': 'Person',
        name: opts.nameZh,
        ...(opts.nameEn ? { alternateName: opts.nameEn } : {}),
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
