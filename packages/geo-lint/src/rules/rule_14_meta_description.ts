import { loadHtml } from "../parse.js";
import type { Rule, RuleCheckResult } from "../types.js";

export const rule: Rule = {
  id: "meta_description",
  number: 14,
  title: "Quality meta description (70–180 chars)",
  description:
    "Many AI engines fall back to meta description when extracting a one-line product summary.",
  category: "discoverability",
  weight: 3,
  severity: "medium",
  autoFixable: false,
  async check(target): Promise<RuleCheckResult> {
    const html = target.kind === "url" ? target.html : (target.staticIndexHtml ?? "");
    if (!html) return { passed: false, evidence: "No HTML available." };
    const $ = loadHtml(html);
    const d = $('meta[name="description"]').attr("content")?.trim() ?? "";
    if (!d) {
      return {
        passed: false,
        evidence: "Missing <meta name=\"description\">.",
        suggestion: "Add a 70–180 character meta description.",
      };
    }
    if (d.length < 70 || d.length > 180) {
      return {
        passed: false,
        evidence: `Meta description is ${d.length} chars (target 70–180).`,
        suggestion: "Rewrite the meta description to be 70–180 chars and lead with the product category.",
      };
    }
    return { passed: true, evidence: `Meta description (${d.length} chars) within target range.` };
  },
};
