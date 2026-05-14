import { collectJsonLd, hasType } from "../parse.js";
import type { Rule, RuleCheckResult } from "../types.js";

export const rule: Rule = {
  id: "faq_schema",
  number: 7,
  title: "FAQPage / QAPage schema where appropriate",
  description:
    "Answer engines disproportionately cite Q&A blocks. Even a 3-question FAQPage at the bottom of the homepage materially increases citation rate.",
  category: "answerability",
  weight: 4,
  severity: "medium",
  autoFixable: false,
  async check(target): Promise<RuleCheckResult> {
    const html = target.kind === "url" ? target.html : (target.staticIndexHtml ?? "");
    if (!html) return { passed: false, evidence: "No HTML available." };
    const blocks = collectJsonLd(html);
    if (hasType(blocks, "FAQPage") || hasType(blocks, "QAPage")) {
      return { passed: true, evidence: "FAQPage / QAPage schema present." };
    }
    return {
      passed: false,
      evidence: "No FAQ schema on this page.",
      suggestion: "Add an FAQPage block with 3–6 Question/Answer mainEntity items.",
    };
  },
};
