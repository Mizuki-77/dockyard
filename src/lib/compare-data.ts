import { buildCompareIndex, getClasses, enumLabel, primaryValue, NATION_ORDER } from './data';

export interface CmpIndexShip {
  id: string;
  name: string;
  en: string;
  classId: string;
  className: string;
  nation: string;
  nationLabel: string;
  type: string;
  typeLabel: string;
  spanShort: string;
  hay: string;
}

export interface CmpClassGroup {
  key: string;
  label: string;
  ships: CmpIndexShip[];
}

export interface CmpSubGroup {
  key: string;
  label: string;
  count: number;
  classes: CmpClassGroup[];
}

export interface CmpBranch {
  key: string;
  label: string;
  en: string;
  count: number;
  subs: CmpSubGroup[];
}

export const TYPE_ORDER = [
  'battleship',
  'battlecruiser',
  'aircraft_carrier',
  'light_carrier',
  'escort_carrier',
  'seaplane_carrier',
  'heavy_cruiser',
  'light_cruiser',
  'armored_cruiser',
  'protected_cruiser',
  'coastal_defence_ship',
  'monitor',
  'destroyer_leader',
  'destroyer',
  'destroyer_escort',
  'torpedo_boat',
  'frigate',
  'corvette',
  'submarine',
  'minelayer',
  'auxiliary',
];

export function buildEnrichedCompareData() {
  const idx = buildCompareIndex();
  const classesAll = getClasses();

  const classOfShip = new Map<string, string>();
  for (const c of classesAll) {
    for (const sid of c.class_of ?? []) classOfShip.set(sid, c.id);
  }
  const classById = new Map(classesAll.map((c) => [c.id, c]));

  const enrichedShips = idx.ships.map((s) => {
    const cid = s.classId ?? classOfShip.get(s.id) ?? '';
    const cls = cid ? classById.get(cid) : undefined;
    const nation = primaryValue(s.id, 'identity.nation') ?? 'other';
    const type = primaryValue(s.id, 'identity.ship_type') ?? 'other';
    const nationLabel = enumLabel(nation, 'zh') || nation;
    const typeLabel = enumLabel(type, 'zh') || type;
    const classNameZh = cls?.name.zh ?? s.className?.zh ?? '未分级';
    const classNameEn = cls?.name.en ?? s.className?.en ?? '';
    const spanShort = `${s.span.from.slice(0, 4)}–${s.span.to.slice(0, 4)}`;
    const bareZh = s.name.zh.endsWith('号') ? s.name.zh.slice(0, -1) : s.name.zh;
    const hay = [
      s.id,
      s.name.zh,
      bareZh,
      s.name.en ?? '',
      cid,
      classNameZh,
      classNameEn,
      nationLabel,
      typeLabel,
    ]
      .join(' ')
      .toLowerCase();

    return {
      ...s,
      nation,
      nationLabel,
      type,
      typeLabel,
      classNameZh,
      spanShort,
      hay,
    };
  });

  const toIndexShip = (s: (typeof enrichedShips)[number]): CmpIndexShip => ({
    id: s.id,
    name: s.name.zh,
    en: s.name.en ?? '',
    classId: s.classId ?? '',
    className: s.classNameZh,
    nation: s.nation,
    nationLabel: s.nationLabel,
    type: s.type,
    typeLabel: s.typeLabel,
    spanShort: s.spanShort,
    hay: s.hay,
  });

  function groupByClass(list: (typeof enrichedShips)[number][]): CmpClassGroup[] {
    const byCls = new Map<string, { label: string; ships: CmpIndexShip[] }>();
    for (const s of list) {
      const key = s.classId || `_none_${s.id}`;
      const existing = byCls.get(key);
      if (existing) {
        existing.ships.push(toIndexShip(s));
      } else {
        byCls.set(key, { label: s.classNameZh, ships: [toIndexShip(s)] });
      }
    }
    return [...byCls.entries()]
      .sort((a, b) => a[1].label.localeCompare(b[1].label, 'zh'))
      .map(([key, v]) => ({
        key,
        label: v.label,
        ships: v.ships.slice().sort((a, b) => a.name.localeCompare(b.name, 'zh')),
      }));
  }

  const nationsPresent = [
    ...NATION_ORDER.filter((n) => enrichedShips.some((s) => s.nation === n)),
    ...[...new Set(enrichedShips.map((s) => s.nation))].filter((n) => !NATION_ORDER.includes(n)),
  ];

  const typesPresent = [
    ...TYPE_ORDER.filter((t) => enrichedShips.some((s) => s.type === t)),
    ...[...new Set(enrichedShips.map((s) => s.type))].filter((t) => !TYPE_ORDER.includes(t)),
  ];

  const nationTree: CmpBranch[] = nationsPresent
    .map((nat) => {
      const inNat = enrichedShips.filter((s) => s.nation === nat);
      const subs: CmpSubGroup[] = typesPresent
        .map((t) => {
          const inType = inNat.filter((s) => s.type === t);
          if (inType.length === 0) return null;
          return {
            key: t,
            label: enumLabel(t, 'zh') || t,
            count: inType.length,
            classes: groupByClass(inType),
          };
        })
        .filter((x): x is CmpSubGroup => x !== null);
      return {
        key: nat,
        label: enumLabel(nat, 'zh') || nat,
        en: enumLabel(nat, 'en') || nat,
        count: inNat.length,
        subs,
      };
    })
    .filter((b) => b.count > 0);

  const typeTree: CmpBranch[] = typesPresent
    .map((t) => {
      const inType = enrichedShips.filter((s) => s.type === t);
      const subs: CmpSubGroup[] = nationsPresent
        .map((nat) => {
          const inNat = inType.filter((s) => s.nation === nat);
          if (inNat.length === 0) return null;
          return {
            key: nat,
            label: enumLabel(nat, 'zh') || nat,
            count: inNat.length,
            classes: groupByClass(inNat),
          };
        })
        .filter((x): x is CmpSubGroup => x !== null);
      return {
        key: t,
        label: enumLabel(t, 'zh') || t,
        en: enumLabel(t, 'en') || t,
        count: inType.length,
        subs,
      };
    })
    .filter((b) => b.count > 0);

  return {
    idx,
    enrichedShips,
    nationsPresent,
    nationTree,
    typeTree,
  };
}
