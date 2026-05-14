import path from "node:path";
import type { Rule, RuleCheckResult } from "../types.js";
import { readFileSafe } from "../framework.js";

export const rule: Rule = {
  id: "sitemap_xml_exists",
  number: 10,
  title: "/sitemap.xml exists and is referenced from robots.txt",
  description:
    "AI crawlers fall back to sitemap.xml when llms.txt is absent. It also gives them an authoritative list of URLs to fetch.",
  category: "discoverability",
  weight: 4,
  severity: "medium",
  autoFixable: false,
  async check(target): Promise<RuleCheckResult> {
    if (target.kind === "url") {
      const r = target.sitemapXml;
      const robots = target.robotsTxt.text;
      const referencedInRobots = /sitemap:/i.test(robots);
      if (r.found && referencedInRobots) {
        return { passed: true, evidence: "sitemap.xml present and referenced in robots.txt." };
      }
      if (r.found) {
        return {
          passed: false,
          evidence: "sitemap.xml exists but is not referenced in robots.txt.",
          suggestion: "Add `Sitemap: https://<domain>/sitemap.xml` to robots.txt.",
        };
      }
      return {
        passed: false,
        evidence: r.status ? `sitemap.xml responded ${r.status}` : "Not reachable.",
        suggestion: "Generate a sitemap.xml at the site root.",
      };
    }
    const sm = [
      target.publicDir && path.join(target.publicDir, "sitemap.xml"),
      target.buildOutputDir && path.join(target.buildOutputDir, "sitemap.xml"),
    ].filter(Boolean) as string[];
    for (const p of sm) {
      const t = await readFileSafe(p);
      if (t && t.includes("<urlset")) return { passed: true, evidence: `Found ${p}` };
    }
    return {
      passed: false,
      evidence: "No sitemap.xml found.",
      suggestion: "Add a sitemap.xml. Most frameworks have a plugin for this.",
    };
  },
};
