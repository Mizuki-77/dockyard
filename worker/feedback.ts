import { getSessionUser, isAdminUser } from './auth';
import { checkRateLimit, detectRequestLang, json, readJson, sanitizePageUrl } from './http';
import type { AdminFeedbackRow, Env, FeedbackRow } from './types';

const ALLOWED_KINDS = new Set(['correction', 'suggestion', 'bug', 'other']);
const ALLOWED_STATUSES = new Set(['pending', 'reviewing', 'accepted', 'rejected', 'resolved']);
const ALLOWED_TIERS = new Set(['A', 'B', 'C', 'D', 'E', 'unknown', '']);

function cleanStr(val: unknown, maxLen: number): string {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

function serializeFeedback(row: FeedbackRow, appOrigin?: string) {
  return {
    id: row.id,
    kind: row.kind,
    entity: row.entity,
    entityLabel: row.entity_label,
    field: row.field,
    fieldLabel: row.field_label,
    itemLabel: row.item_label,
    currentValue: row.current_value,
    currentSources: row.current_sources,
    pageUrl: sanitizePageUrl(row.page_url, appOrigin),
    title: row.title,
    claim: row.claim,
    evidence: row.evidence,
    evidenceTier: row.evidence_tier,
    status: row.status,
    adminReply: row.admin_reply,
    adminUpdatedBy: row.admin_updated_by,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function serializeAdminFeedback(row: AdminFeedbackRow, appOrigin?: string) {
  return {
    ...serializeFeedback(row, appOrigin),
    user: {
      id: row.user_id,
      displayName: row.user_display_name,
      email: row.user_email,
      githubLogin: row.user_github_login,
      avatarUrl: row.user_avatar_url,
    },
  };
}

export async function handleCreateFeedback(request: Request, env: Env): Promise<Response> {
  const user = await getSessionUser(request, env);
  if (!user) return json({ error: '请先登录后再提交反馈', code: 'auth_required' }, 401);

  const allowed = await checkRateLimit(env.DB, `fb:${user.id}`, 10, 60 * 60 * 1000);
  if (!allowed) {
    return json({ error: '提交过于频繁，每小时最多提交 10 条反馈', code: 'rate_limited' }, 429);
  }

  const body = await readJson<Record<string, unknown>>(request);
  if (!body.ok) return body.response;

  const d = body.data;
  const kindRaw = cleanStr(d.kind, 32) || 'correction';
  const kind = ALLOWED_KINDS.has(kindRaw) ? kindRaw : 'other';

  const entity = cleanStr(d.entity, 120) || null;
  const entityLabel = cleanStr(d.entityLabel, 120) || null;
  const field = cleanStr(d.field, 120) || null;
  const fieldLabel = cleanStr(d.fieldLabel, 120) || null;
  const itemLabel = cleanStr(d.itemLabel, 160) || null;
  const currentValue = cleanStr(d.currentValue, 500) || null;
  const currentSources = cleanStr(d.currentSources, 500) || null;
  const pageUrl = sanitizePageUrl(d.pageUrl, env.APP_ORIGIN);
  const claim = cleanStr(d.claim, 4000);
  const evidence = cleanStr(d.evidence, 2000) || null;
  const evidenceTierRaw = cleanStr(d.evidenceTier, 16);
  const evidenceTier = ALLOWED_TIERS.has(evidenceTierRaw) ? evidenceTierRaw || null : null;

  if (claim.length < 5) {
    return json({ error: '请填写至少 5 个字的更正说明或反馈内容', code: 'claim_too_short' }, 400);
  }
  if (kind === 'correction' && (!evidence || evidence.length < 3)) {
    return json({ error: '数据纠错请附可核查的文献出处（书名页码、档案号或专题站链接）', code: 'evidence_required' }, 400);
  }

  let title = cleanStr(d.title, 160);
  if (!title) {
    const reqLang = detectRequestLang(request, d.lang, pageUrl);
    const prefixMap: Record<string, string> =
      reqLang === 'en'
        ? {
            correction: '[Correction]',
            suggestion: '[Suggestion]',
            bug: '[Bug]',
            other: '[Feedback]',
          }
        : {
            correction: '[纠错]',
            suggestion: '[建议]',
            bug: '[故障]',
            other: '[反馈]',
          };
    const prefix = prefixMap[kind] ?? (reqLang === 'en' ? '[Feedback]' : '[反馈]');
    const subject = entityLabel
      ? fieldLabel
        ? `${entityLabel} · ${fieldLabel}`
        : itemLabel
          ? `${entityLabel} · ${itemLabel}`
          : entityLabel
      : claim.replace(/\s+/g, ' ').slice(0, 40);
    title = `${prefix} ${subject}`.slice(0, 160);
  }

  const nowIso = new Date().toISOString();
  const res = await env.DB.prepare(
    `INSERT INTO feedbacks
      (user_id, kind, entity, entity_label, field, field_label, item_label,
       current_value, current_sources, page_url, title, claim, evidence,
       evidence_tier, status, admin_reply, admin_updated_by, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', NULL, NULL, ?, ?)`,
  )
    .bind(
      user.id,
      kind,
      entity,
      entityLabel,
      field,
      fieldLabel,
      itemLabel,
      currentValue,
      currentSources,
      pageUrl,
      title,
      claim,
      evidence,
      evidenceTier,
      nowIso,
      nowIso,
    )
    .run();

  const newId = res.meta?.last_row_id;
  const inserted = newId
    ? await env.DB.prepare('SELECT * FROM feedbacks WHERE id = ?').bind(newId).first<FeedbackRow>()
    : null;

  return json(
    {
      feedback: inserted
        ? serializeFeedback(inserted, env.APP_ORIGIN)
        : {
            id: newId ?? 0,
            kind,
            title,
            claim,
            evidence,
            evidenceTier,
            status: 'pending',
            createdAt: nowIso,
            updatedAt: nowIso,
          },
    },
    201,
  );
}

export async function handleListMyFeedback(request: Request, env: Env): Promise<Response> {
  const user = await getSessionUser(request, env);
  if (!user) return json({ error: '请先登录', code: 'auth_required' }, 401);

  const url = new URL(request.url);
  const limitRaw = Number(url.searchParams.get('limit') ?? '100');
  const offsetRaw = Number(url.searchParams.get('offset') ?? '0');
  const limit = Number.isFinite(limitRaw) ? Math.min(200, Math.max(1, Math.trunc(limitRaw))) : 100;
  const offset = Number.isFinite(offsetRaw) ? Math.max(0, Math.trunc(offsetRaw)) : 0;

  const res = await env.DB.prepare(
    'SELECT * FROM feedbacks WHERE user_id = ? ORDER BY created_at DESC LIMIT ? OFFSET ?',
  )
    .bind(user.id, limit, offset)
    .all<FeedbackRow>();

  return json({
    items: (res.results ?? []).map((r) => serializeFeedback(r, env.APP_ORIGIN)),
  });
}

export async function handleAdminListFeedback(request: Request, env: Env): Promise<Response> {
  const user = await getSessionUser(request, env);
  if (!user) return json({ error: '请先登录', code: 'auth_required' }, 401);
  if (!isAdminUser(user, env)) return json({ error: '需要管理员权限', code: 'admin_required' }, 403);

  const url = new URL(request.url);
  const status = url.searchParams.get('status')?.trim() ?? '';
  const limitRaw = Number(url.searchParams.get('limit') ?? '200');
  const offsetRaw = Number(url.searchParams.get('offset') ?? '0');
  const limit = Number.isFinite(limitRaw) ? Math.min(200, Math.max(1, Math.trunc(limitRaw))) : 200;
  const offset = Number.isFinite(offsetRaw) ? Math.max(0, Math.trunc(offsetRaw)) : 0;

  const countsRes = await env.DB.prepare(
    'SELECT status, COUNT(*) AS cnt FROM feedbacks GROUP BY status',
  ).all<{ status: string; cnt: number }>();

  const counts: Record<string, number> = {
    all: 0,
    pending: 0,
    reviewing: 0,
    accepted: 0,
    rejected: 0,
    resolved: 0,
  };
  for (const row of countsRes.results ?? []) {
    counts[row.status] = Number(row.cnt) || 0;
    counts.all += Number(row.cnt) || 0;
  }

  let rowsRes;
  if (status && status !== 'all' && ALLOWED_STATUSES.has(status)) {
    rowsRes = await env.DB.prepare(
      `SELECT f.*,
              u.display_name AS user_display_name,
              u.email AS user_email,
              u.github_login AS user_github_login,
              u.avatar_url AS user_avatar_url
         FROM feedbacks f
         JOIN users u ON u.id = f.user_id
        WHERE f.status = ?
        ORDER BY f.created_at DESC
        LIMIT ? OFFSET ?`,
    )
      .bind(status, limit, offset)
      .all<AdminFeedbackRow>();
  } else {
    rowsRes = await env.DB.prepare(
      `SELECT f.*,
              u.display_name AS user_display_name,
              u.email AS user_email,
              u.github_login AS user_github_login,
              u.avatar_url AS user_avatar_url
         FROM feedbacks f
         JOIN users u ON u.id = f.user_id
        ORDER BY f.created_at DESC
        LIMIT ? OFFSET ?`,
    )
      .bind(limit, offset)
      .all<AdminFeedbackRow>();
  }

  return json({
    items: (rowsRes.results ?? []).map((r) => serializeAdminFeedback(r, env.APP_ORIGIN)),
    counts,
  });
}

export async function handleAdminUpdateFeedback(
  request: Request,
  env: Env,
  feedbackId: number,
): Promise<Response> {
  const user = await getSessionUser(request, env);
  if (!user) return json({ error: '请先登录', code: 'auth_required' }, 401);
  if (!isAdminUser(user, env)) return json({ error: '需要管理员权限', code: 'admin_required' }, 403);

  const body = await readJson<{ status?: unknown; adminReply?: unknown }>(request);
  if (!body.ok) return body.response;

  const status = cleanStr(body.data.status, 32);
  if (!ALLOWED_STATUSES.has(status)) {
    return json({ error: '无效的审核状态', code: 'invalid_status' }, 400);
  }
  const adminReply = cleanStr(body.data.adminReply, 2000) || null;
  const nowIso = new Date().toISOString();

  const existing = await env.DB.prepare('SELECT id FROM feedbacks WHERE id = ?')
    .bind(feedbackId)
    .first<{ id: number }>();
  if (!existing) {
    return json({ error: '反馈记录不存在', code: 'feedback_not_found' }, 404);
  }

  await env.DB.prepare(
    'UPDATE feedbacks SET status = ?, admin_reply = ?, admin_updated_by = ?, updated_at = ? WHERE id = ?',
  )
    .bind(status, adminReply, user.display_name, nowIso, feedbackId)
    .run();

  const updated = await env.DB.prepare('SELECT * FROM feedbacks WHERE id = ?')
    .bind(feedbackId)
    .first<FeedbackRow>();

  return json({
    feedback: updated ? serializeFeedback(updated, env.APP_ORIGIN) : { id: feedbackId, status, adminReply },
  });
}
