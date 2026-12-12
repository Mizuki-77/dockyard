import type { APIRoute } from 'astro';
import { getBattles, getOperations, operationOf } from '../../lib/data';
import { getBattleReplay } from '../../lib/replay';
import { jsonResponse } from '../../lib/export';
import { absUrl, normSite } from '../../lib/seo';

export const GET: APIRoute = (context) => {
  const site = normSite(context.site);
  const battles = getBattles().map((b) => {
    const op = operationOf(b.id);
    return {
      id: b.id,
      nameZh: b.name.zh,
      nameEn: b.name.en ?? '',
      date: b.date,
      theater: b.theater ?? null,
      locationZh: b.location?.zh ?? null,
      coordinates: b.coordinates ?? null,
      operationId: op?.id ?? null,
      operationNameZh: op?.name.zh ?? null,
      timelineCount: (b.timeline ?? []).length,
      hasReplay: Boolean(getBattleReplay(b.id)),
      belligerents: (b.belligerents ?? []).map((side) => ({
        side: side.side,
        labelZh: side.label.zh,
        ships: (side.ships ?? []).map((sh) => ({
          name: sh.name,
          shipId: sh.ship_id ?? null,
        })),
      })),
      losses: b.losses ?? [],
      url: absUrl(site, `/battles/${b.id}/`),
    };
  });

  const operations = getOperations().map((op) => ({
    id: op.id,
    nameZh: op.name.zh,
    nameEn: op.name.en ?? '',
    codename: op.codename ?? null,
    date: op.date,
    phaseCount: (op.phases ?? []).length,
    battleIds: (op.phases ?? []).map((p) => p.battle).filter(Boolean),
    url: absUrl(site, `/operations/${op.id}/`),
  }));

  return jsonResponse({
    generatedAt: new Date().toISOString().slice(0, 10),
    battleCount: battles.length,
    operationCount: operations.length,
    battles,
    operations,
  });
};
