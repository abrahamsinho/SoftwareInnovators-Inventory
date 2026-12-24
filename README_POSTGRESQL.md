# Configurar PostgreSQL y DBeaver Community

## 1. Instalar PostgreSQL
Instala PostgreSQL para Windows desde https://www.postgresql.org/download/windows/. Durante la instalación define una contraseña para el usuario `postgres` y conserva el puerto `5432`.

## 2. Probar PostgreSQL desde DBeaver
1. Abre DBeaver Community.
2. Database > New Database Connection > PostgreSQL.
3. Host: `localhost`; Port: `5432`; Database: `postgres`; Username: `postgres`; Password: la que definiste al instalar.
4. Pulsa Test Connection y Finish.
5. La base `software_innovators_inventory` se crea automáticamente al ejecutar `npm run dev`.

## 3. Configurar el proyecto
1. En la raíz, copia `.env.example` y nombra la copia `.env`.
2. En `DATABASE_URL`, sustituye `TU_PASSWORD` por la contraseña de PostgreSQL. Si tiene caracteres especiales como @, #, / o :, codifícala para URL.
3. Sustituye `JWT_SECRET` por una clave aleatoria larga y privada (mínimo 32 caracteres). No compartas ni subas `.env` a Git.
4. Conserva `DATABASE_SSL=false` para PostgreSQL local.

## 4. Crear tablas y arrancar
Desde la terminal, en la carpeta raíz del proyecto:
```bash
npm install
npm run dev
```
`npm run dev` crea las tablas automáticamente y luego inicia el servidor.
Luego crea en DBeaver una conexión igual, pero con Database `software_innovators_inventory`, pulsa Finish y refresca. Verás `users`, `projects`, `prototypes`, `conversations` y `requests`.

La API conserva las rutas Express y Swagger. `GROQ_API_KEY` sigue siendo necesaria para usar el chat con IA, no para iniciar la API.

## Crear el primer administrador
Después de registrar tu cuenta normalmente desde la aplicación, ejecuta en el editor SQL de DBeaver:
```sql
UPDATE users SET role = 'admin' WHERE email = 'TU_CORREO';
```
Cambia `TU_CORREO` por el correo con el que te registraste.
