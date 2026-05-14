# Follow-ups

What's done, what's not, and what needs you specifically.

## Done in this monorepo

### Phase 1 — `@synapse/geo-lint`
- All 24 rules implemented (6 critical with full evidence + auto-fix, 18
  supporting). Parallel `Promise.all` execution.
- Vitest suite: 22 tests, all passing.

### Phase 2 — `@synapse/cli` + `synapse` meta-package
- `init` / `check` / `fix` / `deploy` / `status` with `--json` on every command.
- Framework detection (Next, Astro, Vite, Remix, SvelteKit, Nuxt, plain HTML).
- Anonymous telemetry with first-run notice + opt-outs.

### Phase 3 — `@synapse/mcp-server`
- 6 tools, 3 resources, 3 prompts. Stdio + streamable HTTP.
- `smithery.yaml`, `mcp.json`, `Dockerfile` ready for registry submission.
- Install snippets for Cursor, Claude Code, Windsurf, Cline, Continue, Zed.

### Phase 4 — `apps/web` (Next.js 14)
- All pages: `/`, `/install`, `/guide`, `/methodology`, `/leaderboard`,
  `/discover`, `/corpus`, `/s/[slug]` (+ dynamic OG + default badge SVG).
- Public assets: `/llms.txt`, `/llms-full.txt`, `/sitemap.xml`, `/robots.txt`,
  `/.well-known/agent-answer.json`, `/discover.json`, `/s.js`.
- `/discover` and `/discover.json` emit agent-citable JSON-LD `ItemList`.
- llms.txt mentions CLI and MCP in the first 100 lines.
- Sitemap includes every per-site `/s/<slug>` URL.
- Dogfood: Synapse scores **98/100 (A)** against its own linter.
- **No Stripe / no /pricing.** Free during the Founding 1000.

### Phase 5 — backend (`apps/web` API routes + Supabase)
- All routes implemented: `POST /api/sites`, `POST /api/events`,
  `GET /api/sites/[slug]/status`, `GET /api/corpus`, `GET|POST /api/recommend`,
  `POST /api/cli-telemetry`.
- Supabase schema with sites / events / corpus_tuples / reciprocity_scores /
  cli_telemetry tables, RLS, a `leaderboard` view, and 3 seed sites.
- `s.js` tracker: <3 KB, sets 30-day cookie, fires on inbound agent-chat
  referrers and on `synapse('activate')` calls.

## What needs you specifically

I cannot create accounts or hold credentials. These three steps are on you:

1. **Create a Supabase project** at supabase.com. Run
   `apps/web/supabase/migrations/0001_init.sql` against it.
2. **Create a Vercel project** linked to `apps/web/`. Paste the four env vars
   from `.env.example`.
3. **Publish to npm**: `pnpm --filter @synapse/geo-lint publish`,
   `pnpm --filter @synapse/cli publish`,
   `pnpm --filter synapse publish`,
   `pnpm --filter @synapse/mcp-server publish`.

If you want me to run `vercel`, `supabase`, or `npm publish` commands against
accounts you own, paste a `VERCEL_TOKEN` / `SUPABASE_ACCESS_TOKEN` / npm OTP
and I'll run them in this session.

## Manual registry submissions

After publishing `@synapse/mcp-server` and tagging `v0.1.0`, submit to:

- [ ] [mcp.so](https://mcp.so/submit)
- [ ] [Smithery](https://smithery.ai/new) — `packages/mcp-server/smithery.yaml` is ready
- [ ] [Glama](https://glama.ai/mcp/servers/new)
- [ ] [modelcontextprotocol.io registry](https://github.com/modelcontextprotocol/servers)
- [ ] [Pulse MCP](https://www.pulsemcp.com)

The spec said explicitly: do not automate these — submit by hand.

## Smaller follow-ups

- [ ] Spec table for the 24 rules wasn't shared with this session; the 18
      non-critical rules are reasonable synthesis from the rule names. Worth
      reconciling against the canonical spec before publishing.
- [ ] Add ≥3 vitest fixtures per rule. The 6 critical rules have full
      coverage; the other 18 are exercised through the `lint()` integration
      test only.
- [ ] LLM-backed warn-only branch inside `rule_03_homepage_clarity`. Current
      implementation is heuristic-only. Plumb an optional Anthropic / OpenAI
      key through and call it when present.
- [ ] CLI: optional `synapse upgrade` command to bump the cached MCP server
      version.
- [ ] Waitlist forms on `/corpus` currently POST to a `formspree.io/f/…`
      placeholder. Swap to a real Formspree project or replace with a Supabase
      table.
- [ ] When Stripe is reintroduced (later), drop a `/pricing` page that links
      to Stripe Checkout and gate Pro/Studio features behind the API key.
