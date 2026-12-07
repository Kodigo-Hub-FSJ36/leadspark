# Propuesta técnica: sistema de captación y administración de leads

| | |
| --- | --- |
| **Para** | Mariela Rivas, directora general, LeadSpark Marketing Digital, S.A. de C.V. |
| **Con copia a** | Carlos Méndez (gerencia comercial), Sofía Hernández (marketing), Diego Portillo (operaciones y TI) |
| **Preparado por** | Desarrollador Full Stack Junior |
| **Fecha** | 30 de noviembre de 2026 |
| **Versión** | 1.0 |
| **Documentos relacionados** | [Caso de estudio](caso-de-estudio.md) · [Alcance del MVP](alcance-mvp.md) · [Despliegue y CI/CD](despliegue.md) |

---

## Resumen ejecutivo

**El problema.** LeadSpark recibe unos 220 prospectos al mes, pero los gestiona en una hoja de cálculo compartida que cualquiera con el enlace puede editar. El resultado:
- Se tarda **52 horas** en promedio en contactar a cada prospecto.
- **1 de cada 5** prospectos nunca recibe respuesta.
- El **18 %** de los registros son duplicados.
- Nadie sabe qué campañas generan clientes.
- Los datos personales de miles de personas están expuestos.

Cada prospecto que no se atiende a tiempo es un posible cliente de 350 a 900 USD que se va a la competencia.

**La solución.** Una aplicación web propia con dos partes:
1. **Un formulario público** que capta los prospectos con consentimiento, filtra el spam, descarta duplicados y registra de qué campaña vienen.
2. **Un panel privado** donde el equipo comercial ve todos los prospectos en un solo lugar, los asigna, registra el seguimiento y consulta los indicadores que hoy cuestan un día de trabajo.

**El estado.** No es solo una propuesta: el **MVP ya está construido y en producción** en <https://leadspark-eta.vercel.app>. Cumple las 13 funcionalidades del alcance acordado. Cada cambio pasa por verificaciones automáticas antes de publicarse, lo que evita que se repita la caída de 4 días del formulario de septiembre.

**El costo.** **0 USD al mes** en licencias y servicios, como exige el presupuesto. Hay una condición importante: el plan gratuito de la plataforma donde hoy está publicado (Vercel Hobby) **no permite uso comercial**. Antes del lanzamiento oficial hay que elegir entre migrar a una plataforma gratuita que sí lo permita o pagar 20 USD al mes. La sección 11 lo plantea como decisión.

**Lo que se pide a dirección:**
1. Aprobar el piloto de 4 semanas con el equipo comercial.
2. Decidir la plataforma de publicación para uso comercial.
3. Autorizar el cierre inmediato del enlace público de la hoja de cálculo actual.

---

## 1. Análisis del caso

### 1.1 Contexto

LeadSpark es una agencia de 12 personas que factura unos 18,000 USD al mes. Su crecimiento depende de convertir prospectos en clientes. Los prospectos llegan por cuatro canales:

| Canal | Participación |
| --- | --- |
| Formulario web | 45 % |
| Anuncios de Meta | 30 % |
| WhatsApp | 20 % |
| Eventos | 5 % |

Todos terminan en una hoja de Google Sheets con más de 4,000 filas, editada a la vez por 6 personas.

### 1.2 Problemas y su impacto en el negocio

| # | Problema | Evidencia | Impacto en el negocio | Causa raíz |
| --- | --- | --- | --- | --- |
| P1 | Respuesta lenta | 52 h al primer contacto | Prospectos que contratan a la competencia | No hay responsable ni alerta por prospecto |
| P2 | Prospectos perdidos y duplicados | ~20 % sin contacto; ~18 % duplicados | Unos **44 prospectos al mes** sin atender | Un mismo prospecto entra por varios canales y nadie es dueño de él |
| P3 | Sin medición por canal | 0 % de prospectos con campaña registrada | 1,200 USD al mes en pauta sin saber qué funciona | El formulario no guarda el origen |
| P4 | Datos personales expuestos | Hoja editable por cualquiera con el enlace; exempleados con acceso; sin consentimiento | Riesgo legal y reputacional | Herramienta sin control de acceso |
| P5 | Spam | 30–40 envíos basura por semana | Ruido y tiempo perdido | Formulario sin protección |
| P6 | Sin visibilidad para dirección | El informe mensual toma 1 día | Decisiones tardías | Datos sucios y sin estructura |
| P7 | Cambios riesgosos en el sitio | Formulario caído 4 días en septiembre | Prospectos perdidos sin que nadie lo note | Cambios directos en producción, sin verificación |

### 1.3 Restricciones

| Restricción | Detalle |
| --- | --- |
| Presupuesto de software | 0 USD |
| Mantenimiento | Unas 10 horas semanales de una persona de TI a medio tiempo |
| Protección de datos | Buenas prácticas básicas |
| Despliegue | Automatizado con GitHub Actions |
| Plazo del MVP | 4 semanas |

---

## 2. Stakeholders y necesidades

La siguiente tabla conecta cada necesidad con la funcionalidad que la atiende. Los códigos F1–F13 corresponden al [alcance del MVP](alcance-mvp.md).

| Stakeholder | Necesidad | Cómo la atiende la solución | Funcionalidad |
| --- | --- | --- | --- |
| **Dirección** (Mariela Rivas) | Indicadores del embudo sin trabajo manual | Panel con total, prospectos nuevos de la semana, sin responsable, tiempo al primer contacto y conversión | F9 |
| | Riesgo controlado | Acceso solo con cuenta, datos protegidos en la base de datos y consentimiento registrado | F2, F6, F12 |
| | Costo cero | Todos los servicios en planes gratuitos (ver sección 4.3) | — |
| **Gerencia comercial** (Carlos Méndez) | Un solo lugar con todos los prospectos y su dueño | Lista única con filtros por estado, responsable, servicio y canal, más búsqueda | F7, F8 |
| | Informe mensual rápido | Exportación a Excel (CSV) de cualquier vista filtrada | F10 |
| | Datos limpios | Si el correo ya existe, se actualiza el prospecto en vez de duplicarlo | F5 |
| **Ejecutivos comerciales** | Saber qué les toca | Vista «Mis leads» | F7 |
| | Contactar rápido desde el celular | Ficha con enlaces de llamada y WhatsApp; diseño pensado primero para móvil | F7 |
| | Registrar el seguimiento | Estados (*nuevo → contactado → calificado → ganado / perdido*) y notas con autor y fecha | F8 |
| **Marketing** (Sofía Hernández) | Saber qué campaña trajo cada prospecto | Se guardan automáticamente `utm_source`, `utm_medium` y `utm_campaign` | F4 |
| **TI** (Diego Portillo) | Cambios verificados y reversibles | Pipeline de GitHub Actions, vistas previas por cambio y reversión en un clic | F13 |
| | Poco mantenimiento | Servicios administrados, sin servidores propios que actualizar | — |
| | Control de accesos | Cuentas creadas solo por un administrador; sin registro público | F6 |
| **Prospectos** | Saber para qué se usan sus datos | Casilla de consentimiento obligatoria y aviso de privacidad | F2 |
| | Poder pedir que se borren | Eliminación definitiva desde el panel | F11 |
| | Respuesta rápida | Todo lo anterior: asignación, alerta visual de los no asignados y tiempo de respuesta medido | F7–F9 |

---

## 3. Solución propuesta

### 3.1 Cómo funciona, en dos flujos

**El prospecto** entra al sitio desde un anuncio. La URL lleva los parámetros de la campaña. Llena un formulario corto, acepta el aviso de privacidad y pasa un CAPTCHA casi invisible. El sistema:
1. Descarta el spam.
2. Comprueba si ese correo ya existe: si existe, actualiza el registro en lugar de duplicarlo.
3. Guarda la campaña de origen y la fecha del consentimiento.

**El ejecutivo** entra al panel desde el celular, abre «Mis leads» y toca el botón de WhatsApp para contactar al prospecto. Luego cambia el estado a «Contactado» y deja una nota. En ese momento el sistema registra la hora del primer contacto: así se calcula el tiempo de respuesta sin que nadie lo anote.

### 3.2 Arquitectura

```mermaid
flowchart LR
    P[Prospecto<br/>navegador] -->|HTTPS| V
    E[Equipo comercial<br/>navegador o celular] -->|HTTPS| V

    subgraph V[Vercel · aplicación Next.js]
        PX[Proxy<br/>renueva sesión y protege /panel]
        UI[Páginas<br/>Server Components]
        SA[Server Actions<br/>validación con Zod]
        EX[Exportación CSV]
    end

    SA -->|verifica token| T[Cloudflare Turnstile]
    PX -->|sesión| AU[Supabase Auth]
    UI -->|Prisma, solo servidor| DB[(Supabase PostgreSQL<br/>con RLS)]
    SA -->|Prisma, solo servidor| DB
    EX -->|Prisma, solo servidor| DB

    GH[GitHub Actions] -->|migraciones| DB
    GH -.->|el merge activa| V
```

**Principio central: el navegador nunca habla directamente con la base de datos.** Toda lectura y escritura pasa por el servidor, que valida la entrada y verifica la sesión. El navegador solo conoce claves públicas.

| Capa | Tecnología | Responsabilidad |
| --- | --- | --- |
| Interfaz | Next.js 16 (React 19), Tailwind CSS | Formulario público, panel y aviso de privacidad. Pensado primero para móvil. |
| Lógica de servidor | Server Components (lectura) y Server Actions (escritura) | Validan con Zod, verifican la sesión y ejecutan la operación. |
| Acceso a datos | Prisma 7 sobre PostgreSQL | Consultas tipadas y migraciones versionadas. |
| Autenticación | Supabase Auth | Cuentas del equipo, sesiones y renovación de tokens. |
| Anti-spam | Cloudflare Turnstile, campo trampa y límite de envíos | Filtra bots antes de tocar la base de datos. |
| Publicación | Vercel | Despliegue automático por cada cambio, vistas previas y reversión. |
| Automatización | GitHub Actions, CodeQL y Dependabot | Verificaciones, migraciones, análisis de seguridad y actualizaciones. |

### 3.3 Modelo de datos

```mermaid
erDiagram
    LEAD ||--o{ LEAD_NOTE : "tiene"
    TEAM_MEMBER ||--o{ LEAD : "es responsable de"
    TEAM_MEMBER ||--o{ LEAD_NOTE : "escribe"

    LEAD {
        uuid id
        string name
        string company "opcional"
        string email "único: evita duplicados"
        string phone
        enum service
        enum status "NEW, CONTACTED, QUALIFIED, WON, LOST"
        enum channel
        string utm_source_medium_campaign
        datetime consent_at
        string privacy_policy_version
        int submission_count
        datetime first_contacted_at
    }
    LEAD_NOTE {
        uuid id
        string body
        datetime created_at
    }
    TEAM_MEMBER {
        uuid id "igual al usuario de Supabase Auth"
        string email
        string full_name
    }
    SUBMISSION_ATTEMPT {
        uuid id
        string ip_hash "HMAC, nunca la IP"
        datetime created_at
    }
```

Decisiones del modelo:
- **El correo es único.** Un mismo prospecto que escribe dos veces suma un envío (`submission_count`) en vez de crear otra fila. Se conserva la campaña que lo trajo la primera vez (atribución *first-touch*).
- **Se registran `consent_at` y `privacy_policy_version`.** Así se puede demostrar cuándo y bajo qué versión del aviso aceptó cada persona.
- **`first_contacted_at` se fija una sola vez:** cuando el prospecto deja el estado «Nuevo» por primera vez. Es la base del indicador de tiempo de respuesta.
- **`submission_attempts` no contiene datos personales.** Guarda un hash de la IP para limitar envíos y se purga cada 24 horas.

### 3.4 Alcance entregado

Las 13 funcionalidades del alcance están implementadas, verificadas en el navegador y publicadas.

| # | Funcionalidad | Estado |
| --- | --- | --- |
| F1 | Formulario público con validación en cliente y servidor | ✅ En producción |
| F2 | Consentimiento explícito y aviso de privacidad versionado | ✅ En producción |
| F3 | Anti-spam: campo trampa, límite por IP y Turnstile | ✅ En producción |
| F4 | Registro de origen (UTM y canal) | ✅ En producción |
| F5 | Detección de duplicados por correo | ✅ En producción |
| F6 | Login del equipo, sin registro público | ✅ En producción |
| F7 | Panel con filtros, búsqueda y «Mis leads» | ✅ En producción |
| F8 | Estados, asignación y notas | ✅ En producción |
| F9 | Indicadores | ✅ En producción |
| F10 | Exportación CSV | ✅ En producción |
| F11 | Eliminación de datos a petición | ✅ En producción |
| F12 | Seguridad en base de datos (RLS) | ✅ En producción |
| F13 | Pipeline CI/CD con GitHub Actions | ✅ En producción |

Quedan **fuera del MVP**, como fases futuras (sección 10):
- Integración automática con Meta Lead Ads y WhatsApp.
- Notificaciones.
- Roles con permisos distintos.
- Asignación automática.
- Reportes históricos y pruebas de extremo a extremo.

---

## 4. Justificación técnica y de negocio

### 4.1 Decisiones principales

| Decisión | Alternativas evaluadas | Por qué se eligió | Beneficio para el negocio |
| --- | --- | --- | --- |
| **Aplicación propia** en lugar de un CRM | CRM gratuitos (HubSpot Free y similares); mejorar la hoja de cálculo | Los CRM gratuitos limitan usuarios y funciones, y obligan a depender de un proveedor externo para los datos personales. La hoja no permite control de acceso por persona ni validación. | Los datos quedan bajo control de LeadSpark, la solución se adapta a su proceso y el costo es 0 USD. |
| **Next.js** (una sola aplicación para interfaz y servidor) | Frontend y API separados (React + Express) | Un solo proyecto, un solo despliegue y la lógica de servidor junto a las páginas. Menos piezas que mantener con 10 horas semanales. | Menor costo de mantenimiento. |
| **Supabase** (PostgreSQL + Auth) | Firebase; Neon + Auth.js | PostgreSQL es estándar y portable. Incluye autenticación y seguridad a nivel de fila (RLS) en el mismo plan gratuito. Firebase usa una base no relacional y es más difícil de migrar. | Sin dependencia rígida: los datos se pueden mover a cualquier PostgreSQL. |
| **Prisma** como acceso a datos | Cliente de Supabase desde el navegador | Las consultas solo existen en el servidor, con tipos verificados y migraciones versionadas en Git. El navegador nunca consulta la base. | Menos superficie de ataque, y cambios de esquema revisables y reversibles. |
| **Cloudflare Turnstile** | Google reCAPTCHA; nada | Gratuito, casi invisible para el usuario y no usa los datos del visitante para publicidad. | Menos spam sin ahuyentar prospectos. |
| **Zod** para validar | Validación manual | Un solo esquema por formulario, aplicado en el servidor. Los errores se muestran campo por campo. | Datos limpios desde el origen. |
| **TypeScript estricto** | JavaScript | Detecta errores al compilar, antes de llegar a producción. | Menos fallos visibles para clientes. |
| **GitHub Actions** | Jenkins; CircleCI | Integrado con el repositorio y gratuito para repositorios públicos. Es además un requisito del cliente. | Cero infraestructura adicional. |
| **Vercel** | Netlify, Cloudflare, Render | Soporte nativo de Next.js 16, vistas previas por cambio y reversión inmediata. | Publicación segura. Ver la condición de uso comercial en 4.3. |

### 4.2 Retorno esperado

Las cifras siguientes son **estimaciones con supuestos explícitos**. Se medirán con el propio panel durante el piloto (sección 9).

| Palanca | Cálculo | Estimación mensual |
| --- | --- | --- |
| Prospectos que hoy no se atienden | 220 × 20 % = **44 prospectos al mes** recuperables | Con una conversión supuesta del 10 % y un ticket mínimo de 350 USD: **~1,500 USD al mes** en ventas nuevas recurrentes |
| Pauta mejor invertida | 1,200 USD al mes hoy sin medir | Reasignar aunque sea el 20 % de la pauta a lo que funciona: **~240 USD al mes** de mayor rendimiento |
| Informe mensual | De 1 día a menos de 15 minutos | ~**7.5 horas al mes** de la gerencia comercial |
| Spam | De 30–40 envíos basura por semana a casi ninguno | ~**2 horas al mes** de limpieza |

**Costo:** 0 USD al mes en servicios (o 20 USD al mes si se elige Vercel Pro, sección 4.3), más unas 2 horas semanales de mantenimiento de TI.

### 4.3 Costos y condiciones de los planes gratuitos

Condiciones publicadas por cada proveedor, verificadas en noviembre de 2026. Conviene revisarlas antes de cada renovación.

| Servicio | Plan | Costo | Límites relevantes | Riesgo |
| --- | --- | --- | --- | --- |
| Supabase | Free | 0 USD | 500 MB de base de datos (los 220 prospectos al mes ocupan muy poco). **Se pausa tras 1 semana sin actividad.** **No incluye copias de seguridad.** | Medio: el uso diario evita la pausa; las copias de seguridad se cubren con el plan de la sección 5.6 |
| Cloudflare Turnstile | Gratuito | 0 USD | Uso comercial permitido | Bajo |
| GitHub + Actions + CodeQL + Dependabot | Gratuito (repositorio público) | 0 USD | CodeQL es gratuito solo en repositorios públicos | Bajo; ver la decisión 3 de la sección 11 |
| Vercel | Hobby | 0 USD | **Solo uso personal y no comercial**. El uso comercial exige el plan Pro. | **Alto: el MVP está ahí para la demostración, pero no puede quedarse así en uso comercial** |

**Opciones para publicar en uso comercial:**

| Opción | Costo | Ventajas | Desventajas |
| --- | --- | --- | --- |
| **A. Vercel Pro** | 20 USD al mes | Cero cambios técnicos; mantiene todo lo construido | Rompe el presupuesto de 0 USD |
| **B. Netlify Free** | 0 USD | Su plan gratuito permite uso comercial y soporta Next.js | Hay que verificar el soporte de las funciones más nuevas de Next.js 16 (prerenderizado parcial); se estima 1 semana de prueba |
| **C. Cloudflare Workers** (adaptador OpenNext) | 0 USD | Plan gratuito comercial y generoso | Mayor esfuerzo de adaptación; misma verificación pendiente |

**Recomendación:** hacer la prueba de 1 semana con la opción B durante el piloto. Si funciona sin perder funcionalidades, migrar y mantener los 0 USD. Si no, elegir la opción A: 20 USD al mes es menos del 0.2 % de la facturación mensual y protege los ~1,500 USD al mes que se esperan recuperar.

---

## 5. Plan de seguridad y protección de datos

### 5.1 Principios

1. **Mínimo privilegio:** el navegador no tiene acceso a la base de datos. Cada miembro del equipo tiene su propia cuenta, que se puede revocar.
2. **Defensa en capas:** cada control tiene un respaldo. Si falla uno, el siguiente detiene el ataque.
3. **Minimización:** solo se recogen los datos necesarios para contactar y cotizar.
4. **Verificación en el servidor:** nada que venga del navegador se considera confiable hasta validarlo.

### 5.2 Controles por amenaza

| Amenaza | Control | Dónde se implementa |
| --- | --- | --- |
| Acceso no autorizado a los datos | Panel solo con sesión. El proxy redirige sin sesión, y **cada página, acción y exportación vuelve a verificar la sesión en el servidor**. | `src/proxy.ts`, `src/lib/auth/session.ts` |
| Lectura directa de la base desde Internet | **RLS activado en todas las tablas** y sin permisos para los roles públicos de Supabase (doble barrera) | Migraciones en `prisma/migrations/` |
| Registro de intrusos | Registro público desactivado; las cuentas las crea un administrador | Configuración de Supabase Auth |
| Fuerza bruta o enumeración de cuentas | Mensaje genérico de «correo o contraseña incorrectos», que no revela si la cuenta existe; límites de intentos de Supabase Auth | `src/actions/auth-actions.ts` |
| Spam y bots | 1) Campo trampa invisible; 2) límite de **5 envíos cada 10 minutos por IP**; 3) Turnstile verificado en el servidor | `src/actions/lead-actions.ts`, `src/lib/security/` |
| Datos malformados o maliciosos | Validación con Zod en el servidor, con longitudes máximas en todos los campos | `src/lib/validations/` |
| Inyección de fórmulas en Excel | Las celdas del CSV que empiezan con `= + - @` se neutralizan | `src/app/panel/export/route.ts` |
| Robo de credenciales del sistema | Secretos solo en variables de entorno del servidor; al navegador solo llegan claves públicas por diseño; `.env` nunca se sube al repositorio | `.env.example`, `.gitignore` |
| Interceptación del tráfico | HTTPS obligatorio con HSTS de 2 años | `next.config.ts` |
| Clickjacking y otros ataques del navegador | `X-Frame-Options: DENY`, `nosniff`, `Referrer-Policy` y `Permissions-Policy` | `next.config.ts` |
| Vulnerabilidades en dependencias | Dependabot semanal y CodeQL en cada cambio | `.github/` |
| Cambios inseguros en producción | Pipeline obligatorio: nada se publica sin pasar lint, tipos, build y migraciones | `.github/workflows/ci.yml` |

### 5.3 Ciclo de vida de los datos personales

| Etapa | Práctica |
| --- | --- |
| **Recolección** | Solo nombre, empresa (opcional), correo, teléfono, servicio y mensaje (opcional). Consentimiento obligatorio, con fecha y versión del aviso. |
| **Uso** | Exclusivamente para responder la solicitud y dar seguimiento comercial, como indica el aviso de privacidad. |
| **Acceso** | Solo miembros del equipo con cuenta. Cada nota registra su autor. |
| **Registros técnicos** | Los registros de errores guardan el tipo de error, **nunca datos personales**. La IP se guarda solo como hash HMAC y se borra a las 24 horas. |
| **Eliminación** | El titular la solicita al correo de privacidad. Un miembro del equipo borra el prospecto y sus notas desde el panel, de forma definitiva. |
| **Datos heredados** | Las 4,000 filas de la hoja actual **no tienen consentimiento registrado**. No se migran en bloque (ver sección 7). |

### 5.4 Gestión de accesos

- **Alta:** el administrador (TI) crea la cuenta en Supabase. Al entrar por primera vez, la persona aparece automáticamente como miembro del equipo.
- **Baja, el mismo día de la salida:** se elimina la cuenta en Supabase. La sesión ya no se puede renovar, y una sesión abierta caduca como máximo al vencer su token (1 hora por defecto). Por eso conviene dar la baja antes de la salida, no después. Sus notas se conservan con su nombre, para mantener el historial.
- **Revisión trimestral:** comparar la lista de usuarios de Supabase con el personal activo.

### 5.5 Respuesta a incidentes

1. **Contener:** desactivar la cuenta comprometida y rotar las claves afectadas (base de datos, Turnstile, secreto de hash) en Vercel y GitHub.
2. **Evaluar** qué datos se expusieron, usando los registros de Supabase y Vercel.
3. **Notificar** a dirección y, si hubo datos personales comprometidos, a los titulares afectados.
4. **Corregir** la causa con un cambio que pase por el pipeline. Documentar lo aprendido.

### 5.6 Riesgos residuales y cómo se cubren

| Riesgo | Situación actual | Mitigación propuesta |
| --- | --- | --- |
| **Sin copias de seguridad** (Supabase Free no las incluye) | Una eliminación accidental o una falla del proveedor perdería datos | Exportación semanal con la CLI de Supabase, **cifrada** y guardada fuera del repositorio. A futuro, Supabase Pro (copias diarias). |
| Todos los miembros tienen los mismos permisos | Un ejecutivo puede borrar prospectos | Fase futura: roles (ejecutivo frente a gerente). Mientras tanto, capacitar sobre el uso del borrado. |
| Sin segundo factor de autenticación | Una contraseña filtrada da acceso | Activar MFA en Supabase Auth (gratuito) en la fase 2 |
| Sin política de seguridad de contenido (CSP) | Menor protección contra scripts inyectados | Fase futura, con nonces compatibles con Turnstile |
| Sin bitácora de cambios de estado | No se sabe quién cambió un estado | Fase futura: historial por prospecto |

---

## 6. Estrategia CI/CD con GitHub Actions

### 6.1 Objetivo

Que **ningún cambio llegue a producción sin estar verificado**, y que si algo sale mal se pueda volver atrás en segundos. Responde directamente al problema P7: el formulario que estuvo roto 4 días sin que nadie lo notara.

### 6.2 Flujo

```mermaid
flowchart TD
    A[Cambio en una rama] --> B[Pull request]
    B --> C{CI}
    C --> C1[Lint]
    C --> C2[Typecheck]
    C --> C3[Build]
    C --> C4[Migraciones en Postgres<br/>desechable + detección<br/>de esquema sin migrar]
    B --> D[CodeQL<br/>análisis de seguridad]
    B --> E[Vercel<br/>vista previa del cambio]
    C1 & C2 & C3 & C4 & D --> F{¿Todo en verde?}
    F -- No --> G[No se puede fusionar]
    F -- Sí --> H[Merge a main]
    H --> I[CI otra vez en main]
    I --> J[Migraciones en producción<br/>entorno protegido]
    H --> K[Vercel publica<br/>en producción]
```

### 6.3 Workflows

| Workflow | Cuándo se ejecuta | Qué verifica o hace |
| --- | --- | --- |
| **CI → Lint, tipos y build** | Cada push a `main` y cada pull request | Estilo y errores comunes (ESLint), tipos estrictos (TypeScript) y compilación completa. Corre sin credenciales. |
| **CI → Migraciones de Prisma** | Igual | Aplica todas las migraciones desde cero en un PostgreSQL 17 temporal y falla si el esquema tiene cambios sin migración. |
| **CI → Migraciones en producción** | Solo en `main`, después de que pasen los anteriores | `prisma migrate deploy` contra Supabase, con el secreto guardado en el entorno protegido `production` |
| **CodeQL** | Pull requests, `main` y cada lunes | Análisis estático de seguridad (consultas `security-extended`) |
| **Dependabot** | Cada lunes | Propone actualizaciones agrupadas. Cada propuesta pasa por el mismo CI. |

### 6.4 Prácticas que lo hacen confiable

- **Permisos mínimos:** los workflows solo leen el repositorio (`contents: read`). CodeQL además puede publicar alertas.
- **Secretos fuera del código:** la conexión a la base de datos vive en el entorno `production` de GitHub, que puede exigir aprobación manual antes de cada migración.
- **Migraciones seguras:**
  - En `main` las ejecuciones del CI se encolan y nunca se cancelan, así que una migración nunca se corta a la mitad.
  - Cada migración debe ser compatible con la versión anterior del código (expandir, desplegar y luego contraer).
- **Reversión inmediata:** en Vercel, cualquier despliegue anterior se puede promover a producción en un clic.
- **Protección de la rama principal** (recomendado): exigir pull request y los tres checks en verde antes de fusionar.

### 6.5 Evidencia: el pipeline ya evitó un problema real

El mismo día en que se activó Dependabot, este propuso actualizar TypeScript a la versión 7. **El CI la bloqueó automáticamente**: la herramienta de análisis de código aún no es compatible con esa versión. El cambio nunca llegó a producción.

Se añadió una regla documentada para no volver a proponerla hasta que haya compatibilidad. Dependabot propuso entonces la versión 6.0, que sí pasó todas las verificaciones. Es exactamente el tipo de error que en septiembre dejó el formulario caído 4 días.

---

## 7. Plan de implantación

| Semana | Actividad | Responsable | Resultado |
| --- | --- | --- | --- |
| **0 (inmediato)** | **Cerrar el enlace público de la hoja de cálculo** y quitar el acceso a exempleados | TI | El riesgo P4 se reduce el mismo día, sin costo |
| 1 | Crear las cuentas del equipo comercial; capacitación de 30 minutos (iniciar sesión, «Mis leads», estados, notas, exportar) | TI y gerencia comercial | Equipo usando el panel |
| 1 | Publicar el nuevo formulario en el sitio y reemplazar el Google Form | TI | Todo prospecto web entra al sistema |
| 1 | Marketing agrega parámetros UTM a todos los anuncios activos | Marketing | Cada campaña medible |
| 1–2 | Prueba de la opción B de publicación (sección 4.3) | TI | Decisión de plataforma |
| 2 | **Migración selectiva:** solo los prospectos activos de los últimos 90 días, depurados y sin duplicados. Al primer contacto se les pide consentimiento. | Gerencia comercial | Arranque sin heredar datos sin consentimiento |
| 2 | Exportaciones semanales cifradas (sección 5.6) | TI | Copias de seguridad |
| 1–4 | **Piloto:** WhatsApp y eventos se registran a mano en el panel mientras se evalúan las integraciones | Ejecutivos | Un solo lugar para todos los canales |
| 4 | Revisión del piloto con indicadores (sección 9) y decisión sobre la fase 2 | Dirección | Continuidad con datos |

Tras la migración selectiva, la hoja antigua se archiva en modo solo lectura con acceso restringido a dirección y se elimina en el plazo que defina LeadSpark.

---

## 8. Riesgos del proyecto

| Riesgo | Probabilidad | Impacto | Mitigación |
| --- | --- | --- | --- |
| Uso comercial en Vercel Hobby | Alta, si no se decide | Alto: posible suspensión | Decisión 2 de la sección 11 antes del lanzamiento oficial |
| Baja adopción del equipo («seguimos con la hoja») | Media | Alto | Cerrar la hoja, capacitación corta, diseño para celular y que gerencia revise el panel cada semana |
| Pérdida de datos sin copias de seguridad | Baja | Alto | Exportación semanal cifrada; Supabase Pro cuando haya presupuesto |
| Pausa del proyecto de Supabase por inactividad | Baja (hay uso diario) | Medio | El uso diario lo evita. Si ocurre, se restaura desde el panel de Supabase. |
| Cambios en las condiciones de los planes gratuitos | Media | Medio | Revisión trimestral de condiciones. Tecnologías estándar y portables (PostgreSQL, Next.js) para poder migrar. |
| Dependencia de una sola persona de TI | Alta | Medio | Documentación en el repositorio (README, guía de despliegue, esta propuesta) y automatización que reduce el trabajo manual |
| Canales WhatsApp y Meta todavía manuales | Alta | Medio | Registro manual durante el piloto; integraciones en la fase 2 |

---

## 9. Métricas de éxito y cómo se medirán

| Objetivo | Indicador | Hoy | Meta a 3 meses | Cómo se mide |
| --- | --- | --- | --- | --- |
| Responder más rápido | Tiempo promedio al primer contacto | 52 h | < 24 h | Tarjeta «Tiempo al primer contacto» del panel |
| No perder prospectos | Prospectos abiertos sin responsable | ~20 % | 0 % | Tarjeta «Sin responsable» |
| Datos limpios | Duplicados | ~18 % | < 3 % | Imposibles por diseño (correo único). Los reenvíos se ven en el contador de envíos. |
| Medir campañas | Prospectos web con campaña | 0 % | 100 % | Columna «Origen» y CSV agrupado por `utm_campaign` |
| Proteger datos | Personas sin autorización con acceso | Cualquiera con el enlace | 0 | Revisión trimestral de usuarios de Supabase |
| Reducir spam | Envíos basura que llegan al sistema | 30–40 por semana | < 2 por semana | Panel de Turnstile en Cloudflare y revisión de prospectos descartados |
| Cambios seguros | Caídas por despliegue | 1 de 4 días | 0 | Historial de GitHub Actions y Vercel |
| Ahorrar tiempo | Informe mensual | 1 día | < 15 min | Exportación CSV filtrada por fechas |
| Ventas | Conversión (ganados / total) | Sin medir | Línea base en el piloto | Tarjeta «Ganados» |

---

## 10. Hoja de ruta posterior al MVP

| Fase | Contenido | Valor |
| --- | --- | --- |
| **2 (1–2 meses)** | MVP en plataforma comercial definitiva; MFA; roles ejecutivo / gerente; aviso por correo al llegar un prospecto; historial de cambios de estado | Más seguridad y respuesta aún más rápida |
| **3 (2–4 meses)** | Integración con Meta Lead Ads y WhatsApp Business API; asignación automática por turnos | El 50 % de los prospectos que hoy entran a mano llegan solos |
| **4 (4–6 meses)** | Reportes de conversión por campaña y por ejecutivo; pruebas de extremo a extremo en el pipeline; CSP | Decisiones de pauta con datos de ventas reales |

---

## 11. Decisiones que se solicitan a dirección

| # | Decisión | Recomendación | Plazo |
| --- | --- | --- | --- |
| 1 | Aprobar el piloto de 4 semanas con el equipo comercial | **Aprobar** | Inmediato |
| 2 | Plataforma de publicación para uso comercial | **Probar Netlify Free (0 USD) durante el piloto; si no funciona, Vercel Pro (20 USD al mes)** | Antes del lanzamiento oficial (semana 2) |
| 3 | Visibilidad del repositorio de código | **Mantenerlo público.** No contiene secretos ni datos, y así CodeQL es gratuito. Si se prefiere privado, se pierde CodeQL gratuito. | Semana 1 |
| 4 | Cerrar el acceso público a la hoja de cálculo actual | **Aprobar hoy** | Inmediato |

---

## Anexos

### A. Enlaces

- Aplicación en producción: <https://leadspark-eta.vercel.app>
- Código fuente: <https://github.com/Kodigo-Hub-FSJ36/leadspark>
- Guía de despliegue y operación: [despliegue.md](despliegue.md)

### B. Glosario para lectores no técnicos

| Término | Significado |
| --- | --- |
| **Lead / prospecto** | Persona o empresa que pidió información o una cotización |
| **MVP** | Producto mínimo viable: la primera versión usable, con lo esencial |
| **UTM** | Etiquetas en la URL de un anuncio que dicen de qué campaña viene una visita |
| **CI/CD** | Integración y despliegue continuos: verificaciones automáticas que se ejecutan antes de publicar cada cambio |
| **Pull request** | Propuesta de cambio que se revisa y verifica antes de unirla a la versión principal |
| **RLS** | *Row Level Security*: reglas de la base de datos que impiden leer datos sin autorización |
| **CAPTCHA** | Prueba que distingue personas de programas automáticos (bots) |
| **Hash** | Huella irreversible de un dato: permite compararlo sin guardar el original |
| **Migración** | Cambio controlado y versionado en la estructura de la base de datos |
