export type Grade = "A" | "B" | "C" | "D" | "F";

export function gradeFor(score: number): Grade {
  if (score >= 90) return "A";
  if (score >= 75) return "B";
  if (score >= 60) return "C";
  if (score >= 45) return "D";
  return "F";
}

/**
 * Growth Score formula (documented on /methodology):
 *   0.7 × lint_score + 0.2 × normalized_mentions + 0.1 × normalized_activations
 *
 * mentions and activations are clamped to a saturating curve so that early
 * leaderboard movement isn't dominated by traffic spikes.
 */
export function growthScore(
  lintScore: number,
  agentMentions: number,
  activations: number,
): number {
  const lint = clamp(lintScore, 0, 100);
  const m = saturate(agentMentions, 50) * 100;
  const a = saturate(activations, 100) * 100;
  return Math.round(0.7 * lint + 0.2 * m + 0.1 * a);
}

function saturate(value: number, k: number): number {
  if (value <= 0) return 0;
  return value / (value + k);
}

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

export function makeSlug(name: string): string {
  const base = name
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 40);
  const suffix = Math.random().toString(36).slice(2, 5);
  return `${base || "site"}-${suffix}`;
}

export function makeTrackingId(): string {
  return `trk_${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36)}`;
}
