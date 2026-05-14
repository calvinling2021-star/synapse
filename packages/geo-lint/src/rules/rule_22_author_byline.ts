import { collectJsonLd, collectTypes } from "../parse.js";
import { loadHtml } from "../parse.js";
import type { Rule, RuleCheckResult } from "../types.js";

export const rule: Rule = {
  id: "author_byline_exposed",
  number: 22,
  title: "Author / Person entity is exposed",
  description:
    "E-E-A-T: agents penalize anonymous content. Even a Person schema with name and link is enough.",
  category: "trust",
  weight: 2,
  severity: "low",
  autoFixable: false,
  async check(target): Promise<RuleCheckResult> {
    const html = target.kind === "url" ? target.html : (target.staticIndexHtml ?? "");
    if (!html) return { passed: false, evidence: "No HTML available." };
    const $ = loadHtml(html);
    const types = collectTypes(collectJsonLd(html)).map((t) => t.toLowerCase());
    if (
      types.includes("person") ||
      $('[rel="author"]').length > 0 ||
      $('meta[name="author"]').attr("content")
    ) {
      return { passed: true, evidence: "Author / Person entity exposed." };
    }
    return {
      passed: false,
      evidence: "No author byline or Person schema.",
      suggestion: "Add a Person schema or <meta name=\"author\">.",
    };
  },
};
