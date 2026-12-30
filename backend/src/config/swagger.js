const swaggerJsdoc = require('swagger-jsdoc');
const paths = {};
const publicPaths = new Set([
  '/health',
  '/auth/register',
  '/auth/login',
  '/auth/logout',
  '/auth/providers',
  '/auth/google',
  '/auth/google/callback',
  '/auth/microsoft',
  '/auth/microsoft/callback'
]);
const add = (path, methods, tag, summary) => {
  paths[path] = {};
  for (const method of methods) paths[path][method] = {
    tags: [tag], summary,
    ...(!publicPaths.has(path) ? { security: [{ cookieAuth: [] }] } : {}),
    responses: { 200: { description: 'Operación realizada correctamente' }, 201: { description: 'Registro creado correctamente' }, 400: { description: 'Datos inválidos' }, 401: { description: 'No autenticado' }, 403: { description: 'Sin permisos' }, 404: { description: 'Registro no encontrado' } }
  };
};
add('/health',['get'],'Auth','Comprobar API y base de datos');
add('/auth/register',['post'],'Auth','Registrar usuario'); add('/auth/login',['post'],'Auth','Iniciar sesión'); add('/auth/logout',['post'],'Auth','Cerrar sesión'); add('/auth/me',['get'],'Auth','Consultar usuario autenticado');
add('/auth/providers',['get'],'Auth','Consultar proveedores OAuth habilitados');
add('/auth/google',['get'],'Auth','Iniciar sesión con Google'); add('/auth/google/callback',['get'],'Auth','Finalizar inicio de sesión con Google');
add('/auth/microsoft',['get'],'Auth','Iniciar sesión con Microsoft'); add('/auth/microsoft/callback',['get'],'Auth','Finalizar inicio de sesión con Microsoft');
add('/projects',['get','post'],'Projects','Consultar o crear proyectos'); add('/projects/{id}',['get','patch','delete'],'Projects','Consultar, actualizar o eliminar proyecto');
add('/prototypes',['get','post'],'Prototypes','Listar o crear prototipos'); add('/prototypes/{id}',['get','patch','delete'],'Prototypes','Consultar, actualizar o eliminar prototipo'); add('/prototypes/{id}/html',['put'],'Prototypes','Guardar HTML'); add('/prototypes/{id}/versions',['get'],'Prototypes','Consultar versiones'); add('/prototypes/{id}/versions/{versionId}/restore',['post'],'Prototypes','Restaurar versión');
add('/ai/chat',['post'],'AI','Enviar mensaje al asistente'); add('/ai/conversations/{prototypeId}',['get'],'AI','Consultar conversación');
add('/requests',['get','post'],'Requests','Listar o crear solicitudes'); add('/requests/{id}',['patch'],'Requests','Actualizar solicitud');
add('/users',['get'],'Users','Listar usuarios (administrador)'); add('/users/{id}',['patch'],'Users','Actualizar usuario (administrador)');
add('/dashboard/summary',['get'],'Dashboard','Consultar estadísticas'); add('/dashboard/activity',['get'],'Dashboard','Consultar actividad');
const options = { definition: {
  openapi: '3.0.0',
  info: { title: 'Software Innovators Inventory API', version: '2.0.0', description: 'API de proyectos de software, prototipos, IA, solicitudes y administración.' },
  servers: [{ url: 'http://localhost:4000/api', description: 'Servidor local' }],
  tags: ['Auth','Projects','Prototypes','AI','Requests','Users','Dashboard'].map(name => ({ name })),
  components: { securitySchemes: { cookieAuth: { type: 'apiKey', in: 'cookie', name: process.env.COOKIE_NAME || 'sii_token' } } },
  paths
}, apis: [] };
module.exports = swaggerJsdoc(options);
