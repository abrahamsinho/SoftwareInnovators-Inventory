const path = require('path');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const { Pool } = require('pg');

dotenv.config({ path: path.resolve(__dirname, '../../../.env') });

const email = (process.env.ADMIN_EMAIL || 'adminsoftwareinnovators@gmail.com').trim().toLowerCase();
const password = process.env.ADMIN_PASSWORD;

if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
  console.error('Configura ADMIN_EMAIL con un correo válido en el .env de la raíz.');
  process.exit(1);
}
if (typeof password !== 'string' || password.length < 12 || Buffer.byteLength(password, 'utf8') > 72) {
  console.error('Configura ADMIN_PASSWORD con una contraseña única de al menos 12 caracteres que no supere el límite de bcrypt en el .env de la raíz.');
  process.exit(1);
}
if (!process.env.DATABASE_URL) {
  console.error('Falta DATABASE_URL. Revisa el archivo .env de la raíz.');
  process.exit(1);
}

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_SSL === 'true' ? { rejectUnauthorized: false } : undefined,
  max: 1,
  connectionTimeoutMillis: 10000
});

async function seedAdmin() {
  const passwordHash = await bcrypt.hash(password, 12);
  const { rows } = await pool.query(
    `INSERT INTO users(name,email,password,role,is_active)
     VALUES('admin',$1,$2,'admin',TRUE)
     ON CONFLICT(email) DO UPDATE
       SET name='admin',password=EXCLUDED.password,role='admin',is_active=TRUE,updated_at=NOW()
     RETURNING id,email,role`,
    [email, passwordHash]
  );
  console.log(`Cuenta administradora lista: ${rows[0].email} (${rows[0].role}).`);
}

seedAdmin()
  .catch((error) => {
    console.error('No se pudo inicializar la cuenta administradora:', error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await pool.end();
  });
