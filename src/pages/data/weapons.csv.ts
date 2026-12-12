import type { APIRoute } from 'astro';
import { getWeaponIndex, getShips } from '../../lib/data';
import { roleOf, ROLE_LABEL, nationLabel } from '../../lib/catalog';
import { csvResponse, toCsv } from '../../lib/export';
import { absUrl, normSite } from '../../lib/seo';

export const GET: APIRoute = (context) => {
  const site = normSite(context.site);
  const allShips = getShips();
  const headers = [
    'id',
    'label',
    'role',
    'nations',
    'designations',
    'fitted_classes',
    'fitted_ships_count',
    'url',
  ];

  const rows = [...getWeaponIndex().values()].map((w) => {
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
    return [
      w.id,
      w.label,
      ROLE_LABEL[role].zh,
      w.nations.map((n) => nationLabel(n).zh).join('; '),
      w.designations.join('; '),
      w.fittedClassIds.join('; '),
      shipIds.size,
      absUrl(site, `/weapons/${w.id}/`),
    ];
  });

  return csvResponse(toCsv(headers, rows));
};
