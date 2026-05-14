import { loadHtml } from "../parse.js";
import type { Rule, RuleCheckResult } from "../types.js";

export const rule: Rule = {
  id: "heading_hierarchy",
  number: 17,
  title: "Single H1 and at least two H2 subheadings",
  description:
    "Agents extract section structure from headings. A page with no H2s reads as a single undifferentiated wall of text.",
  category: "structure",
  weight: 3,
  severity: "medium",
  autoFixable: false,
  async check(target): Promise<RuleCheckResult> {
    const html = target.kind === "url" ? target.html : (target.staticIndexHtml ?? "");
    if (!html) return { passed: false, evidence: "No HTML available." };
    const $ = loadHtml(html);
    const h1 = $("h1").length;
    const h2 = $("h2").length;
    if (h1 !== 1) {
      return {
        passed: false,
        evidence: `Found ${h1} <h1> elements (want exactly 1).`,
        suggestion: "Demote secondary H1s to H2.",
      };
    }
    if (h2 < 2) {
      return {
        passed: false,
        evidence: `Found ${h2} <h2> elements (want ≥ 2).`,
        suggestion: "Break long sections into ≥ 2 subheadings.",
      };
    }
    return { passed: true, evidence: `1 H1 + ${h2} H2s — good structure.` };
  },
};
