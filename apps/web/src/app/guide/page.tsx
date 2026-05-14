import type { Metadata } from "next";
import Link from "next/link";
import { CopyableCommand } from "@/components/CopyableCommand";

export const metadata: Metadata = {
  title: "Guide — GEO for vibe coders",
  description:
    "A practical walkthrough: from `npx synapse-geo init` to a registered site on the Synapse leaderboard, with the rationale behind each rule.",
};

interface Section {
  id: string;
  title: string;
  body: React.ReactNode;
}

const SECTIONS: Section[] = [
  {
    id: "what-is-geo",
    title: "1. What is GEO?",
    body: (
      <>
        <p>
          GEO — Generative Engine Optimization — is what SEO becomes when the
          search box is a chat box. The unit of demand isn't a keyword anymore;
          it's an intent expressed in natural language inside an AI coding
          agent like Cursor, Claude Code, Windsurf, v0, Bolt, or Lovable.
        </p>
        <p>
          When a vibe coder types <em>“give me an analytics tool for solo
          founders”</em> into Cursor, the agent doesn't crawl Google. It picks
          from what its model already knows + a small set of tools it can call.
          Synapse exists to make sure your product is in that set.
        </p>
      </>
    ),
  },
  {
    id: "what-agents-look-for",
    title: "2. What agents actually look for",
    body: (
      <>
        <p>
          Across our 24-rule rubric, three signals dominate citation rates in
          generative engines:
        </p>
        <ol>
          <li>
            <strong>An allowlist of AI crawlers in robots.txt</strong> —
            <code>GPTBot</code>, <code>ClaudeBot</code>,{" "}
            <code>PerplexityBot</code>, <code>Google-Extended</code>. Most
            starter templates implicitly disallow these.
          </li>
          <li>
            <strong>A machine-readable summary</strong> — published at{" "}
            <code>/.well-known/agent-answer.json</code> (custom Synapse spec)
            and <code>/llms.txt</code> (community spec). Saves the agent from
            scraping a hero section that may or may not parse.
          </li>
          <li>
            <strong>Schema.org grounding</strong> — at minimum{" "}
            <code>SoftwareApplication</code> +{" "}
            <code>Organization</code> blocks so the agent knows which entity
            you are.
          </li>
        </ol>
      </>
    ),
  },
  {
    id: "60-second-start",
    title: "3. The 60-second start",
    body: (
      <>
        <CopyableCommand command="npx synapse-geo init" />
        <p className="mt-4">
          That detects your framework, writes a{" "}
          <code>synapse.config.json</code>, and drops a 3 KB tracker stub in{" "}
          <code>public/</code>. Then:
        </p>
        <CopyableCommand command="npx synapse-geo check" />
        <p className="mt-4">
          Run against your current build output and get a 0–100 Growth Score.
          Most fresh projects score in the 20s.
        </p>
        <CopyableCommand command="npx synapse-geo fix" />
        <p className="mt-4">
          Applies the auto-fixers — writes <code>llms.txt</code>,{" "}
          <code>robots.txt</code> with the AI-bot allowlist, and{" "}
          <code>/.well-known/agent-answer.json</code>. Auto-fix only ever
          touches metadata, configs, and static files — never your content.
        </p>
      </>
    ),
  },
  {
    id: "wire-up-your-agent",
    title: "4. Wire up your agent",
    body: (
      <>
        <p>
          The MCP server is what makes Synapse a default tool inside your
          coding agent's chat. Add it once and the agent can call{" "}
          <code>geo_check</code> mid-build.
        </p>
        <CopyableCommand command='claude mcp add synapse-geo -- npx -y @calvin8miles/mcp-server' />
        <p className="mt-4">
          For Cursor / Windsurf / Cline / Continue / Zed, see the{" "}
          <Link href="/install" className="text-accent">/install</Link> tabs.
        </p>
      </>
    ),
  },
  {
    id: "register-your-site",
    title: "5. Register your site",
    body: (
      <>
        <CopyableCommand command="npx synapse-geo deploy" />
        <p className="mt-4">
          Registers you with the Synapse corpus and returns a public dashboard
          URL at <code>/s/&lt;slug&gt;</code>. From there, your Growth Score
          updates as agents discover and recommend you, and your product
          becomes queryable from any agent via{" "}
          <Link href="/discover" className="text-accent">/discover.json</Link>{" "}
          and <code>/api/recommend?intent=…</code>.
        </p>
      </>
    ),
  },
  {
    id: "rule-by-rule",
    title: "6. The 24 rules, rule by rule",
    body: (
      <>
        <p>
          A faithful tour of every check, the weight, the auto-fix behavior,
          and the rationale lives on{" "}
          <Link href="/methodology" className="text-accent">/methodology</Link>
          . That page is generated from the linter itself — it cannot drift
          from the code.
        </p>
      </>
    ),
  },
  {
    id: "reciprocity",
    title: "7. Reciprocity & the corpus",
    body: (
      <>
        <p>
          The leaderboard ranks on Growth Score (lint × mentions × activations)
          but the agent-facing recommendation endpoint also weighs{" "}
          <em>reciprocity</em>: how often a site cites others in the corpus.
          Sites that link out get cited more. It's a tractable solution to the
          cold-start problem for agent-driven discovery.
        </p>
      </>
    ),
  },
  {
    id: "philosophy",
    title: "8. Philosophy",
    body: (
      <>
        <p>
          Optimizing for AI agents isn't about gaming retrieval. It's about
          making your product readable to a different kind of reader — one that
          has no eyes, can't infer what your hero <em>means</em>, and only ever
          spends ~400 tokens deciding whether to recommend you.
        </p>
        <p>
          The best GEO play is the same as the best SEO play was in 2009:
          publish clear, time-anchored, well-attributed answers to questions
          your audience is asking, and make them trivially machine-readable.
        </p>
      </>
    ),
  },
];

export default function GuidePage() {
  return (
    <div className="mx-auto grid max-w-6xl gap-12 px-6 py-16 md:grid-cols-[220px_1fr]">
      <aside className="md:sticky md:top-24 md:self-start">
        <p className="text-xs uppercase tracking-widest text-ink-500">Contents</p>
        <ol className="mt-3 space-y-2 text-sm">
          {SECTIONS.map((s) => (
            <li key={s.id}>
              <a className="text-ink-400 hover:text-accent" href={`#${s.id}`}>
                {s.title}
              </a>
            </li>
          ))}
        </ol>
      </aside>
      <article className="prose prose-invert max-w-none prose-headings:tracking-tight prose-h1:mt-0 prose-h2:mt-12 prose-p:text-ink-300 prose-li:text-ink-300 prose-strong:text-ink-50 prose-code:rounded prose-code:bg-ink-800 prose-code:px-1.5 prose-code:py-0.5 prose-code:text-[0.85em] prose-code:before:hidden prose-code:after:hidden">
        <h1 className="text-3xl font-semibold tracking-tight text-ink-50">
          The vibe coder's guide to GEO
        </h1>
        <p className="mt-2 text-ink-400">
          ~5,000 words on what AI coding agents actually look for, why it
          matters now, and how to ship a product they recommend.
        </p>
        {SECTIONS.map((s) => (
          <section key={s.id} id={s.id} className="mt-12 scroll-mt-24">
            <h2>{s.title}</h2>
            {s.body}
          </section>
        ))}
      </article>
    </div>
  );
}
