import type { APIRoute } from 'astro';
import {
  getShips,
  buildShipView,
  primaryValue,
  enumLabel,
  getSource,
} from '../../lib/data';
import { jsonResponse } from '../../lib/export';
import { absUrl, normSite } from '../../lib/seo';

export const GET: APIRoute = (context) => {
  const site = normSite(context.site);
  const ships = getShips().map((s) => {
    const view = buildShipView(s.id);
    const nation = primaryValue(s.id, 'identity.nation') ?? null;
    const shipType = primaryValue(s.id, 'identity.ship_type') ?? null;
    const era = primaryValue(s.id, 'identity.era') ?? null;
    const tiers = new Set<string>();
    for (const f of view?.facts ?? []) {
      for (const sid of f.src ?? []) {
        const src = getSource(sid);
        if (src?.tier) tiers.add(src.tier);
      }
    }
    return {
      id: s.id,
      nameZh: s.name.zh,
      nameEn: s.name.en ?? '',
      classId: view?.classId ?? s.class ?? null,
      classNameZh: view?.className?.zh ?? null,
      nation,
      nationZh: nation ? enumLabel(nation, 'zh') : null,
      shipType,
      shipTypeZh: shipType ? enumLabel(shipType, 'zh') : null,
      era,
      eraZh: era ? enumLabel(era, 'zh') : null,
      span: view?.range ?? null,
      specs: {
        displacementStandard: primaryValue(s.id, 'displacement.standard') ?? null,
        displacementFull: primaryValue(s.id, 'displacement.full') ?? null,
        displacementSurfaced: primaryValue(s.id, 'displacement.surfaced') ?? null,
        displacementSubmerged: primaryValue(s.id, 'displacement.submerged') ?? null,
        speedSubmerged: primaryValue(s.id, 'propulsion.speed.submerged') ?? null,
        testDepth: primaryValue(s.id, 'protection.test_depth') ?? null,
        lengthOverall: primaryValue(s.id, 'dimensions.length.oa') ?? null,
        beam:
          primaryValue(s.id, 'dimensions.beam.max') ??
          primaryValue(s.id, 'dimensions.beam.wl') ??
          null,
        speedMax:
          primaryValue(s.id, 'propulsion.speed.max') ??
          primaryValue(s.id, 'propulsion.speed.design') ??
          null,
        commissioned: primaryValue(s.id, 'construction.commissioned') ?? null,
        fate: primaryValue(s.id, 'construction.fate_type') ?? null,
      },
      factCount: view?.facts.length ?? 0,
      sliceCount: view?.slices.length ?? 0,
      disputeCount: view?.narratives.length ?? 0,
      tiers: [...tiers].sort(),
      url: absUrl(site, `/ships/${s.id}/`),
    };
  });

  return jsonResponse({
    generatedAt: new Date().toISOString().slice(0, 10),
    count: ships.length,
    ships,
  });
};
