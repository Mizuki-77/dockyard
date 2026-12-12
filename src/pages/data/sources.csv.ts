import type { APIRoute } from 'astro';
import { getSources } from '../../lib/data';
import { csvResponse, toCsv } from '../../lib/export';

export const GET: APIRoute = () => {
  const headers = ['id', 'tier', 'type', 'title', 'url', 'role', 'status', 'fetched', 'note'];
  const rows = getSources().map((s) => [
    s.id,
    s.tier,
    s.type,
    s.title,
    s.url,
    (s.role ?? []).join('; '),
    s.status ?? 'ok',
    s.fetched ?? '',
    s.note ?? '',
  ]);
  return csvResponse(toCsv(headers, rows));
};
