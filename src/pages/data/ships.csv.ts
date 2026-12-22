import type { APIRoute } from 'astro';
import {
  getShips,
  buildShipView,
  primaryValue,
  enumLabel,
} from '../../lib/data';
import { csvResponse, toCsv } from '../../lib/export';
import { absUrl, normSite } from '../../lib/seo';

export const GET: APIRoute = (context) => {
  const site = normSite(context.site);
  const headers = [
    'id',
    'name_zh',
    'name_en',
    'class_id',
    'class_zh',
    'nation',
    'ship_type',
    'era',
    'span_from',
    'span_to',
    'displacement_standard',
    'displacement_full',
    'length_overall',
    'beam',
    'speed_max',
    'fact_count',
    'slice_count',
    'dispute_count',
    'url',
  ];

  const rows = getShips().map((s) => {
    const view = buildShipView(s.id);
    const nation = primaryValue(s.id, 'identity.nation');
    const shipType = primaryValue(s.id, 'identity.ship_type');
    const era = primaryValue(s.id, 'identity.era');
    return [
      s.id,
      s.name.zh,
      s.name.en ?? '',
      view?.classId ?? s.class ?? '',
      view?.className?.zh ?? '',
      nation ? enumLabel(nation, 'zh') : '',
      shipType ? enumLabel(shipType, 'zh') : '',
      era ? enumLabel(era, 'zh') : '',
      view?.range.from ?? '',
      view?.range.to ?? '',
      primaryValue(s.id, 'displacement.standard') ?? '',
      primaryValue(s.id, 'displacement.full') ?? '',
      primaryValue(s.id, 'dimensions.length.oa') ?? '',
      primaryValue(s.id, 'dimensions.beam.max') ??
        primaryValue(s.id, 'dimensions.beam.wl') ??
        '',
      primaryValue(s.id, 'propulsion.speed.max') ??
        primaryValue(s.id, 'propulsion.speed.design') ??
        '',
      view?.facts.length ?? 0,
      view?.slices.length ?? 0,
      view?.narratives.length ?? 0,
      absUrl(site, `/ships/${s.id}/`),
    ];
  });

  return csvResponse(toCsv(headers, rows));
};
