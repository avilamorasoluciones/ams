# Avila Mora Soluciones

Soluciones digitales para empresas y profesionales: sitios web, catálogos, tiendas en línea y sistemas adaptados a cada operación.

**Sitio web:** https://avilamorasoluciones.com  
**Contacto:** equipo@avilamorasoluciones.com

## Estructura del proyecto

| Ruta | Contenido |
|---|---|
| `index.html` | Sitio institucional de Avila Mora Soluciones. |
| `venezuela/` | Información comercial y servicios para Venezuela. |
| `ayukcal/` | Aplicación web de AyuKcal. |
| `herramientas/` | Utilidades de procesamiento de PDF e imágenes. |
| `juegos/` | Juegos web y sus recursos. |
| `LaCocinaDeKaryne/` | Catálogo y panel de pedidos del cliente La Cocina de Karyne. |
| `ecommerce/`, `landing/`, `multipages/` | Demostraciones comerciales identificadas como tales y excluidas de indexación. |
| `interno/` | Herramientas operativas de uso interno. |
| `legal/` | Políticas y condiciones del sitio. |
| `tests/` | Pruebas automatizadas de regresión y controles del repositorio. |
| `.github/workflows/` | Verificaciones automáticas ejecutadas en GitHub Actions. |

## Aplicaciones y servicios

El sitio institucional y las aplicaciones web se publican como contenido estático. Las aplicaciones que requieren persistencia o lógica de servidor utilizan sus servicios de backend correspondientes.

La Cocina de Karyne mantiene su interfaz, panel administrativo y código de API dentro de `LaCocinaDeKaryne/`. Su API utiliza PostgreSQL y almacenamiento de objetos en Neon. La documentación específica de esa aplicación y de su despliegue se encuentra junto a su código.

## Desarrollo y verificación

Las pruebas automatizadas se ejecutan con Node.js:

```bash
node --test tests/*.cjs
```

El flujo de auditoría del repositorio ejecuta estas pruebas en cada cambio dirigido a la rama principal y en las solicitudes de integración.

## Publicación

El sitio institucional se publica desde la rama principal mediante GitHub Pages. Los cambios en el frontend deben verificarse en el sitio publicado después de completar el despliegue y actualizar la caché del navegador cuando corresponda.

Los cambios del backend de La Cocina de Karyne requieren su propio proceso de despliegue en Neon; publicar el repositorio no actualiza automáticamente esa función.

## Seguridad y datos

- No se deben almacenar credenciales, tokens ni claves privadas en el repositorio.
- Las credenciales del backend se administran mediante variables de entorno del servicio.
- Las rutas administrativas requieren autenticación en la API.
- Las páginas internas no deben utilizarse para almacenar ni compartir información confidencial si no cuentan con un mecanismo de control de acceso.
- Los datos reales de clientes y operaciones deben mantenerse en los servicios de producción, no en archivos de prueba o documentación.
