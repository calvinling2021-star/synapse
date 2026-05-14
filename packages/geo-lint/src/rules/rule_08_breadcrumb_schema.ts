import { collectJsonLd, hasType } from "../parse.js";
import type { Rule, RuleCheckResult } from "../types.js";

export const rule: Rule = {
  id: "breadcrumb_schema",
  number: 8,
  title: "BreadcrumbList schema present",
  description:
    "Helps agents and search engines reconstruct site hierarchy and produce richer answer formatting.",
  category: "schema",
  weight: 2,
  severity: "low",
  autoFixable: false,
  async check(target): Promise<RuleCheckResult> {
    const html = target.kind === "url" ? target.html : (target.staticIndexHtml ?? "");
    if (!html) return { passed: false, evidence: "No HTML available." };
    if (!hasType(collectJsonLd(html), "BreadcrumbList")) {
      return {
        passed: false,
        evidence: "No BreadcrumbList schema.",
        suggestion: "Add BreadcrumbList JSON-LD on at least the homepage and major sections.",
      };
    }
    return { passed: true, evidence: "BreadcrumbList present." };
  },
};
