# Neon API — La Cocina de Karyne

Código fuente desplegable de la función Neon `karyneapi`.

- Implementación legible y fuente maestra: `index.mjs`.
- Paquete exacto del despliegue vigente: fragmentos base64 `build-source.part1.b64` a `build-source.part6.b64`, concatenados en orden numérico.
- Para reconstruir el ZIP vigente: `cat build-source.part1.b64 build-source.part2.b64 build-source.part3.b64 build-source.part4.b64 build-source.part5.b64 build-source.part6.b64 | base64 -d > karyneapi-source.zip`.
- El archivo binario `karyneapi-source.zip` del repositorio es un snapshot anterior; reconstruirlo desde los fragmentos antes de volver a desplegar.
- Migración de esquema: `migrations/20261214_delivery_date_and_variants.sql`.
- Runtime: Node.js 24.
- Base de datos: PostgreSQL de Neon; usa `DATABASE_URL` inyectada por Neon.
- Imágenes: bucket `karyne-images` de Neon Object Storage.
- Autenticación: PBKDF2-HMAC-SHA256 y sesiones JWT firmadas en servidor.

## Cambios de esquema

La migración añade `business_settings.delivery_date` para la fecha de cocina/entrega y permite filas de variación sin `object_key` mientras la fotografía todavía no existe.

## Despliegue

El ZIP reconstruido está preparado para Neon Functions. Variables secretas necesarias: `ADMIN_USERNAME`, `ADMIN_PASSWORD_SALT`, `ADMIN_PASSWORD_HASH`, `ADMIN_PASSWORD_ITERATIONS`, `JWT_SECRET`.

Neon inyecta automáticamente `DATABASE_URL` y, si el bucket está habilitado, las variables AWS compatibles con S3.

No guardar secretos reales en este repositorio.
