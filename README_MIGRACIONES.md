# Migraciones PostgreSQL

## Qué cambia
- `database/migrations/` contiene SQL versionado.
- `schema_migrations` registra versión, archivo y SHA-256.
- Cada migración se ejecuta dentro de una transacción y bajo un bloqueo asesor para evitar ejecuciones simultáneas.
- Los archivos ya aplicados no se vuelven a ejecutar. Si alguien modifica un archivo aplicado, el sistema detiene la ejecución: se debe crear una migración nueva.
- `npm run dev` y `npm start` ejecutan las migraciones pendientes antes de iniciar el servidor.

## Primera ejecución
1. Haz una copia de seguridad de la base de datos desde DBeaver o `pg_dump`.
2. Copia los archivos del paquete a tu proyecto, conservando tu `.env` actual.
3. En la raíz del proyecto ejecuta `npm install` si hace falta.
4. Ejecuta `npm run db:migrate`.
5. Ejecuta `npm run check` y después `npm run dev`.

La migración `001_initial_schema.sql` usa `CREATE TABLE IF NOT EXISTS`: si las seis tablas ya existen, no las borra ni elimina sus filas. La migración `002` añade índices si todavía no existen.

**Importante:** estas migraciones asumen el esquema PostgreSQL definido por el backend 2.0. Si tus tablas se crearon con nombres o columnas diferentes, detén la ejecución y compara el esquema antes de continuar.

## Regla para cambios futuros
Nunca edites una migración que ya figure en `schema_migrations`. Crea un archivo nuevo, por ejemplo `003_add_prototype_versions.sql`.
