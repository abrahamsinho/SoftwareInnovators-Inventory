
const swaggerJsdoc = require("swagger-jsdoc");

const options = {
  definition: {
    openapi: "3.0.0",

    info: {
      title: "Software Innovators Inventory API",
      version: "1.0.0",
      description:
        "API para autenticación, catálogo de sistemas, prototipos, inteligencia artificial y solicitudes de Software Innovators.",
    },

    servers: [
      {
        url: "http://localhost:4000/api",
        description: "Servidor local",
      },
    ],

    tags: [
      { name: "Auth", description: "Autenticación de usuarios" },
      { name: "Projects", description: "Gestión de proyectos" },
      { name: "Prototypes", description: "Gestión de prototipos" },
      { name: "AI", description: "Servicios de inteligencia artificial" },
      { name: "Requests", description: "Gestión de solicitudes" },
    ],

    components: {
      securitySchemes: {
        cookieAuth: {
          type: "apiKey",
          in: "cookie",
          name: "token",
        },
      },

      schemas: {
        Error: {
          type: "object",
          properties: {
            message: {
              type: "string",
              example: "Ha ocurrido un error",
            },
          },
        },

        User: {
          type: "object",
          properties: {
            _id: { type: "string" },
            name: { type: "string" },
            email: { type: "string" },
            role: {
              type: "string",
              enum: ["user", "admin"],
            },
          },
        },

        Project: {
          type: "object",
          properties: {
            _id: { type: "string" },
            name: { type: "string" },
            description: { type: "string" },
            status: { type: "string" },
          },
        },

        Prototype: {
          type: "object",
          properties: {
            _id: { type: "string" },
            name: { type: "string" },
            description: { type: "string" },
            html: { type: "string" },
            systemType: { type: "string" },
          },
        },

        Request: {
          type: "object",
          properties: {
            _id: { type: "string" },
            title: { type: "string" },
            description: { type: "string" },
            status: { type: "string" },
          },
        },
      },
    },

    paths: {
      // AUTH

      "/auth/register": {
        post: {
          tags: ["Auth"],
          summary: "Registrar usuario",
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["name", "email", "password"],
                  properties: {
                    name: { type: "string", example: "Juan Pérez" },
                    email: {
                      type: "string",
                      example: "juan@email.com",
                    },
                    password: {
                      type: "string",
                      example: "Password123",
                    },
                  },
                },
              },
            },
          },
          responses: {
            201: { description: "Usuario registrado" },
            400: {
              description: "Datos incorrectos",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/Error" },
                },
              },
            },
          },
        },
      },

      "/auth/login": {
        post: {
          tags: ["Auth"],
          summary: "Iniciar sesión",
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["email", "password"],
                  properties: {
                    email: {
                      type: "string",
                      example: "juan@email.com",
                    },
                    password: {
                      type: "string",
                      example: "Password123",
                    },
                  },
                },
              },
            },
          },
          responses: {
            200: { description: "Inicio de sesión exitoso" },
            401: { description: "Credenciales incorrectas" },
          },
        },
      },

      "/auth/logout": {
        post: {
          tags: ["Auth"],
          summary: "Cerrar sesión",
          security: [{ cookieAuth: [] }],
          responses: {
            200: { description: "Sesión cerrada" },
          },
        },
      },

      "/auth/me": {
        get: {
          tags: ["Auth"],
          summary: "Obtener usuario autenticado",
          security: [{ cookieAuth: [] }],
          responses: {
            200: { description: "Información del usuario" },
            401: { description: "No autenticado" },
          },
        },
      },

      // PROJECTS

      "/projects": {
        get: {
          tags: ["Projects"],
          summary: "Obtener proyectos publicados",
          responses: {
            200: { description: "Lista de proyectos" },
          },
        },

        post: {
          tags: ["Projects"],
          summary: "Crear proyecto",
          security: [{ cookieAuth: [] }],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    name: { type: "string" },
                    description: { type: "string" },
                    status: { type: "string" },
                  },
                },
              },
            },
          },
          responses: {
            201: { description: "Proyecto creado" },
            401: { description: "No autorizado" },
          },
        },
      },

      "/projects/{id}": {
        get: {
          tags: ["Projects"],
          summary: "Obtener proyecto por ID",
          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              schema: { type: "string" },
            },
          ],
          responses: {
            200: { description: "Proyecto encontrado" },
            404: { description: "Proyecto no encontrado" },
          },
        },

        patch: {
          tags: ["Projects"],
          summary: "Actualizar proyecto",
          security: [{ cookieAuth: [] }],
          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              schema: { type: "string" },
            },
          ],
          requestBody: {
            content: {
              "application/json": {
                schema: {
                  $ref: "#/components/schemas/Project",
                },
              },
            },
          },
          responses: {
            200: { description: "Proyecto actualizado" },
            404: { description: "Proyecto no encontrado" },
          },
        },

        delete: {
          tags: ["Projects"],
          summary: "Eliminar proyecto",
          security: [{ cookieAuth: [] }],
          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              schema: { type: "string" },
            },
          ],
          responses: {
            200: { description: "Proyecto eliminado" },
            404: { description: "Proyecto no encontrado" },
          },
        },
      },

      // PROTOTYPES

      "/prototypes": {
        get: {
          tags: ["Prototypes"],
          summary: "Listar prototipos",
          security: [{ cookieAuth: [] }],
          responses: {
            200: { description: "Lista de prototipos" },
          },
        },

        post: {
          tags: ["Prototypes"],
          summary: "Crear prototipo",
          security: [{ cookieAuth: [] }],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    name: { type: "string" },
                    description: { type: "string" },
                    systemType: { type: "string" },
                    html: { type: "string" },
                  },
                },
              },
            },
          },
          responses: {
            201: { description: "Prototipo creado" },
          },
        },
      },

      "/prototypes/{id}": {
        get: {
          tags: ["Prototypes"],
          summary: "Obtener prototipo",
          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              schema: { type: "string" },
            },
          ],
          security: [{ cookieAuth: [] }],
          responses: {
            200: { description: "Prototipo encontrado" },
            404: { description: "No encontrado" },
          },
        },

        patch: {
          tags: ["Prototypes"],
          summary: "Actualizar prototipo",
          security: [{ cookieAuth: [] }],
          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              schema: { type: "string" },
            },
          ],
          requestBody: {
            content: {
              "application/json": {
                schema: {
                  $ref: "#/components/schemas/Prototype",
                },
              },
            },
          },
          responses: {
            200: { description: "Prototipo actualizado" },
          },
        },

        delete: {
          tags: ["Prototypes"],
          summary: "Eliminar prototipo",
          security: [{ cookieAuth: [] }],
          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              schema: { type: "string" },
            },
          ],
          responses: {
            200: { description: "Prototipo eliminado" },
          },
        },
      },

      "/prototypes/{id}/html": {
        put: {
          tags: ["Prototypes"],
          summary: "Actualizar código HTML del prototipo",
          security: [{ cookieAuth: [] }],
          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              schema: { type: "string" },
            },
          ],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    html: { type: "string" },
                  },
                },
              },
            },
          },
          responses: {
            200: { description: "HTML actualizado" },
          },
        },
      },

      // AI

      "/ai/chat": {
        post: {
          tags: ["AI"],
          summary: "Enviar mensaje a la inteligencia artificial",
          security: [{ cookieAuth: [] }],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    prototypeId: { type: "string" },
                    message: {
                      type: "string",
                      example: "Ayúdame a mejorar este prototipo",
                    },
                  },
                  required: ["prototypeId", "message"],
                },
              },
            },
          },
          responses: {
            200: { description: "Respuesta de la IA" },
            401: { description: "No autenticado" },
          },
        },
      },

      "/ai/conversations/{prototypeId}": {
        get: {
          tags: ["AI"],
          summary: "Obtener historial de conversación",
          security: [{ cookieAuth: [] }],
          parameters: [
            {
              name: "prototypeId",
              in: "path",
              required: true,
              schema: { type: "string" },
            },
          ],
          responses: {
            200: { description: "Historial de conversación" },
          },
        },
      },

      // REQUESTS

      "/requests": {
        get: {
          tags: ["Requests"],
          summary: "Listar solicitudes",
          security: [{ cookieAuth: [] }],
          responses: {
            200: { description: "Lista de solicitudes" },
          },
        },

        post: {
          tags: ["Requests"],
          summary: "Crear solicitud",
          security: [{ cookieAuth: [] }],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    title: { type: "string" },
                    description: { type: "string" },
                  },
                },
              },
            },
          },
          responses: {
            201: { description: "Solicitud creada" },
          },
        },
      },

      "/prototypes/{id}/versions": {
        get: {
          tags: ["Prototypes"],
          summary: "Consultar historial de versiones del prototipo",
          security: [{ cookieAuth: [] }],
          parameters: [{
            name: "id", in: "path", required: true,
            schema: { type: "string" }
          }],
          responses: {
            200: { description: "Historial de versiones" },
            404: { description: "Prototipo no encontrado" }
          }
        }
      },

      "/prototypes/{id}/versions/{versionId}/restore": {
        post: {
          tags: ["Prototypes"],
          summary: "Restaurar una versión anterior",
          security: [{ cookieAuth: [] }],
          parameters: [
            { name: "id", in: "path", required: true, schema: { type: "string" } },
            { name: "versionId", in: "path", required: true, schema: { type: "string" } }
          ],
          responses: {
            200: { description: "Versión restaurada" },
            404: { description: "Prototipo o versión no encontrados" }
          }
        }
      },

      "/requests/{id}": {
        patch: {
          tags: ["Requests"],
          summary: "Actualizar estado de solicitud",
          security: [{ cookieAuth: [] }],
          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              schema: { type: "string" },
            },
          ],
          requestBody: {
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    status: { type: "string" },
                  },
                },
              },
            },
          },
          responses: {
            200: { description: "Solicitud actualizada" },
            404: { description: "Solicitud no encontrada" },
          },
        },
      },
    },
  },

  // No dependemos de comentarios JSDoc en las rutas.
  apis: [],
};

const swaggerSpec = swaggerJsdoc(options);

module.exports = swaggerSpec;
