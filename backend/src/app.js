const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const cookieParser = require("cookie-parser");
const rateLimit = require("express-rate-limit");
const swaggerUi = require("swagger-ui-express");

const swaggerSpec = require("./config/swagger");

// Importar rutas
const authRoutes = require("./routes/auth.routes");
const projectRoutes = require("./routes/project.routes");
const prototypeRoutes = require("./routes/prototype.routes");
const requestRoutes = require("./routes/request.routes");
const aiRoutes = require("./routes/ai.routes");

// Importar manejo de errores
const {
    notFound,
    errorHandler
} = require("./middlewares/error.middleware");

const app = express();

// Seguridad HTTP
app.use(helmet({ contentSecurityPolicy: false }));

// Configuración CORS
app.use(
    cors({
        origin:
            process.env.CLIENT_URL ||
            "http://localhost:5173",

        credentials: true
    })
);

// Procesamiento de JSON
app.use(express.json({
    limit: "1mb"
}));

app.use(
    express.urlencoded({
        extended: true
    })
);

// Cookies
app.use(cookieParser());

// Límite general de peticiones
app.use(
    "/api",
    rateLimit({
        windowMs: 15 * 60 * 1000,

        limit: 300,

        standardHeaders: "draft-7",

        legacyHeaders: false
    })
);

// Ruta de comprobación
app.get("/api/health", (req, res) => {

    res.json({
        success: true,
        message: "Software Innovators API funcionando"
    });

});

// Documentación Swagger
app.use(
    "/api-docs",
    swaggerUi.serve,
    swaggerUi.setup(swaggerSpec, {
        explorer: true,
        customSiteTitle: "Software Innovators API Docs"
    })
);

// Límites adicionales para endpoints sensibles.
const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 20,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    message: { success: false, message: "Demasiados intentos. Intenta nuevamente más tarde." }
});

// Registrar rutas
app.use("/api/auth/register", authLimiter);
app.use("/api/auth/login", authLimiter);
app.use("/api/auth", authRoutes);

app.use("/api/projects", projectRoutes);

app.use("/api/prototypes", prototypeRoutes);

app.use("/api/requests", requestRoutes);

app.use("/api/ai", aiRoutes);

// Manejo de rutas inexistentes
app.use(notFound);

// Manejo centralizado de errores
app.use(errorHandler);

module.exports = app;