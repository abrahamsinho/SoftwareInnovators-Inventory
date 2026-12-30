CREATE TABLE IF NOT EXISTS oauth_accounts (
  provider VARCHAR(20) NOT NULL CHECK (provider IN ('google', 'microsoft')),
  provider_user_id VARCHAR(255) NOT NULL,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (provider, provider_user_id),
  UNIQUE (user_id, provider)
);
