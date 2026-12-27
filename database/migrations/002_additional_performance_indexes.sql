-- Índices adicionales para filtros y relaciones frecuentes.
-- CREATE INDEX IF NOT EXISTS hace segura la ejecución sobre índices ya existentes.
CREATE INDEX IF NOT EXISTS idx_users_role_active
  ON users (role, is_active);

CREATE INDEX IF NOT EXISTS idx_projects_category_created
  ON projects (category, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_prototypes_status_updated
  ON prototypes (status, updated_at DESC);

CREATE INDEX IF NOT EXISTS idx_conversations_user_updated
  ON conversations (user_id, updated_at DESC);

CREATE INDEX IF NOT EXISTS idx_requests_prototype
  ON requests (prototype_id)
  WHERE prototype_id IS NOT NULL;
