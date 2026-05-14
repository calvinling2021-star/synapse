# Deploy — replace the code on runsynapse.dev

The new GEO web app is built and ready in `apps/web/`. You already have
matching env vars set on the Vercel project (`SYNAPSE_ADMIN_KEY`,
`SUPABASE_SERVICE_ROLE_KEY`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`,
`NEXT_PUBLIC_SUPABASE_URL`) — no env changes needed.

## Three commands

From the repo root, in a fresh terminal where Vercel is already logged in:

```sh
cd "apps/web"
npx vercel link --yes --project synapse --scope calvins-projects-0bbe8bf4
npx vercel --prod --yes
```

That replaces the code at `runsynapse.dev`. The `vercel link`
step writes `.vercel/project.json` and is idempotent. The deploy uses the
existing project env vars.

If `vercel` isn't authenticated yet:

```sh
npx vercel login   # one-time, opens browser
```

## Database — when you're ready

The DB still has the legacy schema (agents/channels/events/abuse_flags/…).
The new app will respond 503 on data-backed routes (`/leaderboard`,
`/discover`, `/api/recommend`, `/api/sites/[slug]/status`) and the homepage
hero will say "Connect Supabase to populate" until you replace the schema.

Static pages (`/`, `/install`, `/guide`, `/methodology`, `/llms.txt`,
`/llms-full.txt`, `/robots.txt`, `/sitemap.xml`, `/s.js`,
`/.well-known/agent-answer.json`, root OG image) work immediately — they
don't touch the DB.

When ready, open the Supabase SQL editor for `synapse-mvp`:

```
https://supabase.com/dashboard/project/gectkfmgslshcaydjgyi/sql/new
```

Paste the contents of [apps/web/supabase/migrations/0002_replace_with_geo.sql](apps/web/supabase/migrations/0002_replace_with_geo.sql)
and click **Run**. It's wrapped in `begin; … commit;` — atomic, no partial state.

## Verify after deploy

```sh
# Should print "score: 9X grade: A passed: 23 failed: 1"
node packages/cli/dist/index.js check https://runsynapse.dev --json \
  | node -e "let d=''; process.stdin.on('data',c=>d+=c); process.stdin.on('end',()=>{const j=JSON.parse(d); console.log('score:',j.score,'grade:',j.grade,'passed:',j.passedCount,'failed:',j.failedCount);})"
```
