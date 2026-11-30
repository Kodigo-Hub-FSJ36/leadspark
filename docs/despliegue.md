# Despliegue y CI/CD

Cómo llega un cambio de LeadSpark desde un commit hasta producción, y qué hay que configurar una sola vez en GitHub, Vercel, Cloudflare y Supabase.

## Flujo

```text
Pull request ──► CI: lint · typecheck · build
             ├─► CI: migraciones en un Postgres desechable + detección de esquema sin migrar
             ├─► CodeQL: análisis de seguridad del código
             └─► Vercel: despliegue de vista previa (URL propia por PR)

Merge a main ──► CI (los mismos checks)
             ├─► Migraciones en producción (entorno «production», solo si el CI pasa)
             └─► Vercel: despliegue de producción
```

| Pieza | Archivo / servicio | Qué hace |
| --- | --- | --- |
| CI | `.github/workflows/ci.yml` | `npm ci`, lint, typecheck y build sin credenciales. Aplica las migraciones desde cero en un Postgres 17 de servicio y falla si `schema.prisma` tiene cambios sin migración. |
| Migraciones en producción | Job `deploy-migrations` de `ci.yml` | En cada push a `main`, después del CI, ejecuta `prisma migrate deploy` contra Supabase con el secreto `DIRECT_URL`. Es idempotente: sin migraciones pendientes no hace nada. |
| CodeQL | `.github/workflows/codeql.yml` | Consultas `security-extended` en cada PR, en `main` y cada lunes. |
| Dependabot | `.github/dependabot.yml` | PR semanal con las actualizaciones menores y parches de npm agrupados, y otro para las GitHub Actions. |
| Hosting | Vercel (integración con GitHub) | Vista previa por PR y producción en `main`. |

## 1. GitHub

1. **Settings → Environments → New environment** → `production`.
2. En ese entorno, **Add environment secret**: `DIRECT_URL` con la cadena del **Session Pooler** (puerto 5432) de Supabase.
3. Opcional: **Required reviewers** en el entorno, para aprobar a mano cada migración en producción.
4. Recomendado: **Settings → Rules → Rulesets** para `main`: exigir pull request y que pasen los checks `Lint, tipos y build`, `Migraciones de Prisma` y `Analizar TypeScript`.

## 2. Cloudflare Turnstile (claves reales)

1. Panel de Cloudflare → **Turnstile → Add widget**.
2. Nombre `LeadSpark`, modo **Managed**.
3. **Hostnames**: el dominio de producción de Vercel (por ejemplo `leadspark.vercel.app`) y, si se quiere probar el CAPTCHA real en las vistas previas, `vercel.app`.
4. Copiar la **site key** y la **secret key**.

En desarrollo se siguen usando las claves de prueba de `.env.example`.

## 3. Vercel

1. **Add New → Project** → importar `Kodigo-Hub-FSJ36/leadspark`. Vercel detecta Next.js; el comando de build es el de `package.json` (`prisma generate && next build`).
2. **Settings → General → Node.js Version**: 24.x (la misma que `.nvmrc`).
3. **Settings → Environment Variables**:

| Variable | Production | Preview | Notas |
| --- | --- | --- | --- |
| `DATABASE_URL` | ✅ | ✅ | Transaction Pooler (puerto 6543). |
| `NEXT_PUBLIC_SUPABASE_URL` | ✅ | ✅ | Pública por diseño. |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | ✅ | ✅ | Pública por diseño. Nunca la *secret key*. |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Clave real | Real o de prueba | Se incrusta en el build: tras cambiarla hay que redesplegar. |
| `TURNSTILE_SECRET_KEY` | Clave real | Real o de prueba | Debe ser del mismo widget que la site key. |
| `IP_HASH_SECRET` | ✅ nuevo | ✅ | Generar uno distinto al de desarrollo. |

`DIRECT_URL` **no** va en Vercel: solo la usa el CLI de Prisma, y en producción las migraciones las aplica GitHub Actions.

> Las vistas previas comparten la base de datos de producción. Para el MVP es aceptable porque el panel exige sesión, pero las pruebas en una vista previa crean leads reales: hay que borrarlos después. A futuro: una rama de base de datos de Supabase por entorno.

## 4. Supabase

- **Authentication → Sign In / Providers**: «Allow new users to sign up» desactivado. Las cuentas del equipo se crean en **Authentication → Users → Add user** con «Auto Confirm User».
- **Authentication → URL Configuration → Site URL**: la URL de producción de Vercel.

## Política de migraciones

Vercel y el job de migraciones corren en paralelo tras el merge, así que durante unos segundos el código nuevo puede convivir con el esquema anterior, o al revés. Por eso cada migración debe ser **compatible hacia atrás**:

1. **Expandir**: añadir columnas o tablas nuevas como opcionales o con valor por defecto.
2. Desplegar el código que las usa.
3. **Contraer** en un PR posterior: eliminar lo que ya no se use.

Nunca renombrar ni borrar una columna en el mismo PR que deja de usarla. Las migraciones van solo hacia adelante: para deshacer una, se crea otra.

## Verificación después de desplegar

- [ ] `/` carga y muestra el CAPTCHA real (no el de prueba).
- [ ] Un envío de prueba del formulario aparece en el panel; borrarlo después.
- [ ] `/panel` sin sesión redirige a `/login`; `/panel/export` sin sesión responde 401.
- [ ] Inicio y cierre de sesión con una cuenta del equipo.
- [ ] Las cabeceras de seguridad están presentes (`Strict-Transport-Security`, `X-Frame-Options`…) y no aparece `X-Powered-By`.
- [ ] El job «Migraciones en producción» del último push a `main` terminó en verde.

## Volver atrás

- **Código**: en Vercel, **Deployments** → el último despliegue bueno → **Promote to Production** (instantáneo).
- **Esquema**: crear una migración nueva que revierta el cambio; gracias a la política anterior, el código anterior sigue funcionando con el esquema nuevo.
