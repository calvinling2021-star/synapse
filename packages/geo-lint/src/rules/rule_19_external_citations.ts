import { loadHtml } from "../parse.js";
import type { Rule, RuleCheckResult } from "../types.js";

export const rule: Rule = {
  id: "external_citations",
  number: 19,
  title: "Outbound links to authoritative sources",
  description:
    "Pages that cite at least one external authoritative source rank as more trustworthy in AI engines' downstream evaluation.",
  category: "trust",
  weight: 2,
  severity: "low",
  autoFixable: false,
  async check(target): Promise<RuleCheckResult> {
    const html = target.kind === "url" ? target.html : (target.staticIndexHtml ?? "");
    if (!html) return { passed: false, evidence: "No HTML available." };
    const $ = loadHtml(html);
    let baseHost: string | null = null;
    if (target.kind === "url") {
      try {
        baseHost = new URL(target.finalUrl || target.url).host;
      } catch {
        baseHost = null;
      }
    }
    let external = 0;
    $("a[href]").each((_: number, el) => {
      const href = $(el).attr("href")?.trim();
      if (!href) return;
      if (!/^https?:\/\//i.test(href)) return;
      try {
        const u = new URL(href);
        if (!baseHost || u.host !== baseHost) external++;
      } catch {
        // ignore
      }
    });
    if (external === 0) {
      return {
        passed: false,
        evidence: "No outbound links.",
        suggestion: "Link to at least one external source (spec, docs, study, partner).",
      };
    }
    return { passed: true, evidence: `${external} external links.` };
  },
};
