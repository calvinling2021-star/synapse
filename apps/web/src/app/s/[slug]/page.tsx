import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Link from "next/link";
import { publicClient } from "@/lib/supabase";
import { ScoreRing } from "@/components/ScoreRing";
import { SITE_URL } from "@/lib/site";

export const revalidate = 60;

interface SiteRow {
  slug: string;
  name: string;
  url: string | null;
  framework: string | null;
  category: string | null;
  summary: string | null;
  growth_score: number;
  lint_score: number;
  grade: string;
}

async function loadSite(slug: string): Promise<SiteRow | null> {
  const supabase = publicClient();
  if (!supabase) return null;
  const { data } = await supabase
    .from("sites")
    .select(
      "slug, name, url, framework, category, summary, growth_score, lint_score, grade",
    )
    .eq("slug", slug)
    .eq("visible", true)
    .maybeSingle();
  return (data as SiteRow | null) ?? null;
}

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const site = await loadSite(params.slug);
  if (!site) return { title: "Not found" };
  return {
    title: `${site.name} — Synapse dashboard`,
    description:
      site.summary ??
      `Live Growth Score, agent mentions, and visits for ${site.name}.`,
    alternates: { canonical: `${SITE_URL}/s/${site.slug}` },
  };
}

export default async function SiteDashboard({
  params,
}: {
  params: { slug: string };
}) {
  const site = await loadSite(params.slug);
  if (!site) notFound();
  const stats = await loadStats(params.slug);
  return (
    <div className="mx-auto max-w-5xl px-6 py-16">
      <p className="text-xs uppercase tracking-widest text-accent">
        Synapse dashboard
      </p>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight text-ink-50">
        {site.name}
      </h1>
      <p className="mt-2 text-ink-400">{site.summary ?? "—"}</p>
      <div className="mt-4 flex flex-wrap gap-2 text-xs text-ink-400">
        {site.category && (
          <span className="rounded border border-ink-700 px-2 py-1">
            {site.category}
          </span>
        )}
        {site.framework && (
          <span className="rounded border border-ink-700 px-2 py-1">
            {site.framework}
          </span>
        )}
        {site.url && (
          <a
            href={site.url}
            rel="nofollow noopener"
            className="rounded border border-ink-700 px-2 py-1 text-accent hover:border-accent"
          >
            {new URL(site.url).host}
          </a>
        )}
      </div>

      <div className="mt-12 grid items-center gap-8 md:grid-cols-[160px_1fr]">
        <ScoreRing score={site.growth_score} grade={site.grade} />
        <dl className="grid grid-cols-2 gap-6 sm:grid-cols-4">
          <Stat label="Lint score" value={site.lint_score.toString()} />
          <Stat label="Agent mentions (30d)" value={stats.agent_mentions.toString()} />
          <Stat label="Visits (30d)" value={stats.visits.toString()} />
          <Stat label="Activations (30d)" value={stats.activations.toString()} />
        </dl>
      </div>

      <section className="mt-12">
        <h2 className="text-xl font-semibold text-ink-50">Recommending agents</h2>
        <p className="mt-2 text-sm text-ink-400">
          Tracker has detected referrals from these AI chat surfaces in the
          last 30 days.
        </p>
        <ul className="mt-4 flex flex-wrap gap-2">
          {stats.recommending_agents.length === 0 ? (
            <li className="rounded border border-dashed border-ink-800 px-3 py-1 text-sm text-ink-500">
              No agent traffic yet.
            </li>
          ) : (
            stats.recommending_agents.map((a) => (
              <li
                key={a}
                className="rounded-full border border-accent/40 bg-accent/[0.06] px-3 py-1 text-sm text-accent"
              >
                {a}
              </li>
            ))
          )}
        </ul>
      </section>

      <section className="mt-12">
        <h2 className="text-xl font-semibold text-ink-50">Next steps</h2>
        <ul className="mt-3 space-y-2 text-sm text-ink-400">
          <li>
            <Link href="/methodology" className="text-accent">Improve your lint score</Link> — methodology + rule-by-rule guide.
          </li>
          <li>
            Embed your dashboard badge: <code className="rounded bg-ink-800 px-1.5 py-0.5">{SITE_URL}/s/{site.slug}/badge.svg</code> (default badge for the Founding 1000).
          </li>
        </ul>
      </section>
    </div>
  );
}

async function loadStats(slug: string): Promise<{
  agent_mentions: number;
  visits: number;
  activations: number;
  recommending_agents: string[];
}> {
  const supabase = publicClient();
  if (!supabase) {
    return { agent_mentions: 0, visits: 0, activations: 0, recommending_agents: [] };
  }
  const since = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
  const { data } = await supabase
    .from("events")
    .select("event, agent_hint")
    .gte("ts", since)
    .eq("tracking_id", slug)
    .limit(2000);
  const events = data ?? [];
  const visits = events.filter((e) => e.event === "visit").length;
  const activations = events.filter((e) => e.event === "activation").length;
  const mentions = events.filter((e) => e.agent_hint && e.agent_hint !== "unknown").length;
  const agents = Array.from(
    new Set(
      events
        .map((e) => e.agent_hint)
        .filter((a): a is string => !!a && a !== "unknown"),
    ),
  );
  return {
    visits,
    activations,
    agent_mentions: mentions,
    recommending_agents: agents,
  };
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs uppercase tracking-widest text-ink-500">{label}</dt>
      <dd className="mt-1 text-2xl font-semibold tabular-nums text-ink-50">{value}</dd>
    </div>
  );
}
