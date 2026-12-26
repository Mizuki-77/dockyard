import type { APIRoute } from 'astro';
import { buildEnrichedCompareData } from '../../../lib/compare-data';
import { jsonResponse } from '../../../lib/export';

export const GET: APIRoute = () => {
  const { idx, enrichedShips, typeTree } = buildEnrichedCompareData('en');
  return jsonResponse({
    ships: enrichedShips,
    fields: idx.fields,
    groups: idx.groups,
    deps: idx.deps,
    cells: idx.cells,
    typeTree,
  });
};
