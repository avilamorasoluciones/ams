# Configuración de medición GA4 y Google Tag Manager (AMS)

Este documento define el contrato de eventos entre `assets/js/ams-analytics.js`, el contenedor GTM y la propiedad GA4 de Avila Mora Soluciones.

## Estado verificado el 14 de diciembre de 2026

- Propiedad GA4: **Avila Mora Soluciones** (`properties/569829384`).
- Flujo web: `https://avilamorasoluciones.com`.
- ID de medición: `G-Q140P121C3`.
- Contenedor GTM declarado por el sitio: `GTM-TGQ6ZDZQ`.
- El sitio carga GTM únicamente después de que la persona acepta analítica.
- GA4 reportó un flujo web, medición mejorada activa y cero problemas de configuración.
- Los informes consultados antes de la creación del flujo no contenían datos; no deben interpretarse como cero visitas actuales.

## Contrato de eventos del sitio

El código envía estos eventos después del consentimiento:

| Evento | Significado | ¿Es una conversión? |
|---|---|---|
| `whatsapp_click` | Clic en un enlace de WhatsApp de AMS | Sí, contacto iniciado |
| `email_click` | Clic para contactar por correo | Sí, contacto iniciado |
| `phone_click` | Clic en el teléfono de AMS | Sí, contacto iniciado |
| `project_form_open` | Apertura del formulario Microsoft Forms | No; no confirma envío |

Parámetros disponibles según el evento: `contact_method`, `email_provider`, `link_text`, `link_section`, `page_path` y `page_title`.

**Importante:** `project_form_open` solo mide la apertura del formulario. No debe renombrarse ni contabilizarse como lead enviado. Para medir el envío real se necesita una confirmación de Microsoft Forms accesible (integración, webhook o página de agradecimiento controlada por AMS).

## Configuración que debe revisarse en GTM

1. Abrir el contenedor **GTM-TGQ6ZDZQ** y revisar que exista una sola etiqueta Google tag / configuración GA4 con ID `G-Q140P121C3`.
2. Comprobar que no exista otra instalación directa de GA4 en el HTML, en otro plugin o en una segunda etiqueta que envíe el mismo `page_view`.
3. Comprobar que las etiquetas de GA4 respeten el consentimiento de analítica. El sitio no carga el contenedor antes de aceptar; al retirar el consentimiento envía el estado denegado y bloquea GA4 en esa sesión.
4. Crear o verificar las etiquetas de evento GA4 para los cuatro nombres de evento anteriores. Si el contenedor ya recibe los comandos `gtag('event', ...)`, no crear una segunda vía que vuelva a enviar esos mismos eventos.
5. En Vista previa de GTM, probar aceptación y rechazo, y comprobar que cada interacción produce como máximo un evento.
6. Publicar el contenedor solo después de validar la vista previa.

## Eventos clave en GA4

Después de confirmar que los eventos llegan una sola vez, marcar como eventos clave:
- `whatsapp_click`
- `email_click`
- `phone_click`

Mantener `project_form_open` como evento de diagnóstico, no como lead confirmado.

Revisar los eventos clave actuales `close_convert_lead`, `qualify_lead` y `purchase`. No eliminarlos sin verificar su origen y uso; si no corresponden a acciones reales de AMS, desmarcarlos como eventos clave para evitar informes comerciales engañosos.

## Dimensiones personalizadas recomendadas

Si se necesita analizar los parámetros en informes de GA4, registrar como dimensiones personalizadas de alcance evento:
- `contact_method`
- `link_section`
- `link_text`
- `email_provider`

No registrar correos, teléfonos, nombres, textos de formularios ni otra información personal como parámetros analíticos.

## Prueba de aceptación

- Rechazar cookies: no debe cargarse GTM ni enviarse analítica.
- Aceptar cookies: GTM se carga una sola vez.
- Clic en WhatsApp, correo y teléfono: un evento por interacción.
- Abrir el formulario: `project_form_open`, sin afirmar que se envió.
- Retirar consentimiento después de aceptar: el envío de eventos debe detenerse.
- Verificar eventos en DebugView / tiempo real y después en informes estándar (pueden tardar en procesarse).

## Límite de automatización

OpenSEO puede leer y analizar datos de GA4, pero no administra etiquetas ni publica cambios en GTM. La revisión y publicación del contenedor requieren acceso a la interfaz de Google Tag Manager. Los cambios de código del sitio se gestionan en este repositorio mediante Pull Requests.
