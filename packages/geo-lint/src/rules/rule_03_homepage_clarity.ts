import { loadHtml } from "../parse.js";
import type { Rule, RuleCheckResult } from "../types.js";

export const rule: Rule = {
  id: "homepage_clarity",
  number: 3,
  title: "Homepage clearly states what the product is in the first 200 characters",
  description:
    "Generative engines extract a 1–2 sentence summary from the top of the page. If the hero is ambiguous, the agent will paraphrase incorrectly. Warning-only — not a hard fail.",
  category: "answerability",
  weight: 4,
  severity: "medium",
  autoFixable: false,
  async check(target): Promise<RuleCheckResult> {
    const html =
      target.kind === "url" ? target.html : (target.staticIndexHtml ?? "");
    if (!html) {
      return {
        passed: false,
        evidence: "No HTML available to evaluate the homepage hero.",
        suggestion:
          "Ensure the project's homepage is built / fetched before linting.",
      };
    }
    const $ = loadHtml(html);
    const h1 = $("h1").first().text().replace(/\s+/g, " ").trim();
    const desc =
      $('meta[name="description"]').attr("content")?.trim() ??
      $('meta[property="og:description"]').attr("content")?.trim() ??
      "";
    const heroParagraph = $("h1")
      .first()
      .nextAll("p")
      .first()
      .text()
      .replace(/\s+/g, " ")
      .trim();
    const sample = [h1, heroParagraph || desc].filter(Boolean).join(" — ");
    const heuristic = heuristicClarity(sample);
    if (heuristic.passed) {
      return { passed: true, evidence: `Hero summary: "${sample.slice(0, 180)}"` };
    }
    return {
      passed: false,
      evidence: `Hero is unclear: "${sample.slice(0, 180)}". ${heuristic.reason}`,
      suggestion:
        "Rewrite the H1 + first paragraph to follow the pattern: '<Product> is a <category> for <audience> that <verb> <outcome>.'",
    };
  },
};

function heuristicClarity(sample: string): { passed: boolean; reason: string } {
  const text = sample.toLowerCase();
  if (!text || text.length < 25) {
    return {
      passed: false,
      reason: "Hero is missing or extremely short.",
    };
  }
  const hasCopulaPattern = / is (a|an|the) /.test(text);
  const hasVerb =
    /\b(helps?|builds?|creates?|generates?|tracks?|measures?|automates?|optimizes?|delivers?|lets you|makes it easy)\b/.test(
      text,
    );
  const hasAudience =
    /\b(developers?|founders?|teams?|agencies|marketers?|companies|brands?|businesses?|writers?|designers?|engineers?|vibe coders?|operators?)\b/.test(
      text,
    );
  const score = [hasCopulaPattern, hasVerb, hasAudience].filter(Boolean).length;
  if (score >= 2) return { passed: true, reason: "" };
  return {
    passed: false,
    reason:
      "Hero is missing at least two of: explicit category ('X is a …'), audience, or outcome verb.",
  };
}
