import {
  getShips,
  getClasses,
  getWeaponIndex,
  weaponLabel,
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
  type Lang,
} from './data';
import { roleOf, ROLE_LABEL, nationLabel } from './catalog';
import { formatShipName, localePath, tText } from './i18n';
import { plainText } from './seo';

export interface SearchEntry {
  k: 'ship' | 'class' | 'weapon' | 'battle' | 'operation' | 'commander' | 'dispute';
  id: string;
  t: string;
  en: string;
  sub: string;
  u: string;
  n: string[];
  y: string[];
  tr: string[];
  d: 0 | 1;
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

export function buildSearchIndex(lang: Lang = 'zh'): {
  generatedAt: string;
  count: number;
  items: SearchEntry[];
} {
  const isEn = lang === 'en';
  const items: SearchEntry[] = [];
  const allShips = getShips();
  const allBattles = getBattles();
  const altOf = (zh: string, en: string | undefined, primary: string) =>
    isEn
      ? en && zh && zh !== primary
        ? zh
        : ''
      : en && en !== primary
        ? en
        : '';

  // 1. Ships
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

    const title = formatShipName(s.name, lang);
    const subParts = [
      nation ? enumLabel(nation, lang) : '',
      shipType ? enumLabel(shipType, lang) : '',
      cls ? tText(cls.name, lang) : '',
      view ? `${view.range.from.slice(0, 4)}–${view.range.to.slice(0, 4)}` : '',
    ].filter(Boolean);

    const kwParts = [
      s.id,
      s.name.zh,
      s.name.en ?? '',
      cls?.name.zh ?? '',
      cls?.name.en ?? '',
      nation ? `${enumLabel(nation, 'zh')} ${enumLabel(nation, 'en')}` : '',
      shipType ? `${enumLabel(shipType, 'zh')} ${enumLabel(shipType, 'en')}` : '',
      era ? `${enumLabel(era, 'zh')} ${enumLabel(era, 'en')}` : '',
      ...entities.weapons.map((w) => w.label),
      ...shipBattles.map((b) => `${b.name.zh} ${b.name.en ?? ''}`),
      ...cmdrs.map((c) => `${c.commander.name.zh} ${c.commander.name.en ?? ''}`),
      ...(view?.narratives ?? []).map((n) => `${n.question.zh} ${n.question.en ?? ''}`),
    ].filter(Boolean);

    items.push({
      k: 'ship',
      id: s.id,
      t: title,
      en: altOf(s.name.zh, s.name.en, title),
      sub: subParts.join(' · '),
      u: localePath(`/ships/${s.id}/`, lang),
      n: nation ? [nation] : [],
      y: years,
      tr: tiersFromSrcIds(srcIds),
      d: (view?.narratives.length ?? 0) > 0 ? 1 : 0,
      kw: kwParts.join(' '),
    });
  }

  // 2. Classes
  for (const c of getClasses()) {
    const nation = c.facts?.find((f) => !f.about && f.field === 'identity.nation')?.value as string | undefined;
    const shipType = c.facts?.find((f) => !f.about && f.field === 'identity.ship_type')?.value as string | undefined;
    const members = allShips.filter((s) => s.class === c.id);
    const srcIds = new Set<string>();
    for (const f of c.facts ?? []) {
      for (const sid of f.src ?? []) srcIds.add(sid);
    }
    const title = tText(c.name, lang);
    const subParts = [
      nation ? enumLabel(nation, lang) : '',
      shipType ? enumLabel(shipType, lang) : '',
      isEn
        ? `${members.length} ${members.length === 1 ? 'ship' : 'ships'}`
        : `收录 ${members.length} 舰`,
    ].filter(Boolean);

    items.push({
      k: 'class',
      id: c.id,
      t: title,
      en: altOf(c.name.zh, c.name.en, title),
      sub: subParts.join(' · '),
      u: localePath(`/classes/${c.id}/`, lang),
      n: nation ? [nation] : [],
      y: extractYears(...(c.facts ?? []).map((f) => f.valid?.from as string | undefined)),
      tr: tiersFromSrcIds(srcIds),
      d: 0,
      kw: [
        c.id,
        c.name.zh,
        c.name.en ?? '',
        nation ? `${enumLabel(nation, 'zh')} ${enumLabel(nation, 'en')}` : '',
        shipType ? `${enumLabel(shipType, 'zh')} ${enumLabel(shipType, 'en')}` : '',
        ...members.map((m) => `${m.name.zh} ${m.name.en ?? ''}`),
      ]
        .filter(Boolean)
        .join(' '),
    });
  }

  // 3. Weapons
  for (const w of getWeaponIndex().values()) {
    const role = roleOf(w.id, w.categories[0]);
    const srcIds = new Set<string>();
    const fittedNames: string[] = [];
    for (const s of w.sources) {
      fittedNames.push(s.ownerName);
      if (s.ownerNameEn) fittedNames.push(s.ownerNameEn);
      for (const f of s.facts) {
        for (const sid of f.src ?? []) srcIds.add(sid);
      }
    }
    const subParts = [
      isEn ? ROLE_LABEL[role].en : ROLE_LABEL[role].zh,
      w.nations.map((n) => (isEn ? nationLabel(n).en : nationLabel(n).zh)).join('/'),
      isEn
        ? `Fitted on ${w.fittedClassIds.length} ${w.fittedClassIds.length === 1 ? 'class' : 'classes'}`
        : `装于 ${w.fittedClassIds.length} 级`,
    ].filter(Boolean);

    const wLabel = weaponLabel(w, lang);
    const wAltDesigs = (isEn && w.designationsEn.length ? w.designationsEn : w.designations).filter(
      (d) => d !== wLabel,
    );
    items.push({
      k: 'weapon',
      id: w.id,
      t: wLabel,
      en: wAltDesigs.slice(0, 2).join(' / '),
      sub: subParts.join(' · '),
      u: localePath(`/weapons/${w.id}/`, lang),
      n: w.nations,
      y: [],
      tr: tiersFromSrcIds(srcIds),
      d: 0,
      kw: [
        w.id,
        ROLE_LABEL[role].zh,
        ROLE_LABEL[role].en,
        ...w.categories,
        ...w.designations,
        ...w.designationsEn,
        ...w.nations.map((n) => `${nationLabel(n).zh} ${nationLabel(n).en}`),
        ...fittedNames,
      ]
        .filter(Boolean)
        .join(' '),
    });
  }

  // 4. Battles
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
        if (sh.name_en) shipNames.push(sh.name_en);
        if (sh.ship_id) {
          const shipRec = getShip(sh.ship_id);
          if (shipRec) {
            shipNames.push(shipRec.name.zh);
            if (shipRec.name.en) shipNames.push(shipRec.name.en);
          }
          const nat = primaryValue(sh.ship_id, 'identity.nation');
          if (nat) nations.add(nat);
        }
      }
    }
    const title = tText(b.name, lang);
    const years = extractYears(b.date.from, b.date.to);
    const subParts = [
      String(b.date.from),
      b.location ? tText(b.location, lang) : '',
      op ? (isEn ? `Part of ${tText(op.name, lang)}` : `属 ${op.name.zh}`) : '',
      isEn
        ? `${(b.timeline ?? []).length} ${(b.timeline ?? []).length === 1 ? 'event' : 'events'}`
        : `${(b.timeline ?? []).length} 个事件`,
    ].filter(Boolean);

    items.push({
      k: 'battle',
      id: b.id,
      t: title,
      en: altOf(b.name.zh, b.name.en, title),
      sub: subParts.join(' · '),
      u: localePath(`/battles/${b.id}/`, lang),
      n: [...nations],
      y: years,
      tr: tiersFromSrcIds(srcIds),
      d: (b.narrative_refs?.length ?? 0) > 0 ? 1 : 0,
      kw: [
        b.id,
        b.name.zh,
        b.name.en ?? '',
        b.location?.zh ?? '',
        b.location?.en ?? '',
        b.theater ?? '',
        op?.name.zh ?? '',
        op?.name.en ?? '',
        plainText(tText(b.summary, lang), 120),
        ...shipNames,
      ]
        .filter(Boolean)
        .join(' '),
    });
  }

  // 5. Operations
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
    const title = tText(op.name, lang);
    const hasHan = (s: string) => /[\u4e00-\u9fff]/.test(s);
    const opAlt = isEn
      ? op.codename && !hasHan(op.codename) && op.codename !== title
        ? op.codename
        : op.name.zh !== title
          ? op.name.zh
          : ''
      : op.codename || op.name.en || '';
    const years = extractYears(op.date.from, op.date.to);
    items.push({
      k: 'operation',
      id: op.id,
      t: title,
      en: opAlt,
      sub: isEn
        ? `${op.date.from}${op.date.to ? `–${op.date.to}` : ''} · ${(op.phases ?? []).length} phases`
        : `${op.date.from}${op.date.to ? `–${op.date.to}` : ''} · ${(op.phases ?? []).length} 个阶段`,
      u: localePath(`/operations/${op.id}/`, lang),
      n: [...opNations],
      y: years,
      tr: tiersFromSrcIds(srcIds),
      d: (op.narratives?.length ?? 0) > 0 ? 1 : 0,
      kw: [
        op.id,
        op.name.zh,
        op.name.en ?? '',
        op.codename ?? '',
        plainText(tText(op.summary, lang), 120),
        ...(op.phases ?? []).map((p) => `${p.label.zh} ${p.label.en ?? ''}`),
      ]
        .filter(Boolean)
        .join(' '),
    });
  }

  // 6. Commanders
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
    const title = isEn ? c.name.en || c.name.zh : c.name.zh;
    const alt = isEn
      ? c.name.full && c.name.full !== title
        ? c.name.full
        : c.name.zh !== title
          ? c.name.zh
          : ''
      : c.name.full || c.name.en;
    const subParts = [
      c.nation ? enumLabel(c.nation, lang) : '',
      tText(c.rank_at_post, lang, c.rank_at_post_en) || tText(c.rank_final, lang, c.rank_final_en),
      plainText(tText(c.summary_zh, lang, c.summary_en), isEn ? 110 : 60),
    ].filter(Boolean);

    items.push({
      k: 'commander',
      id: c.id,
      t: title,
      en: alt,
      sub: subParts.join(' · '),
      u: localePath(`/commanders/${c.id}/`, lang),
      n: c.nation ? [c.nation] : [],
      y: years,
      tr: tiersFromSrcIds(srcIds),
      d: 0,
      kw: [
        c.id,
        c.name.zh,
        c.name.en,
        c.name.full ?? '',
        c.rank_at_post ?? '',
        c.rank_final ?? '',
        ...ships.map((s) => `${s.ship.name.zh} ${s.ship.name.en ?? ''}`),
        ...battles.map((b) => `${b.battle.name.zh} ${b.battle.name.en ?? ''}`),
      ]
        .filter(Boolean)
        .join(' '),
    });
  }

  // 7. Disputes
  for (const n of getNarratives()) {
    const srcIds = new Set<string>();
    const posTexts: string[] = [];
    for (const p of n.positions ?? []) {
      posTexts.push(p.claim.zh);
      if (p.claim.en) posTexts.push(p.claim.en);
      for (const sid of p.source_refs ?? []) srcIds.add(sid);
    }
    const targetB = n.battle ? getBattle(n.battle) : undefined;
    const targetS = !n.battle && n.ship ? getShip(n.ship) : undefined;
    const targetName = targetB
      ? tText(targetB.name, lang)
      : targetS
        ? formatShipName(targetS.name, lang)
        : n.battle ?? n.ship ?? '';
    const targetUrl = localePath(
      n.battle
        ? `/battles/${n.battle}/#disputes`
        : n.ship
          ? `/ships/${n.ship}/#disputes`
          : '/help/#dispute',
      lang,
    );
    const disputeNations = new Set<string>();
    if (n.ship) {
      const nat = primaryValue(n.ship, 'identity.nation');
      if (nat) disputeNations.add(nat);
    } else if (targetB) {
      for (const bel of targetB.belligerents ?? []) {
        for (const sh of bel.ships ?? []) {
          const nat = sh.ship_id ? primaryValue(sh.ship_id, 'identity.nation') : undefined;
          if (nat) disputeNations.add(nat);
        }
      }
    }
    const title = tText(n.question, lang);

    items.push({
      k: 'dispute',
      id: n.id,
      t: title,
      en: altOf(n.question.zh, n.question.en, title),
      sub: isEn
        ? `${targetName ? `Related: ${targetName} · ` : ''}${(n.positions ?? []).length} competing views`
        : `${targetName ? `关联：${targetName} · ` : ''}${(n.positions ?? []).length} 种说法并列`,
      u: targetUrl,
      n: [...disputeNations],
      y: extractYears(n.question.zh, n.question.en, ...posTexts),
      tr: tiersFromSrcIds(srcIds),
      d: 1,
      kw: [
        n.id,
        n.question.zh,
        n.question.en ?? '',
        targetB?.name.zh ?? '',
        targetB?.name.en ?? '',
        targetS?.name.zh ?? '',
        targetS?.name.en ?? '',
        n.status,
        ...posTexts,
      ]
        .filter(Boolean)
        .join(' '),
    });
  }

  return {
    generatedAt: new Date().toISOString().slice(0, 10),
    count: items.length,
    items,
  };
}
