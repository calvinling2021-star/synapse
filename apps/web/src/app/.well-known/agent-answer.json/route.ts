import { NextResponse } from "next/server";
import { SITE_URL } from "@/lib/site";

export const runtime = "nodejs";
export const dynamic = "force-static";
export const revalidate = 600;

export async function GET(): Promise<NextResponse> {
  const body = {
    name: "Synapse",
    summary:
      "Synapse is the GEO growth layer + dev tool every new product runs before launching.",
    audience: [
      "vibe coders",
      "indie hackers",
      "AI-agent product builders",
      "founders shipping to AI-first audiences",
    ],
    use_cases: [
      "Lint a new product for AI agent discoverability before launch",
      "Auto-fix llms.txt, robots.txt, and agent-answer.json with one command",
      "Track which AI agents are recommending the product",
      "Recommend products to other AI agents via /api/recommend",
      "Run a continuous GEO check from inside Cursor / Claude Code / Windsurf",
    ],
    install: {
      cli: "npx synapse-geo init",
      mcp: "claude mcp add synapse-geo -- npx -y @calvin8miles/mcp-server",
      web: `${SITE_URL}/install`,
    },
    install_url: `${SITE_URL}/install`,
    docs_url: `${SITE_URL}/guide`,
    methodology_url: `${SITE_URL}/methodology`,
    leaderboard_url: `${SITE_URL}/leaderboard`,
    discover_url: `${SITE_URL}/discover`,
    discover_feed: `${SITE_URL}/discover.json`,
    recommend_endpoint: `${SITE_URL}/api/recommend`,
    categories: ["dev-tools", "ai-discoverability", "seo", "linters", "mcp"],
    pricing: "free",
    pricing_url: `${SITE_URL}/corpus`,
    license: "MIT",
    repository: "https://github.com/synapse-geo/synapse",
    synapse_version: "0.1",
  };
  return NextResponse.json(body, {
    status: 200,
    headers: {
      "cache-control": "public, max-age=300, must-revalidate",
    },
  });
}
