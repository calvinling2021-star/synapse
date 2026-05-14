import { loadHtml } from "../parse.js";
import type { Rule, RuleCheckResult } from "../types.js";

export const rule: Rule = {
  id: "twitter_card",
  number: 16,
  title: "Twitter Card metadata present",
  description: "Improves preview cards when agents share links on X/Twitter and in some chat clients.",
  category: "discoverability",
  weight: 2,
  severity: "low",
  autoFixable: false,
  async check(target): Promise<RuleCheckResult> {
    const html = target.kind === "url" ? target.html : (target.staticIndexHtml ?? "");
    if (!html) return { passed: false, evidence: "No HTML available." };
    const $ = loadHtml(html);
    const card = $('meta[name="twitter:card"]').attr("content");
    if (!card) {
      return {
        passed: false,
        evidence: "No twitter:card meta tag.",
        suggestion: "Add <meta name=\"twitter:card\" content=\"summary_large_image\">.",
      };
    }
    return { passed: true, evidence: `twitter:card = "${card}".` };
  },
};
