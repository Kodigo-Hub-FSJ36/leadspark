# Alcance del MVP de LeadSpark

Este documento deriva del [caso de estudio](caso-de-estudio.md). Cada funcionalidad responde a un problema concreto. Lo que no aparece aquí queda para fases futuras.

## Funcionalidades incluidas

| # | Funcionalidad | Problema que resuelve | Stakeholder |
| --- | --- | --- | --- |
| F1 | **Formulario público de captación**. Campos: nombre, empresa, correo, teléfono, servicio de interés y mensaje. Validación en cliente y servidor. | Leads dispersos en varios canales (3.2) | Prospectos, Marketing |
| F2 | **Consentimiento explícito y aviso de privacidad**. Casilla obligatoria y página que explica el uso de los datos y cómo pedir su eliminación. | Sin consentimiento (3.4) | Prospectos, Dirección |
| F3 | **Anti-spam**: campo trampa (*honeypot*), límite de envíos por IP y CAPTCHA gratuito (Cloudflare Turnstile). | 30–40 envíos basura por semana (3.5) | Comercial, Marketing |
| F4 | **Registro de origen**. Se guardan automáticamente `utm_source`, `utm_medium` y `utm_campaign` de la URL, más el canal. | Sin medición por canal (3.3) | Marketing |
| F5 | **Detección de duplicados**. Si el correo ya existe, se actualiza el lead existente en lugar de crear otro. | ~18 % de duplicados (3.2) | Comercial |
| F6 | **Login del equipo** con Supabase Auth. Solo usuarios invitados; sin registro público. | Acceso con un enlace abierto (3.4) | TI, Dirección |
| F7 | **Panel de leads**: lista con filtros por estado, responsable, servicio y canal, búsqueda, y vista «mis leads». Responsive para celular. | Leads sin dueño y sin seguimiento (3.1, 3.2) | Comercial |
| F8 | **Estados y asignación**. Flujo *nuevo → contactado → calificado → ganado / perdido*, responsable asignado y notas de seguimiento con fecha. | Seguimiento de memoria (3.1) | Comercial |
| F9 | **Indicadores básicos**: leads por estado y por canal, y tiempo promedio al primer contacto. | Sin visibilidad e informe de un día (3.6) | Dirección, Marketing |
| F10 | **Exportación CSV** de la vista filtrada. | Informe mensual manual (3.6) | Comercial |
| F11 | **Eliminación de datos a petición**. Acción en el panel para borrar un lead. | Derecho del titular (3.4) | Prospectos |
| F12 | **Seguridad en base de datos**: políticas RLS en Supabase para que los datos solo sean accesibles por usuarios autenticados. | Exposición de datos (3.4) | TI |
| F13 | **Pipeline CI/CD** con GitHub Actions: lint, typecheck y build en cada push y *pull request*, despliegue solo si pasa, y escaneo de dependencias. | Cambios rotos en producción (3.7) | TI |

## Fuera del MVP (fases futuras)

- Importación automática desde Meta Lead Ads y WhatsApp Business API.
- Notificaciones por correo o WhatsApp al llegar un lead nuevo.
- Roles con permisos distintos (por ejemplo, ejecutivo frente a gerente), más allá de «usuario del equipo».
- Asignación automática por turnos.
- Reportes históricos avanzados y gráficos de conversión por campaña.
- Pruebas end-to-end automatizadas.
