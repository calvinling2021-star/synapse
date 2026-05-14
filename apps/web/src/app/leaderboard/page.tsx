import type { Metadata } from "next";
import Link from "next/link";
import { publicClient } from "@/lib/supabase";

export const metadata: Metadata = {
  title: "Leaderboard — sites ranked by Growth Score",
  description:
    "Real-time leaderboard of every product installed with Synapse, ranked by Growth Score. Filterable by category.",
};

export const revalidate = 30;

interface Row {
  slug: string;
  name: string;
  url: string | null;
  category: string | null;
  growth_score: number;
  lint_score: number;
  grade: string;
  visits_30d: number;
  activations_30d: number;
}

export default async function LeaderboardPage({
  searchParams,
}: {
  searchParams: { category?: string };
}) {
  const supabase = publicClient();
  let rows: Row[] = [];
  let categories: string[] = [];
  if (supabase) {
    const { data } = await supabase
      .from("leaderboard")
      .select(
        "slug, name, url, category, growth_score, lint_score, grade, visits_30d, activations_30d",
      )
      .order("growth_score", { ascending: false })
      .limit(200);
    rows = (data ?? []) as Row[];
    categories = Array.from(
      new Set(rows.map((r) => r.category).filter((c): c is string => !!c)),
    );
  }
  const filter = searchParams.category?.trim();
  const visible = filter
    ? rows.filter((r) => r.category === filter)
    : rows;
  return (
    <div className="mx-auto max-w-6xl px-6 py-16">
      <h1 className="text-3xl font-semibold tracking-tight text-ink-50">
        Leaderboard
      </h1>
      <p className="mt-3 text-ink-400">
        Live ranking of every site that runs <code className="rounded bg-ink-800 px-1.5 py-0.5">synapse deploy</code>.
        Updated every 30s.
      </p>
      {categories.length > 0 && (
        <nav className="mt-6 flex flex-wrap gap-2">
          <FilterChip href="/leaderboard" active={!filter} label="All" />
          {categories.map((c) => (
            <FilterChip
              key={c}
              href={`/leaderboard?category=${encodeURIComponent(c)}`}
              active={filter === c}
              label={c}
            />
          ))}
        </nav>
      )}
      <div className="mt-8 overflow-x-auto rounded-xl border border-ink-800">
        <table className="w-full text-left text-sm">
          <thead className="bg-ink-900/60 text-xs uppercase tracking-widest text-ink-500">
            <tr>
              <th className="px-4 py-3 font-medium">#</th>
              <th className="px-4 py-3 font-medium">Site</th>
              <th className="px-4 py-3 font-medium">Category</th>
              <th className="px-4 py-3 text-right font-medium">Growth</th>
              <th className="px-4 py-3 text-right font-medium">Lint</th>
              <th className="px-4 py-3 text-right font-medium">Visits 30d</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-ink-800">
            {visible.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-ink-500">
                  No sites yet. Run{" "}
                  <code className="rounded bg-ink-800 px-1.5 py-0.5">
                    synapse deploy
                  </code>{" "}
                  to be first.
                </td>
              </tr>
            ) : (
              visible.map((r, i) => (
                <tr key={r.slug} className="transition-colors hover:bg-ink-900/40">
                  <td className="px-4 py-3 tabular-nums text-ink-500">{i + 1}</td>
                  <td className="px-4 py-3">
                    <Link href={`/s/${r.slug}`} className="font-medium text-ink-100 hover:text-accent">
                      {r.name}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-ink-400">{r.category ?? "—"}</td>
                  <td className="px-4 py-3 text-right tabular-nums">
                    <span className="text-ink-50">{r.growth_score}</span>
                    <span className="ml-2 rounded border border-ink-700 px-1.5 py-0.5 text-xs uppercase text-ink-400">
                      {r.grade}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums text-ink-400">
                    {r.lint_score}
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums text-ink-400">
                    {r.visits_30d}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function FilterChip({
  href,
  label,
  active,
}: {
  href: string;
  label: string;
  active: boolean;
}) {
  return (
    <Link
      href={href}
      className={`rounded-full border px-3 py-1 text-xs transition-colors ${
        active
          ? "border-accent bg-accent/[0.08] text-accent"
          : "border-ink-800 text-ink-400 hover:border-accent hover:text-accent"
      }`}
    >
      {label}
    </Link>
  );
}
