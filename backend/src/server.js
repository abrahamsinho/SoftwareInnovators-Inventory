require("dotenv").config();

const app = require("./app");

const connectDatabase = require("./config/database");
const openBrowser = require("./utils/openBrowser");

const PORT = process.env.PORT || 4000;

async function startServer() {

    try {

        // Validar secreto JWT
        if (
            !process.env.JWT_SECRET ||
            process.env.JWT_SECRET.length < 32
        ) {
            throw new Error(
                "JWT_SECRET debe existir y tener al menos 32 caracteres"
            );
        }

        // Conectar base de datos
        await connectDatabase();

        // Iniciar servidor
        app.listen(PORT, () => {

            console.log("-----------------------------------");

            console.log(
                `Servidor ejecutándose en http://localhost:${PORT}`
            );

            console.log(
                `Swagger disponible en http://localhost:${PORT}/api-docs`
            );

            console.log("-----------------------------------");

            if (process.env.OPEN_BROWSER === "true") {
                openBrowser(`http://localhost:${PORT}/api-docs`);
            }

        });

    } catch (error) {

        console.error(
            "No se pudo iniciar el servidor:",
            error.message
        );

        process.exit(1);
    }
}

startServer();