import type { APIRoute } from 'astro';
import { getShips } from '../../../lib/data';
import { buildShipPreviewData, jsonResponse, type ShipPreviewData } from '../../../lib/export';

export const GET: APIRoute = () => {
  const map: Record<string, ShipPreviewData> = {};
  for (const s of getShips()) {
    const d = buildShipPreviewData(s.id, 'en');
    if (d) map[s.id] = d;
  }
  return jsonResponse(map);
};
