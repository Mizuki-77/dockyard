-- Dockyard D1 index hardening & duplicate index cleanup

CREATE INDEX IF NOT EXISTS idx_oauth_states_expires_at ON oauth_states(expires_at);
CREATE INDEX IF NOT EXISTS idx_feedbacks_created_at ON feedbacks(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_rate_limits_reset_at ON rate_limits(reset_at);
DROP INDEX IF EXISTS idx_users_email;
DROP INDEX IF EXISTS idx_users_github_id;
