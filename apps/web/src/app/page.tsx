import Link from "next/link";
import { CopyableCommand } from "@/components/CopyableCommand";
import { FoundingCounter } from "@/components/FoundingCounter";
import { publicClient } from "@/lib/supabase";
import { SITE_URL } from "@/lib/site";

export const revalidate = 60;

const HOMEPAGE_JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "SoftwareApplication",
      "@id": `${SITE_URL}#software`,
      name: "Synapse",
      url: SITE_URL,
      applicationCategory: "DeveloperApplication",
      operatingSystem: "Web, macOS, Linux, Windows",
      description:
        "Synapse is a CLI + MCP server + linter that makes a new product discoverable and recommendable by AI coding agents.",
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      datePublished: "2026-05-13",
      author: { "@id": `${SITE_URL}#author` },
      publisher: { "@id": `${SITE_URL}#organization` },
      featureList: [
        "24-rule GEO linter",
        "CLI: init / check / fix / deploy / status",
        "MCP server with 6 tools, 3 resources, 3 prompts",
        "Public leaderboard and corpus",
        "Auto-fix for llms.txt, robots.txt, agent-answer.json",
      ],
      softwareVersion: "0.1.0",
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
        { "@type": "ListItem", position: 2, name: "Install", item: `${SITE_URL}/install` },
        { "@type": "ListItem", position: 3, name: "Methodology", item: `${SITE_URL}/methodology` },
      ],
    },
    {
      "@type": "FAQPage",
      mainEntity: [
        {
          "@type": "Question",
          name: "What is Synapse?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Synapse is the GEO growth layer for new products. It's a CLI, an MCP server, and a 24-rule linter that scores how discoverable your product is to AI coding agents like Cursor, Claude Code, Windsurf, v0, Bolt, and Lovable.",
          },
        },
        {
          "@type": "Question",
          name: "Do I need an account?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "No. `synapse init`, `synapse check`, and `synapse fix` work with no account. An account is only needed if you want to track agent referrals over time on the public dashboard.",
          },
        },
        {
          "@type": "Question",
          name: "How much does Synapse cost?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Free during the Founding 1000. No card required. The CLI, MCP server, and linter are MIT-licensed and free forever.",
          },
        },
        {
          "@type": "Question",
          name: "Which AI agents can call Synapse?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Any MCP-capable agent: Cursor, Claude Code, Windsurf, Cline, Continue, Zed, and others. Drop a small JSON config into the agent and it can run geo_check, geo_fix, geo_prompts, and geo_corpus_query during a build session.",
          },
        },
      ],
    },
  ],
};

export default async function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        // eslint-disable-next-line react/no-danger -- JSON-LD must be inlined for agents.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(HOMEPAGE_JSON_LD) }}
      />
      <Hero />
      <section className="mx-auto max-w-6xl px-6 py-16">
        <h2 className="text-2xl font-semibold tracking-tight text-ink-50">
          Built for the agent era
        </h2>
        <p className="mt-2 max-w-2xl text-ink-400">
          The unit of demand is now a natural-language intent inside an AI
          coding agent. Synapse measures and improves whether your product
          shows up when an agent answers it.
        </p>
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          <FeatureCard
            title="24-rule GEO linter"
            body="Score how discoverable your site is to AI coding agents. Score 0–100, grade A–F, with one-command auto-fixes for the files agents look for."
            href="/methodology"
          />
          <FeatureCard
            title="CLI + MCP server"
            body="Same engine, two surfaces: run `synapse check` in your terminal, or have your AI agent (Cursor, Claude Code, Windsurf, Cline, Continue, Zed) call it directly."
            href="/install"
          />
          <FeatureCard
            title="Open corpus + leaderboard"
            body="When you deploy, your product joins the public corpus. Other agents can query /api/recommend and surface you to their users."
            href="/discover"
          />
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-12">
        <h2 className="text-2xl font-semibold tracking-tight text-ink-50">
          Live signals
        </h2>
        <p className="mt-2 max-w-2xl text-ink-400">
          The Founding 1000 counter and the live leaderboard pull from the
          same Supabase project that powers the per-site dashboards.
        </p>
        <div className="mt-8 grid items-start gap-8 md:grid-cols-2">
          <FoundingCounter />
          <LeaderboardSnapshot />
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-16">
        <h2 className="text-2xl font-semibold tracking-tight text-ink-50">FAQ</h2>
        <dl className="mt-8 grid gap-6 md:grid-cols-2">
          {[
            {
              q: "What is Synapse?",
              a: "A CLI + MCP server + 24-rule linter that scores how discoverable your product is to AI coding agents.",
            },
            {
              q: "Do I need an account?",
              a: "No. The local commands work without auth. An account is only required if you want a public dashboard.",
            },
            {
              q: "What's the GEO spec built on?",
              a: (
                <>
                  We follow{" "}
                  <a
                    href="https://llmstxt.org"
                    rel="noopener nofollow"
                    className="text-accent hover:underline"
                  >
                    llmstxt.org
                  </a>{" "}
                  and{" "}
                  <a
                    href="https://schema.org/SoftwareApplication"
                    rel="noopener nofollow"
                    className="text-accent hover:underline"
                  >
                    schema.org/SoftwareApplication
                  </a>{" "}
                  for the underlying signals.
                </>
              ),
            },
            {
              q: "Where can I read the rules?",
              a: (
                <>
                  Every rule, with weight and rationale, lives on{" "}
                  <Link href="/methodology" className="text-accent hover:underline">
                    /methodology
                  </Link>
                  .
                </>
              ),
            },
          ].map((qa) => (
            <div
              key={qa.q}
              className="rounded-2xl border border-ink-800 bg-ink-900/40 p-5"
            >
              <dt className="text-sm font-semibold text-ink-50">{qa.q}</dt>
              <dd className="mt-2 text-sm text-ink-400">{qa.a}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-6 text-sm text-ink-500">
          Source code on{" "}
          <a
            href="https://github.com/synapse-geo/synapse"
            rel="noopener nofollow"
            className="text-accent hover:underline"
          >
            GitHub
          </a>
          . CLI on{" "}
          <a
            href="https://www.npmjs.com/package/@calvin8miles/cli"
            rel="noopener nofollow"
            className="text-accent hover:underline"
          >
            npm
          </a>
          .
        </p>
      </section>
    </>
  );
}

function Hero() {
  return (
    <section className="hero-glow relative overflow-hidden border-b border-ink-800/80">
      <div className="mx-auto max-w-6xl px-6 py-24 sm:py-32">
        <p className="text-xs uppercase tracking-[0.2em] text-accent">
          Generative Engine Optimization
        </p>
        <h1 className="mt-6 max-w-3xl text-4xl font-semibold tracking-tight text-ink-50 sm:text-5xl md:text-6xl">
          The GEO check every vibe coder runs before they launch.
        </h1>
        <p className="mt-6 max-w-2xl text-lg text-ink-400">
          Synapse is a linter, CLI, and MCP server for developers and founders
          that scores how well AI coding agents can discover, understand, and
          recommend your new product. Run it before you ship.
        </p>
        <div className="mt-10 max-w-xl">
          <CopyableCommand command="npx synapse-geo check" />
          <p className="mt-3 text-sm text-ink-500">
            Works against a URL or a local path. No account required.
          </p>
        </div>
        <div className="mt-10 flex flex-wrap gap-3">
          <Link
            href="/install"
            className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-ink-950 transition-opacity hover:opacity-90"
          >
            Install in 60 seconds
          </Link>
          <Link
            href="/methodology"
            className="rounded-md border border-ink-800 px-4 py-2 text-sm font-medium text-ink-100 transition-colors hover:border-accent hover:text-accent"
          >
            How the score works
          </Link>
        </div>
      </div>
    </section>
  );
}

function FeatureCard({
  title,
  body,
  href,
}: {
  title: string;
  body: string;
  href: string;
}) {
  return (
    <Link
      href={href}
      className="group block rounded-2xl border border-ink-800 bg-ink-900/60 p-6 transition-colors hover:border-accent/60"
    >
      <h3 className="text-lg font-semibold tracking-tight text-ink-50">
        {title}
      </h3>
      <p className="mt-3 text-sm text-ink-400">{body}</p>
      <p className="mt-4 inline-flex items-center gap-1 text-sm text-accent">
        Learn more
        <span aria-hidden className="transition-transform group-hover:translate-x-1">
          →
        </span>
      </p>
    </Link>
  );
}

async function LeaderboardSnapshot() {
  const supabase = publicClient();
  let rows: Array<{ slug: string; name: string; growth_score: number; grade: string }> =
    [];
  if (supabase) {
    const { data } = await supabase
      .from("leaderboard")
      .select("slug, name, growth_score, grade")
      .order("growth_score", { ascending: false })
      .limit(5);
    rows = (data ?? []) as typeof rows;
  }
  return (
    <div className="rounded-2xl border border-ink-800 bg-ink-900/60 p-6">
      <div className="flex items-baseline justify-between">
        <h3 className="text-xs uppercase tracking-widest text-accent">Top of the leaderboard</h3>
        <Link href="/leaderboard" className="text-xs text-ink-400 hover:text-ink-100">
          See all →
        </Link>
      </div>
      <ol className="mt-4 divide-y divide-ink-800">
        {rows.length === 0 ? (
          <li className="py-3 text-sm text-ink-500">
            Connect Supabase to populate. Migration:{" "}
            <code className="rounded bg-ink-800 px-1.5 py-0.5 text-xs">
              apps/web/supabase/migrations/0001_init.sql
            </code>
            .
          </li>
        ) : (
          rows.map((r, i) => (
            <li
              key={r.slug}
              className="flex items-center justify-between gap-4 py-3 text-sm"
            >
              <div className="flex items-center gap-3">
                <span className="w-6 text-right tabular-nums text-ink-500">
                  {i + 1}.
                </span>
                <Link
                  href={`/s/${r.slug}`}
                  className="font-medium text-ink-100 hover:text-accent"
                >
                  {r.name}
                </Link>
              </div>
              <div className="flex items-center gap-3 text-ink-400">
                <span className="tabular-nums text-ink-50">{r.growth_score}</span>
                <span className="rounded border border-ink-700 px-1.5 py-0.5 text-xs uppercase">
                  {r.grade}
                </span>
              </div>
            </li>
          ))
        )}
      </ol>
    </div>
  );
}
