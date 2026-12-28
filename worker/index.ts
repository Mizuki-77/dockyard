import {
  handleAuthConfig,
  handleAuthMe,
  handleGitHubCallback,
  handleGitHubStart,
  handleLogin,
  handleLogout,
  handleRegister,
  handleUpdatePassword,
  handleUpdateProfile,
} from './auth';
import {
  handleAdminListFeedback,
  handleAdminUpdateFeedback,
  handleCreateFeedback,
  handleListMyFeedback,
} from './feedback';
import { isEnglishPath, json, verifySameOrigin } from './http';
import type { Env, ExecutionContext } from './types';

async function routeApi(request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url);
  const path = url.pathname;
  const method = request.method.toUpperCase();

  if (method === 'POST' || method === 'PATCH' || method === 'DELETE') {
    if (!verifySameOrigin(request, env)) {
      return json({ error: '跨站请求被拒绝', code: 'csrf_rejected' }, 403);
    }
  }

  if (path === '/api/health' && (method === 'GET' || method === 'HEAD')) {
    try {
      const check = await env.DB.prepare('SELECT 1 AS ok').first<{ ok: number }>();
      const healthy = check?.ok === 1;
      if (method === 'HEAD') {
        return new Response(null, {
          status: healthy ? 200 : 503,
          headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' },
        });
      }
      return json({ ok: healthy, db: healthy }, healthy ? 200 : 503);
    } catch {
      return method === 'HEAD'
        ? new Response(null, { status: 503, headers: { 'Cache-Control': 'no-store' } })
        : json({ ok: false, db: false }, 503);
    }
  }

  if (path === '/api/auth/config' && method === 'GET') {
    return handleAuthConfig(env);
  }
  if (path === '/api/auth/me' && method === 'GET') {
    return handleAuthMe(request, env);
  }
  if (path === '/api/auth/register' && method === 'POST') {
    return handleRegister(request, env);
  }
  if (path === '/api/auth/login' && method === 'POST') {
    return handleLogin(request, env);
  }
  if (path === '/api/auth/logout' && method === 'POST') {
    return handleLogout(request, env);
  }
  if (path === '/api/auth/profile' && method === 'PATCH') {
    return handleUpdateProfile(request, env);
  }
  if (path === '/api/auth/password' && method === 'POST') {
    return handleUpdatePassword(request, env);
  }
  if (path === '/api/auth/github' && method === 'GET') {
    return handleGitHubStart(request, env);
  }
  if (path === '/api/auth/github/callback' && method === 'GET') {
    return handleGitHubCallback(request, env);
  }

  if (path === '/api/feedback' && method === 'POST') {
    return handleCreateFeedback(request, env);
  }
  if (path === '/api/feedback/mine' && method === 'GET') {
    return handleListMyFeedback(request, env);
  }
  if (path === '/api/admin/feedback' && method === 'GET') {
    return handleAdminListFeedback(request, env);
  }

  const adminMatch = /^\/api\/admin\/feedback\/(\d+)$/.exec(path);
  if (adminMatch && method === 'PATCH') {
    return handleAdminUpdateFeedback(request, env, Number(adminMatch[1]));
  }

  return json({ error: '接口不存在', code: 'not_found' }, 404);
}

export default {
  async fetch(request: Request, env: Env, _ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname.startsWith('/api/')) {
      try {
        return await routeApi(request, env);
      } catch (err) {
        console.error('[dockyard-api]', err);
        return json({ error: '服务器处理失败，请稍后重试', code: 'internal_error' }, 500);
      }
    }
    const resp = await env.ASSETS.fetch(request);
    if (
      resp.status === 404 &&
      (request.method === 'GET' || request.method === 'HEAD') &&
      url.pathname.startsWith('/img/')
    ) {
      const imgOrigin = (env.IMG_ORIGIN ?? 'https://img.dockyard.top').replace(/\/+$/, '');
      if (imgOrigin) {
        return new Response(null, {
          status: 301,
          headers: {
            Location: `${imgOrigin}${url.pathname}`,
            'Cache-Control': 'public, max-age=86400',
            'X-Content-Type-Options': 'nosniff',
          },
        });
      }
    }
    const isHtmlCandidate =
      (request.method === 'GET' || request.method === 'HEAD') &&
      !/\.(?:js|mjs|css|map|png|jpe?g|webp|gif|svg|ico|avif|woff2?|ttf|json|csv|xml|txt)$/i.test(
        url.pathname,
      );
    if (resp.status === 404 && isHtmlCandidate) {
      const target404 = isEnglishPath(url.pathname) ? '/en/404/index.html' : '/404.html';
      const fallback404 = await env.ASSETS.fetch(
        new Request(new URL(target404, url.origin), { method: 'GET' }),
      );
      if (fallback404.ok) {
        return new Response(request.method === 'HEAD' ? null : fallback404.body, {
          status: 404,
          headers: fallback404.headers,
        });
      }
    }
    return resp;
  },
};
