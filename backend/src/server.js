const path = require("path");
const fs = require("fs");

// Permite iniciar desde la raíz del proyecto o desde /backend.
const envCandidates = [
    path.resolve(process.cwd(), ".env"),
    path.resolve(__dirname, "../../.env"),
    path.resolve(__dirname, "../.env")
];
const envPath = envCandidates.find((candidate) => fs.existsSync(candidate));
require("dotenv").config(envPath ? { path: envPath } : undefined);

const app = require("./app");
const connectDatabase = require("./config/database");

const PORT = Number(process.env.PORT) || 4000;

async function startServer() {
    try {
        if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
            throw new Error("JWT_SECRET debe existir y tener al menos 32 caracteres. Revisa el .env de la raíz.");
        }

        await connectDatabase();

        const server = app.listen(PORT, () => {
            console.log("-----------------------------------");
            console.log(`Servidor ejecutándose en http://localhost:${PORT}`);
            console.log(`Swagger disponible en http://localhost:${PORT}/api-docs`);
            console.log(`Health: http://localhost:${PORT}/api/health`);
            console.log("-----------------------------------");
        });

        const shutdown = (signal) => {
            console.log(`\n${signal}: cerrando servidor...`);
            server.close(async () => {
                await require("./config/database").pool.end();
                process.exit(0);
            });
        };
        process.on("SIGINT", () => shutdown("SIGINT"));
        process.on("SIGTERM", () => shutdown("SIGTERM"));
    } catch (error) {
        console.error("No se pudo iniciar el servidor:", error.message);
        process.exit(1);
    }
}

startServer();
