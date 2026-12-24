CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS users (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 name VARCHAR(100) NOT NULL,
 email VARCHAR(255) NOT NULL UNIQUE,
 password TEXT NOT NULL,
 role VARCHAR(20) NOT NULL DEFAULT 'user' CHECK(role IN ('user','admin')),
 is_active BOOLEAN NOT NULL DEFAULT TRUE,
 created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
 updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS projects (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 name VARCHAR(180) NOT NULL, slug VARCHAR(180) NOT NULL UNIQUE,
 category VARCHAR(20) NOT NULL DEFAULT 'other' CHECK(category IN ('gym','store','other')),
 description TEXT NOT NULL, features JSONB NOT NULL DEFAULT '[]',
 github_url TEXT NOT NULL DEFAULT '', demo_url TEXT NOT NULL DEFAULT '',
 screenshots JSONB NOT NULL DEFAULT '[]', is_published BOOLEAN NOT NULL DEFAULT TRUE,
 created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS prototypes (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 name VARCHAR(180) NOT NULL,
 system_type VARCHAR(20) NOT NULL CHECK(system_type IN ('gym','store','other')),
 description TEXT NOT NULL DEFAULT '',
 status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK(status IN ('draft','ready','submitted')),
 current_html TEXT NOT NULL DEFAULT '', requirements JSONB NOT NULL DEFAULT '[]',
 versions JSONB NOT NULL DEFAULT '[]',
 created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_prototypes_user_id ON prototypes(user_id);
CREATE TABLE IF NOT EXISTS conversations (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 prototype_id UUID NOT NULL UNIQUE REFERENCES prototypes(id) ON DELETE CASCADE,
 user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 messages JSONB NOT NULL DEFAULT '[]',
 created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS requests (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 prototype_id UUID REFERENCES prototypes(id) ON DELETE SET NULL,
 name VARCHAR(180) NOT NULL, email VARCHAR(255) NOT NULL,
 phone VARCHAR(60) NOT NULL DEFAULT '', company VARCHAR(180) NOT NULL DEFAULT '',
 details TEXT NOT NULL, budget VARCHAR(120) NOT NULL DEFAULT '',
 status VARCHAR(30) NOT NULL DEFAULT 'pending'
 CHECK(status IN ('pending','contacted','in_progress','accepted','rejected','closed')),
 admin_notes TEXT NOT NULL DEFAULT '',
 created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_requests_user_id ON requests(user_id);
