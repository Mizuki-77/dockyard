import type { D1Database, Env } from './types';

export function json(
  data: unknown,
  status = 200,
  extraHeaders?: Record<string, string | string[]>,
): Response {
  const headers = new Headers({
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'same-origin',
  });
  if (extraHeaders) {
    for (const [k, v] of Object.entries(extraHeaders)) {
      if (Array.isArray(v)) {
        for (const item of v) headers.append(k, item);
      } else {
        headers.set(k, v);
      }
    }
  }
  return new Response(JSON.stringify(data), { status, headers });
}

export async function readJson<T = Record<string, unknown>>(
  request: Request,
  maxBytes = 65536,
): Promise<{ ok: true; data: T } | { ok: false; response: Response }> {
  const ct = request.headers.get('content-type') ?? '';
  if (!ct.toLowerCase().includes('application/json')) {
    return { ok: false, response: json({ error: '请求格式需为 application/json' }, 415) };
  }
  const cl = Number(request.headers.get('content-length') ?? '');
  if (Number.isFinite(cl) && cl > maxBytes) {
    return { ok: false, response: json({ error: '请求体过大' }, 413) };
  }
  const text = await request.text();
  if (text.length > maxBytes || new TextEncoder().encode(text).byteLength > maxBytes) {
    return { ok: false, response: json({ error: '请求体过大' }, 413) };
  }
  try {
    const parsed = JSON.parse(text) as T;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return { ok: false, response: json({ error: '无效的 JSON 对象' }, 400) };
    }
    return { ok: true, data: parsed };
  } catch {
    return { ok: false, response: json({ error: 'JSON 解析失败' }, 400) };
  }
}

export function parseCookies(request: Request): Record<string, string> {
  const header = request.headers.get('cookie');
  const out: Record<string, string> = {};
  if (!header) return out;
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx <= 0) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (key) {
      try {
        out[key] = decodeURIComponent(val);
      } catch {
        out[key] = val;
      }
    }
  }
  return out;
}

export function buildCookie(
  name: string,
  value: string,
  opts: { maxAge: number; secure: boolean; httpOnly?: boolean; sameSite?: 'Lax' | 'Strict' },
): string {
  const parts = [
    `${name}=${encodeURIComponent(value)}`,
    'Path=/',
    `Max-Age=${opts.maxAge}`,
    `SameSite=${opts.sameSite ?? 'Lax'}`,
  ];
  if (opts.httpOnly !== false) parts.push('HttpOnly');
  if (opts.secure) parts.push('Secure');
  return parts.join('; ');
}

export function verifySameOrigin(request: Request, env: Env): boolean {
  const origin = request.headers.get('origin');
  const reqOrigin = new URL(request.url).origin;
  const appOrigin = env.APP_ORIGIN?.replace(/\/$/, '') || '';
  const isAllowed = (o: string) => o === reqOrigin || (Boolean(appOrigin) && o === appOrigin);

  if (origin) return isAllowed(origin);

  const secFetchSite = request.headers.get('sec-fetch-site')?.toLowerCase();
  if (secFetchSite && secFetchSite !== 'same-origin' && secFetchSite !== 'none') {
    return false;
  }
  const referer = request.headers.get('referer');
  if (referer) {
    try {
      return isAllowed(new URL(referer).origin);
    } catch {
      return false;
    }
  }
  return true;
}

export function sanitizePageUrl(raw: unknown, appOrigin?: string): string | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim().slice(0, 500);
  if (!trimmed || /[\u0000-\u001F\u007F]/.test(trimmed)) return null;
  if (trimmed.startsWith('/')) {
    return trimmed.startsWith('//') ? null : trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return null;
    const allowed = new Set<string>([
      'https://dockyard.top',
      'https://archive.dockyard.workers.dev',
    ]);
    if (appOrigin) allowed.add(appOrigin.replace(/\/$/, ''));
    if (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1') {
      return parsed.toString();
    }
    return allowed.has(parsed.origin) ? parsed.toString() : null;
  } catch {
    return null;
  }
}

export function sanitizeHttpsUrl(raw: unknown, maxLen = 500): string | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim().slice(0, maxLen);
  if (!trimmed || /[\u0000-\u001F\u007F]/.test(trimmed)) return null;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' ? parsed.toString() : null;
  } catch {
    return null;
  }
}

export function sanitizeReturnTo(raw: string | null | undefined): string {
  if (!raw) return '/account/';
  const trimmed = raw.trim();
  if (!trimmed.startsWith('/') || trimmed.startsWith('//') || trimmed.includes('\r') || trimmed.includes('\n')) {
    return '/account/';
  }
  return trimmed;
}

export function getClientIp(request: Request): string {
  return (
    request.headers.get('cf-connecting-ip') ??
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ??
    'local'
  );
}

export async function checkRateLimit(
  db: D1Database,
  key: string,
  limit: number,
  windowMs: number,
): Promise<boolean> {
  const now = Date.now();
  const nextReset = now + windowMs;
  const row = await db
    .prepare(
      `INSERT INTO rate_limits (key, count, reset_at) VALUES (?, 1, ?)
       ON CONFLICT(key) DO UPDATE SET
         count = CASE WHEN rate_limits.reset_at <= ? THEN 1 ELSE rate_limits.count + 1 END,
         reset_at = CASE WHEN rate_limits.reset_at <= ? THEN ? ELSE rate_limits.reset_at END
       RETURNING count`,
    )
    .bind(key, nextReset, now, now, nextReset)
    .first<{ count: number }>();

  if (Math.random() < 0.05) {
    await db.prepare('DELETE FROM rate_limits WHERE reset_at <= ?').bind(now).run();
  }

  return (row?.count ?? 1) <= limit;
}
