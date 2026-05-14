import type { Metadata } from "next";
import { FoundingCounter } from "@/components/FoundingCounter";
import { publicClient } from "@/lib/supabase";

export const metadata: Metadata = {
  title: "Corpus — the open agent-recommendation index",
  description:
    "The Synapse Corpus is the open dataset of (intent → product) pairs that AI coding agents query to find recommendations. Join the Founding 1000.",
};

export const revalidate = 60;

interface Tuple {
  intent: string;
  product_name: string | null;
  product_url: string | null;
  confidence: number;
  created_at: string;
}

export default async function CorpusPage() {
  const supabase = publicClient();
  let tuples: Tuple[] = [];
  if (supabase) {
    const { data } = await supabase
      .from("corpus_tuples")
      .select("intent, product_name, product_url, confidence, created_at")
      .eq("is_public", true)
      .order("created_at", { ascending: false })
      .limit(15);
    tuples = (data ?? []) as Tuple[];
  }
  return (
    <div className="mx-auto max-w-4xl px-6 py-16">
      <div className="rounded-2xl border border-accent/40 bg-accent/[0.04] p-4 text-sm text-accent">
        <strong className="font-semibold">Founding 1000 banner.</strong>{" "}
        <span className="text-ink-200">
          The first 1,000 sites to deploy get free Pro features for life, a
          spot in the recommendation API responses, and early access to
          corpus contribution.
        </span>
      </div>
      <h1 className="mt-8 text-3xl font-semibold tracking-tight text-ink-50">
        The Synapse Corpus
      </h1>
      <p className="mt-3 text-ink-400">
        A living dataset of <em>intent → product</em> pairs that AI coding
        agents query at <code className="rounded bg-ink-800 px-1.5 py-0.5">/api/recommend</code>{" "}
        to find tools matching what their user is trying to build.
      </p>

      <div className="mt-10">
        <FoundingCounter />
      </div>

      <section className="mt-12">
        <h2 className="text-xl font-semibold text-ink-50">Recent tuples</h2>
        <p className="mt-2 text-sm text-ink-400">
          Sampled snapshot of the public corpus. Authenticated callers get the
          full firehose at <code className="rounded bg-ink-800 px-1.5 py-0.5">/api/corpus</code>.
        </p>
        <ul className="mt-6 space-y-3">
          {tuples.length === 0 ? (
            <li className="rounded-xl border border-dashed border-ink-800 p-4 text-sm text-ink-500">
              No public tuples yet — the corpus is bootstrapping from the first
              sites that deploy.
            </li>
          ) : (
            tuples.map((t, i) => (
              <li
                key={i}
                className="rounded-xl border border-ink-800 bg-ink-900/40 p-4"
              >
                <p className="text-sm text-ink-400">
                  Intent: <span className="text-ink-100">“{t.intent}”</span>
                </p>
                <p className="mt-1 text-sm text-ink-400">
                  → {t.product_name ?? "(unnamed)"}
                  {t.product_url && (
                    <a
                      href={t.product_url}
                      className="ml-2 text-accent"
                      rel="nofollow"
                    >
                      {t.product_url}
                    </a>
                  )}
                </p>
                <p className="mt-1 text-xs text-ink-500">
                  Confidence: {(t.confidence * 100).toFixed(0)}% ·{" "}
                  {new Date(t.created_at).toUTCString()}
                </p>
              </li>
            ))
          )}
        </ul>
      </section>

      <section className="mt-12 rounded-2xl border border-ink-800 bg-ink-900/40 p-6">
        <h2 className="text-xl font-semibold text-ink-50">Contribute</h2>
        <p className="mt-2 text-sm text-ink-400">
          Corpus contribution UI is on the way. For now, join the waitlist:
        </p>
        <form
          action="https://formspree.io/f/synapse-corpus"
          method="POST"
          className="mt-4 flex flex-col gap-3 sm:flex-row"
        >
          <input
            type="email"
            name="email"
            required
            placeholder="you@product.dev"
            className="flex-1 rounded-md border border-ink-800 bg-ink-950 px-3 py-2 text-sm text-ink-50 placeholder:text-ink-500 focus:border-accent focus:outline-none"
          />
          <button
            type="submit"
            className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-ink-950 hover:opacity-90"
          >
            Join waitlist
          </button>
        </form>
        <p className="mt-2 text-xs text-ink-500">
          We'll email when contribution opens. No marketing list.
        </p>
      </section>
    </div>
  );
}
