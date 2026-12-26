import type { APIRoute } from 'astro';
import { jsonResponse } from '../../lib/export';
import { buildSearchIndex, type SearchEntry } from '../../lib/search-data';

export type { SearchEntry };

export const GET: APIRoute = () => {
  return jsonResponse(buildSearchIndex('zh'));
};
