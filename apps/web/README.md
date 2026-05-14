# @synapse/web

Next.js 14 App Router. The public surface of Synapse: homepage, /install,
/guide, /methodology, /leaderboard, /discover, /corpus, /s/[slug] dashboards
+ dynamic OG, /llms.txt, /llms-full.txt, /sitemap.xml, /robots.txt,
/s.js tracker, /discover.json, /.well-known/agent-answer.json, default
badge SVG, and the Phase 5 API routes against Supabase.

## Setup

1. Create a Supabase project. Grab the `URL`, `anon` key, and `service_role` key.
2. Copy `.env.example` → `.env.local`:
   ```sh
   cp apps/web/.env.example apps/web/.env.local
   ```
3. Run the SQL migration against your Supabase project — either paste
   `supabase/migrations/0001_init.sql` into the SQL editor or:
   ```sh
   psql "$SUPABASE_DB_URL" -f apps/web/supabase/migrations/0001_init.sql
   ```
4. From the monorepo root:
   ```sh
   pnpm install
   pnpm --filter @synapse/web dev
   ```

## Deploy to Vercel

```sh
# from the repo root, with VERCEL_TOKEN in env:
vercel link --cwd apps/web
vercel env add NEXT_PUBLIC_SUPABASE_URL
vercel env add NEXT_PUBLIC_SUPABASE_ANON_KEY
vercel env add SUPABASE_SERVICE_ROLE_KEY
vercel env add NEXT_PUBLIC_SITE_URL
vercel --prod --cwd apps/web --yes
```

That's it. No Stripe, no other integrations — Synapse is free during the
Founding 1000. Tracking and dashboards work the moment Supabase is connected.

## What the routes do

| Path | Purpose |
| --- | --- |
| `/` | Hero, copy-paste `npx synapse check`, top of leaderboard, Founding 1000 counter. |
| `/install` | Tabs: CLI, MCP, Web. Copy-paste configs for 6 MCP-capable agents. |
| `/guide` | Long-form practical walkthrough, ToC, code blocks. |
| `/methodology` | Growth Score formula + 24-rule rubric rendered from `lib/rules-snapshot.ts`. |
| `/leaderboard` | Live ranking, category filter. |
| `/discover` | Catalog page; emits agent-citable JSON-LD ItemList. |
| `/corpus` | Founding 1000 counter, sampled tuples, waitlist form. |
| `/s/[slug]` | Public dashboard per site; dynamic OG image at the same path. |
| `/llms.txt`, `/llms-full.txt`, `/sitemap.xml`, `/robots.txt` | Agent-friendly site files. |
| `/s.js` | The 3-KB tracker beacon. |
| `/discover.json` | Machine-readable catalog (JSON-LD). |
| `/.well-known/agent-answer.json` | Synapse's own agent-answer manifest. |
| `/s/[slug]/badge.svg` | Default badge for the Founding 1000. |

| API route | Method | Purpose |
| --- | --- | --- |
| `/api/sites` | POST | Register a new site (used by `synapse deploy`). |
| `/api/sites/[slug]/status` | GET | Live dashboard data. |
| `/api/events` | POST | Tracker beacon endpoint. CORS-enabled. |
| `/api/corpus` | GET | Public corpus snapshot. |
| `/api/recommend` | GET/POST | Agent-facing recommendation endpoint. |
| `/api/cli-telemetry` | POST | Anonymous CLI usage events. |
