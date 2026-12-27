# Software Innovators Inventory API 2.0

Backend Node.js + Express + PostgreSQL. Este proyecto administra proyectos/sistemas publicados, prototipos de software, conversaciones con IA y solicitudes comerciales. No incorpora inventario físico de mercancías.

## Requisitos
- Node.js 18 o superior (usa `fetch` nativo).
- PostgreSQL instalado y en ejecución en el puerto 5432.
- DBeaver Community es opcional para administrar la base.

## Instalación
1. En la raíz del proyecto, copia `.env.example` como `.env`.
2. Edita `DATABASE_URL` con la contraseña real de PostgreSQL y cambia `JWT_SECRET` por una clave aleatoria privada de al menos 32 caracteres.
3. Ejecuta `npm install`.
4. Ejecuta `npm run db:init` para crear la base (si el usuario de PostgreSQL tiene permiso CREATEDB) y las tablas.
5. Ejecuta `npm run dev`.

API: http://localhost:4000
Swagger: http://localhost:4000/api-docs
Health: http://localhost:4000/api/health

## Endpoints principales
- Auth: `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`
- Projects: `GET/POST /api/projects`, `GET/PATCH/DELETE /api/projects/:id`
- Prototypes: `GET/POST /api/prototypes`, `GET/PATCH/DELETE /api/prototypes/:id`, `PUT /api/prototypes/:id/html`, `GET /api/prototypes/:id/versions`
- AI: `POST /api/ai/chat`, `GET /api/ai/conversations/:prototypeId`
- Requests: `GET/POST /api/requests`, `PATCH /api/requests/:id` (admin)
- Users (admin): `GET /api/users`, `PATCH /api/users/:id`
- Dashboard (admin): `GET /api/dashboard/summary`, `GET /api/dashboard/activity`

Los listados paginados aceptan `?page=1&limit=12`. Proyectos también aceptan `search` y `category`; solicitudes aceptan `status`.

## Primer administrador
1. Registra tu cuenta mediante `POST /api/auth/register`.
2. En DBeaver abre una conexión a `software_innovators_inventory`.
3. Ejecuta, sustituyendo el correo:
   `UPDATE users SET role='admin' WHERE email='tu_correo@ejemplo.com';`
4. Cierra e inicia sesión de nuevo para refrescar el rol del token (el rol se vuelve a consultar desde la base en cada petición).

## Notas de seguridad
- No compartas el archivo `.env` ni subas secretos al repositorio.
- En producción usa HTTPS y configura `CLIENT_URL` con el origen exacto del frontend.
- El HTML generado debe mostrarse aislado/sanitizado en el frontend (idealmente iframe sandbox); este backend no convierte HTML en contenido seguro.
- Las operaciones de IA requieren `GROQ_API_KEY`; el resto de la API puede funcionar sin ella.
