import { publicClient } from "@/lib/supabase";

export async function FoundingCounter() {
  let count = 0;
  const supabase = publicClient();
  if (supabase) {
    const { count: total } = await supabase
      .from("sites")
      .select("id", { count: "exact", head: true })
      .eq("visible", true);
    count = total ?? 0;
  }
  const target = 1000;
  const pct = Math.min(100, Math.round((count / target) * 100));
  const remaining = Math.max(0, target - count);
  return (
    <div className="rounded-2xl border border-ink-800 bg-ink-900/60 p-6">
      <div className="flex items-baseline justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-widest text-accent">
            Founding 1000
          </p>
          <p className="mt-1 text-4xl font-semibold tracking-tight text-ink-50 tabular-nums">
            {count.toLocaleString()}
            <span className="ml-2 text-base font-normal text-ink-500">
              / {target.toLocaleString()}
            </span>
          </p>
        </div>
        <div className="text-right text-sm text-ink-400">
          <p>{pct}% full</p>
          <p>{remaining.toLocaleString()} spots left</p>
        </div>
      </div>
      <div className="mt-4 h-2 overflow-hidden rounded-full bg-ink-800">
        <div
          className="h-full bg-gradient-to-r from-accent to-indigo-400 transition-[width] duration-700"
          style={{ width: `${pct}%` }}
          aria-hidden
        />
      </div>
      <p className="mt-4 text-sm text-ink-400">
        The first 1,000 products in the Synapse corpus get free Pro
        features for life. No card required — just run{" "}
        <code className="rounded bg-ink-800 px-1.5 py-0.5 text-xs text-ink-100">
          synapse deploy
        </code>
        .
      </p>
    </div>
  );
}
