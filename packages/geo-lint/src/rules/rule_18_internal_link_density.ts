import { loadHtml } from "../parse.js";
import type { Rule, RuleCheckResult } from "../types.js";

export const rule: Rule = {
  id: "internal_link_density",
  number: 18,
  title: "Internal links connect related pages",
  description:
    "Crawlers find new pages by following internal links. A page with zero internal links is an orphan to most crawlers.",
  category: "discoverability",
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
    let internal = 0;
    let total = 0;
    $("a[href]").each((_: number, el) => {
      const href = $(el).attr("href")?.trim();
      if (!href || href.startsWith("#")) return;
      total++;
      if (href.startsWith("/")) internal++;
      else if (baseHost) {
        try {
          if (new URL(href).host === baseHost) internal++;
        } catch {
          // ignore
        }
      }
    });
    if (internal < 3) {
      return {
        passed: false,
        evidence: `${internal} internal links (of ${total} total).`,
        suggestion: "Link to at least 3 related internal pages from the homepage.",
      };
    }
    return { passed: true, evidence: `${internal} internal links present.` };
  },
};
