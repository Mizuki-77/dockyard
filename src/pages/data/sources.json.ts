import type { APIRoute } from 'astro';
import { getSources } from '../../lib/data';
import { jsonResponse } from '../../lib/export';

export const GET: APIRoute = () => {
  const sources = getSources().map((s) => ({
    id: s.id,
    title: s.title,
    title_en: s.title_en ?? null,
    url: s.url,
    type: s.type,
    tier: s.tier,
    role: s.role ?? [],
    status: s.status ?? 'ok',
    fetched: s.fetched ?? null,
    note: s.note ?? null,
    note_en: s.note_en ?? null,
  }));

  return jsonResponse({
    generatedAt: new Date().toISOString().slice(0, 10),
    count: sources.length,
    sources,
  });
};
