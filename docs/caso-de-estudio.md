# Caso de estudio: LeadSpark

## 1. La empresa

**LeadSpark Marketing Digital, S.A. de C.V.** es una agencia de marketing digital con sede en San Salvador, fundada en 2021. Vende a pequeñas y medianas empresas salvadoreñas tres servicios:

| Servicio | Precio de referencia (USD) |
| --- | --- |
| Gestión de redes sociales | desde 350 / mes |
| Campañas de publicidad pagada (Meta y Google Ads) | desde 400 / mes + inversión en pauta |
| Diseño de sitios web y landing pages | desde 900, pago único |

Tiene **12 colaboradores**: la directora general, un equipo comercial de 3 ejecutivos con su gerente, una coordinadora de marketing, 5 personas de producción (diseño, contenido y pauta) y un encargado de operaciones y TI a medio tiempo.

Factura en promedio **18,000 USD al mes** y su crecimiento depende casi por completo de convertir prospectos en clientes nuevos. Los prospectos son empresas que piden una cotización o información.

## 2. Situación actual: cómo llegan y se gestionan los leads

LeadSpark recibe alrededor de **220 leads al mes** por cuatro canales:

| Canal | % de los leads | Cómo se registra hoy |
| --- | --- | --- |
| Formulario de su sitio web (Google Forms incrustado) | 45 % | Google Sheets automático |
| Anuncios en Facebook e Instagram | 30 % | Descarga manual de un CSV cada pocos días |
| WhatsApp Business | 20 % | Cada ejecutivo lo copia a mano (cuando se acuerda) |
| Ferias y eventos | 5 % | Tarjetas de presentación y hojas en papel |

Todos los leads terminan en **una hoja de cálculo compartida** de Google Sheets, editada a la vez por 6 personas. La hoja tiene más de 4,000 filas desde 2022 y se comparte con **«cualquier persona con el enlace puede editar»**, porque era la forma más fácil de dar acceso a personal temporal.

El seguimiento se hace de memoria y por WhatsApp. No existe un estado formal del lead ni un responsable asignado.

## 3. Problemas identificados

Un diagnóstico interno de octubre de 2026 detectó estos problemas:

1. **Respuesta lenta:** el tiempo promedio desde que llega un lead hasta el primer contacto es de **52 horas**. Según la gerencia comercial, los prospectos que esperan más de un día suelen contratar a la competencia.
2. **Leads perdidos y duplicados:**
   - Alrededor del **18 %** de las filas son duplicados (la misma empresa por varios canales).
   - Se estima que **1 de cada 5** leads nunca recibe contacto porque nadie sabe quién lo atiende.
3. **Sin medición por canal:** no se registra de qué campaña vino cada lead. Marketing invierte cerca de **1,200 USD al mes** en pauta propia sin saber qué anuncios generan clientes.
4. **Riesgo de privacidad y seguridad:**
   - Nombres, teléfonos y correos de miles de personas están en una hoja editable por cualquiera que tenga el enlace.
   - Exempleados siguen teniendo acceso.
   - No hay registro de cambios confiable ni respaldo controlado.
   - El formulario no pide consentimiento para el tratamiento de datos ni explica su uso.
5. **Spam en el formulario:** desde que el sitio se volvió más visible llegan entre 30 y 40 envíos basura por semana, que ensucian la hoja.
6. **Sin visibilidad para dirección:** preparar el informe mensual de ventas le toma a la gerencia comercial **un día completo** de limpieza manual de la hoja.
7. **Cambios riesgosos en el sitio:** el sitio y sus formularios los modifica el encargado de TI directamente en producción. En septiembre de 2026 un cambio rompió el formulario durante **4 días** sin que nadie lo notara.

## 4. Stakeholders

| Stakeholder | Rol | Problemas principales | Necesidades | Qué le importa al evaluar la propuesta |
| --- | --- | --- | --- | --- |
| **Mariela Rivas**, directora general | Patrocinadora; aprueba presupuesto | Crecimiento estancado, riesgo reputacional y legal por datos expuestos, ninguna visibilidad del embudo | Indicadores claros (leads, conversión, tiempo de respuesta), cero costo de licencias, riesgo controlado | Costo, retorno, riesgos y plazos. Lenguaje no técnico. |
| **Carlos Méndez**, gerente comercial | Usuario principal del panel | Leads sin dueño, duplicados, un día al mes perdido en el informe | Un solo lugar con todos los leads, asignación a ejecutivos, estados claros, filtros y exportación | Que sea simple, rápido y que el equipo lo adopte sin capacitación larga. |
| **Ejecutivos comerciales** (3) | Usuarios diarios | No saben qué leads les tocan, información incompleta | Ver «mis leads», cambiar estado, registrar notas de seguimiento, contactar rápido (teléfono o WhatsApp) | Que funcione bien en el celular. |
| **Sofía Hernández**, coordinadora de marketing | Usuaria de reportes | No sabe qué campañas funcionan | Registrar canal y campaña de cada lead (parámetros UTM), conteo por fuente | Datos confiables para decidir en qué invertir la pauta. |
| **Diego Portillo**, encargado de operaciones y TI (medio tiempo) | Mantenimiento técnico | Cambios manuales en producción, accesos sin control, poco tiempo disponible | Despliegue automático y verificado, control de accesos, poco mantenimiento, servicios gratuitos | Seguridad, automatización (CI/CD), facilidad para revertir errores. |
| **Prospectos** (externos) | Personas que dejan sus datos | No saben cómo se usarán sus datos y a veces nadie les responde | Formulario corto, respuesta rápida, saber para qué se usan sus datos y poder pedir que se eliminen | Confianza y privacidad. |

## 5. Restricciones del cliente

- **Presupuesto de software: 0 USD.** Solo planes gratuitos o de código abierto, tanto para herramientas como para el despliegue.
- **Equipo técnico mínimo:** Diego dedica unas 10 horas semanales. La solución debe ser de bajo mantenimiento.
- **Protección de datos personales:** aplicar buenas prácticas básicas:
  - Consentimiento explícito.
  - Recoger solo los datos necesarios.
  - Control de acceso.
  - Cifrado en tránsito.
  - Posibilidad de eliminar los datos a petición del titular.
- **Despliegue automatizado:** un pipeline CI/CD con GitHub Actions que impida publicar cambios que no compilan o no pasan las verificaciones.
- **Plazo:** un primer sistema usable (MVP) en **4 semanas**.

## 6. Objetivos y métricas de éxito

| Objetivo | Indicador | Situación actual | Meta a 3 meses |
| --- | --- | --- | --- |
| Responder más rápido | Tiempo promedio al primer contacto | 52 h | < 24 h |
| No perder leads | Leads sin responsable asignado | ~20 % | 0 % |
| Datos limpios | Duplicados registrados | ~18 % | < 3 % |
| Medir campañas | Leads con canal y campaña de origen | 0 % | 100 % (web) |
| Proteger datos | Personas sin autorización con acceso a datos de leads | Cualquiera con el enlace | 0 |
| Reducir spam | Envíos basura que llegan al sistema | 30–40 por semana | < 2 por semana |
| Cambios seguros | Caídas del formulario por despliegues | 1 de 4 días (sept. 2026) | 0; cada cambio verificado antes de publicarse |
| Ahorrar tiempo | Tiempo para el informe mensual | 1 día | < 15 minutos |

## 7. Encargo al desarrollador

LeadSpark contrata a un **Desarrollador Full Stack Junior** para:

1. Analizar este caso y las necesidades de cada stakeholder.
2. Proponer y justificar una solución técnica, con su plan de seguridad y su estrategia CI/CD.
3. Construir un **MVP funcional** que lo demuestre:
   - Un formulario público de captación.
   - Un panel privado para gestionar los leads.
   - Un pipeline de GitHub Actions.
4. Presentar la propuesta a dirección en un documento técnico y una presentación ejecutiva.

Las integraciones automáticas con Meta Ads y WhatsApp quedan **fuera del MVP**. Se plantearán como fases futuras.
