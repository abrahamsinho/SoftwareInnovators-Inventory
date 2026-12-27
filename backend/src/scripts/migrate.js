const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { Pool } = require('pg');

const rootDir = path.resolve(__dirname, '../../..');
const envPath = path.join(rootDir, '.env');
if (fs.existsSync(envPath)) require('dotenv').config({ path: envPath });
else require('dotenv').config();

if (!process.env.DATABASE_URL) {
  console.error('Falta DATABASE_URL. Revisa el archivo .env de la raíz.');
  process.exit(1);
}

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_SSL === 'true' ? { rejectUnauthorized: false } : undefined,
  max: 3,
  connectionTimeoutMillis: 10000,
});

const migrationsDir = path.resolve(rootDir, 'database', 'migrations');
const lockId = 73190421;

async function runMigrations() {
  const client = await pool.connect();
  let lockAcquired = false;

  try {
    await client.query('SELECT pg_advisory_lock($1)', [lockId]);
    lockAcquired = true;

    await client.query(`
      CREATE TABLE IF NOT EXISTS schema_migrations (
        version VARCHAR(100) PRIMARY KEY,
        filename VARCHAR(255) NOT NULL,
        checksum CHAR(64) NOT NULL,
        applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `);

    if (!fs.existsSync(migrationsDir)) {
      throw new Error(`No existe la carpeta de migraciones: ${migrationsDir}`);
    }

    const files = fs.readdirSync(migrationsDir)
      .filter((file) => /^\d+_[a-z0-9_-]+\.sql$/i.test(file))
      .sort((a, b) => a.localeCompare(b, 'en', { numeric: true }));

    if (files.length === 0) {
      console.log('No hay migraciones pendientes ni archivos SQL en database/migrations.');
      return;
    }

    for (const filename of files) {
      const version = filename.split('_')[0];
      const sql = fs.readFileSync(path.join(migrationsDir, filename), 'utf8');
      const checksum = crypto.createHash('sha256').update(sql).digest('hex');
      const existing = await client.query(
        'SELECT filename, checksum FROM schema_migrations WHERE version = $1',
        [version]
      );

      if (existing.rowCount) {
        if (existing.rows[0].filename !== filename || existing.rows[0].checksum.trim() !== checksum) {
          throw new Error(`La migración ${filename} ya fue aplicada, pero su archivo cambió. No la edites; crea una migración nueva.`);
        }
        console.log(`✓ ${filename} (ya aplicada)`);
        continue;
      }

      await client.query('BEGIN');
      try {
        await client.query(sql);
        await client.query(
          'INSERT INTO schema_migrations (version, filename, checksum) VALUES ($1, $2, $3)',
          [version, filename, checksum]
        );
        await client.query('COMMIT');
        console.log(`✓ ${filename} aplicada correctamente`);
      } catch (error) {
        await client.query('ROLLBACK');
        throw new Error(`Falló ${filename}; se revirtieron sus cambios. Detalle: ${error.message}`);
      }
    }

    console.log('Migraciones finalizadas.');
  } finally {
    if (lockAcquired) {
      try { await client.query('SELECT pg_advisory_unlock($1)', [lockId]); } catch (_) {}
    }
    client.release();
  }
}

runMigrations()
  .catch((error) => {
    console.error('Error ejecutando migraciones:', error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await pool.end();
  });
