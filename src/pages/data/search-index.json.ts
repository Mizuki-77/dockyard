import type { APIRoute } from 'astro';
import {
  getShips,
  getClasses,
  getWeaponIndex,
  getBattles,
  getOperations,
  getCommanders,
  getNarratives,
  buildShipView,
  getShipEntities,
  getClass,
  getShip,
  getBattle,
  getSource,
  primaryValue,
  enumLabel,
  resolveCommanderShips,
  resolveCommanderBattles,
  getCommandersOfShip,
  operationOf,
  formatShipNameZh,
} from '../../lib/data';
import { roleOf, ROLE_LABEL, nationLabel } from '../../lib/catalog';
import { jsonResponse } from '../../lib/export';
import { plainText } from '../../lib/seo';

export interface SearchEntry {
  /** 实体类型 */
  k: 'ship' | 'class' | 'weapon' | 'battle' | 'operation' | 'commander' | 'dispute';
  id: string;
  /** 中文主标题 */
  t: string;
  /** 英文名或代号 */
  en: string;
  /** 副标题摘要 */
  sub: string;
  /** 站内路径 */
  u: string;
  /** 关联国家代码 */
  n: string[];
  /** 关联年份（4位） */
  y: string[];
  /** 涉及证据层级 A–E */
  tr: string[];
  /** 是否含史料争议 */
  d: 0 | 1;
  /** 扩展检索关键词 */
  kw: string;
}

function extractYears(...vals: Array<string | number | null | undefined>): string[] {
  const ys = new Set<string>();
  for (const v of vals) {
    if (v === null || v === undefined) continue;
    const matches = String(v).match(/\b(18|19|20)\d{2}\b/g);
    if (matches) for (const m of matches) ys.add(m);
  }
  return [...ys].sort();
}

function tiersFromSrcIds(ids: Iterable<string>): string[] {
  const ts = new Set<string>();
  for (const sid of ids) {
    const s = getSource(sid);
    if (s?.tier) ts.add(s.tier);
  }
  return [...ts].sort();
}

export const GET: APIRoute = () => {
  const items: SearchEntry[] = [];
  const allShips = getShips();
  const allBattles = getBattles();

  // 1. 战舰
  for (const s of allShips) {
    const view = buildShipView(s.id);
    const cls = s.class ? getClass(s.class) : undefined;
    const entities = getShipEntities(s, cls);
    const nation = primaryValue(s.id, 'identity.nation');
    const shipType = primaryValue(s.id, 'identity.ship_type');
    const era = primaryValue(s.id, 'identity.era');
    const srcIds = new Set<string>();
    for (const f of view?.facts ?? []) {
      for (const sid of f.src ?? []) srcIds.add(sid);
    }
    const shipBattles = allBattles.filter((b) =>
      (b.belligerents ?? []).some((side) =>
        (side.ships ?? []).some((bs) => bs.ship_id === s.id),
      ),
    );
    const cmdrs = getCommandersOfShip(s.id);
    const years = extractYears(
      view?.range.from,
      view?.range.to,
      ...shipBattles.map((b) => b.date.from),
    );

    const subParts = [
      nation ? enumLabel(nation, 'zh') : '',
      shipType ? enumLabel(shipType, 'zh') : '',
      cls?.name.zh ?? '',
      view ? `${view.range.from.slice(0, 4)}–${view.range.to.slice(0, 4)}` : '',
    ].filter(Boolean);

    const kwParts = [
      s.id,
      cls?.name.zh ?? '',
      cls?.name.en ?? '',
      nation ? enumLabel(nation, 'zh') : '',
      shipType ? enumLabel(shipType, 'zh') : '',
      era ? enumLabel(era, 'zh') : '',
      ...entities.weapons.map((w) => w.label),
      ...shipBattles.map((b) => b.name.zh),
      ...cmdrs.map((c) => c.commander.name.zh),
      ...(view?.narratives ?? []).map((n) => n.question.zh),
    ].filter(Boolean);

    items.push({
      k: 'ship',
      id: s.id,
      t: formatShipNameZh(s.name.zh),
      en: s.name.en ?? '',
      sub: subParts.join(' · '),
      u: `/ships/${s.id}/`,
      n: nation ? [nation] : [],
      y: years,
      tr: tiersFromSrcIds(srcIds),
      d: (view?.narratives.length ?? 0) > 0 ? 1 : 0,
      kw: kwParts.join(' '),
    });
  }

  // 2. 舰级
  for (const c of getClasses()) {
    const nation = c.facts?.find((f) => !f.about && f.field === 'identity.nation')?.value as string | undefined;
    const shipType = c.facts?.find((f) => !f.about && f.field === 'identity.ship_type')?.value as string | undefined;
    const members = allShips.filter((s) => s.class === c.id);
    const srcIds = new Set<string>();
    for (const f of c.facts ?? []) {
      for (const sid of f.src ?? []) srcIds.add(sid);
    }
    const subParts = [
      nation ? enumLabel(nation, 'zh') : '',
      shipType ? enumLabel(shipType, 'zh') : '',
      `收录 ${members.length} 舰`,
    ].filter(Boolean);

    items.push({
      k: 'class',
      id: c.id,
      t: c.name.zh,
      en: c.name.en ?? '',
      sub: subParts.join(' · '),
      u: `/classes/${c.id}/`,
      n: nation ? [nation] : [],
      y: extractYears(...(c.facts ?? []).map((f) => f.valid?.from as string | undefined)),
      tr: tiersFromSrcIds(srcIds),
      d: 0,
      kw: [
        c.id,
        nation ? enumLabel(nation, 'zh') : '',
        shipType ? enumLabel(shipType, 'zh') : '',
        ...members.map((m) => `${m.name.zh} ${m.name.en ?? ''}`),
      ]
        .filter(Boolean)
        .join(' '),
    });
  }

  // 3. 武器
  for (const w of getWeaponIndex().values()) {
    const role = roleOf(w.id, w.categories[0]);
    const srcIds = new Set<string>();
    const fittedNames: string[] = [];
    for (const s of w.sources) {
      fittedNames.push(s.ownerName);
      for (const f of s.facts) {
        for (const sid of f.src ?? []) srcIds.add(sid);
      }
    }
    const subParts = [
      ROLE_LABEL[role].zh,
      w.nations.map((n) => nationLabel(n).zh).join('/'),
      `装于 ${w.fittedClassIds.length} 级`,
    ].filter(Boolean);

    items.push({
      k: 'weapon',
      id: w.id,
      t: w.label,
      en: w.designations.filter((d) => d !== w.label).slice(0, 2).join(' / '),
      sub: subParts.join(' · '),
      u: `/weapons/${w.id}/`,
      n: w.nations,
      y: [],
      tr: tiersFromSrcIds(srcIds),
      d: 0,
      kw: [
        w.id,
        ROLE_LABEL[role].zh,
        ...w.categories,
        ...w.designations,
        ...w.nations.map((n) => nationLabel(n).zh),
        ...fittedNames,
      ]
        .filter(Boolean)
        .join(' '),
    });
  }

  // 4. 海战
  for (const b of allBattles) {
    const op = operationOf(b.id);
    const srcIds = new Set<string>();
    for (const ev of [...(b.timeline ?? []), ...(b.hits_received ?? []), ...(b.consequences ?? [])]) {
      for (const sid of ev.src ?? []) srcIds.add(sid);
    }
    const shipNames: string[] = [];
    const nations = new Set<string>();
    for (const side of b.belligerents ?? []) {
      for (const sh of side.ships ?? []) {
        shipNames.push(sh.name);
        if (sh.ship_id) {
          const nat = primaryValue(sh.ship_id, 'identity.nation');
          if (nat) nations.add(nat);
        }
      }
    }
    const years = extractYears(b.date.from, b.date.to);
    const subParts = [
      String(b.date.from),
      b.location?.zh ?? '',
      op ? `属 ${op.name.zh}` : '',
      `${(b.timeline ?? []).length} 个事件`,
    ].filter(Boolean);

    items.push({
      k: 'battle',
      id: b.id,
      t: b.name.zh,
      en: b.name.en ?? '',
      sub: subParts.join(' · '),
      u: `/battles/${b.id}/`,
      n: [...nations],
      y: years,
      tr: tiersFromSrcIds(srcIds),
      d: (b.narrative_refs?.length ?? 0) > 0 ? 1 : 0,
      kw: [
        b.id,
        b.location?.zh ?? '',
        b.theater ?? '',
        op?.name.zh ?? '',
        plainText(b.summary?.zh, 120),
        ...shipNames,
      ]
        .filter(Boolean)
        .join(' '),
    });
  }

  // 5. 行动
  for (const op of getOperations()) {
    const srcIds = new Set<string>(op.src ?? []);
    for (const p of op.phases ?? []) for (const sid of p.src ?? []) srcIds.add(sid);
    const opNations = new Set<string>();
    for (const bel of op.belligerents ?? []) {
      for (const sh of bel.ships ?? []) {
        const nat = sh.ship_id ? primaryValue(sh.ship_id, 'identity.nation') : undefined;
        if (nat) opNations.add(nat);
      }
    }
    const years = extractYears(op.date.from, op.date.to);
    items.push({
      k: 'operation',
      id: op.id,
      t: op.name.zh,
      en: op.codename || op.name.en || '',
      sub: `${op.date.from}${op.date.to ? `–${op.date.to}` : ''} · ${(op.phases ?? []).length} 个阶段`,
      u: `/operations/${op.id}/`,
      n: [...opNations],
      y: years,
      tr: tiersFromSrcIds(srcIds),
      d: (op.narratives?.length ?? 0) > 0 ? 1 : 0,
      kw: [
        op.id,
        op.codename ?? '',
        plainText(op.summary?.zh, 120),
        ...(op.phases ?? []).map((p) => p.label.zh),
      ]
        .filter(Boolean)
        .join(' '),
    });
  }

  // 6. 指挥官
  for (const c of getCommanders()) {
    const ships = resolveCommanderShips(c);
    const battles = resolveCommanderBattles(c);
    const srcIds = new Set<string>(c.src ?? []);
    for (const ev of c.timeline ?? []) for (const sid of ev.src ?? []) srcIds.add(sid);
    const years = extractYears(
      c.life?.born,
      c.life?.died,
      ...ships.map((s) => s.tenure.from),
      ...battles.map((b) => b.battle.date.from),
    );
    const subParts = [
      c.nation ? enumLabel(c.nation, 'zh') : '',
      c.rank_at_post || c.rank_final || '',
      plainText(c.summary_zh, 60),
    ].filter(Boolean);

    items.push({
      k: 'commander',
      id: c.id,
      t: c.name.zh,
      en: c.name.full || c.name.en,
      sub: subParts.join(' · '),
      u: `/commanders/${c.id}/`,
      n: c.nation ? [c.nation] : [],
      y: years,
      tr: tiersFromSrcIds(srcIds),
      d: 0,
      kw: [
        c.id,
        c.name.en,
        c.rank_at_post ?? '',
        c.rank_final ?? '',
        ...ships.map((s) => s.ship.name.zh),
        ...battles.map((b) => b.battle.name.zh),
      ]
        .filter(Boolean)
        .join(' '),
    });
  }

  // 7. 史料争议
  for (const n of getNarratives()) {
    const srcIds = new Set<string>();
    const posTexts: string[] = [];
    for (const p of n.positions ?? []) {
      posTexts.push(p.claim.zh);
      for (const sid of p.source_refs ?? []) srcIds.add(sid);
    }
    const targetName = n.battle
      ? getBattle(n.battle)?.name.zh ?? n.battle
      : n.ship
        ? getShip(n.ship)?.name.zh ?? n.ship
        : '';
    const targetUrl = n.battle
      ? `/battles/${n.battle}/#disputes`
      : n.ship
        ? `/ships/${n.ship}/#disputes`
        : '/help/#dispute';
    const disputeNations = new Set<string>();
    if (n.ship) {
      const nat = primaryValue(n.ship, 'identity.nation');
      if (nat) disputeNations.add(nat);
    } else if (n.battle) {
      const b = getBattle(n.battle);
      for (const bel of b?.belligerents ?? []) {
        for (const sh of bel.ships ?? []) {
          const nat = sh.ship_id ? primaryValue(sh.ship_id, 'identity.nation') : undefined;
          if (nat) disputeNations.add(nat);
        }
      }
    }

    items.push({
      k: 'dispute',
      id: n.id,
      t: n.question.zh,
      en: n.question.en ?? '',
      sub: `${targetName ? `关联：${targetName} · ` : ''}${(n.positions ?? []).length} 种说法并列`,
      u: targetUrl,
      n: [...disputeNations],
      y: extractYears(n.question.zh, ...posTexts),
      tr: tiersFromSrcIds(srcIds),
      d: 1,
      kw: [n.id, targetName, n.status, ...posTexts].filter(Boolean).join(' '),
    });
  }

  return jsonResponse({
    generatedAt: new Date().toISOString().slice(0, 10),
    count: items.length,
    items,
  });
};
