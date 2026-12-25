// ============================================================================
// 中英双语基础工具（服务端 build 与浏览器客户端共用，零外部依赖）
// ============================================================================

import { enumLabel } from './resolve';
import type { BiText, Lang, TextField } from './types';

export const DEFAULT_LANG: Lang = 'zh';
export const SUPPORTED_LANGS: readonly Lang[] = ['zh', 'en'];
export const LANG_COOKIE = 'dockyard_lang';
export const LANG_STORAGE_KEY = 'dockyard_lang';

const NON_LOCALE_PREFIXES = [
  '/img/',
  '/data/',
  '/api/',
  '/_astro/',
  '/favicon.svg',
  '/robots.txt',
  '/sitemap.xml',
];

const HAS_HAN_RE = /[\u4e00-\u9fff]/;

export function normalizeLang(raw?: string | null): Lang {
  if (!raw) return DEFAULT_LANG;
  const v = raw.trim().toLowerCase();
  return v === 'en' || v.startsWith('en-') || v.startsWith('en_') ? 'en' : 'zh';
}

export function langFromPathname(pathname: string): Lang {
  if (!pathname) return DEFAULT_LANG;
  return pathname === '/en' || pathname.startsWith('/en/') ? 'en' : 'zh';
}

export function isAccountPath(pathname: string): boolean {
  const clean = stripLangPrefix(pathname || '/');
  return clean === '/account' || clean.startsWith('/account/');
}

export function stripLangPrefix(pathname: string): string {
  if (!pathname) return '/';
  if (pathname === '/en' || pathname === '/en/') return '/';
  if (pathname.startsWith('/en/')) return pathname.slice(3);
  return pathname.startsWith('/') ? pathname : `/${pathname}`;
}

function splitUrlParts(raw: string): { pathname: string; search: string; hash: string } {
  const hashIdx = raw.indexOf('#');
  const beforeHash = hashIdx >= 0 ? raw.slice(0, hashIdx) : raw;
  const hash = hashIdx >= 0 ? raw.slice(hashIdx) : '';
  const qIdx = beforeHash.indexOf('?');
  const pathname = qIdx >= 0 ? beforeHash.slice(0, qIdx) : beforeHash;
  const search = qIdx >= 0 ? beforeHash.slice(qIdx) : '';
  return { pathname: pathname || '/', search, hash };
}

export function localePath(path: string, lang: Lang): string {
  if (!path) return lang === 'en' ? '/en/' : '/';
  if (
    path.startsWith('http://') ||
    path.startsWith('https://') ||
    path.startsWith('mailto:') ||
    path.startsWith('tel:') ||
    path.startsWith('#') ||
    path.startsWith('//')
  ) {
    return path;
  }
  const { pathname, search, hash } = splitUrlParts(path);
  if (NON_LOCALE_PREFIXES.some((p) => pathname === p || pathname.startsWith(p))) {
    return path;
  }
  const base = stripLangPrefix(pathname);
  const prefixed = lang === 'en' ? (base === '/' ? '/en/' : `/en${base}`) : base;
  return `${prefixed}${search}${hash}`;
}

export function switchLocalePath(
  pathname: string,
  targetLang: Lang,
  search = '',
  hash = '',
): string {
  const base = stripLangPrefix(pathname || '/');
  const targetPath = localePath(base, targetLang);
  const s = search && !search.startsWith('?') ? `?${search}` : search;
  const h = hash && !hash.startsWith('#') ? `#${hash}` : hash;
  return `${targetPath}${s}${h}`;
}

export interface PickedText {
  text: string;
  fallback: boolean;
}

export function pickText(
  val: TextField | null | undefined,
  lang: Lang,
  siblingEn?: string | null,
): PickedText {
  const enSibling = typeof siblingEn === 'string' && siblingEn.trim() ? siblingEn.trim() : '';
  if (typeof val === 'string') {
    const zh = val;
    if (lang === 'en') {
      if (enSibling) return { text: enSibling, fallback: false };
      return { text: zh, fallback: HAS_HAN_RE.test(zh) };
    }
    return { text: zh, fallback: false };
  }
  if (val && typeof val === 'object') {
    const zh = typeof val.zh === 'string' ? val.zh : '';
    const en = enSibling || (typeof val.en === 'string' && val.en.trim() ? val.en.trim() : '');
    if (lang === 'en') {
      if (en) return { text: en, fallback: false };
      return { text: zh, fallback: HAS_HAN_RE.test(zh) };
    }
    return { text: zh || en, fallback: false };
  }
  if (lang === 'en' && enSibling) {
    return { text: enSibling, fallback: false };
  }
  return { text: '', fallback: false };
}

export function tText(
  val: TextField | null | undefined,
  lang: Lang,
  siblingEn?: string | null,
): string {
  return pickText(val, lang, siblingEn).text;
}

export function formatShipName(name: BiText | string, lang: Lang): string {
  if (typeof name === 'string') {
    if (lang === 'en') return name;
    if (name.includes('号') || /[舰艇丸）)]$/.test(name)) return name;
    return `${name}号`;
  }
  if (lang === 'en') {
    return (name.en && name.en.trim()) || name.zh;
  }
  const zh = name.zh;
  if (zh.includes('号') || /[舰艇丸）)]$/.test(zh)) return zh;
  return `${zh}号`;
}

// 中文与英文分别按各自句读与长度阈值提取切片首句
const ZH_HARD_STOP = new Set(['。', '！', '？']);
const ZH_SOFT_STOP = new Set(['；', ';']);
const ZH_LEAD_MIN = 22;
const ZH_LEAD_MAX = 96;
const ZH_LEAD_HARD_MAX = 132;

const EN_LEAD_MIN = 70;
const EN_LEAD_MAX = 220;
const EN_LEAD_HARD_MAX = 280;

function stripNotePrefix(note?: string): string {
  return (note ?? '').replace(/\r\n/g, '\n').trim();
}

export function sliceNoteLeadForLang(note: string | undefined, lang: Lang = 'zh'): string {
  const text = stripNotePrefix(note);
  if (!text) return '';
  const firstPara = text.split(/\n\s*\n/)[0] ?? '';
  const flat = firstPara.replace(/\s+/g, ' ').trim();
  if (!flat) return '';

  if (lang === 'en') {
    if (flat.length <= EN_LEAD_MIN) return flat;
    const scanHard = Math.min(flat.length, EN_LEAD_HARD_MAX);
    for (let i = EN_LEAD_MIN - 1; i < scanHard; i++) {
      const ch = flat[i]!;
      const next = flat[i + 1];
      if ((ch === '.' || ch === '!' || ch === '?') && (!next || next === ' ')) {
        // 跳过常见缩写如 "No.", "Dr.", "St.", "U.S.", "HMS" 后单字母点号
        if (ch === '.' && /\b(?:No|Dr|Mr|Mrs|St|Lt|Adm|Capt|Cmdr|cf|ca|approx|vs|Vol|p|pp)$/i.test(flat.slice(Math.max(0, i - 8), i))) {
          continue;
        }
        return flat.slice(0, i + 1);
      }
    }
    let soft = -1;
    for (let i = EN_LEAD_MIN - 1; i < scanHard; i++) {
      if (flat[i] === ';') soft = i + 1;
    }
    if (soft > EN_LEAD_MIN * 1.2 && soft <= EN_LEAD_MAX) {
      return flat.slice(0, soft);
    }
    if (flat.length <= EN_LEAD_MAX) return flat;
    const head = flat.slice(0, EN_LEAD_MAX);
    const cut = Math.max(head.lastIndexOf(', '), head.lastIndexOf(' — '), head.lastIndexOf(' '));
    const body = cut > EN_LEAD_MAX * 0.5 ? head.slice(0, cut) : head;
    return body.replace(/[,;\s—]+$/, '') + '…';
  }

  if (flat.length <= ZH_LEAD_MIN) return flat;
  const hardLimit = Math.min(flat.length, ZH_LEAD_HARD_MAX);
  for (let i = 0; i < hardLimit; i++) {
    if (ZH_HARD_STOP.has(flat[i]!) && i + 1 >= ZH_LEAD_MIN) {
      return flat.slice(0, i + 1);
    }
  }
  let soft = -1;
  for (let i = 0; i < hardLimit; i++) {
    if (ZH_SOFT_STOP.has(flat[i]!) && i + 1 >= ZH_LEAD_MIN) {
      soft = i + 1;
    }
  }
  if (soft > ZH_LEAD_MIN * 1.4 && soft <= ZH_LEAD_MAX) {
    return flat.slice(0, soft);
  }
  if (flat.length <= ZH_LEAD_MAX) return flat;
  const head = flat.slice(0, ZH_LEAD_MAX);
  const cut = Math.max(
    head.lastIndexOf('，'),
    head.lastIndexOf('、'),
    head.lastIndexOf('—'),
    head.lastIndexOf(' '),
  );
  const body = cut > ZH_LEAD_MAX * 0.5 ? head.slice(0, cut) : head;
  return body.replace(/[，,、\s—]+$/, '') + '…';
}

/** 全站统一国别标签入口（委托 resolve.ts 单一权威 ENUM_LABEL）。 */
export function nationLabel(code: string, lang: Lang = 'zh'): string {
  return enumLabel(code, lang);
}
