# LeadSpark

Sistema de captación y administración de leads para LeadSpark, agencia de marketing digital en El Salvador.

- Contexto y problemas: [docs/caso-de-estudio.md](docs/caso-de-estudio.md)
- Alcance del MVP: [docs/alcance-mvp.md](docs/alcance-mvp.md)
- Reglas de arquitectura: [CLAUDE.md](CLAUDE.md)

## Desarrollo local

Requisitos: Node.js 20.9 o superior y un proyecto de Supabase.

```bash
npm install
cp .env.example .env      # completa DATABASE_URL y DIRECT_URL
npm run db:deploy         # aplica las migraciones
npm run dev               # http://localhost:3000
```

Antes de subir cambios: `npm run check` (lint, typecheck y build).
