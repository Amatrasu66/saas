# Project Map — Auto-parts-inventory (Bhogal Auto Service)

Quick-reference guide for navigating the codebase, database, APIs, and local dev workflow.

## Stack
- **Framework:** TanStack Start + TanStack Router + Vite 8 + React 19
- **Styling / UI:** Tailwind CSS v4 plus the reference stylesheet (`src/app/screens.css`); no component library
- **Auth:** Better Auth (`kysely-d1` adapter, Google OAuth)
- **Database / Runtime:** Cloudflare D1 (SQLite via Wrangler local proxy), R2 storage, Queues
- **Offline / Sync:** Dexie (IndexedDB) + sync engine + service worker (`public/sw.js`)
- **State / Data:** TanStack Query, Zod
- **Barcodes / Exports:** `@zxing/browser`, `bwip-js`

## Key Commands
```bash
pnpm dev                                              # Start Vite dev server (http://localhost:3000)
pnpm build                                            # Build client/server bundle
pnpm lint                                             # Run ESLint (fails: eslint-config-next is not installed)
node --test "src/lib/**/__tests__/*.test.mjs"         # Run tests
pnpm exec wrangler d1 migrations apply bhogal-saas-dev --local   # Apply local D1 migrations
pnpm exec wrangler d1 execute bhogal-saas-dev --local --command="..."  # Run local SQL
```

## Local Dev Notes (branch: `local-dev`)
- `.dev.vars` (gitignored) sets `LOCAL_DEV_BYPASS_AUTH="true"` for local testing without Google OAuth.
- `src/lib/auth-helpers.ts` returns a mock `Local Dev Admin` session **only** when `LOCAL_DEV_BYPASS_AUTH === "true"` and `NODE_ENV !== "production"`.
- Run the local migrations before testing writes. Sales and product saves return 500 without `0011_sync_meta.sql`.
- Local D1 state lives under `.wrangler/state/v3/d1/`.

## Directory Structure

### `src/routes/` — TanStack Router entrypoints (thin wrappers)
- `src/routes/__root.tsx` — Root layout
- `src/routes/index.tsx` — Redirects `/` to `/dashboard`
- `src/routes/dashboard/` — The whole UI (mounted via `route.tsx`)
  - `login/`, `onboarding/`, `index.tsx` (home)
  - `sale/`, `stock/scan/`, `inventory/`, `inventory/$id/`, `inventory/new/`, `appointments/` (jobs), `orders/` (sales and refunds), `settings/`
  - Simple lists: `stock/`, `orders/requests/`, `suppliers/`, `customers/`
- `src/routes/api/` — Route handlers forwarding to `src/app/api/**`

### `src/app/` — Page & API implementations
- `src/app/globals.css` — Design tokens and base styles
- `src/app/screens.css` — Screen styles, ported from `frontendscreens/bhogal-mobile-v12-shareable.html`
- `src/app/dashboard/` — One `page.tsx` per screen, plus the auth guard (`layout.tsx`)
  - `inventory/detail/` — Part page (Specs, Bikes, Prices), used by `inventory/$id` and `inventory/new`
- `src/app/api/v2/` — Primary multi-tenant API routes:
  - `appointments`, `barcodes`, `businesses`, `catalog`, `customers`, `inventory`, `products`, `purchase-orders`, `reports`, `sales`, `stock`, `storage`, `suppliers`, `sync`
- `src/app/api/auth/` — `[...all]`, `me`, `verify`
- `src/app/api/platform/` — `analytics`, `audit-logs`, `businesses`, `config`

### `src/lib/` — Core logic, services, and helpers
- `auth.ts` — Better Auth configuration (D1 + Google OAuth)
- `auth-helpers.ts` — Wrangler platform proxy, `getCloudflareDB()`, `getAuthenticatedSession()`, `requireAuth()`
- `rbac.ts`, `platform-admin.ts`, `scan-sessions.ts`, `gst-config.ts`
- `api-hooks.ts` — TanStack Query hooks used by the screens
- `use-cart.ts`, `use-sync-status.ts`, `workspace.ts`, `money.ts` — Cart, sync state, workspace and formatting helpers
- `repositories/` — Data access layer (`base.ts`, `products.ts`, `sales.ts`, `customers-suppliers.ts`)
- `services/` — Business logic (including `businesses.ts`, `purchase-orders.ts`, and `__tests__/`)
- `barcode/` — `validator.ts`, `scanner.ts`, `service.ts`, `label-svg.ts`
- `offline/` — `db.ts` (Dexie), `operations.ts`, `sync-engine.ts`
- `perf/` — `rate-limit.ts` (D1 fixed-window), `cache.ts`, `observability.ts`
- `rag/` — `ingestion.ts` (future RAG placeholder)

### `src/components/` & `src/context/`
- `src/context/tenant-context.tsx` — Loads `/api/auth/me` and `/api/v2/businesses`, tracks `activeBusiness`
- `src/context/providers.tsx` — App-level providers
- `src/components/dock.tsx`, `more-sheet.tsx` — Bottom navigation and its More sheet
- `src/components/sheet.tsx`, `form-sheet.tsx` — Bottom sheets
- `src/components/list-page.tsx`, `list-note.tsx` — Simple list screens and their empty/error text
- `src/components/seg.tsx`, `sparkline.tsx`, `barcode-bars.tsx`, `icons.tsx` — Small UI parts

### `migrations/` — Cloudflare D1 SQLite migrations
1. `0001_auth_and_platform.sql`
2. `0002_business_core.sql`
3. `0003_inventory_and_sales.sql`
4. `0004_storage_and_future_rag.sql`
5. `0005_barcode_primary.sql`
6. `0006_transaction_integrity_constraints.sql`
7. `0007_sync_tombstones.sql`
8. `0008_api_rate_limits_and_indexes.sql`
9. `0009_cursor_pagination_indexes.sql`
10. `0010_purchase_orders_and_scan_sessions.sql`
11. `0011_sync_meta.sql`

### Root Config Files
- `package.json` — Scripts and dependencies
- `vite.config.mts` — Vite + Tailwind + TanStack Start config
- `wrangler.jsonc` — D1 (`DB`), R2 (`STORAGE`), Queue (`INGESTION_QUEUE`) bindings
- `pnpm-workspace.yaml` — Build approvals
- `.dev.vars.example` — Template for local secrets
