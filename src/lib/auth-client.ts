import { isAccountPath, normalizeLang } from './i18n';
import { REPO_URL } from './site';
import type { Lang } from './types';
import { ui, workerErrorText } from './ui-dict';

export function getPageLang(): Lang {
  if (typeof document === 'undefined') return 'zh';
  return normalizeLang(document.documentElement.lang);
}

export function getKindLabel(kind: string, lang: Lang = getPageLang()): string {
  const map = ui(lang).auth.kinds as Record<string, string>;
  return map[kind] ?? kind;
}

export function getStatusLabel(status: string, lang: Lang = getPageLang()): string {
  const map = ui(lang).auth.statuses as Record<string, string>;
  return map[status] ?? status;
}

export function getTierLabel(tier: string, lang: Lang = getPageLang()): string {
  const map = ui(lang).auth.tiers as Record<string, string>;
  return map[tier] ?? tier;
}

export interface PublicUser {
  id: string;
  email: string | null;
  emailVerified: boolean;
  displayName: string;
  avatarUrl: string | null;
  githubLogin: string | null;
  hasGithub: boolean;
  hasPassword: boolean;
  role: 'user' | 'admin';
  createdAt: string;
}

export interface AuthState {
  loaded: boolean;
  backendAvailable: boolean;
  user: PublicUser | null;
  githubEnabled: boolean;
  emailVerificationEnabled: boolean;
}

export interface FeedbackContext {
  kind?: 'correction' | 'suggestion' | 'bug' | 'other';
  entity?: string;
  entityLabel?: string;
  field?: string;
  fieldLabel?: string;
  itemLabel?: string;
  currentValue?: string;
  currentSources?: string;
  pageUrl?: string;
  fallbackHref?: string;
}

export interface FeedbackItem {
  id: number;
  kind: string;
  entity: string | null;
  entityLabel: string | null;
  field: string | null;
  fieldLabel: string | null;
  itemLabel: string | null;
  currentValue: string | null;
  currentSources: string | null;
  pageUrl: string | null;
  title: string;
  claim: string;
  evidence: string | null;
  evidenceTier: string | null;
  status: string;
  adminReply: string | null;
  adminUpdatedBy: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AdminFeedbackItem extends FeedbackItem {
  user: {
    id: string;
    displayName: string;
    email: string | null;
    githubLogin: string | null;
    avatarUrl: string | null;
  };
}

export const KIND_LABELS: Record<string, string> = {
  correction: '数据纠错',
  suggestion: '功能建议',
  bug: '页面错误',
  other: '其他反馈',
};

export const STATUS_LABELS: Record<string, string> = {
  pending: '待核查',
  reviewing: '核查中',
  accepted: '已采纳',
  rejected: '暂不采用',
  resolved: '已处理',
};

export const TIER_LABELS: Record<string, string> = {
  A: 'A · 一手档案',
  B: 'B · 同期官方出版物',
  C: 'C · 权威二次文献',
  D: 'D · 专题网站',
  E: 'E · 百科线索',
  unknown: '不确定',
};

let cachedState: AuthState = {
  loaded: false,
  backendAvailable: true,
  user: null,
  githubEnabled: false,
  emailVerificationEnabled: false,
};

let inflight: Promise<AuthState> | null = null;

export function getCachedAuthState(): AuthState {
  return cachedState;
}

export function notifyAuthChange(next: AuthState): void {
  cachedState = next;
  window.dispatchEvent(new CustomEvent<AuthState>('dockyard:auth-change', { detail: next }));
}

export function safeUrl(
  raw: string | null | undefined,
  opts: { sameOriginOnly?: boolean } = {},
): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed || /[\u0000-\u001F\u007F]/.test(trimmed)) return null;
  if (trimmed.startsWith('/')) {
    return trimmed.startsWith('//') ? null : trimmed;
  }
  try {
    const parsed = new URL(trimmed, window.location.origin);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return null;
    if (opts.sameOriginOnly && parsed.origin !== window.location.origin) return null;
    return parsed.toString();
  } catch {
    return null;
  }
}

export async function loadAuthState(force = false): Promise<AuthState> {
  if (cachedState.loaded && !force) return cachedState;
  if (inflight && !force) return inflight;
  if (
    !force &&
    !isAccountPath(window.location.pathname) &&
    !document.cookie.includes('dockyard_logged_in=1')
  ) {
    return cachedState;
  }

  inflight = (async () => {
    try {
      const resp = await fetch('/api/auth/me', {
        credentials: 'same-origin',
        headers: { Accept: 'application/json' },
      });
      const ct = resp.headers.get('content-type') ?? '';
      if (!resp.ok || !ct.includes('application/json')) {
        const next: AuthState = {
          loaded: true,
          backendAvailable: false,
          user: null,
          githubEnabled: false,
          emailVerificationEnabled: false,
        };
        notifyAuthChange(next);
        return next;
      }
      const data = (await resp.json()) as {
        user?: PublicUser | null;
        githubEnabled?: boolean;
        emailVerificationEnabled?: boolean;
      };
      const next: AuthState = {
        loaded: true,
        backendAvailable: true,
        user: data.user ?? null,
        githubEnabled: Boolean(data.githubEnabled),
        emailVerificationEnabled: Boolean(data.emailVerificationEnabled),
      };
      notifyAuthChange(next);
      return next;
    } catch {
      const next: AuthState = {
        loaded: true,
        backendAvailable: false,
        user: null,
        githubEnabled: false,
        emailVerificationEnabled: false,
      };
      notifyAuthChange(next);
      return next;
    } finally {
      inflight = null;
    }
  })();

  return inflight;
}

export async function apiRequest<T>(
  url: string,
  opts: { method?: string; body?: unknown } = {},
): Promise<{ ok: true; data: T } | { ok: false; error: string; code?: string; status: number }> {
  const lang = getPageLang();
  try {
    const headers: Record<string, string> = {
      Accept: 'application/json',
      'X-Dockyard-Lang': lang,
    };
    let bodyStr: string | undefined;
    if (opts.body !== undefined) {
      headers['Content-Type'] = 'application/json';
      bodyStr = JSON.stringify(opts.body);
    }
    const resp = await fetch(url, {
      method: opts.method ?? 'GET',
      credentials: 'same-origin',
      headers,
      body: bodyStr,
    });
    const ct = resp.headers.get('content-type') ?? '';
    if (!ct.includes('application/json')) {
      const code = resp.status === 404 ? 'backend_unavailable' : 'http_error';
      const fallback =
        resp.status === 404
          ? ui(lang).auth.workerErrors.backend_unavailable
          : lang === 'en'
            ? `Request failed (HTTP ${resp.status})`
            : `请求失败（HTTP ${resp.status}）`;
      return {
        ok: false,
        status: resp.status,
        code,
        error: resp.status === 404 ? fallback : workerErrorText(undefined, fallback, lang),
      };
    }
    const payload = (await resp.json()) as Record<string, unknown>;
    if (!resp.ok) {
      const code = typeof payload.code === 'string' ? payload.code : undefined;
      const fallback =
        typeof payload.error === 'string'
          ? payload.error
          : lang === 'en'
            ? `Request failed (HTTP ${resp.status})`
            : `操作失败（HTTP ${resp.status}）`;
      return {
        ok: false,
        status: resp.status,
        code,
        error: workerErrorText(code, fallback, lang),
      };
    }
    return { ok: true, data: payload as T };
  } catch {
    return {
      ok: false,
      status: 0,
      code: 'network_error',
      error: ui(lang).auth.workerErrors.network_error,
    };
  }
}

export function requestOpenAuth(
  tab: 'login' | 'register' = 'login',
  pendingFeedback?: FeedbackContext,
): void {
  window.dispatchEvent(
    new CustomEvent('dockyard:open-auth', { detail: { tab, pendingFeedback } }),
  );
}

export function requestOpenFeedback(ctx: FeedbackContext): void {
  window.dispatchEvent(new CustomEvent('dockyard:open-feedback', { detail: ctx }));
}

export function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function formatDateTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function buildFallbackIssueUrl(item: FeedbackItem, lang: Lang = getPageLang()): string {
  const isEn = lang === 'en';
  const lines: string[] = [];
  if (item.entityLabel || item.entity) {
    lines.push(
      isEn
        ? `Entry: ${item.entityLabel ?? ''}${item.entity ? ` (${item.entity})` : ''}`
        : `条目：${item.entityLabel ?? ''}${item.entity ? `（${item.entity}）` : ''}`,
    );
  }
  if (item.fieldLabel || item.field) {
    lines.push(isEn ? `Field: ${item.fieldLabel ?? item.field}` : `字段：${item.fieldLabel ?? item.field}`);
  } else if (item.itemLabel) {
    lines.push(isEn ? `Item: ${item.itemLabel}` : `项目：${item.itemLabel}`);
  }
  if (item.currentValue) {
    lines.push(isEn ? `Currently displayed: ${item.currentValue}` : `站点当前显示：${item.currentValue}`);
  }
  if (item.currentSources) {
    lines.push(isEn ? `Current sources: ${item.currentSources}` : `当前来源：${item.currentSources}`);
  }
  if (item.pageUrl) {
    lines.push(isEn ? `Page: ${item.pageUrl}` : `页面：${item.pageUrl}`);
  }
  lines.push('');
  lines.push('---');
  lines.push(isEn ? 'Feedback:' : '反馈内容：');
  lines.push(item.claim);
  if (item.evidence) {
    lines.push('');
    const tierTxt = item.evidenceTier ? getTierLabel(item.evidenceTier, lang) : '';
    lines.push(
      isEn
        ? `Sources${tierTxt ? ` (${tierTxt})` : ''}:`
        : `文献出处${tierTxt ? `（${tierTxt}）` : ''}：`,
    );
    lines.push(item.evidence);
  }
  const params = new URLSearchParams({
    title: item.title,
    body: lines.join('\n'),
  });
  return `${REPO_URL}/issues/new?${params.toString()}`;
}
