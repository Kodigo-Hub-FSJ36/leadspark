# LeadSpark — Reglas de arquitectura

@AGENTS.md

## Dominio

**LeadSpark** es un sistema de captación y administración de leads para una agencia de marketing digital.
Contexto y requisitos: [docs/caso-de-estudio.md](docs/caso-de-estudio.md) y [docs/alcance-mvp.md](docs/alcance-mvp.md).

Conceptos centrales:

- **Lead** (prospecto): nombre, empresa, correo, teléfono, servicio de interés, mensaje, consentimiento y origen (canal y parámetros UTM).
- **Estado del lead**: nuevo → contactado → calificado → ganado / perdido.
- **Responsable** asignado y **notas de seguimiento**.

Hay dos superficies:

- **Captación pública**: formulario abierto a internet, por lo tanto no confiable.
- **Panel privado**: solo para el equipo autenticado.

Todo el código, los nombres y los textos de UI (en español) deben responder a este dominio.

## Stack

- Next.js (App Router, Cache Components) + React, TypeScript estricto, Tailwind CSS v4, ESLint, Zod.
- Prisma 7 con PostgreSQL en Supabase (`@prisma/adapter-pg`); Supabase Auth para el equipo.
- Alias de importación: `@/*` → `src/*`. Usar siempre el alias en lugar de rutas relativas largas.

## TypeScript estricto

- **Prohibido `any`** (explícito o implícito). Usar `unknown` y estrechar con type guards o Zod.
- **Prohibidas las aserciones de tipo inseguras**: nada de `as SomeType` para «forzar» tipos, `as unknown as T`, `<T>valor`, ni el operador de aserción no nula `!`. Permitido: `as const` y `satisfies`.
- Prohibido `@ts-ignore` / `@ts-nocheck`. `@ts-expect-error` solo con descripción justificada.
- Los datos externos (formularios, params, searchParams, headers, respuestas de BD/API) se tratan como `unknown` hasta validarlos con Zod.
- Tipos de dominio derivados de los esquemas Zod (`z.infer<typeof schema>`) cuando aplique, para tener una sola fuente de verdad.
- `tsconfig.json` activa `strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, `noImplicitReturns`, `noImplicitOverride` y `noFallthroughCasesInSwitch`. No relajar estas opciones.

## Arquitectura por capas

| Responsabilidad | Ubicación | Reglas |
| --- | --- | --- |
| Rutas y UI de página | `src/app/` | Server Components por defecto. Las páginas leen datos llamando a `src/services/`, nunca acceden a la fuente de datos directamente. |
| Lectura de datos | `src/services/` | Funciones de solo lectura (consultas), sin mutaciones. Se usan desde Server Components. Código exclusivo de servidor (`import "server-only"`). |
| Validación de esquemas | `src/lib/validations/` | Esquemas Zod por entidad (p. ej. `lead.ts`). Sin efectos secundarios ni acceso a datos. |
| Mutaciones | `src/actions/` | Server Actions (`"use server"`). Validan la entrada con `safeParse`, comprueban autorización cuando aplique, ejecutan la mutación, revalidan la caché y devuelven un resultado tipado (éxito / errores por campo). Nunca lanzan errores de validación sin controlar al cliente. |
| Componentes reutilizables | `src/components/` | Server Components salvo que necesiten interactividad. |
| Acceso a datos | `src/lib/prisma.ts` | Cliente Prisma con inicialización diferida (`getPrisma()`); el build no debe requerir conexión a la base de datos. |

Flujo:

- **Lectura:** Server Component → `services/`.
- **Escritura:** formulario (Client Component) → Server Action en `actions/` → validación Zod en `lib/validations/`.

## Seguridad y datos personales

Los leads son **datos personales de terceros**. Estas reglas no se relajan:

- **Nunca confiar en el cliente:** toda entrada pública se valida en el servidor con Zod, aunque también se valide en el navegador.
- **Consentimiento obligatorio:** no se guarda ningún lead sin consentimiento explícito. Se registra la fecha del consentimiento.
- **Minimización:** pedir y guardar solo los campos necesarios. No registrar datos personales (correo, teléfono, mensaje) en logs ni en mensajes de error.
- **Autorización en el servidor:** cada página, servicio y Server Action del panel verifica la sesión en el servidor. Ocultar un botón no es control de acceso.
- **RLS activo** en todas las tablas de Supabase del esquema `public`. La app accede por Prisma desde el servidor; la API pública de Supabase no debe exponer datos.
- **Secretos solo en el servidor:** ninguna clave privada lleva el prefijo `NEXT_PUBLIC_`. Las credenciales viven en `.env` (ignorado por git) y en las variables del proveedor de despliegue; `.env.example` solo lleva valores de ejemplo.
- **Anti-abuso en el formulario público:** honeypot, límite de envíos y CAPTCHA verificados en el servidor.

## UI

- Tailwind CSS limpio y **mobile-first**: estilos base para móvil y breakpoints (`sm:`, `md:`, `lg:`) para pantallas mayores.
- Sin CSS ad hoc salvo tokens globales en `src/app/globals.css`. Evitar valores arbitrarios (`[...]`) cuando exista una utilidad equivalente.
- **Client Components (`"use client"`) solo donde haya interactividad real**: formularios, filtros, menús y controles con estado. Mantenerlos pequeños y en las hojas del árbol; la página y el layout siguen siendo Server Components.
- Accesibilidad básica: HTML semántico, `label` en todos los campos, estados de foco visibles.

## Git

- Hacer commits solo cuando se solicite.
- Usar **Conventional Commits**: `feat:`, `fix:`, `chore:`, `refactor:`, `docs:`, `style:`, `test:`, `perf:`, `build:`, `ci:` (opcionalmente con ámbito, p. ej. `feat(leads): ...`).
- **Mensajes de commit en español** (asunto y cuerpo). Solo el prefijo de tipo y el ámbito quedan en inglés, p. ej. `feat(leads): agrega formulario público de captación`.
- Nunca versionar `.env`, el cliente generado de Prisma ni `notas-internas/`.

## Verificación

Antes de dar una tarea por terminada, ejecutar y dejar en verde:

```bash
npm run lint
npm run typecheck
npm run build
```

`npm run check` ejecuta los tres en secuencia; es el mismo comando que corre el pipeline de CI.

Si se modifica `prisma/schema.prisma`, crear su migración en el mismo cambio (`npm run db:migrate`): el CI falla si el esquema y las migraciones no coinciden. Las migraciones deben ser compatibles hacia atrás (ver `docs/despliegue.md`).
