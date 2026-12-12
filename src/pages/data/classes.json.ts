import type { APIRoute } from 'astro';
import { getClasses, getShips, enumLabel } from '../../lib/data';
import { jsonResponse } from '../../lib/export';
import { absUrl, normSite } from '../../lib/seo';

export const GET: APIRoute = (context) => {
  const site = normSite(context.site);
  const allShips = getShips();
  const classes = getClasses().map((c) => {
    const nation = c.facts?.find((f) => !f.about && f.field === 'identity.nation')?.value as string | undefined;
    const shipType = c.facts?.find((f) => !f.about && f.field === 'identity.ship_type')?.value as string | undefined;
    const members = allShips
      .filter((s) => s.class === c.id)
      .map((s) => ({ id: s.id, nameZh: s.name.zh, nameEn: s.name.en ?? '' }));
    return {
      id: c.id,
      nameZh: c.name.zh,
      nameEn: c.name.en ?? '',
      nation: nation ?? null,
      nationZh: nation ? enumLabel(nation, 'zh') : null,
      shipType: shipType ?? null,
      shipTypeZh: shipType ? enumLabel(shipType, 'zh') : null,
      factCount: (c.facts ?? []).length,
      memberCount: members.length,
      members,
      url: absUrl(site, `/classes/${c.id}/`),
    };
  });

  return jsonResponse({
    generatedAt: new Date().toISOString().slice(0, 10),
    count: classes.length,
    classes,
  });
};
