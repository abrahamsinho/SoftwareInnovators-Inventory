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

## Conexión del frontend y CORS

En desarrollo, Vite reenvía `/api` al backend local en `http://localhost:4000`. Puedes abrir el frontend usando `localhost`, `127.0.0.1` o `[::1]` en cualquier puerto (Vite puede cambiar de `5173` a `5174` si el puerto inicial está ocupado). En producción, configura `CLIENT_URL` con el origen exacto del frontend. Para permitir más de uno, sepáralos por comas, por ejemplo `https://app.ejemplo.com,https://www.ejemplo.com`. Si el backend está en otro dominio, configura `VITE_API_URL` en el frontend con el origen del backend, por ejemplo `https://api.ejemplo.com`.

## Endpoints principales

- Auth: `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`, `GET /api/auth/providers`; OAuth: `GET /api/auth/google` y `GET /api/auth/microsoft`
- Projects: `GET/POST /api/projects`, `GET/PATCH/DELETE /api/projects/:id`
- Prototypes: `GET/POST /api/prototypes`, `GET/PATCH/DELETE /api/prototypes/:id`, `PUT /api/prototypes/:id/html`, `GET /api/prototypes/:id/versions`
- AI: `POST /api/ai/chat`, `GET /api/ai/conversations/:prototypeId`
- Requests: `GET/POST /api/requests`, `PATCH /api/requests/:id` (admin)
- Users (admin): `GET /api/users`, `PATCH /api/users/:id`
- Dashboard (admin): `GET /api/dashboard/summary`, `GET /api/dashboard/activity`

Los listados paginados aceptan `?page=1&limit=12`. Proyectos también aceptan `search` y `category`; solicitudes aceptan `status`.

## Prototipado con IA

Desde el detalle de un software, los usuarios pueden iniciar una cotización con un formulario por pasos, sin un acceso aparte de personalización. La cotización no compromete a contratar. El paso opcional de cambios se divide en dos vistas para evitar una lista larga: cambios sugeridos y funciones adicionales. Las selecciones se incluyen en el campo de detalles de la solicitud existente; no requieren una migración de base de datos. Al enviarla, se informa al usuario que un desarrollador se comunicará con él. El prototipado asistido por IA queda pospuesto y su ruta no se muestra en la aplicación hasta que se retome esa funcionalidad.

## Primer administrador

1. Configura `ADMIN_EMAIL` y una contraseña privada y única en `ADMIN_PASSWORD` dentro del `.env` local. La cuenta inicial usa el correo `adminsoftwareinnovators@gmail.com`; puedes cambiar `ADMIN_EMAIL` si lo necesitas.
2. Ejecuta `npm run db:seed:admin`. El comando aplica las migraciones e inicializa la cuenta; la contraseña se guarda en la base únicamente como hash.
3. Inicia sesión desde `/login` con ese correo y la contraseña del `.env`. Los administradores entran al panel administrativo.

No compartas ni publiques el `.env`. Ejecutar de nuevo `db:seed:admin` vuelve a establecer la contraseña configurada para ese correo.

## Chat y administración

Los usuarios autenticados pueden escribir al equipo desde **Chat**. La conversación y sus mensajes se guardan en PostgreSQL; el panel `/admin/chat` permite al equipo responder y gestionar su estado. Las secciones `/admin/solicitudes` y `/admin/usuarios` permiten revisar solicitudes de desarrollo y administrar cuentas. Las rutas administrativas están protegidas también en el backend y requieren el rol `admin`.

El botón flotante de WhatsApp queda pendiente hasta configurar `VITE_WHATSAPP_URL` en `frontend/.env` con el enlace HTTPS oficial de la plataforma (por ejemplo, un enlace `https://wa.me/...`). Puedes usar `frontend/.env.example` como referencia; reinicia Vite tras configurar la variable.

## Inicio de sesión con Google y Microsoft

Configura estas variables en `.env` para habilitar cada proveedor:

- Google: `GOOGLE_CLIENT_ID` y `GOOGLE_CLIENT_SECRET`.
- Microsoft: `MICROSOFT_CLIENT_ID`, `MICROSOFT_CLIENT_SECRET` y `MICROSOFT_TENANT_ID`.
- `BACKEND_URL` debe ser el origen público del backend (en local: `http://localhost:4000`).

Registra estas URLs de redirección en las consolas de los proveedores:

- `BACKEND_URL/api/auth/google/callback`
- `BACKEND_URL/api/auth/microsoft/callback`

Los valores de `MICROSOFT_TENANT_ID` pueden ser el identificador de un tenant, `consumers` o `organizations`, según los tipos de cuenta habilitados en la aplicación. Configura los claims opcionales `email` y `email_verified`; el backend requiere un correo verificado. Nunca publiques los secretos de OAuth.
