# PostgreSQL y DBeaver Community

1. Instala PostgreSQL para Windows y conserva el puerto 5432.
2. Abre DBeaver > New Database Connection > PostgreSQL.
3. Host `localhost`, puerto `5432`, base `postgres`, usuario `postgres` y tu contraseña.
4. En la raíz del proyecto copia `.env.example` a `.env` y configura `DATABASE_URL` y `JWT_SECRET`.
5. Ejecuta `npm install` y luego `npm run db:init`. El usuario postgres debe tener permiso `CREATEDB` para que el script cree la base automáticamente.
6. Ejecuta `npm run dev` y abre `http://localhost:4000/api-docs`.

Para convertir tu usuario en administrador, registra la cuenta y ejecuta en DBeaver:

```sql
UPDATE users SET role='admin' WHERE email='tu_correo@ejemplo.com';
```

No compartas el archivo `.env`.

## Migraciones versionadas
El proyecto ahora incluye `database/migrations/`. Ejecuta `npm run db:migrate` para aplicar únicamente migraciones pendientes. `npm run dev` y `npm start` también ejecutan este paso antes de iniciar el servidor. Si `DATABASE_URL` apunta a una base en la nube, las migraciones se aplicarán allí. Conserva tu `.env` local y no lo compartas.
