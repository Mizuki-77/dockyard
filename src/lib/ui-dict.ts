// ============================================================================
// 强类型中英双语界面字典（tsc / astro check 编译期强制双语键齐全）
// ============================================================================

import type { Lang } from './types';

export interface UiDict {
  langMeta: {
    htmlLang: string;
    ogLocale: string;
    siteName: string;
    switchLabel: string;
    switchTitle: string;
    enPendingBadge: string;
    enPendingNotice: string;
  };
  nav: {
    home: string;
    ships: string;
    classes: string;
    weapons: string;
    battles: string;
    operations: string;
    commanders: string;
    compare: string;
    sources: string;
    help: string;
    search: string;
    searchPlaceholder: string;
    account: string;
    signIn: string;
    skipToContent: string;
    menu: string;
  };
  common: {
    loading: string;
    empty: string;
    viewAll: string;
    copy: string;
    copied: string;
    reportError: string;
    originalPage: string;
    licenseTier: string;
    disputed: string;
    noImage: string;
    groupShot: string;
    expandAll: string;
    collapseAll: string;
    showMore: string;
    close: string;
    cancel: string;
    submit: string;
    save: string;
    backHome: string;
    notFoundTitle: string;
    notFoundDesc: string;
  };
  auth: {
    kinds: {
      correction: string;
      suggestion: string;
      bug: string;
      other: string;
    };
    statuses: {
      pending: string;
      reviewing: string;
      accepted: string;
      rejected: string;
      resolved: string;
    };
    tiers: {
      A: string;
      B: string;
      C: string;
      D: string;
      E: string;
      unknown: string;
    };
    workerErrors: Record<string, string>;
  };
}

export const UI_DICT: Record<Lang, UiDict> = {
  zh: {
    langMeta: {
      htmlLang: 'zh-CN',
      ogLocale: 'zh_CN',
      siteName: '船坞 Dockyard',
      switchLabel: 'EN',
      switchTitle: 'Switch to English',
      enPendingBadge: '待译',
      enPendingNotice: '该条目英文版正在整理中，暂显示中文原文。',
    },
    nav: {
      home: '首页',
      ships: '战舰',
      classes: '舰级',
      weapons: '武器',
      battles: '海战',
      operations: '行动',
      commanders: '指挥官',
      compare: '对比',
      sources: '来源',
      help: '帮助',
      search: '搜索',
      searchPlaceholder: '搜索舰艇、武器、海战、指挥官…',
      account: '账号',
      signIn: '登录',
      skipToContent: '跳到主要内容',
      menu: '菜单',
    },
    common: {
      loading: '加载中…',
      empty: '暂无条目',
      viewAll: '查看全部',
      copy: '复制',
      copied: '已复制 ✓',
      reportError: '报告错误',
      originalPage: '原始页面',
      licenseTier: '授权档位',
      disputed: '存在争议',
      noImage: '无图',
      groupShot: '合影',
      expandAll: '全部展开',
      collapseAll: '全部收起',
      showMore: '显示更多',
      close: '关闭',
      cancel: '取消',
      submit: '提交',
      save: '保存',
      backHome: '返回首页',
      notFoundTitle: '页面不存在',
      notFoundDesc: '没有找到这个地址，可能已移动或输入有误。',
    },
    auth: {
      kinds: {
        correction: '数据纠错',
        suggestion: '功能建议',
        bug: '页面错误',
        other: '其他反馈',
      },
      statuses: {
        pending: '待核查',
        reviewing: '核查中',
        accepted: '已采纳',
        rejected: '暂不采用',
        resolved: '已处理',
      },
      tiers: {
        A: 'A · 一手档案',
        B: 'B · 同期官方出版物',
        C: 'C · 权威二次文献',
        D: 'D · 专题网站',
        E: 'E · 百科线索',
        unknown: '不确定',
      },
      workerErrors: {
        csrf_rejected: '跨站请求被拒绝',
        not_found: '接口不存在',
        internal_error: '服务器处理失败，请稍后重试',
        invalid_content_type: '请求格式需为 application/json',
        payload_too_large: '请求体过大',
        invalid_json_object: '无效的 JSON 对象',
        invalid_json: 'JSON 解析失败',
        rate_limited: '操作过于频繁，请稍后再试',
        invalid_email: '请输入有效的邮箱地址',
        invalid_password_length: '密码长度需在 8 到 128 位之间',
        invalid_display_name: '昵称长度需在 1 到 32 个字符之间',
        email_taken: '该邮箱已注册，请直接登录',
        account_create_failed: '创建账号失败，请重试',
        missing_credentials: '请填写邮箱和密码',
        invalid_credentials: '邮箱或密码错误',
        auth_required: '请先登录',
        missing_current_password: '请输入当前密码',
        invalid_current_password: '当前密码不正确',
        claim_too_short: '请填写至少 5 个字的更正说明或反馈内容',
        evidence_required: '数据纠错请附可核查的文献出处（书名页码、档案号或专题站链接）',
        admin_required: '需要管理员权限',
        invalid_status: '无效的审核状态',
        feedback_not_found: '反馈记录不存在',
        email_not_configured: '邮件发信服务尚未配置',
        email_provider_error: '发信接口返回异常',
        github_not_configured: '尚未配置 GitHub 登录',
        oauth_state: '登录校验已失效，请重新发起',
        github_failed: 'GitHub 登录失败，请稍后重试',
        github_bound: '该 GitHub 账号已绑定其他用户',
        github_already_bound: '当前账号已绑定 GitHub',
        network_error: '网络连接失败，请稍后重试',
        backend_unavailable: '当前预览环境未启动后端服务（请使用 wrangler dev 或访问线上站点）',
        http_error: '请求失败，请稍后重试',
      },
    },
  },
  en: {
    langMeta: {
      htmlLang: 'en',
      ogLocale: 'en_US',
      siteName: 'Dockyard',
      switchLabel: '中文',
      switchTitle: '切换到中文',
      enPendingBadge: 'EN pending',
      enPendingNotice: 'English translation is pending for this entry; showing Chinese original.',
    },
    nav: {
      home: 'Home',
      ships: 'Ships',
      classes: 'Classes',
      weapons: 'Weapons',
      battles: 'Battles',
      operations: 'Operations',
      commanders: 'Commanders',
      compare: 'Compare',
      sources: 'Sources',
      help: 'Help',
      search: 'Search',
      searchPlaceholder: 'Search ships, weapons, battles, commanders…',
      account: 'Account',
      signIn: 'Sign in',
      skipToContent: 'Skip to main content',
      menu: 'Menu',
    },
    common: {
      loading: 'Loading…',
      empty: 'No entries yet',
      viewAll: 'View all',
      copy: 'Copy',
      copied: 'Copied ✓',
      reportError: 'Report error',
      originalPage: 'Source page',
      licenseTier: 'License tier',
      disputed: 'Disputed',
      noImage: 'No image',
      groupShot: 'Group photo',
      expandAll: 'Expand all',
      collapseAll: 'Collapse all',
      showMore: 'Show more',
      close: 'Close',
      cancel: 'Cancel',
      submit: 'Submit',
      save: 'Save',
      backHome: 'Back to home',
      notFoundTitle: 'Page not found',
      notFoundDesc: 'The requested page does not exist or may have moved.',
    },
    auth: {
      kinds: {
        correction: 'Data correction',
        suggestion: 'Suggestion',
        bug: 'Bug report',
        other: 'Other feedback',
      },
      statuses: {
        pending: 'Pending',
        reviewing: 'Reviewing',
        accepted: 'Accepted',
        rejected: 'Declined',
        resolved: 'Resolved',
      },
      tiers: {
        A: 'A · Primary source',
        B: 'B · Contemporary official publication',
        C: 'C · Authoritative secondary literature',
        D: 'D · Specialist website',
        E: 'E · Encyclopedia lead',
        unknown: 'Unknown',
      },
      workerErrors: {
        csrf_rejected: 'Cross-origin request rejected.',
        not_found: 'API endpoint not found.',
        internal_error: 'Server error. Please try again later.',
        invalid_content_type: 'Request Content-Type must be application/json.',
        payload_too_large: 'Request payload is too large.',
        invalid_json_object: 'Invalid JSON object.',
        invalid_json: 'Failed to parse JSON body.',
        rate_limited: 'Too many requests. Please try again later.',
        invalid_email: 'Please enter a valid email address.',
        invalid_password_length: 'Password must be between 8 and 128 characters.',
        invalid_display_name: 'Display name must be between 1 and 32 characters.',
        email_taken: 'This email is already registered. Please sign in instead.',
        account_create_failed: 'Failed to create account. Please try again.',
        missing_credentials: 'Please enter both email and password.',
        invalid_credentials: 'Incorrect email or password.',
        auth_required: 'Please sign in first.',
        missing_current_password: 'Please enter your current password.',
        invalid_current_password: 'Current password is incorrect.',
        claim_too_short: 'Please provide at least 5 characters describing the issue or correction.',
        evidence_required: 'Data corrections require verifiable source citations (title/page, archive ID, or specialist link).',
        admin_required: 'Administrator privileges required.',
        invalid_status: 'Invalid review status.',
        feedback_not_found: 'Feedback record not found.',
        email_not_configured: 'Email delivery service is not configured.',
        email_provider_error: 'Email provider returned an error.',
        github_not_configured: 'GitHub sign-in is not configured.',
        oauth_state: 'Sign-in session expired. Please try again.',
        github_failed: 'GitHub sign-in failed. Please try again later.',
        github_bound: 'This GitHub account is already linked to another user.',
        github_already_bound: 'This account is already linked to GitHub.',
        network_error: 'Network error. Please try again later.',
        backend_unavailable: 'Backend API is unavailable in this preview (use wrangler dev or the live site).',
        http_error: 'Request failed. Please try again later.',
      },
    },
  },
};

export function ui(lang: Lang): UiDict {
  return UI_DICT[lang] ?? UI_DICT.zh;
}

export function workerErrorText(
  code: string | undefined,
  fallback: string,
  lang: Lang,
): string {
  const dict = ui(lang).auth.workerErrors;
  if (code && dict[code]) return dict[code];
  if (fallback) return fallback;
  return dict.http_error;
}
