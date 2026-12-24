const { Pool } = require("pg");

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_SSL === "true" ? { rejectUnauthorized: false } : undefined,
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 10000
});

pool.on("error", (error) => console.error("Error inesperado en PostgreSQL:", error));

async function connectDatabase() {
  if (!process.env.DATABASE_URL) throw new Error("Falta DATABASE_URL en el archivo .env");
  const client = await pool.connect();
  try { await client.query("SELECT 1"); console.log("PostgreSQL conectado correctamente"); }
  finally { client.release(); }
}
module.exports = connectDatabase;
module.exports.pool = pool;
module.exports.query = (...args) => pool.query(...args);
