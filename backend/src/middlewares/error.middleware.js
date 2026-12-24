function notFound(req, res, next) {
    const error = new Error(`Ruta no encontrada: ${req.method} ${req.originalUrl}`);
    error.statusCode = 404;
    next(error);
}

function errorHandler(err, req, res, next) {
    let statusCode = err.statusCode || (res.statusCode >= 400 ? res.statusCode : 500);
    let message = err.message || "Error interno del servidor";

    if (err.name === "ValidationError") {
        statusCode = 400;
        message = Object.values(err.errors).map((item) => item.message).join(", ");
    } else if (err.name === "CastError") {
        statusCode = 400;
        message = "Identificador inválido";
    } else if (err.code === 11000) {
        statusCode = 409;
        message = "Ya existe un registro con ese dato";
    } else if (err.name === "JsonWebTokenError" || err.name === "TokenExpiredError") {
        statusCode = 401;
        message = "Sesión inválida o expirada";
    }

    if (process.env.NODE_ENV !== "production") console.error(err);

    res.status(statusCode).json({
        success: false,
        message,
        ...(process.env.NODE_ENV !== "production" ? { stack: err.stack } : {})
    });
}

module.exports = { notFound, errorHandler };
