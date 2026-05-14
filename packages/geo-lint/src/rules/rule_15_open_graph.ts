import { loadHtml } from "../parse.js";
import type { Rule, RuleCheckResult } from "../types.js";

export const rule: Rule = {
  id: "open_graph_tags",
  number: 15,
  title: "Open Graph tags (title, description, image, url, type)",
  description:
    "OG metadata is the canonical preview source for chat surfaces — when an agent links to your site, Claude/ChatGPT render the OG card.",
  category: "discoverability",
  weight: 3,
  severity: "medium",
  autoFixable: false,
  async check(target): Promise<RuleCheckResult> {
    const html = target.kind === "url" ? target.html : (target.staticIndexHtml ?? "");
    if (!html) return { passed: false, evidence: "No HTML available." };
    const $ = loadHtml(html);
    const required = ["og:title", "og:description", "og:image", "og:url", "og:type"];
    const missing = required.filter(
      (p) => !$(`meta[property="${p}"]`).attr("content"),
    );
    if (missing.length > 0) {
      return {
        passed: false,
        evidence: `Missing OG tags: ${missing.join(", ")}.`,
        suggestion: "Add the missing Open Graph meta tags.",
      };
    }
    return { passed: true, evidence: "All core Open Graph tags present." };
  },
};
