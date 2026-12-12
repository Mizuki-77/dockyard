import type { APIRoute } from 'astro';
import { getNarratives, getShip, getBattle } from '../../lib/data';
import { jsonResponse } from '../../lib/export';
import { absUrl, normSite } from '../../lib/seo';

export const GET: APIRoute = (context) => {
  const site = normSite(context.site);
  const disputes = getNarratives().map((n) => {
    const targetKind = n.battle ? 'battle' : n.ship ? 'ship' : 'other';
    const targetId = n.battle ?? n.ship ?? null;
    const targetNameZh = n.battle
      ? getBattle(n.battle)?.name.zh ?? n.battle
      : n.ship
        ? getShip(n.ship)?.name.zh ?? n.ship
        : null;
    const targetPath = n.battle
      ? `/battles/${n.battle}/`
      : n.ship
        ? `/ships/${n.ship}/`
        : '/';
    return {
      id: n.id,
      questionZh: n.question.zh,
      questionEn: n.question.en ?? '',
      status: n.status,
      currentConsensus: n.current_consensus ?? null,
      targetKind,
      targetId,
      targetNameZh,
      url: `${absUrl(site, targetPath)}#disputes`,
      positions: (n.positions ?? []).map((p) => ({
        id: p.id,
        claimZh: p.claim.zh,
        heldBy: p.held_by ?? [],
        evidence: p.evidence ?? null,
        sourceRefs: p.source_refs ?? [],
      })),
    };
  });

  return jsonResponse({
    generatedAt: new Date().toISOString().slice(0, 10),
    count: disputes.length,
    disputes,
  });
};
