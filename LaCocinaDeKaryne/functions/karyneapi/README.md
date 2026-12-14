# API de La Cocina de Karyne

Función de backend `karyneapi`, desplegada en Neon.

## Componentes

- **Código fuente:** `index.mjs`.
- **Runtime:** Node.js 24.
- **Base de datos:** PostgreSQL mediante `DATABASE_URL`.
- **Almacenamiento:** bucket `karyne-images` de Neon Object Storage.
- **Autenticación:** PBKDF2-HMAC-SHA256 y sesiones JWT firmadas en el servidor.

## Migraciones

La migración `migrations/20261214_delivery_date_and_variants.sql` incorpora el campo `business_settings.delivery_date` y permite registrar variaciones de producto antes de asociarles una imagen.

## Paquete de despliegue

Los archivos `build-source.part1.b64` a `build-source.part6.b64` contienen el paquete de despliegue. Deben concatenarse en orden antes de decodificarlos:

```bash
cat build-source.part1.b64 build-source.part2.b64 build-source.part3.b64 build-source.part4.b64 build-source.part5.b64 build-source.part6.b64 | base64 -d > karyneapi-source.zip
```

El archivo ZIP generado se puede utilizar para desplegar la función en Neon.

## Variables de entorno

La función requiere las siguientes variables:

- `ADMIN_USERNAME`
- `ADMIN_PASSWORD_SALT`
- `ADMIN_PASSWORD_HASH`
- `ADMIN_PASSWORD_ITERATIONS`
- `JWT_SECRET`

Neon proporciona `DATABASE_URL` y, cuando Object Storage está habilitado, las variables de entorno compatibles con S3.

No incluir credenciales ni valores secretos en el repositorio.
