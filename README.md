# StandortSuche DE · Frankfurt PostGIS & Geodaten Workbench

Live Demo: https://standortsuche-de.vercel.app  
Portfolio: https://www.devdivo.my.id

## Overview

Interactive Frankfurt am Main / Rhein-Main geo-location workbench pairing a clean **MapLibre GL + OpenStreetMap** UI with **Node.js / TypeScript REST routes**, **Zod validation**, **OpenAPI 3.1 documentation**, **GeoJSON export**, and real **Supabase PostgreSQL + PostGIS** spatial RPCs (`ST_DWithin`, `ST_Distance`, `ST_SetSRID`, `GiST` index).

## Supabase PostgreSQL + PostGIS Setup

1. Create a Supabase project in region **Frankfurt (`eu-central-1`)**.
2. Execute [`supabase/schema.sql`](./supabase/schema.sql) inside the Supabase SQL Editor.
3. Add `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` to `.env.local` or Vercel Environment Variables (if omitted, the API falls back cleanly to a deterministic local spatial engine for demos/CI).

## Verification & CI/CD

```bash
npm install
npm run typecheck   # Strict TypeScript
npm run lint        # ESLint
npm run test        # Vitest domain & spatial unit tests
npm run build       # Production Next.js build
npm run test:e2e    # Playwright desktop + mobile E2E suite
```

Includes `.gitlab-ci.yml` and multi-stage `Dockerfile`.

---

Copyright (c) 2026 Divo Tarjono (devdivo.my.id)
