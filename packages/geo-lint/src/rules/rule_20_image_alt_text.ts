import { loadHtml } from "../parse.js";
import type { Rule, RuleCheckResult } from "../types.js";

export const rule: Rule = {
  id: "image_alt_text",
  number: 20,
  title: "Images have alt text",
  description:
    "Alt text feeds multimodal agents and accessibility tools — and improves text-only extraction.",
  category: "structure",
  weight: 2,
  severity: "low",
  autoFixable: false,
  async check(target): Promise<RuleCheckResult> {
    const html = target.kind === "url" ? target.html : (target.staticIndexHtml ?? "");
    if (!html) return { passed: false, evidence: "No HTML available." };
    const $ = loadHtml(html);
    const total = $("img").length;
    if (total === 0) return { passed: true, evidence: "No images on the page." };
    const withAlt = $("img[alt]")
      .toArray()
      .filter((el) => ($(el).attr("alt") ?? "").trim().length > 0).length;
    const ratio = withAlt / total;
    if (ratio < 0.8) {
      return {
        passed: false,
        evidence: `${withAlt}/${total} images have alt text (${Math.round(ratio * 100)}%).`,
        suggestion: "Add descriptive alt text to images — target ≥ 80% coverage.",
      };
    }
    return { passed: true, evidence: `${withAlt}/${total} images have alt text.` };
  },
};
