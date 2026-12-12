import type { APIRoute } from 'astro';
import { getWeaponIndex, getShips } from '../../lib/data';
import { roleOf, ROLE_LABEL, nationLabel } from '../../lib/catalog';
import { jsonResponse } from '../../lib/export';
import { absUrl, normSite } from '../../lib/seo';

export const GET: APIRoute = (context) => {
  const site = normSite(context.site);
  const allShips = getShips();
  const weapons = [...getWeaponIndex().values()].map((w) => {
    const role = roleOf(w.id, w.categories[0]);
    const shipIds = new Set<string>();
    for (const src of w.sources) {
      if (src.ownerKind === 'ship') {
        shipIds.add(src.ownerId);
      } else {
        for (const sh of allShips) {
          if (sh.class === src.ownerId) shipIds.add(sh.id);
        }
      }
    }
    return {
      id: w.id,
      label: w.label,
      role,
      roleZh: ROLE_LABEL[role].zh,
      categories: w.categories,
      nations: w.nations,
      nationsZh: w.nations.map((n) => nationLabel(n).zh),
      designations: w.designations,
      fittedClassIds: w.fittedClassIds,
      fittedShipIds: [...shipIds],
      sourceBlockCount: w.sources.length,
      url: absUrl(site, `/weapons/${w.id}/`),
    };
  });

  return jsonResponse({
    generatedAt: new Date().toISOString().slice(0, 10),
    count: weapons.length,
    weapons,
  });
};
