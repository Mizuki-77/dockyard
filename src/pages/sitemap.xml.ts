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
import { absUrl, normSite } from '../lib/seo';

interface UrlEntry {
  loc: string;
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
  const urls: UrlEntry[] = [];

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
    { path: '/sources/', priority: '0.8' },
    { path: '/help/', priority: '0.6' },
  ];

  for (const p of corePages) {
    urls.push({ loc: absUrl(site, p.path), lastmod: today, priority: p.priority });
  }

  for (const s of getShips()) {
    const art = getArticle(s.id);
    urls.push({
      loc: absUrl(site, `/ships/${s.id}/`),
      lastmod: art?.updated ? String(art.updated).slice(0, 10) : today,
      priority: '0.9',
    });
  }

  for (const c of getClasses()) {
    urls.push({
      loc: absUrl(site, `/classes/${c.id}/`),
      lastmod: today,
      priority: '0.7',
    });
  }

  for (const wid of getWeaponIndex().keys()) {
    const wart = getWeaponArticle(wid);
    urls.push({
      loc: absUrl(site, `/weapons/${wid}/`),
      lastmod: wart?.updated ? String(wart.updated).slice(0, 10) : today,
      priority: '0.7',
    });
  }

  for (const b of getBattles()) {
    urls.push({
      loc: absUrl(site, `/battles/${b.id}/`),
      lastmod: today,
      priority: '0.9',
    });
  }

  for (const op of getOperations()) {
    urls.push({
      loc: absUrl(site, `/operations/${op.id}/`),
      lastmod: today,
      priority: '0.8',
    });
  }

  for (const cmd of getCommanders()) {
    urls.push({
      loc: absUrl(site, `/commanders/${cmd.id}/`),
      lastmod: today,
      priority: '0.7',
    });
  }

  const body = urls
    .map(
      (u) =>
        `  <url>\n    <loc>${escXml(u.loc)}</loc>\n    <lastmod>${escXml(u.lastmod)}</lastmod>\n    <priority>${u.priority}</priority>\n  </url>`,
    )
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`;

  return new Response(xml, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
};
