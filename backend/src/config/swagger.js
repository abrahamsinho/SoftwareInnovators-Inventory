const swaggerJsdoc = require("swagger-jsdoc");

const options = {
    definition: {
        openapi: "3.0.3",

        info: {
            title: "Software Innovators Inventory API",
            version: "1.0.0",
            description:
                "API para autenticación, catálogo de sistemas, prototipos, IA y solicitudes de Software Innovators."
        },

        servers: [
            {
                url: "http://localhost:4000/api",
                description: "Servidor local"
            }
        ],

        components: {
            securitySchemes: {
                cookieAuth: {
                    type: "apiKey",
                    in: "cookie",
                    name: process.env.COOKIE_NAME || "sii_token"
                }
            },

            schemas: {
                Error: {
                    type: "object",
                    properties: {
                        success: {
                            type: "boolean",
                            example: false
                        },
                        message: {
                            type: "string",
                            example: "Ocurrió un error"
                        }
                    }
                }
            }
        }
    },

    apis: ["./src/routes/*.js"]
};

module.exports = swaggerJsdoc(options);