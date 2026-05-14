import { loadHtml } from "../parse.js";
import type { Rule, RuleCheckResult } from "../types.js";

export const rule: Rule = {
  id: "mobile_viewport",
  number: 23,
  title: "Mobile viewport meta tag present",
  description: "Required for most modern crawlers and for previews to render correctly.",
  category: "structure",
  weight: 1,
  severity: "low",
  autoFixable: false,
  async check(target): Promise<RuleCheckResult> {
    const html = target.kind === "url" ? target.html : (target.staticIndexHtml ?? "");
    if (!html) return { passed: false, evidence: "No HTML available." };
    const $ = loadHtml(html);
    const v = $('meta[name="viewport"]').attr("content");
    if (!v) {
      return {
        passed: false,
        evidence: "Missing <meta name=\"viewport\">.",
        suggestion: "Add <meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">.",
      };
    }
    return { passed: true, evidence: `viewport = "${v}"` };
  },
};
