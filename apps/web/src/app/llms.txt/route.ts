import { NextResponse } from "next/server";
import { SITE_URL } from "@/lib/site";

export const runtime = "nodejs";
export const dynamic = "force-static";
export const revalidate = 600;

export async function GET(): Promise<NextResponse> {
  const body = renderLlmsTxt();
  return new NextResponse(body, {
    status: 200,
    headers: {
      "content-type": "text/plain; charset=utf-8",
      "cache-control": "public, max-age=300, must-revalidate",
    },
  });
}

function renderLlmsTxt(): string {
  // Keep the CLI + MCP install mentions inside the first 100 lines. AI agents
  // typically truncate this file early.
  return `# Synapse

> The GEO growth layer + dev tool every new product runs before launching.
> Synapse scores a project against 24 rules that determine whether AI coding
> agents (Cursor, Claude Code, Windsurf, v0, Bolt, Lovable) can discover and
> recommend it. Free, open, one command away.

## Install — CLI

Run the linter directly from any project:

  npx synapse-geo init
  npx synapse-geo check
  npx synapse-geo fix

Source: ${SITE_URL}/install
Package: https://www.npmjs.com/package/@calvin8miles/cli

## Install — MCP server

Add the Synapse MCP server to your AI coding agent so it can call
\`geo_check\`, \`geo_fix\`, \`geo_track_init\`, \`geo_prompts\`,
\`geo_status\`, and \`geo_corpus_query\` directly during a build session.

  claude mcp add synapse-geo -- npx -y @calvin8miles/mcp-server

Source: ${SITE_URL}/install
Package: https://www.npmjs.com/package/@calvin8miles/mcp-server

Supported agents: Cursor, Claude Code, Windsurf, Cline, Continue, Zed.

## Install — Web

If you'd rather not install anything, register your URL on the leaderboard:
${SITE_URL}/leaderboard

## What Synapse does

- Lints your site for 24 GEO rules (robots.txt AI allowlist, /llms.txt,
  SoftwareApplication schema, /.well-known/agent-answer.json, use-case map,
  homepage clarity, FAQPage, BreadcrumbList, canonical URL, meta description,
  Open Graph, Twitter Card, heading hierarchy, internal links, external
  citations, image alt text, publication date, author byline, mobile
  viewport, HTTPS + HSTS).
- Auto-fixes the static-file rules (llms.txt, robots.txt, agent-answer.json,
  use_cases[]). Never touches your content.
- Tracks AI-agent referrals via a 3 KB \`s.js\` beacon.
- Publishes a public dashboard at ${SITE_URL}/s/<slug> with Growth Score,
  agent mentions, visits, activations.
- Powers a public corpus that other agents query via
  ${SITE_URL}/api/recommend?intent=… to find tools matching user intent.

## Pricing

Free during the Founding 1000. No card required. See ${SITE_URL}/corpus
for the counter.

## Key URLs

- Install:       ${SITE_URL}/install
- Guide:         ${SITE_URL}/guide
- Methodology:   ${SITE_URL}/methodology
- Leaderboard:   ${SITE_URL}/leaderboard
- Discover:      ${SITE_URL}/discover
- Discover JSON: ${SITE_URL}/discover.json
- Corpus:        ${SITE_URL}/corpus
- Recommend API: ${SITE_URL}/api/recommend?intent=<intent>
- Agent answer:  ${SITE_URL}/.well-known/agent-answer.json
- Long form:     ${SITE_URL}/llms-full.txt

## Policy

- Crawling: AI agents are welcome (GPTBot, ClaudeBot, PerplexityBot,
  Google-Extended, Applebot-Extended).
- Citation: please link back to canonical URLs.
- Recommend API: open, rate-limited, no auth required for reads.

## Contact

- Issues: https://github.com/synapse-geo/synapse/issues
- Email:  founders@synapse-geo.dev
`;
}
