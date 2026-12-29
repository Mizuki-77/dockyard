// ============================================================================
// 强类型中英双语界面字典（tsc / astro check 编译期强制双语键齐全）
// ============================================================================

import type { Lang } from './types';

export interface UiDict {
  langMeta: {
    htmlLang: string;
    ogLocale: string;
    siteName: string;
    defaultTitleHome: string;
    titleSuffix: string;
    defaultDesc: string;
    logoAria: string;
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
    brandAria: string;
    mainNavAria: string;
    homeFull: string;
    shipsFull: string;
    battlesFull: string;
    weaponsFull: string;
    commandersFull: string;
    compareFull: string;
    sourcesFull: string;
    helpFull: string;
    searchAria: string;
    mobSearchOpen: string;
    mobSearchAria: string;
    mobSearchPlaceholder: string;
    searchGo: string;
    accountManage: string;
    myFeedback: string;
    adminReview: string;
    signOut: string;
  };
  footer: {
    tagline1: string;
    tagline2: string;
    links: {
      search: string;
      sources: string;
      openData: string;
      feedback: string;
      support: string;
      account: string;
      settings: string;
      imageLicense: string;
      about: string;
    };
    legal: string;
  };
  sourcesPage: {
    tierDescs: Record<'A' | 'B' | 'C' | 'D' | 'E', string>;
    statusLabels: Record<'ok' | 'not_fetched' | 'blocked' | 'gone', string>;
    roleLabels: Record<'data' | 'narrative' | 'rights' | 'lead' | 'image', string>;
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
  settings: {
    buttonLabel: string;
    openAria: string;
    openTitle: string;
    kicker: string;
    title: string;
    closeAria: string;
    done: string;
    reset: string;
    resetDone: string;
    savedHint: string;
    language: {
      label: string;
      zh: string;
      en: string;
      hint: string;
    };
    theme: {
      label: string;
      system: string;
      light: string;
      dark: string;
      systemLight: string;
      systemDark: string;
    };
    fontSize: {
      label: string;
      sm: string;
      md: string;
      lg: string;
      xl: string;
      previewTitle: string;
      preview: string;
    };
    density: {
      label: string;
      compact: string;
      normal: string;
      relaxed: string;
    };
    fontStyle: {
      label: string;
      default: string;
      serif: string;
      sans: string;
    };
    decor: {
      label: string;
      desc: string;
      on: string;
      off: string;
    };
    motion: {
      label: string;
      desc: string;
      system: string;
      reduce: string;
    };
  };
}

export const UI_DICT: Record<Lang, UiDict> = {
  zh: {
    langMeta: {
      htmlLang: 'zh-CN',
      ogLocale: 'zh_CN',
      siteName: '船坞 Dockyard',
      defaultTitleHome: '船坞 Dockyard · 一战与二战战舰档案库',
      titleSuffix: '船坞',
      defaultDesc: '船坞 Dockyard：面向海战史研究者与模型制作者的一战与二战战舰资料库，分时期记录参数变更，按证据层级溯源并留存史料分歧。',
      logoAria: 'Dockyard 船坞',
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
      searchPlaceholder: '搜索舰名、武器、战役',
      account: '账号',
      signIn: '登录',
      skipToContent: '跳到主要内容',
      menu: '菜单',
      brandAria: '船坞 Dockyard 首页',
      mainNavAria: '主导航',
      homeFull: '主页',
      shipsFull: '战舰信息',
      battlesFull: '海战历史',
      weaponsFull: '武器与装备',
      commandersFull: '战舰指挥官',
      compareFull: '对比器',
      sourcesFull: '资料来源',
      helpFull: '帮助及反馈',
      searchAria: '站内搜索',
      mobSearchOpen: '打开全站搜索',
      mobSearchAria: '移动端全站搜索',
      mobSearchPlaceholder: '搜索舰名、武器、战役、人物、争议…',
      searchGo: '搜索',
      accountManage: '账号管理',
      myFeedback: '我的反馈',
      adminReview: '管理员审核',
      signOut: '退出登录',
    },
    footer: {
      tagline1: '一战与二战战舰及海战档案库，全站数据均标注出处与证据层级，史料分歧并列存录。',
      tagline2: '本站非营利运行，全站免费开放、不含广告与商业赞助，影像均标明授权来源。',
      links: {
        search: '全站搜索',
        sources: '来源体系',
        openData: '开放数据',
        feedback: '纠错与反馈',
        support: '支持本站',
        account: '账号与反馈',
        settings: '显示与语言设置',
        imageLicense: '图片授权',
        about: '关于本站',
      },
      legal: '船坞 Dockyard · 内容以史实记录为目的，不含任何政治立场',
    },
    sourcesPage: {
      tierDescs: {
        A: '原始文件、战时日志、试验报告、内阁/海军部公文、亲历者当时记录。争议时最高优先。',
        B: "当年度 Jane's Fighting Ships、海军年鉴、官方战史中的表格部分。",
        C: "Conway's All the World's Fighting Ships、Garzke & Dulin、Campbell、Okun 等经同行引用与再版的专著。",
        D: 'NavWeaps、KBismarck、combinedfleet、navypedia 等长期维护、逐条给出处或原始文件的专题站。',
        E: '维基百科等众包百科，仅用于检索线索与定位原始出处，不作为事实记录的直接来源。',
      },
      statusLabels: {
        ok: '已获取',
        not_fetched: '尚未抓取',
        blocked: '访问受阻',
        gone: '页面已失效',
      },
      roleLabels: {
        data: '数据',
        narrative: '叙事',
        rights: '授权条款',
        lead: '线索',
        image: '图源',
      },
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
    settings: {
      buttonLabel: '设置',
      openAria: '打开显示与语言设置',
      openTitle: '显示与语言设置',
      kicker: 'Preferences',
      title: '阅读与显示设置',
      closeAria: '关闭设置弹窗',
      done: '完成',
      reset: '恢复默认',
      resetDone: '已恢复默认设置',
      savedHint: '更改即时生效并保存在本机浏览器',
      language: {
        label: '界面语言',
        zh: '简体中文',
        en: 'English',
        hint: '切换后将跳转至当前页的对应语种版本',
      },
      theme: {
        label: '外观主题',
        system: '跟随系统',
        light: '暖纸日间',
        dark: '暗夜深色',
        systemLight: '当前浅色',
        systemDark: '当前深色',
      },
      fontSize: {
        label: '字体大小',
        sm: '小',
        md: '标准',
        lg: '偏大',
        xl: '大',
        previewTitle: '排版预览',
        preview: '1941 年 5 月 24 日 · 丹麦海峡海战 · 380 mm 主炮',
      },
      density: {
        label: '阅读行距与密度',
        compact: '紧凑',
        normal: '标准',
        relaxed: '宽松',
      },
      fontStyle: {
        label: '正文字体风格',
        default: '默认混排',
        serif: '典籍衬线',
        sans: '现代无衬线',
      },
      decor: {
        label: '背景纸纹与罗经装饰',
        desc: '关闭后切为纯素底，隐藏纸面噪点与两侧海图罗经纹样',
        on: '开启',
        off: '关闭',
      },
      motion: {
        label: '减少动效',
        desc: '关闭页面过渡动画与平滑滚动',
        system: '跟随系统',
        reduce: '强制关闭',
      },
    },
  },
  en: {
    langMeta: {
      htmlLang: 'en',
      ogLocale: 'en_US',
      siteName: 'Dockyard',
      defaultTitleHome: 'Dockyard · WWI & WWII Naval Archive',
      titleSuffix: 'Dockyard',
      defaultDesc: 'Dockyard: WWI & WWII warship and naval history archive with period-tracked specifications, tiered source provenance, and preserved historical disputes.',
      logoAria: 'Dockyard',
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
      searchPlaceholder: 'Search ships, battles…',
      account: 'Account',
      signIn: 'Sign in',
      skipToContent: 'Skip to main content',
      menu: 'Menu',
      brandAria: 'Dockyard Home',
      mainNavAria: 'Primary navigation',
      homeFull: 'Home',
      shipsFull: 'Ships',
      battlesFull: 'Battles',
      weaponsFull: 'Weapons',
      commandersFull: 'Commanders',
      compareFull: 'Compare',
      sourcesFull: 'Sources',
      helpFull: 'Help',
      searchAria: 'Site search',
      mobSearchOpen: 'Open site search',
      mobSearchAria: 'Mobile site search',
      mobSearchPlaceholder: 'Search ships, weapons, battles, commanders, disputes…',
      searchGo: 'Search',
      accountManage: 'Account',
      myFeedback: 'My feedback',
      adminReview: 'Admin review',
      signOut: 'Sign out',
    },
    footer: {
      tagline1: 'WWI & WWII warship and naval history archive. Every record cites its source tier, and historical disputes are preserved side by side.',
      tagline2: 'Non-profit, free-to-read archive with no ads or commercial sponsorship. All historical imagery carries verified license attribution.',
      links: {
        search: 'Search',
        sources: 'Sources',
        openData: 'Open data',
        feedback: 'Feedback',
        support: 'Support',
        account: 'Account',
        settings: 'Preferences',
        imageLicense: 'Image licensing',
        about: 'About',
      },
      legal: 'Dockyard · Documented strictly for historical reference, with no political stance',
    },
    sourcesPage: {
      tierDescs: {
        A: 'Original records, war diaries, trial reports, cabinet/admiralty dispatches, and contemporary eyewitness accounts. Highest priority in disputes.',
        B: "Contemporary Jane's Fighting Ships editions, naval yearbooks, and statistical tables in official histories.",
        C: "Peer-cited, reprinted specialist monographs such as Conway's All the World's Fighting Ships, Garzke & Dulin, Campbell, and Okun.",
        D: 'Long-running specialist sites (NavWeaps, KBismarck, combinedfleet, navypedia) citing primary documents or item-level references.',
        E: 'Crowdsourced encyclopedias such as Wikipedia. Used strictly as discovery leads to locate primary sources, never as direct fact citations.',
      },
      statusLabels: {
        ok: 'Fetched',
        not_fetched: 'Not fetched',
        blocked: 'Blocked',
        gone: 'Link dead',
      },
      roleLabels: {
        data: 'Data',
        narrative: 'Narrative',
        rights: 'Rights',
        lead: 'Lead',
        image: 'Image',
      },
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
    settings: {
      buttonLabel: 'Settings',
      openAria: 'Open display and language settings',
      openTitle: 'Display & language settings',
      kicker: 'Preferences',
      title: 'Display & Reading Settings',
      closeAria: 'Close settings',
      done: 'Done',
      reset: 'Reset to defaults',
      resetDone: 'Defaults restored',
      savedHint: 'Changes apply immediately and are saved in this browser',
      language: {
        label: 'Language',
        zh: '简体中文',
        en: 'English',
        hint: 'Navigates to the matching language version of this page',
      },
      theme: {
        label: 'Appearance',
        system: 'System',
        light: 'Warm Paper',
        dark: 'Night Chart',
        systemLight: 'Light',
        systemDark: 'Dark',
      },
      fontSize: {
        label: 'Text Size',
        sm: 'Small',
        md: 'Standard',
        lg: 'Large',
        xl: 'XL',
        previewTitle: 'Typography preview',
        preview: '24 May 1941 · Battle of the Denmark Strait · 380 mm guns',
      },
      density: {
        label: 'Reading Density',
        compact: 'Compact',
        normal: 'Standard',
        relaxed: 'Relaxed',
      },
      fontStyle: {
        label: 'Typography',
        default: 'Editorial',
        serif: 'Book Serif',
        sans: 'Clean Sans',
      },
      decor: {
        label: 'Paper Texture & Ornaments',
        desc: 'Switch to a plain solid backdrop without grain or side chart ornaments',
        on: 'On',
        off: 'Off',
      },
      motion: {
        label: 'Reduce Motion',
        desc: 'Disable transitions, animations, and smooth scrolling',
        system: 'System',
        reduce: 'Always reduce',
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
