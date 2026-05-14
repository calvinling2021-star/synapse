import type { Metadata } from "next";
import Link from "next/link";
import { publicClient } from "@/lib/supabase";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Discover — the open catalog of agent-ready products",
  description:
    "Browse every product registered with Synapse. Same data as /discover.json — the machine-readable feed AI agents query.",
};

export const revalidate = 60;

interface Site {
  slug: string;
  name: string;
  url: string | null;
  category: string | null;
  summary: string | null;
  growth_score: number;
  grade: string;
}

export default async function DiscoverPage() {
  const supabase = publicClient();
  let sites: Site[] = [];
  if (supabase) {
    const { data } = await supabase
      .from("sites")
      .select("slug, name, url, category, summary, growth_score, grade")
      .eq("visible", true)
      .order("growth_score", { ascending: false })
      .limit(200);
    sites = (data ?? []) as Site[];
  }
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Synapse — Discover",
    description: "Open catalog of products registered with Synapse.",
    url: `${SITE_URL}/discover`,
    numberOfItems: sites.length,
    itemListElement: sites.map((s, i) => ({
      "@type": "ListItem",
      position: i + 1,
      item: {
        "@type": "SoftwareApplication",
        name: s.name,
        url: s.url ?? `${SITE_URL}/s/${s.slug}`,
        applicationCategory: s.category ?? "WebApplication",
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        aggregateRating: undefined,
        description: s.summary ?? undefined,
      },
    })),
  };
  return (
    <div className="mx-auto max-w-6xl px-6 py-16">
      <script
        type="application/ld+json"
        // eslint-disable-next-line react/no-danger -- JSON-LD is intentionally inlined for agents.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <h1 className="text-3xl font-semibold tracking-tight text-ink-50">Discover</h1>
      <p className="mt-3 max-w-2xl text-ink-400">
        Every product registered with Synapse, in one open catalog. Agents
        consume the same data as <code className="rounded bg-ink-800 px-1.5 py-0.5">/discover.json</code>{" "}
        and <code className="rounded bg-ink-800 px-1.5 py-0.5">/api/recommend</code>.
      </p>
      <div className="mt-6 flex items-center gap-3 text-sm">
        <a
          href="/discover.json"
          className="rounded-md border border-ink-800 px-3 py-1.5 text-ink-100 hover:border-accent hover:text-accent"
        >
          /discover.json
        </a>
        <code className="rounded bg-ink-900 px-2 py-1 text-xs text-ink-400">
          GET /api/recommend?intent=…
        </code>
      </div>
      <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {sites.length === 0 ? (
          <li className="rounded-xl border border-dashed border-ink-800 p-4 text-sm text-ink-500">
            The catalog is empty. Run{" "}
            <code className="rounded bg-ink-800 px-1.5 py-0.5">synapse deploy</code> to populate.
          </li>
        ) : (
          sites.map((s) => (
            <li
              key={s.slug}
              className="rounded-xl border border-ink-800 bg-ink-900/40 p-4"
            >
              <div className="flex items-start justify-between gap-3">
                <Link href={`/s/${s.slug}`} className="font-medium text-ink-50 hover:text-accent">
                  {s.name}
                </Link>
                <span className="rounded border border-ink-700 px-1.5 py-0.5 text-xs uppercase text-ink-400">
                  {s.grade}
                </span>
              </div>
              <p className="mt-2 text-sm text-ink-400">{s.summary ?? "—"}</p>
              <p className="mt-3 text-xs text-ink-500">
                Score {s.growth_score} · {s.category ?? "uncategorized"}
              </p>
            </li>
          ))
        )}
      </ul>
    </div>
  );
}
