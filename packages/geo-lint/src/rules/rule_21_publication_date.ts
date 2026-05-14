import { loadHtml } from "../parse.js";
import type { Rule, RuleCheckResult } from "../types.js";

export const rule: Rule = {
  id: "publication_date_exposed",
  number: 21,
  title: "Page exposes a publication / updated date",
  description:
    "AI engines prefer time-anchored facts. Pages without a visible date are demoted in retrieval.",
  category: "trust",
  weight: 2,
  severity: "low",
  autoFixable: false,
  async check(target): Promise<RuleCheckResult> {
    const html = target.kind === "url" ? target.html : (target.staticIndexHtml ?? "");
    if (!html) return { passed: false, evidence: "No HTML available." };
    const $ = loadHtml(html);
    if (
      $('meta[property="article:published_time"]').length > 0 ||
      $('meta[property="og:updated_time"]').length > 0 ||
      $("time[datetime]").length > 0 ||
      /datepublished|datemodified/i.test(
        $('script[type="application/ld+json"]').text(),
      )
    ) {
      return { passed: true, evidence: "Publication / updated date is exposed." };
    }
    return {
      passed: false,
      evidence: "No machine-readable publication or updated date.",
      suggestion: "Expose datePublished / dateModified in JSON-LD or a <time datetime=…> element.",
    };
  },
};
