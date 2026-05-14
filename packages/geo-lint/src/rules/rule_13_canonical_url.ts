import { loadHtml } from "../parse.js";
import type { Rule, RuleCheckResult } from "../types.js";

export const rule: Rule = {
  id: "canonical_url",
  number: 13,
  title: "Page declares a canonical URL",
  description:
    "Prevents agents from citing duplicate URLs (preview, query-string variants) instead of the canonical page.",
  category: "discoverability",
  weight: 3,
  severity: "medium",
  autoFixable: false,
  async check(target): Promise<RuleCheckResult> {
    const html = target.kind === "url" ? target.html : (target.staticIndexHtml ?? "");
    if (!html) return { passed: false, evidence: "No HTML available." };
    const $ = loadHtml(html);
    const c = $('link[rel="canonical"]').attr("href")?.trim();
    if (!c) {
      return {
        passed: false,
        evidence: "No <link rel=\"canonical\"> tag.",
        suggestion: "Add a canonical link tag with the absolute URL.",
      };
    }
    return { passed: true, evidence: `Canonical: ${c}` };
  },
};
