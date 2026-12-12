import type { APIRoute } from 'astro';
import { getCommanders, resolveCommanderShips, resolveCommanderBattles } from '../../lib/data';
import { jsonResponse } from '../../lib/export';
import { absUrl, normSite } from '../../lib/seo';

export const GET: APIRoute = (context) => {
  const site = normSite(context.site);
  const commanders = getCommanders().map((c) => {
    const ships = resolveCommanderShips(c);
    const battles = resolveCommanderBattles(c);
    return {
      id: c.id,
      nameZh: c.name.zh,
      nameEn: c.name.en,
      nameFull: c.name.full ?? null,
      nation: c.nation ?? null,
      rankAtPost: c.rank_at_post ?? null,
      rankFinal: c.rank_final ?? null,
      summaryZh: c.summary_zh ?? null,
      life: c.life ?? null,
      ships: ships.map((s) => ({
        shipId: s.ship.id,
        shipNameZh: s.ship.name.zh,
        role: s.tenure.role,
        from: s.tenure.from ?? null,
        to: s.tenure.to ?? null,
      })),
      battles: battles.map((b) => ({
        battleId: b.battle.id,
        battleNameZh: b.battle.name.zh,
        role: b.link.role,
      })),
      url: absUrl(site, `/commanders/${c.id}/`),
    };
  });

  return jsonResponse({
    generatedAt: new Date().toISOString().slice(0, 10),
    count: commanders.length,
    commanders,
  });
};
