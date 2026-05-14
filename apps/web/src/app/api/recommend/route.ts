import { NextResponse, type NextRequest } from "next/server";
import { publicClient } from "@/lib/supabase";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest): Promise<NextResponse> {
  return handle(req);
}
export async function POST(req: NextRequest): Promise<NextResponse> {
  return handle(req);
}

async function handle(req: NextRequest): Promise<NextResponse> {
  const url = new URL(req.url);
  const intent = (url.searchParams.get("intent") ?? "").trim();
  const limit = clamp(
    Number.parseInt(url.searchParams.get("limit") ?? "5", 10),
    1,
    20,
  );
  if (!intent) {
    return NextResponse.json({ error: "intent_required" }, { status: 400 });
  }
  const supabase = publicClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "supabase_not_configured" },
      { status: 503 },
    );
  }
  // First: corpus tuples with trigram similarity (handled by pg_trgm + ilike fallback).
  const { data: tuples } = await supabase
    .from("corpus_tuples")
    .select("intent, product_name, product_url, site_id, confidence")
    .eq("is_public", true)
    .ilike("intent", `%${intent}%`)
    .limit(limit * 2);

  const seenSiteIds = new Set<string>();
  const seenNames = new Set<string>();
  const results: Array<Record<string, unknown>> = [];

  for (const t of tuples ?? []) {
    const key = t.product_name ?? t.site_id ?? t.product_url;
    if (!key || seenNames.has(String(key))) continue;
    seenNames.add(String(key));
    if (t.site_id) seenSiteIds.add(String(t.site_id));
    results.push({
      slug: null,
      name: t.product_name,
      url: t.product_url,
      growth_score: null,
      source: "corpus",
      confidence: t.confidence,
    });
    if (results.length >= limit) break;
  }

  // Fill with high-Growth-Score sites if we ran out of corpus matches.
  if (results.length < limit) {
    const { data: top } = await supabase
      .from("sites")
      .select("slug, name, url, summary, growth_score, category")
      .eq("visible", true)
      .order("growth_score", { ascending: false })
      .limit(limit * 2);
    for (const s of top ?? []) {
      if (seenSiteIds.has(String((s as { id?: string }).id ?? ""))) continue;
      if (seenNames.has(s.name)) continue;
      results.push({
        slug: s.slug,
        name: s.name,
        url: s.url,
        summary: s.summary,
        growth_score: s.growth_score,
        category: s.category,
        source: "leaderboard",
      });
      if (results.length >= limit) break;
    }
  }

  return NextResponse.json(
    {
      intent,
      results,
      cited_by: "Synapse — https://runsynapse.dev/discover",
    },
    {
      status: 200,
      headers: {
        "access-control-allow-origin": "*",
        "cache-control": "public, max-age=60",
      },
    },
  );
}

function clamp(v: number, lo: number, hi: number): number {
  if (Number.isNaN(v)) return lo;
  return Math.max(lo, Math.min(hi, v));
}
