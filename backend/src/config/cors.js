const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "::1"]);

function isLocalHost(hostname) {
    return LOCAL_HOSTS.has(hostname.toLowerCase().replace(/^\[|\]$/g, ""));
}

function normalizeOrigin(value) {
    let url;
    try {
        url = new URL(value);
    } catch {
        throw new Error(`Origen CORS inválido: ${value}`);
    }

    if (!["http:", "https:"].includes(url.protocol)) {
        throw new Error(`El origen CORS debe usar HTTP o HTTPS: ${value}`);
    }

    return url.origin;
}

function isAllowedOrigin(origin, configuredOrigins, environment = process.env.NODE_ENV) {
    if (!origin) return true;

    let requestUrl;
    try {
        requestUrl = new URL(origin);
    } catch {
        return false;
    }

    const requestOrigin = requestUrl.origin;
    if (configuredOrigins.includes(requestOrigin)) return true;
    if (environment === "production" || !isLocalHost(requestUrl.hostname)) return false;

    return configuredOrigins.some((configuredOrigin) => {
        const configuredUrl = new URL(configuredOrigin);
        return isLocalHost(configuredUrl.hostname)
            && configuredUrl.protocol === requestUrl.protocol;
    });
}

function createCorsOptions(clientUrl = process.env.CLIENT_URL) {
    const configuredOrigins = (clientUrl || "http://localhost:5173")
        .split(",")
        .map((origin) => normalizeOrigin(origin.trim()));

    return {
        credentials: true,
        origin(origin, callback) {
            if (isAllowedOrigin(origin, configuredOrigins)) return callback(null, true);
            return callback(new Error("Origen no permitido por CORS"));
        }
    };
}

module.exports = { createCorsOptions, isAllowedOrigin, normalizeOrigin };
