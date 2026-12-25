import type { Env } from './types';

/**
 * 预留邮件发信适配器（当前使用邮箱+密码直连，待绑定独立域名并配置
 * RESEND_API_KEY + EMAIL_FROM 后可直接启用邮件验证码/找回密码）。
 */
export function isEmailVerificationEnabled(env: Env): boolean {
  return Boolean(env.RESEND_API_KEY?.trim() && env.EMAIL_FROM?.trim());
}

export async function sendEmail(
  env: Env,
  opts: { to: string; subject: string; html: string; text: string },
): Promise<{ ok: boolean; error?: string; code?: string }> {
  if (!isEmailVerificationEnabled(env)) {
    return { ok: false, error: '邮件发信服务尚未配置', code: 'email_not_configured' };
  }
  const resp = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${env.RESEND_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: env.EMAIL_FROM,
      to: [opts.to],
      subject: opts.subject,
      html: opts.html,
      text: opts.text,
    }),
  });
  if (!resp.ok) {
    return { ok: false, error: `发信接口返回 ${resp.status}`, code: 'email_provider_error' };
  }
  return { ok: true };
}
