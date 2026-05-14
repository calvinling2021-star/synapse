import type { Metadata } from "next";
import { ALL_RULES, type Rule } from "@/lib/rules-snapshot";

export const metadata: Metadata = {
  title: "Methodology — the Growth Score formula",
  description:
    "How the Synapse Growth Score is computed, the 24-rule linter rubric, and worked examples.",
};

export default function MethodologyPage() {
  const byCategory = ALL_RULES.reduce<Record<string, Rule[]>>((acc, r) => {
    (acc[r.category] ??= []).push(r);
    return acc;
  }, {});
  const total = ALL_RULES.reduce((a, r) => a + r.weight, 0);
  return (
    <div className="mx-auto max-w-4xl px-6 py-16">
      <h1 className="text-3xl font-semibold tracking-tight text-ink-50">
        Methodology
      </h1>
      <p className="mt-3 text-ink-400">
        The Synapse Growth Score is one number, computed from three signals
        that you can audit and reproduce. Total weight across the 24 rules:{" "}
        <span className="text-ink-100">{total}</span>.
      </p>

      <section className="mt-12">
        <h2 className="text-xl font-semibold text-ink-50">The Growth Score formula</h2>
        <pre className="mt-4 overflow-x-auto rounded-xl border border-ink-800 bg-ink-900 p-5 text-sm leading-relaxed text-ink-100">
{`growth_score = round(
  0.7 × lint_score                        // 0–100 from the 24-rule linter
  + 0.2 × saturate(agent_mentions, k=50)  // 30-day mentions, saturating
  + 0.1 × saturate(activations, k=100)    // 30-day activations, saturating
)`}
        </pre>
        <ul className="mt-4 list-disc space-y-2 pl-5 text-sm text-ink-400">
          <li>
            <code>lint_score</code> is the weighted sum of the 24 rules below,
            normalized to 100. Same formula the CLI returns.
          </li>
          <li>
            <code>agent_mentions</code> are visits where the tracker beacon
            detects an agent-chat referrer (chatgpt.com, claude.ai,
            perplexity.ai, etc.).
          </li>
          <li>
            <code>activations</code> are first-time meaningful events fired
            from <code>s.js</code>. Saturating means early traffic moves you
            quickly, then the curve plateaus — so a brief spike can't dominate
            the leaderboard.
          </li>
        </ul>
      </section>

      <section className="mt-12">
        <h2 className="text-xl font-semibold text-ink-50">Worked example</h2>
        <pre className="mt-4 overflow-x-auto rounded-xl border border-ink-800 bg-ink-900 p-5 text-sm text-ink-100">
{`lint_score      = 82
agent_mentions  = 38       → saturate(38, 50)  = 0.432
activations     = 110      → saturate(110, 100) = 0.524

growth_score    = round(0.7×82 + 0.2×43.2 + 0.1×52.4)
                = round(57.4 + 8.64 + 5.24)
                = 71  →  grade B`}
        </pre>
      </section>

      <section className="mt-12">
        <h2 className="text-xl font-semibold text-ink-50">The 24-rule linter</h2>
        <p className="mt-3 text-sm text-ink-400">
          Every rule reports pass / fail with evidence and a suggestion. The
          rule definitions in this page are loaded from the linter package —
          they can't drift from the code.
        </p>
        <div className="mt-6 space-y-10">
          {Object.entries(byCategory).map(([cat, rules]) => (
            <div key={cat}>
              <p className="text-xs uppercase tracking-widest text-accent">
                {cat}
              </p>
              <ul className="mt-3 space-y-3">
                {rules
                  .sort((a, b) => a.number - b.number)
                  .map((r) => (
                    <li
                      key={r.id}
                      className="rounded-xl border border-ink-800 bg-ink-900/60 p-4"
                    >
                      <div className="flex flex-wrap items-baseline justify-between gap-3">
                        <p className="text-sm font-semibold text-ink-50">
                          #{r.number} {r.title}
                        </p>
                        <div className="flex items-center gap-2 text-xs text-ink-400">
                          <span className="rounded border border-ink-700 px-1.5 py-0.5 uppercase">
                            {r.severity}
                          </span>
                          <span className="rounded border border-ink-700 px-1.5 py-0.5">
                            weight {r.weight}
                          </span>
                          {r.autoFixable && (
                            <span className="rounded border border-accent/40 bg-accent/[0.04] px-1.5 py-0.5 text-accent">
                              auto-fix
                            </span>
                          )}
                        </div>
                      </div>
                      <p className="mt-2 text-sm text-ink-400">{r.description}</p>
                    </li>
                  ))}
              </ul>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
