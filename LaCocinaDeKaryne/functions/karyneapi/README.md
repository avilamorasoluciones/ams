# API de La Cocina de Karyne

Función de backend `karyneapi`, desplegada en Neon.

## Componentes

- **Código fuente:** `index.mjs`.
- **Runtime:** Node.js 24.
- **Base de datos:** PostgreSQL mediante `DATABASE_URL`.
- **Almacenamiento:** bucket `karyne-images` de Neon Object Storage.
- **Autenticación:** PBKDF2-HMAC-SHA256 y sesiones JWT firmadas en el servidor.

## Migraciones

- `migrations/20261214_delivery_date_and_variants.sql` incorpora el campo `business_settings.delivery_date` y permite registrar variaciones de producto antes de asociarles una imagen.
- `migrations/20261215_admin_credentials.sql` crea el almacenamiento seguro de las credenciales editables del administrador.
- `migrations/20261215_ves_sales_currency.sql` agrega la tasa USD/VES configurable y conserva la moneda, tasa e importe recibido de cada venta manual.
- `migrations/20261215_cop_sales_currency.sql` agrega la tasa USD/COP configurable y permite registrar ventas cobradas en pesos colombianos, conservando la moneda, tasa e importe recibido de cada venta.
- `migrations/20261216_sale_refunds.sql` crea un libro de reembolsos auditable, con devoluciones parciales o totales, USD/VES/COP, estados pendiente/completado/anulado, control de saldo, idempotencia y reposición opcional de inventario.
- `migrations/20261217_customer_contacts.sql` incorpora varios teléfonos por cliente, conserva el contacto principal y habilita la búsqueda por números secundarios.
- `migrations/20261217_multipay_purchases_finance.sql` crea libros de componentes de pago para pedidos y ventas, proveedores, compras, gastos operativos, costo promedio de inventario y campos de costo por línea de venta.
- `migrations/20261217_purchase_cost_original_currency.sql` conserva el importe, moneda y tasa de cada costo unitario de compra (USD/VES/COP), además del equivalente contable USD.
- `migrations/20261217_sales_cost_basis_status.sql` guarda si cada costo de venta era conocido, estimado o desconocido cuando se registró la operación.
- `migrations/20261218_customer_payment_purchase_extra_charge.sql` separa preferencias multimoneda del cliente de los pagos reales y registra cargos adicionales efectivamente cobrados en compras.

## Operación multimoneda y contabilidad

- Cada componente de pago registra su moneda original, importe, tasa validada por servidor, equivalente USD y método de pago. Una misma operación admite varios componentes en USD, VES y COP.
- Las compras registran costos unitarios cotizados en su moneda original, convierten al costo base USD y actualizan el stock y costo promedio ponderado por producto dentro de una transacción.
- Las ventas guardan una instantánea del costo unitario y su confiabilidad (conocido, estimado o desconocido) por línea. El reporte incluye costos estimados de forma explícita y advierte cuando hay líneas desconocidas o estimadas; no presenta utilidad incompleta como definitiva.
- El reporte distingue ventas netas, costo de mercancía vendida, gastos operativos, compras de inventario y flujo de caja. Las compras de mercancía son inventario y salida de caja; no se duplican como gasto operativo.

## Paquete de despliegue

Los archivos `build-source.part*.b64` contienen el paquete de despliegue. Deben concatenarse en orden antes de decodificarlos:

```bash
cat build-source.part1.b64 build-source.part2.b64 build-source.part3.b64 build-source.part4.b64 build-source.part5.b64 build-source.part6.b64 build-source.part7.b64 build-source.part8.b64 build-source.part9.b64 build-source.part10.b64 build-source.part11.b64 build-source.part12.b64 | base64 -d > karyneapi-source.zip
```

El archivo ZIP generado se puede utilizar para desplegar la función en Neon.

## Variables de entorno

La función requiere estas variables para la autenticación inicial:

- `ADMIN_USERNAME` (o `ADMIN_USER`)
- `ADMIN_PASSWORD_SALT`
- `ADMIN_PASSWORD_HASH`
- `ADMIN_PASSWORD_ITERATIONS` (opcional; predeterminado: 310000)
- `JWT_SECRET`

Después de guardar credenciales nuevas desde **Configuración > Seguridad y acceso**, el usuario y el hash PBKDF2 se almacenan en `admin_credentials`. La contraseña nunca se guarda en texto plano. Cada cambio incrementa `session_version` e invalida las sesiones anteriores. Las variables de entorno quedan como credenciales iniciales de respaldo.

Neon proporciona `DATABASE_URL` y, cuando Object Storage está habilitado, las variables de entorno compatibles con S3.

No incluir credenciales ni valores secretos en el repositorio.
