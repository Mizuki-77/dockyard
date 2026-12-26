import type { APIRoute } from 'astro';
import {
  getShips,
  getClasses,
  getWeaponIndex,
  getBattles,
  getOperations,
  getCommanders,
  getArticle,
  getWeaponArticle,
} from '../lib/data';
import { localePath } from '../lib/i18n';
import { absUrl, normSite } from '../lib/seo';

interface BaseUrlEntry {
  path: string;
  lastmod: string;
  priority: string;
}

function escXml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export const GET: APIRoute = (context) => {
  const site = normSite(context.site);
  const today = new Date().toISOString().slice(0, 10);
  const entries: BaseUrlEntry[] = [];

  const corePages: Array<{ path: string; priority: string }> = [
    { path: '/', priority: '1.0' },
    { path: '/ships/', priority: '0.9' },
    { path: '/ships/by-type/', priority: '0.7' },
    { path: '/ships/by-era/', priority: '0.7' },
    { path: '/classes/', priority: '0.8' },
    { path: '/battles/', priority: '0.9' },
    { path: '/operations/', priority: '0.8' },
    { path: '/weapons/', priority: '0.8' },
    { path: '/commanders/', priority: '0.8' },
    { path: '/compare/', priority: '0.8' },
    { path: '/search/', priority: '0.6' },
    { path: '/sources/', priority: '0.8' },
    { path: '/help/', priority: '0.6' },
  ];

  for (const p of corePages) {
    entries.push({ path: p.path, lastmod: today, priority: p.priority });
  }

  for (const s of getShips()) {
    const art = getArticle(s.id);
    entries.push({
      path: `/ships/${s.id}/`,
      lastmod: art?.updated ? String(art.updated).slice(0, 10) : today,
      priority: '0.9',
    });
  }

  for (const c of getClasses()) {
    entries.push({
      path: `/classes/${c.id}/`,
      lastmod: today,
      priority: '0.7',
    });
  }

  for (const wid of getWeaponIndex().keys()) {
    const wart = getWeaponArticle(wid);
    entries.push({
      path: `/weapons/${wid}/`,
      lastmod: wart?.updated ? String(wart.updated).slice(0, 10) : today,
      priority: '0.7',
    });
  }

  for (const b of getBattles()) {
    entries.push({
      path: `/battles/${b.id}/`,
      lastmod: today,
      priority: '0.9',
    });
  }

  for (const op of getOperations()) {
    entries.push({
      path: `/operations/${op.id}/`,
      lastmod: today,
      priority: '0.8',
    });
  }

  for (const cmd of getCommanders()) {
    entries.push({
      path: `/commanders/${cmd.id}/`,
      lastmod: today,
      priority: '0.7',
    });
  }

  const blocks: string[] = [];
  for (const e of entries) {
    const zhUrl = absUrl(site, localePath(e.path, 'zh'));
    const enUrl = absUrl(site, localePath(e.path, 'en'));
    const alts =
      `    <xhtml:link rel="alternate" hreflang="zh-Hans" href="${escXml(zhUrl)}"/>\n` +
      `    <xhtml:link rel="alternate" hreflang="en" href="${escXml(enUrl)}"/>\n` +
      `    <xhtml:link rel="alternate" hreflang="x-default" href="${escXml(zhUrl)}"/>`;
    for (const loc of [zhUrl, enUrl]) {
      blocks.push(
        `  <url>\n` +
          `    <loc>${escXml(loc)}</loc>\n` +
          `    <lastmod>${escXml(e.lastmod)}</lastmod>\n` +
          `    <priority>${e.priority}</priority>\n` +
          `${alts}\n` +
          `  </url>`,
      );
    }
  }

  const xml =
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n` +
    `${blocks.join('\n')}\n` +
    `</urlset>\n`;

  return new Response(xml, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
};
