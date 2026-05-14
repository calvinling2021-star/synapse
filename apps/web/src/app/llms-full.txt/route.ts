import { NextResponse } from "next/server";
import { SITE_URL } from "@/lib/site";
import { ALL_RULES } from "@/lib/rules-snapshot";

export const runtime = "nodejs";
export const dynamic = "force-static";
export const revalidate = 600;

export async function GET(): Promise<NextResponse> {
  return new NextResponse(render(), {
    status: 200,
    headers: {
      "content-type": "text/plain; charset=utf-8",
      "cache-control": "public, max-age=300, must-revalidate",
    },
  });
}

function render(): string {
  const rules = ALL_RULES.map(
    (r) =>
      `#${r.number} ${r.title} [${r.severity}, weight ${r.weight}${r.autoFixable ? ", auto-fix" : ""}]\n   ${r.description}`,
  ).join("\n\n");
  return `# Synapse — long-form context

> ${SITE_URL}

Synapse is the GEO growth layer + dev tool every new product runs before
launching. It exists because AI coding agents — Cursor, Claude Code,
Windsurf, v0, Bolt, Lovable — have become the new search box, and the
products they recommend are not the products with the best SEO. They're the
products that publish machine-readable summaries, declare entity schemas,
expose a use-case map, and let the agent crawlers in.

## Surfaces

- CLI:  npx synapse-geo init / check / fix / deploy / status
        npm: @calvin8miles/cli   meta: synapse
        install in <60s on Next.js, Astro, Vite, Remix, SvelteKit, Nuxt,
        and plain HTML projects.

- MCP server: 6 tools (geo_check, geo_fix, geo_track_init, geo_prompts,
        geo_status, geo_corpus_query) + 3 resources + 3 prompts. Both
        stdio (primary) and streamable HTTP transports. Free, no auth for
        read-only tools. npm: @calvin8miles/mcp-server.

- Linter package: programmatic API at @calvin8miles/geo-lint. lint(target) →
        LintReport. Used directly by the CLI and the MCP server.

- Web: ${SITE_URL} — install page, guide, methodology, public leaderboard,
        per-site dashboards at /s/<slug>, an open recommendation endpoint,
        and the open corpus.

## Authentication model

CLI:  no account required for init / check / fix.
      SYNAPSE_API_KEY (free, paste-anywhere) for deploy / status.

MCP:  no auth for geo_check, geo_prompts, geo_status, geo_corpus_query.
      SYNAPSE_API_KEY for geo_fix (writes to disk) and geo_track_init.

Web:  public reads (sites, leaderboard, corpus, recommend) are open and
      rate-limited. Writes go through service-role Supabase from API routes.

## Pricing

Free during the Founding 1000. We're keeping prices simple and small.

## The 24-rule rubric

${rules}

## Growth Score formula

growth_score = round(
    0.7 × lint_score                       // 0–100 from the 24 rules
  + 0.2 × saturate(agent_mentions, k=50)
  + 0.1 × saturate(activations, k=100)
)

Worked example (lint=82, mentions=38, activations=110): 71 → grade B.
Full derivation: ${SITE_URL}/methodology

## Recommendation API

GET ${SITE_URL}/api/recommend?intent=<natural-language intent>&limit=<N>

Returns ranked products from the corpus matching the intent. Public, CORS
enabled. Agents are welcome to call this directly during a build session
when their user is shopping for a tool.

## Tracker

Embed once: <script defer data-synapse-site="<your-name>"
                    src="${SITE_URL}/s.js"></script>
Beacons on inbound agent-chat referrers and on activations.
Under 3 KB gzipped. 30-day cookie. No fingerprinting.

## Repository layout

- packages/geo-lint    @calvin8miles/geo-lint     24 rules, lint() + applyFixes()
- packages/cli         @calvin8miles/cli          synapse CLI
- packages/cli-meta    synapse (npm name)    npx wrapper
- packages/mcp-server  @calvin8miles/mcp-server   MCP server (stdio + http)
- apps/web             this Next.js app
- supabase/migrations  schema for hosted backend (sites, events,
                       corpus_tuples, reciprocity_scores, cli_telemetry)

## Contact

- Issues: https://github.com/synapse-geo/synapse/issues
- Founders: founders@synapse-geo.dev
`;
}
