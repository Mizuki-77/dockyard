export interface D1Meta {
  changes?: number;
  last_row_id?: number;
}

export interface D1Result<T = Record<string, unknown>> {
  results: T[];
  success: boolean;
  meta?: D1Meta;
}

export interface D1PreparedStatement {
  bind(...values: unknown[]): D1PreparedStatement;
  first<T = Record<string, unknown>>(colName?: string): Promise<T | null>;
  run<T = Record<string, unknown>>(): Promise<D1Result<T>>;
  all<T = Record<string, unknown>>(): Promise<D1Result<T>>;
}

export interface D1Database {
  prepare(query: string): D1PreparedStatement;
}

export interface AssetsFetcher {
  fetch(request: Request): Promise<Response>;
}

export interface ExecutionContext {
  waitUntil(promise: Promise<unknown>): void;
  passThroughOnException(): void;
}

export interface Env {
  DB: D1Database;
  ASSETS: AssetsFetcher;
  IMG_ORIGIN?: string;
  APP_ORIGIN?: string;
  ADMIN_GITHUB_ID?: string;
  ADMIN_GITHUB_LOGIN?: string;
  ADMIN_EMAILS?: string;
  GITHUB_CLIENT_ID?: string;
  GITHUB_CLIENT_SECRET?: string;
  RESEND_API_KEY?: string;
  EMAIL_FROM?: string;
}

export interface UserRow {
  id: string;
  email: string | null;
  email_verified: number;
  password_hash: string | null;
  display_name: string;
  avatar_url: string | null;
  github_id: string | null;
  github_login: string | null;
  role: string;
  created_at: string;
  updated_at: string;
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

export interface FeedbackRow {
  id: number;
  user_id: string;
  kind: string;
  entity: string | null;
  entity_label: string | null;
  field: string | null;
  field_label: string | null;
  item_label: string | null;
  current_value: string | null;
  current_sources: string | null;
  page_url: string | null;
  title: string;
  claim: string;
  evidence: string | null;
  evidence_tier: string | null;
  status: string;
  admin_reply: string | null;
  admin_updated_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface AdminFeedbackRow extends FeedbackRow {
  user_display_name: string;
  user_email: string | null;
  user_github_login: string | null;
  user_avatar_url: string | null;
}
