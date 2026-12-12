import type { APIRoute } from 'astro';
import {
  stats,
  getBattles,
  getOperations,
  getCommanders,
  getWeaponIndex,
  getNarratives,
} from '../../lib/data';
import { jsonResponse } from '../../lib/export';
import { normSite } from '../../lib/seo';
import { REPO_URL } from '../../lib/site';

export const GET: APIRoute = (context) => {
  const site = normSite(context.site);
  const s = stats();
  const generatedAt = new Date().toISOString().slice(0, 10);

  return jsonResponse({
    name: '船坞 Dockyard · 公开静态数据集',
    site: `${site}/`,
    repository: REPO_URL,
    generatedAt,
    licenseNote: '非营利历史研究与学习用途开放查阅与引用，原始文献与历史影像版权归属见各条目出处与授权声明。',
    counts: {
      ships: s.ships,
      classes: s.classes,
      weapons: getWeaponIndex().size,
      battles: getBattles().length,
      operations: getOperations().length,
      commanders: getCommanders().length,
      facts: s.facts,
      sources: s.sources,
      disputes: getNarratives().length,
    },
    files: [
      { id: 'ships-json', format: 'json', url: `${site}/data/ships.json`, desc: '全部战舰结构化摘要与核心参数' },
      { id: 'ships-csv', format: 'csv', url: `${site}/data/ships.csv`, desc: '全部战舰表格（UTF-8 BOM，适配 Excel）' },
      { id: 'classes-json', format: 'json', url: `${site}/data/classes.json`, desc: '全部舰级摘要与同级舰清单' },
      { id: 'weapons-json', format: 'json', url: `${site}/data/weapons.json`, desc: '全部武器与装备摘要及装舰舰级' },
      { id: 'weapons-csv', format: 'csv', url: `${site}/data/weapons.csv`, desc: '全部武器与装备表格（UTF-8 BOM）' },
      { id: 'battles-json', format: 'json', url: `${site}/data/battles.json`, desc: '全部海战与作战行动摘要及参战编成' },
      { id: 'commanders-json', format: 'json', url: `${site}/data/commanders.json`, desc: '全部指挥官档案与任期/参战关系' },
      { id: 'sources-json', format: 'json', url: `${site}/data/sources.json`, desc: '全部文献与档案来源登记表（含 A–E 证据层级）' },
      { id: 'sources-csv', format: 'csv', url: `${site}/data/sources.csv`, desc: '全部来源登记表格（UTF-8 BOM）' },
      { id: 'disputes-json', format: 'json', url: `${site}/data/disputes.json`, desc: '全部史料争议并列论点与出处索引' },
    ],
  });
};
