import { hashPassword, randomHex, randomToken, sha256Hex, verifyPassword } from './crypto';
import { isEmailVerificationEnabled } from './email';
import {
  accountPathFor,
  buildCookie,
  checkRateLimit,
  detectRequestLang,
  getClientIp,
  json,
  parseCookies,
  readJson,
  sanitizeHttpsUrl,
  sanitizeReturnTo,
} from './http';
import type { D1Database, Env, PublicUser, UserRow } from './types';

export const SESSION_COOKIE = 'dockyard_sid';
const LOGGED_IN_HINT_COOKIE = 'dockyard_logged_in';
const OAUTH_STATE_COOKIE = 'dockyard_oauth_state';
const SESSION_TTL_SECONDS = 30 * 24 * 3600;
const OAUTH_STATE_TTL_SECONDS = 600;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function isGitHubEnabled(env: Env): boolean {
  return Boolean(env.GITHUB_CLIENT_ID?.trim() && env.GITHUB_CLIENT_SECRET?.trim());
}

export function isAdminUser(user: UserRow, env: Env): boolean {
  if (user.role === 'admin') return true;
  const adminGhId = env.ADMIN_GITHUB_ID?.trim();
  if (adminGhId && user.github_id === adminGhId) {
    return true;
  }
  const adminGh = env.ADMIN_GITHUB_LOGIN?.trim().toLowerCase();
  if (!adminGhId && adminGh && user.github_id && user.github_login?.toLowerCase() === adminGh) {
    return true;
  }
  if (user.email_verified === 1 && user.email && env.ADMIN_EMAILS) {
    const list = env.ADMIN_EMAILS.split(',')
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean);
    if (list.includes(user.email.toLowerCase())) return true;
  }
  return false;
}

export function toPublicUser(user: UserRow, env: Env): PublicUser {
  return {
    id: user.id,
    email: user.email,
    emailVerified: user.email_verified === 1,
    displayName: user.display_name,
    avatarUrl: user.avatar_url,
    githubLogin: user.github_login,
    hasGithub: Boolean(user.github_id),
    hasPassword: Boolean(user.password_hash),
    role: isAdminUser(user, env) ? 'admin' : 'user',
    createdAt: user.created_at,
  };
}

export async function getSessionUser(request: Request, env: Env): Promise<UserRow | null> {
  const cookies = parseCookies(request);
  const rawToken = cookies[SESSION_COOKIE];
  if (!rawToken || rawToken.length < 20) return null;

  const tokenHash = await sha256Hex(rawToken);
  const nowIso = new Date().toISOString();
  const row = await env.DB.prepare(
    `SELECT u.*
       FROM sessions s
       JOIN users u ON u.id = s.user_id
      WHERE s.token_hash = ? AND s.expires_at > ?`,
  )
    .bind(tokenHash, nowIso)
    .first<UserRow>();

  return row ?? null;
}

async function createSessionCookies(
  db: D1Database,
  userId: string,
  isHttps: boolean,
): Promise<string[]> {
  const rawToken = randomToken(32);
  const tokenHash = await sha256Hex(rawToken);
  const now = new Date();
  const nowIso = now.toISOString();
  const expiresIso = new Date(now.getTime() + SESSION_TTL_SECONDS * 1000).toISOString();

  await db
    .prepare(
      'INSERT INTO sessions (token_hash, user_id, created_at, expires_at, last_seen_at) VALUES (?, ?, ?, ?, ?)',
    )
    .bind(tokenHash, userId, nowIso, expiresIso, nowIso)
    .run();

  // Opportunistic cleanup of expired sessions
  await db.prepare('DELETE FROM sessions WHERE expires_at <= ?').bind(nowIso).run();

  return [
    buildCookie(SESSION_COOKIE, rawToken, {
      maxAge: SESSION_TTL_SECONDS,
      secure: isHttps,
    }),
    buildCookie(LOGGED_IN_HINT_COOKIE, '1', {
      maxAge: SESSION_TTL_SECONDS,
      secure: isHttps,
      httpOnly: false,
    }),
  ];
}

function clearSessionCookies(isHttps: boolean): string[] {
  return [
    buildCookie(SESSION_COOKIE, '', { maxAge: 0, secure: isHttps }),
    buildCookie(LOGGED_IN_HINT_COOKIE, '', { maxAge: 0, secure: isHttps, httpOnly: false }),
  ];
}

function resolveOAuthOrigin(url: URL, env: Env): string {
  if (url.hostname === 'localhost' || url.hostname === '127.0.0.1') {
    return url.origin;
  }
  return env.APP_ORIGIN?.replace(/\/$/, '') || url.origin;
}

function redirect(location: string, cookies?: string[]): Response {
  const headers = new Headers({
    Location: location,
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'same-origin',
  });
  if (cookies) {
    for (const c of cookies) headers.append('Set-Cookie', c);
  }
  return new Response(null, { status: 302, headers });
}

export function handleAuthConfig(env: Env): Response {
  return json({
    githubEnabled: isGitHubEnabled(env),
    emailVerificationEnabled: isEmailVerificationEnabled(env),
  });
}

export async function handleAuthMe(request: Request, env: Env): Promise<Response> {
  const user = await getSessionUser(request, env);
  const isHttps = new URL(request.url).protocol === 'https:';
  const cookies = parseCookies(request);
  const extra: Record<string, string | string[]> | undefined =
    !user && cookies[LOGGED_IN_HINT_COOKIE]
      ? {
          'Set-Cookie': buildCookie(LOGGED_IN_HINT_COOKIE, '', {
            maxAge: 0,
            secure: isHttps,
            httpOnly: false,
          }),
        }
      : undefined;
  return json(
    {
      user: user ? toPublicUser(user, env) : null,
      githubEnabled: isGitHubEnabled(env),
      emailVerificationEnabled: isEmailVerificationEnabled(env),
    },
    200,
    extra,
  );
}

export async function handleRegister(request: Request, env: Env): Promise<Response> {
  const ip = getClientIp(request);
  const allowed = await checkRateLimit(env.DB, `reg:${ip}`, 20, 15 * 60 * 1000);
  if (!allowed) {
    return json({ error: '操作过于频繁，请 15 分钟后再试', code: 'rate_limited' }, 429);
  }

  const body = await readJson<{ email?: unknown; password?: unknown; displayName?: unknown }>(
    request,
  );
  if (!body.ok) return body.response;

  const email = typeof body.data.email === 'string' ? body.data.email.trim().toLowerCase() : '';
  const password = typeof body.data.password === 'string' ? body.data.password : '';
  const rawName =
    typeof body.data.displayName === 'string' ? body.data.displayName.trim() : '';

  if (!email || email.length > 254 || !EMAIL_RE.test(email)) {
    return json({ error: '请输入有效的邮箱地址', code: 'invalid_email' }, 400);
  }
  if (password.length < 8 || password.length > 128) {
    return json({ error: '密码长度需在 8 到 128 位之间', code: 'invalid_password_length' }, 400);
  }
  const fallbackGuest = detectRequestLang(request) === 'en' ? 'Guest' : '访客';
  const displayName = rawName || email.split('@')[0].slice(0, 32) || fallbackGuest;
  if (displayName.length < 1 || displayName.length > 32) {
    return json({ error: '昵称长度需在 1 到 32 个字符之间', code: 'invalid_display_name' }, 400);
  }

  const existing = await env.DB.prepare('SELECT id FROM users WHERE email = ?')
    .bind(email)
    .first<{ id: string }>();
  if (existing) {
    return json({ error: '该邮箱已注册，请直接登录', code: 'email_taken' }, 409);
  }

  const id = `u_${randomHex(12)}`;
  const nowIso = new Date().toISOString();
  const passwordHash = await hashPassword(password);

  try {
    await env.DB.prepare(
      `INSERT INTO users
        (id, email, email_verified, password_hash, display_name, avatar_url, github_id, github_login, role, created_at, updated_at)
       VALUES (?, ?, 0, ?, ?, NULL, NULL, NULL, 'user', ?, ?)`,
    )
      .bind(id, email, passwordHash, displayName, nowIso, nowIso)
      .run();
  } catch (err) {
    if (String(err).includes('UNIQUE')) {
      return json({ error: '该邮箱已注册，请直接登录', code: 'email_taken' }, 409);
    }
    throw err;
  }

  const user = await env.DB.prepare('SELECT * FROM users WHERE id = ?')
    .bind(id)
    .first<UserRow>();
  if (!user) {
    return json({ error: '创建账号失败，请重试', code: 'account_create_failed' }, 500);
  }

  const isHttps = new URL(request.url).protocol === 'https:';
  const cookies = await createSessionCookies(env.DB, user.id, isHttps);
  return json({ user: toPublicUser(user, env) }, 201, { 'Set-Cookie': cookies });
}

export async function handleLogin(request: Request, env: Env): Promise<Response> {
  const ip = getClientIp(request);
  const allowed = await checkRateLimit(env.DB, `login:${ip}`, 20, 15 * 60 * 1000);
  if (!allowed) {
    return json({ error: '登录尝试过于频繁，请 15 分钟后再试', code: 'rate_limited' }, 429);
  }

  const body = await readJson<{ email?: unknown; password?: unknown }>(request);
  if (!body.ok) return body.response;

  const email = typeof body.data.email === 'string' ? body.data.email.trim().toLowerCase() : '';
  const password = typeof body.data.password === 'string' ? body.data.password : '';

  if (!email || !password) {
    return json({ error: '请填写邮箱和密码', code: 'missing_credentials' }, 400);
  }

  const emailAllowed = await checkRateLimit(env.DB, `login_email:${email}`, 10, 15 * 60 * 1000);
  if (!emailAllowed) {
    return json({ error: '该邮箱登录尝试过于频繁，请 15 分钟后再试', code: 'rate_limited' }, 429);
  }

  const user = await env.DB.prepare('SELECT * FROM users WHERE email = ?')
    .bind(email)
    .first<UserRow>();
  if (!user || !user.password_hash) {
    return json({ error: '邮箱或密码错误', code: 'invalid_credentials' }, 401);
  }

  const valid = await verifyPassword(password, user.password_hash);
  if (!valid) {
    return json({ error: '邮箱或密码错误', code: 'invalid_credentials' }, 401);
  }

  const isHttps = new URL(request.url).protocol === 'https:';
  const cookies = await createSessionCookies(env.DB, user.id, isHttps);
  return json({ user: toPublicUser(user, env) }, 200, { 'Set-Cookie': cookies });
}

export async function handleLogout(request: Request, env: Env): Promise<Response> {
  const cookies = parseCookies(request);
  const rawToken = cookies[SESSION_COOKIE];
  if (rawToken) {
    const tokenHash = await sha256Hex(rawToken);
    await env.DB.prepare('DELETE FROM sessions WHERE token_hash = ?').bind(tokenHash).run();
  }
  const isHttps = new URL(request.url).protocol === 'https:';
  return json({ ok: true }, 200, { 'Set-Cookie': clearSessionCookies(isHttps) });
}

export async function handleUpdateProfile(request: Request, env: Env): Promise<Response> {
  const user = await getSessionUser(request, env);
  if (!user) return json({ error: '请先登录', code: 'auth_required' }, 401);

  const body = await readJson<{ displayName?: unknown }>(request);
  if (!body.ok) return body.response;

  const displayName =
    typeof body.data.displayName === 'string' ? body.data.displayName.trim() : '';
  if (displayName.length < 1 || displayName.length > 32) {
    return json({ error: '昵称长度需在 1 到 32 个字符之间', code: 'invalid_display_name' }, 400);
  }

  const nowIso = new Date().toISOString();
  await env.DB.prepare('UPDATE users SET display_name = ?, updated_at = ? WHERE id = ?')
    .bind(displayName, nowIso, user.id)
    .run();

  const updated = await env.DB.prepare('SELECT * FROM users WHERE id = ?')
    .bind(user.id)
    .first<UserRow>();
  return json({ user: toPublicUser(updated ?? { ...user, display_name: displayName }, env) });
}

export async function handleUpdatePassword(request: Request, env: Env): Promise<Response> {
  const user = await getSessionUser(request, env);
  if (!user) return json({ error: '请先登录', code: 'auth_required' }, 401);

  const allowed = await checkRateLimit(env.DB, `pwd:${user.id}`, 10, 15 * 60 * 1000);
  if (!allowed) {
    return json({ error: '操作过于频繁，请 15 分钟后再试', code: 'rate_limited' }, 429);
  }

  const body = await readJson<{ currentPassword?: unknown; newPassword?: unknown }>(request);
  if (!body.ok) return body.response;

  const currentPassword =
    typeof body.data.currentPassword === 'string' ? body.data.currentPassword : '';
  const newPassword = typeof body.data.newPassword === 'string' ? body.data.newPassword : '';

  if (newPassword.length < 8 || newPassword.length > 128) {
    return json({ error: '新密码长度需在 8 到 128 位之间', code: 'invalid_password_length' }, 400);
  }

  if (user.password_hash) {
    if (!currentPassword) {
      return json({ error: '请输入当前密码', code: 'missing_current_password' }, 400);
    }
    const ok = await verifyPassword(currentPassword, user.password_hash);
    if (!ok) {
      return json({ error: '当前密码不正确', code: 'invalid_current_password' }, 401);
    }
  }

  const newHash = await hashPassword(newPassword);
  const nowIso = new Date().toISOString();
  await env.DB.prepare('UPDATE users SET password_hash = ?, updated_at = ? WHERE id = ?')
    .bind(newHash, nowIso, user.id)
    .run();

  // Revoke all existing sessions and rotate the current session cookie
  await env.DB.prepare('DELETE FROM sessions WHERE user_id = ?').bind(user.id).run();
  const isHttps = new URL(request.url).protocol === 'https:';
  const cookies = await createSessionCookies(env.DB, user.id, isHttps);
  return json({ ok: true }, 200, { 'Set-Cookie': cookies });
}

export async function handleGitHubStart(request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url);
  const cookies = parseCookies(request);
  const rawReturnTo = url.searchParams.get('return_to');
  const accountBase = accountPathFor(rawReturnTo, cookies, request.headers.get('referer'));
  const returnTo = sanitizeReturnTo(rawReturnTo, accountBase);

  if (!isGitHubEnabled(env)) {
    return redirect(`${accountBase}?error=github_not_configured`);
  }

  const origin = resolveOAuthOrigin(url, env);
  if (url.origin !== origin) {
    return redirect(`${origin}/api/auth/github?return_to=${encodeURIComponent(returnTo)}`);
  }

  const ip = getClientIp(request);
  const allowed = await checkRateLimit(env.DB, `gh_start:${ip}`, 30, 15 * 60 * 1000);
  if (!allowed) {
    return redirect(`${accountBase}?error=rate_limited`);
  }

  const state = randomHex(32);
  const now = new Date();
  const nowIso = now.toISOString();
  const expiresIso = new Date(now.getTime() + OAUTH_STATE_TTL_SECONDS * 1000).toISOString();

  await env.DB.prepare('DELETE FROM oauth_states WHERE expires_at <= ?').bind(nowIso).run();
  await env.DB.prepare(
    'INSERT INTO oauth_states (state, return_to, created_at, expires_at) VALUES (?, ?, ?, ?)',
  )
    .bind(state, returnTo, nowIso, expiresIso)
    .run();

  const redirectUri = `${origin}/api/auth/github/callback`;
  const authUrl = new URL('https://github.com/login/oauth/authorize');
  authUrl.searchParams.set('client_id', env.GITHUB_CLIENT_ID!.trim());
  authUrl.searchParams.set('redirect_uri', redirectUri);
  authUrl.searchParams.set('scope', 'read:user user:email');
  authUrl.searchParams.set('state', state);

  const isHttps = url.protocol === 'https:';
  const stateCookie = buildCookie(OAUTH_STATE_COOKIE, state, {
    maxAge: OAUTH_STATE_TTL_SECONDS,
    secure: isHttps,
  });

  return redirect(authUrl.toString(), [stateCookie]);
}

interface GitHubTokenResp {
  access_token?: string;
  error?: string;
}

interface GitHubUserResp {
  id?: number;
  login?: string;
  name?: string | null;
  avatar_url?: string | null;
  email?: string | null;
}

interface GitHubEmailResp {
  email: string;
  primary: boolean;
  verified: boolean;
}

export async function handleGitHubCallback(request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url);
  const isHttps = url.protocol === 'https:';
  const clearState = buildCookie(OAUTH_STATE_COOKIE, '', { maxAge: 0, secure: isHttps });
  const cookies = parseCookies(request);
  const referer = request.headers.get('referer');
  let accountBase = accountPathFor(null, cookies, referer);

  if (!isGitHubEnabled(env)) {
    return redirect(`${accountBase}?error=github_not_configured`, [clearState]);
  }

  const code = url.searchParams.get('code');
  const state = url.searchParams.get('state');
  const cookieState = cookies[OAUTH_STATE_COOKIE];

  if (!code || !state || !cookieState || cookieState !== state) {
    return redirect(`${accountBase}?error=oauth_state`, [clearState]);
  }

  const nowIso = new Date().toISOString();
  const stateRow = await env.DB.prepare(
    'SELECT state, return_to, expires_at FROM oauth_states WHERE state = ?',
  )
    .bind(state)
    .first<{ state: string; return_to: string; expires_at: string }>();

  await env.DB.prepare('DELETE FROM oauth_states WHERE state = ?').bind(state).run();

  if (!stateRow || stateRow.expires_at <= nowIso) {
    return redirect(`${accountBase}?error=oauth_state`, [clearState]);
  }

  accountBase = accountPathFor(stateRow.return_to, cookies, referer);
  const returnTo = sanitizeReturnTo(stateRow.return_to, accountBase);
  const origin = resolveOAuthOrigin(url, env);
  const redirectUri = `${origin}/api/auth/github/callback`;

  let tokenData: GitHubTokenResp;
  let ghUser: GitHubUserResp;
  let verifiedEmail: string | null = null;

  try {
    const tokenResp = await fetch('https://github.com/login/oauth/access_token', {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        'User-Agent': 'Dockyard-Archive',
      },
      body: JSON.stringify({
        client_id: env.GITHUB_CLIENT_ID!.trim(),
        client_secret: env.GITHUB_CLIENT_SECRET!.trim(),
        code,
        redirect_uri: redirectUri,
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (!tokenResp.ok) {
      return redirect(`${accountBase}?error=github_failed`, [clearState]);
    }
    tokenData = (await tokenResp.json()) as GitHubTokenResp;
    if (!tokenData.access_token) {
      return redirect(`${accountBase}?error=github_failed`, [clearState]);
    }

    const ghHeaders = {
      Authorization: `Bearer ${tokenData.access_token}`,
      Accept: 'application/vnd.github+json',
      'User-Agent': 'Dockyard-Archive',
    };

    const userResp = await fetch('https://api.github.com/user', {
      headers: ghHeaders,
      signal: AbortSignal.timeout(8000),
    });
    if (!userResp.ok) {
      return redirect(`${accountBase}?error=github_failed`, [clearState]);
    }
    ghUser = (await userResp.json()) as GitHubUserResp;
    if (!ghUser.id || !ghUser.login) {
      return redirect(`${accountBase}?error=github_failed`, [clearState]);
    }

    const emailsResp = await fetch('https://api.github.com/user/emails', {
      headers: ghHeaders,
      signal: AbortSignal.timeout(8000),
    });
    if (emailsResp.ok) {
      const emails = (await emailsResp.json()) as GitHubEmailResp[];
      if (Array.isArray(emails)) {
        const primary = emails.find((e) => e.primary && e.verified) ?? emails.find((e) => e.verified);
        if (primary?.email) {
          verifiedEmail = primary.email.trim().toLowerCase();
        }
      }
    }
  } catch {
    return redirect(`${accountBase}?error=github_failed`, [clearState]);
  }

  const githubId = String(ghUser.id);
  const githubLogin = ghUser.login!;
  const avatarUrl = sanitizeHttpsUrl(ghUser.avatar_url);
  const displayName = (ghUser.name?.trim() || githubLogin).slice(0, 32);

  const adminGhId = env.ADMIN_GITHUB_ID?.trim();
  const adminGh = env.ADMIN_GITHUB_LOGIN?.trim().toLowerCase();
  const isOwnerGh = adminGhId
    ? githubId === adminGhId
    : Boolean(adminGh && githubLogin.toLowerCase() === adminGh);

  const existingByGh = await env.DB.prepare('SELECT * FROM users WHERE github_id = ?')
    .bind(githubId)
    .first<UserRow>();
  const currentUser = await getSessionUser(request, env);

  let targetUserId: string;

  if (existingByGh) {
    // If already logged in as a different user and trying to bind, reject
    if (currentUser && currentUser.id !== existingByGh.id) {
      return redirect(`${accountBase}?error=github_bound`, [clearState]);
    }
    const nextRole = isOwnerGh ? 'admin' : existingByGh.role;
    await env.DB.prepare(
      'UPDATE users SET github_login = ?, avatar_url = ?, role = ?, updated_at = ? WHERE id = ?',
    )
      .bind(githubLogin, avatarUrl, nextRole, nowIso, existingByGh.id)
      .run();
    targetUserId = existingByGh.id;
  } else if (currentUser) {
    if (currentUser.github_id) {
      return redirect(`${accountBase}?error=github_already_bound`, [clearState]);
    }
    // Bind GitHub to currently signed-in account
    const nextRole = isOwnerGh ? 'admin' : currentUser.role;
    await env.DB.prepare(
      'UPDATE users SET github_id = ?, github_login = ?, avatar_url = COALESCE(avatar_url, ?), role = ?, updated_at = ? WHERE id = ?',
    )
      .bind(githubId, githubLogin, avatarUrl, nextRole, nowIso, currentUser.id)
      .run();
    targetUserId = currentUser.id;
  } else {
    // New GitHub login: only merge into existing email row if that email is already verified
    let linkedUser: UserRow | null = null;
    let emailToStore: string | null = verifiedEmail;

    if (verifiedEmail) {
      const byEmail = await env.DB.prepare('SELECT * FROM users WHERE email = ?')
        .bind(verifiedEmail)
        .first<UserRow>();
      if (byEmail) {
        if (byEmail.email_verified === 1) {
          linkedUser = byEmail;
        } else {
          // Prevent pre-account takeover: do NOT merge into an unverified password account
          emailToStore = null;
        }
      }
    }

    if (linkedUser) {
      const nextRole = isOwnerGh ? 'admin' : linkedUser.role;
      await env.DB.prepare(
        'UPDATE users SET github_id = ?, github_login = ?, avatar_url = COALESCE(avatar_url, ?), role = ?, updated_at = ? WHERE id = ?',
      )
        .bind(githubId, githubLogin, avatarUrl, nextRole, nowIso, linkedUser.id)
        .run();
      targetUserId = linkedUser.id;
    } else {
      targetUserId = `u_${randomHex(12)}`;
      const role = isOwnerGh ? 'admin' : 'user';
      await env.DB.prepare(
        `INSERT INTO users
          (id, email, email_verified, password_hash, display_name, avatar_url, github_id, github_login, role, created_at, updated_at)
         VALUES (?, ?, ?, NULL, ?, ?, ?, ?, ?, ?, ?)`,
      )
        .bind(
          targetUserId,
          emailToStore,
          emailToStore ? 1 : 0,
          displayName,
          avatarUrl,
          githubId,
          githubLogin,
          role,
          nowIso,
          nowIso,
        )
        .run();
    }
  }

  const sessionCookies = await createSessionCookies(env.DB, targetUserId, isHttps);
  return redirect(returnTo, [clearState, ...sessionCookies]);
}
