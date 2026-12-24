# SoftwareInnovators-Inventory

Backend API desarrollado con Node.js, Express y PostgreSQL.

## Tecnologías

- Node.js
- Express
- PostgreSQL
- Mongoose
- JWT
- bcryptjs
- Swagger
- Groq API

## Instalación

Instalar dependencias:

npm install

Configurar variables de entorno:

Crear archivo .env a partir de .env.example.

Iniciar el backend con PostgreSQL:

npm run dev

Este comando crea las tablas si no existen y luego inicia el servidor con recarga automática.

## Direcciones

API:
http://localhost:4000/api

Swagger:
http://localhost:4000/api-docs

Health:
http://localhost:4000/api/health

## Módulos

- Autenticación
- Roles
- Proyectos
- Prototipos
- Inteligencia artificial
- Solicitudes

## Roles

user:
Puede crear prototipos y enviar solicitudes.

admin:
Puede gestionar proyectos y solicitudes.

## Base de datos

PostgreSQL.

## Autor

Software Innovators


## Backend: instalación y ejecución

Ejecuta los comandos desde la carpeta raíz del proyecto (donde está este `package.json`):

```bash
npm install
npm run dev
```

El backend utiliza `backend/src/server.js`. El archivo `.env` debe estar en la raíz, al mismo nivel que `package.json`. También puede estar dentro de `backend/` si ejecutas Node desde esa carpeta.

Variables necesarias:

```env
PORT=4000
NODE_ENV=development
DATABASE_URL=postgresql://postgres:TU_PASSWORD@localhost:5432/software_innovators_inventory
DATABASE_SSL=false
JWT_SECRET=REEMPLAZA_POR_UN_SECRETO_ALEATORIO_DE_64_CARACTERES
JWT_EXPIRES_IN=1d
COOKIE_NAME=sii_token
CLIENT_URL=http://localhost:5173
GROQ_API_KEY=
GROQ_MODEL=llama-3.3-70b-versatile
```

Genera un secreto JWT nuevo con:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

PostgreSQL debe estar instalado y ejecutándose localmente. Sustituye `TU_PASSWORD` por la contraseña de PostgreSQL.

URLs locales:
- API: `http://localhost:4000/api`
- Estado: `http://localhost:4000/api/health`
- Swagger: `http://localhost:4000/api-docs`

**Seguridad:** no compartas ni subas `.env`. Si una clave JWT o credencial de base de datos se ha compartido, cámbiala antes de usar el proyecto fuera de tu equipo.
## Base de datos PostgreSQL

Este proyecto utiliza PostgreSQL. Sigue los pasos completos de `README_POSTGRESQL.md` para instalarlo y configurar la conexión.