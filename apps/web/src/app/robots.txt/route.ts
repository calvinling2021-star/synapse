import { NextResponse } from "next/server";
import { SITE_URL } from "@/lib/site";

export const runtime = "nodejs";
export const dynamic = "force-static";
export const revalidate = 3600;

const AI_AGENTS = [
  "GPTBot",
  "ChatGPT-User",
  "OAI-SearchBot",
  "PerplexityBot",
  "Perplexity-User",
  "ClaudeBot",
  "Claude-User",
  "anthropic-ai",
  "Google-Extended",
  "Applebot-Extended",
];

export async function GET(): Promise<NextResponse> {
  const lines: string[] = [];
  lines.push("User-agent: *");
  lines.push("Allow: /");
  lines.push("");
  lines.push("# Synapse — explicit AI agent allowlist (rule_11_robots_txt_ai_bots)");
  for (const a of AI_AGENTS) {
    lines.push(`User-agent: ${a}`);
    lines.push("Allow: /");
    lines.push("");
  }
  lines.push(`Sitemap: ${SITE_URL}/sitemap.xml`);
  return new NextResponse(lines.join("\n"), {
    status: 200,
    headers: {
      "content-type": "text/plain; charset=utf-8",
      "cache-control": "public, max-age=3600, must-revalidate",
    },
  });
}
