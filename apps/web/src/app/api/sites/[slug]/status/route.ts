import { NextResponse, type NextRequest } from "next/server";
import { publicClient } from "@/lib/supabase";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  _req: NextRequest,
  { params }: { params: { slug: string } },
): Promise<NextResponse> {
  const supabase = publicClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "supabase_not_configured" },
      { status: 503 },
    );
  }
  const { data: site } = await supabase
    .from("sites")
    .select(
      "slug, name, url, framework, category, summary, growth_score, lint_score, grade",
    )
    .eq("slug", params.slug)
    .eq("visible", true)
    .maybeSingle();
  if (!site) {
    return NextResponse.json({ error: "not_found" }, { status: 404 });
  }
  const since = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
  const [visitsQ, activationsQ, agentsQ] = await Promise.all([
    supabase
      .from("events")
      .select("id", { count: "exact", head: true })
      .eq("event", "visit")
      .gte("ts", since)
      .eq("tracking_id", site.slug),
    supabase
      .from("events")
      .select("id", { count: "exact", head: true })
      .eq("event", "activation")
      .gte("ts", since)
      .eq("tracking_id", site.slug),
    supabase
      .from("events")
      .select("agent_hint")
      .gte("ts", since)
      .eq("tracking_id", site.slug)
      .limit(500),
  ]);
  const agentMentions =
    agentsQ.data?.filter((r) => r.agent_hint && r.agent_hint !== "unknown")
      .length ?? 0;
  const recommendingAgents = Array.from(
    new Set(
      (agentsQ.data ?? [])
        .map((r) => r.agent_hint)
        .filter((a): a is string => !!a && a !== "unknown"),
    ),
  );
  return NextResponse.json({
    slug: site.slug,
    name: site.name,
    url: site.url,
    framework: site.framework,
    category: site.category,
    summary: site.summary,
    growth_score: site.growth_score,
    lint_score: site.lint_score,
    grade: site.grade,
    agent_mentions: agentMentions,
    visits: visitsQ.count ?? 0,
    activations: activationsQ.count ?? 0,
    recommending_agents: recommendingAgents,
    top_intents: [],
  });
}
