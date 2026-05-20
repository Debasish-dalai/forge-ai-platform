# Forge

AI financial intelligence platform for Indian founders — gives CFO-grade runway, compliance, and cash flow insights from bank statement uploads.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080)
- `pnpm --filter @workspace/forge run dev` — run the frontend (port 18275)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite + Tailwind CSS + shadcn/ui, wouter routing, Recharts, framer-motion
- API: Express 5, OpenAPI-first with Orval codegen
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `lib/api-spec/openapi.yaml` — API contract (source of truth)
- `lib/api-client-react/src/generated/` — generated React Query hooks
- `lib/api-zod/src/generated/` — generated Zod validation schemas
- `lib/db/src/schema/` — Drizzle table definitions (organisations, statements, transactions, categories, compliance_events, chat_messages)
- `artifacts/api-server/src/routes/` — Express route handlers
- `artifacts/forge/src/pages/` — Frontend pages
- `artifacts/forge/src/components/layout/` — Sidebar, ComplianceBar, AppLayout

## Architecture decisions

- OpenAPI-first: all endpoints defined in `openapi.yaml` before implementation; hooks and Zod schemas are generated, not hand-written
- India-native formatting: `formatCurrency()` in `src/lib/utils.ts` handles ₹, L, Cr notation
- Compliance-aware runway: compliance outflows are deducted from balance before calculating runway months
- Simulated AI parsing: statement parsing generates realistic transaction data with AI confidence scores; low-confidence items are flagged for review
- Stateless org model: MVP uses a single org (id=1) per deployment; no auth required for launch

## Product

- **Onboarding** (`/onboard`): drag-and-drop bank statement upload → parsing animation → runway reveal
- **Dashboard** (`/dashboard`): runway hero number, 4 KPI cards, cash flow area chart, spend donut chart, compliance bar
- **Runway & Scenarios** (`/runway`): base runway + interactive scenario simulator (hire, revenue growth, cost cut, price increase)
- **Transactions** (`/transactions`): full ledger with search, filters, needs-review queue, bulk re-categorisation
- **Compliance** (`/compliance`): GST GSTR-3B, TDS Payment, Advance Tax cards with status management
- **Ask Forge** (`/ask`): conversational AI CFO with data-grounded responses and starter prompts

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- Always run `pnpm --filter @workspace/api-spec run codegen` after changing `openapi.yaml`
- Frontend imports `formatCurrency` and `formatDate` from `@/lib/utils` — these are India-aware helpers
- The API server must be running for dashboard data to load; empty state shows a CTA to onboarding when no statements exist
- `parseStatement` POST generates 10 sample transactions for demo purposes

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
