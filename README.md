# SoftwareInnovators-Inventory

Backend API desarrollado con Node.js, Express y MongoDB.

## Tecnologías

- Node.js
- Express
- MongoDB Atlas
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

Iniciar servidor con MongoDB temporal y abrir Swagger:

npm run dec

`npm run dev` hace lo mismo.

Para usar la `MONGODB_URI` configurada en `.env`:

npm run dev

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

MongoDB Atlas.

## Autor

Software Innovators