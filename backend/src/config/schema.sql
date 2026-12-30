CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS users (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(), name VARCHAR(100) NOT NULL,
 email VARCHAR(255) NOT NULL UNIQUE, password TEXT NOT NULL,
 role VARCHAR(20) NOT NULL DEFAULT 'user' CHECK(role IN ('user','admin')),
 is_active BOOLEAN NOT NULL DEFAULT TRUE,
 created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS oauth_accounts (
 provider VARCHAR(20) NOT NULL CHECK (provider IN ('google', 'microsoft')),
 provider_user_id VARCHAR(255) NOT NULL,
 user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
 PRIMARY KEY (provider, provider_user_id),
 UNIQUE (user_id, provider)
);
CREATE TABLE IF NOT EXISTS projects (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(), name VARCHAR(180) NOT NULL,
 slug VARCHAR(180) NOT NULL UNIQUE,
 category VARCHAR(20) NOT NULL DEFAULT 'other' CHECK(category IN ('gym','store','other')),
 description TEXT NOT NULL, features JSONB NOT NULL DEFAULT '[]'::jsonb,
 github_url TEXT NOT NULL DEFAULT '', demo_url TEXT NOT NULL DEFAULT '',
 screenshots JSONB NOT NULL DEFAULT '[]'::jsonb, is_published BOOLEAN NOT NULL DEFAULT TRUE,
 created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS prototypes (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(), user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 name VARCHAR(180) NOT NULL, system_type VARCHAR(20) NOT NULL CHECK(system_type IN ('gym','store','other')),
 description TEXT NOT NULL DEFAULT '', status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK(status IN ('draft','ready','submitted')),
 current_html TEXT NOT NULL DEFAULT '', requirements JSONB NOT NULL DEFAULT '[]'::jsonb,
 versions JSONB NOT NULL DEFAULT '[]'::jsonb,
 created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS conversations (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(), prototype_id UUID NOT NULL UNIQUE REFERENCES prototypes(id) ON DELETE CASCADE,
 user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE, messages JSONB NOT NULL DEFAULT '[]'::jsonb,
 created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS support_conversations (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(), user_id UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
 status VARCHAR(20) NOT NULL DEFAULT 'open' CHECK(status IN ('open','closed')),
 last_message_at TIMESTAMPTZ, created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS support_messages (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(), conversation_id UUID NOT NULL REFERENCES support_conversations(id) ON DELETE CASCADE,
 sender_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 body TEXT NOT NULL CHECK(length(trim(body)) BETWEEN 1 AND 4000),
 read_at TIMESTAMPTZ, created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS requests (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(), user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 prototype_id UUID REFERENCES prototypes(id) ON DELETE SET NULL,
 name VARCHAR(180) NOT NULL, email VARCHAR(255) NOT NULL, phone VARCHAR(60) NOT NULL DEFAULT '',
 company VARCHAR(180) NOT NULL DEFAULT '', details TEXT NOT NULL, budget VARCHAR(120) NOT NULL DEFAULT '',
 status VARCHAR(30) NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','contacted','in_progress','accepted','rejected','closed')),
 admin_notes TEXT NOT NULL DEFAULT '', created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS activity_logs (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(), user_id UUID REFERENCES users(id) ON DELETE SET NULL,
 action VARCHAR(100) NOT NULL, entity_type VARCHAR(60) NOT NULL DEFAULT '', entity_id UUID,
 details JSONB NOT NULL DEFAULT '{}'::jsonb, ip_address VARCHAR(64), created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_prototypes_user_updated ON prototypes(user_id, updated_at DESC);
CREATE INDEX IF NOT EXISTS idx_requests_user_created ON requests(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_requests_status_created ON requests(status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_projects_published_created ON projects(is_published, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_activity_created ON activity_logs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_activity_user_created ON activity_logs(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_support_conversations_activity ON support_conversations(last_message_at DESC NULLS LAST, updated_at DESC);
CREATE INDEX IF NOT EXISTS idx_support_messages_conversation_created ON support_messages(conversation_id, created_at);
