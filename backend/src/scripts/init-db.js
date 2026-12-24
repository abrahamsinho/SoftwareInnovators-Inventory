const path = require("path");
const fs = require("fs");
const { Pool } = require("pg");

require("dotenv").config({ path: path.resolve(__dirname, "../../../.env") });

const connectDatabase = require("../config/database");

function sslConfig() {
    return process.env.DATABASE_SSL === "true"
        ? { rejectUnauthorized: false }
        : undefined;
}

function quoteIdentifier(value) {
    return `"${value.replace(/"/g, '""')}"`;
}

async function createDatabaseIfMissing() {
    const databaseUrl = new URL(process.env.DATABASE_URL);
    const databaseName = decodeURIComponent(databaseUrl.pathname.slice(1));

    if (!databaseName || databaseName === "postgres") return;

    databaseUrl.pathname = "/postgres";
    const adminPool = new Pool({
        connectionString: databaseUrl.toString(),
        ssl: sslConfig()
    });

    try {
        const result = await adminPool.query(
            "SELECT 1 FROM pg_database WHERE datname = $1",
            [databaseName]
        );

        if (!result.rowCount) {
            await adminPool.query(`CREATE DATABASE ${quoteIdentifier(databaseName)}`);
            console.log(`Base de datos ${databaseName} creada.`);
        }
    } finally {
        await adminPool.end();
    }
}

(async () => {
    try {
        await createDatabaseIfMissing();
        await connectDatabase();

        const schemaPath = path.resolve(__dirname, "../config/schema.sql");
        const schema = fs.readFileSync(schemaPath, "utf8");

        await connectDatabase.query(schema);
        console.log("Tablas creadas correctamente en PostgreSQL.");
    } catch (error) {
        console.error("Error creando tablas:", error.message);
        process.exitCode = 1;
    } finally {
        await connectDatabase.pool.end();
    }
})();
