// ============================================================================
// 全站阅读与显示偏好（零外部依赖，SSR 安全）
// 与 Base.astro 内联防闪烁脚本共用同一份 localStorage 键与 dataset 契约。
// ============================================================================

export const PREFS_STORAGE_KEY = 'dockyard_prefs';

export type ThemePref = 'system' | 'light' | 'dark';
export type FontSizePref = 'sm' | 'md' | 'lg' | 'xl';
export type DensityPref = 'compact' | 'normal' | 'relaxed';
export type FontStylePref = 'default' | 'serif' | 'sans';
export type DecorPref = 'on' | 'off';
export type MotionPref = 'system' | 'reduce';

export interface DockyardPrefs {
  theme: ThemePref;
  fontSize: FontSizePref;
  density: DensityPref;
  fontStyle: FontStylePref;
  decor: DecorPref;
  motion: MotionPref;
}

export const DEFAULT_PREFS: Readonly<DockyardPrefs> = {
  theme: 'system',
  fontSize: 'md',
  density: 'normal',
  fontStyle: 'default',
  decor: 'on',
  motion: 'system',
};

const THEMES = new Set<string>(['system', 'light', 'dark']);
const FONT_SIZES = new Set<string>(['sm', 'md', 'lg', 'xl']);
const DENSITIES = new Set<string>(['compact', 'normal', 'relaxed']);
const FONT_STYLES = new Set<string>(['default', 'serif', 'sans']);
const DECORS = new Set<string>(['on', 'off']);
const MOTIONS = new Set<string>(['system', 'reduce']);

export function sanitizePrefs(raw: unknown): DockyardPrefs {
  const src = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
  return {
    theme: typeof src.theme === 'string' && THEMES.has(src.theme) ? (src.theme as ThemePref) : DEFAULT_PREFS.theme,
    fontSize:
      typeof src.fontSize === 'string' && FONT_SIZES.has(src.fontSize)
        ? (src.fontSize as FontSizePref)
        : DEFAULT_PREFS.fontSize,
    density:
      typeof src.density === 'string' && DENSITIES.has(src.density)
        ? (src.density as DensityPref)
        : DEFAULT_PREFS.density,
    fontStyle:
      typeof src.fontStyle === 'string' && FONT_STYLES.has(src.fontStyle)
        ? (src.fontStyle as FontStylePref)
        : DEFAULT_PREFS.fontStyle,
    decor: typeof src.decor === 'string' && DECORS.has(src.decor) ? (src.decor as DecorPref) : DEFAULT_PREFS.decor,
    motion:
      typeof src.motion === 'string' && MOTIONS.has(src.motion) ? (src.motion as MotionPref) : DEFAULT_PREFS.motion,
  };
}

export function isDefaultPrefs(prefs: DockyardPrefs): boolean {
  return (
    prefs.theme === DEFAULT_PREFS.theme &&
    prefs.fontSize === DEFAULT_PREFS.fontSize &&
    prefs.density === DEFAULT_PREFS.density &&
    prefs.fontStyle === DEFAULT_PREFS.fontStyle &&
    prefs.decor === DEFAULT_PREFS.decor &&
    prefs.motion === DEFAULT_PREFS.motion
  );
}

export function loadPrefs(): DockyardPrefs {
  if (typeof window === 'undefined') return { ...DEFAULT_PREFS };
  try {
    const raw = window.localStorage.getItem(PREFS_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_PREFS };
    return sanitizePrefs(JSON.parse(raw));
  } catch {
    return { ...DEFAULT_PREFS };
  }
}

export function savePrefs(prefs: DockyardPrefs): void {
  if (typeof window === 'undefined') return;
  const clean = sanitizePrefs(prefs);
  try {
    if (isDefaultPrefs(clean)) {
      window.localStorage.removeItem(PREFS_STORAGE_KEY);
    } else {
      window.localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(clean));
    }
  } catch {
    /* ignore storage quota / privacy mode errors */
  }
}

export function resetPrefs(): DockyardPrefs {
  const fresh: DockyardPrefs = { ...DEFAULT_PREFS };
  savePrefs(fresh);
  applyPrefs(fresh);
  return fresh;
}

export function applyPrefs(prefs: DockyardPrefs): void {
  if (typeof document === 'undefined') return;
  const clean = sanitizePrefs(prefs);
  const root = document.documentElement;

  const meta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
  if (meta) {
    meta.content = clean.theme === 'dark' ? 'dark' : clean.theme === 'light' ? 'light' : 'light dark';
  }

  if (clean.theme === 'system') delete root.dataset.theme;
  else root.dataset.theme = clean.theme;

  if (clean.fontSize === 'md') delete root.dataset.fontSize;
  else root.dataset.fontSize = clean.fontSize;

  if (clean.density === 'normal') delete root.dataset.density;
  else root.dataset.density = clean.density;

  if (clean.fontStyle === 'default') delete root.dataset.fontStyle;
  else root.dataset.fontStyle = clean.fontStyle;

  if (clean.decor === 'on') delete root.dataset.decor;
  else root.dataset.decor = clean.decor;

  if (clean.motion === 'system') delete root.dataset.motion;
  else root.dataset.motion = clean.motion;
}
