import type { APIRoute } from 'astro';
import { jsonResponse } from '../../../lib/export';
import { buildSearchIndex } from '../../../lib/search-data';

export const GET: APIRoute = () => {
  return jsonResponse(buildSearchIndex('en'));
};
