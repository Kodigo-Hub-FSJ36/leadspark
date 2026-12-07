# LeadSpark

[![CI](https://github.com/Kodigo-Hub-FSJ36/leadspark/actions/workflows/ci.yml/badge.svg)](https://github.com/Kodigo-Hub-FSJ36/leadspark/actions/workflows/ci.yml)
[![CodeQL](https://github.com/Kodigo-Hub-FSJ36/leadspark/actions/workflows/codeql.yml/badge.svg)](https://github.com/Kodigo-Hub-FSJ36/leadspark/actions/workflows/codeql.yml)

Sistema de captación y administración de leads para LeadSpark, agencia de marketing digital en El Salvador.

- **Propuesta técnica**: [docs/propuesta-tecnica.md](docs/propuesta-tecnica.md)
- Contexto y problemas: [docs/caso-de-estudio.md](docs/caso-de-estudio.md)
- Alcance del MVP: [docs/alcance-mvp.md](docs/alcance-mvp.md)
- Despliegue y CI/CD: [docs/despliegue.md](docs/despliegue.md)
- Reglas de arquitectura: [CLAUDE.md](CLAUDE.md)

## Desarrollo local

Requisitos: Node.js 24 (ver `.nvmrc`) y un proyecto de Supabase.

```bash
npm install
cp .env.example .env      # completa las variables (instrucciones en el archivo)
npm run db:deploy         # aplica las migraciones
npm run db:seed           # opcional: 12 leads de demostración (@example.com)
npm run dev               # http://localhost:3000
```

El formulario público está en `/` y el panel del equipo en `/panel`. Las cuentas del equipo se crean en Supabase (Authentication → Users); el registro público está desactivado.

Antes de subir cambios: `npm run check` (lint, typecheck y build). El CI ejecuta lo mismo en cada pull request.
