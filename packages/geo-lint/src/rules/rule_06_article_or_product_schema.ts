import { collectJsonLd, hasType } from "../parse.js";
import type { Rule, RuleCheckResult } from "../types.js";

export const rule: Rule = {
  id: "article_or_product_schema",
  number: 6,
  title: "Page-type schema present (Article, Product, or SoftwareApplication)",
  description:
    "Every page should declare its primary entity type so agents know whether they're looking at a blog post, a docs page, a product, or a tool.",
  category: "schema",
  weight: 4,
  severity: "medium",
  autoFixable: false,
  async check(target): Promise<RuleCheckResult> {
    const html = target.kind === "url" ? target.html : (target.staticIndexHtml ?? "");
    if (!html) return { passed: false, evidence: "No HTML available." };
    const blocks = collectJsonLd(html);
    const types = [
      "Article",
      "NewsArticle",
      "BlogPosting",
      "TechArticle",
      "Product",
      "SoftwareApplication",
      "WebApplication",
      "FAQPage",
      "HowTo",
      "WebPage",
    ];
    if (!types.some((t) => hasType(blocks, t))) {
      return {
        passed: false,
        evidence: "No page-type JSON-LD found.",
        suggestion: `Add a single @type matching the page's purpose: ${types.join(" / ")}.`,
      };
    }
    return { passed: true, evidence: "Page declares an entity type via JSON-LD." };
  },
};
