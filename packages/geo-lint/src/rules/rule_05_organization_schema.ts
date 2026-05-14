import { collectJsonLd, findNodesByType, hasType } from "../parse.js";
import type { Rule, RuleCheckResult } from "../types.js";

export const rule: Rule = {
  id: "organization_schema",
  number: 5,
  title: "Organization (or LocalBusiness) schema is present",
  description:
    "Anchors the brand entity so agents can reliably attribute mentions back to your organization.",
  category: "schema",
  weight: 5,
  severity: "high",
  autoFixable: false,
  async check(target): Promise<RuleCheckResult> {
    const html = target.kind === "url" ? target.html : (target.staticIndexHtml ?? "");
    if (!html) return { passed: false, evidence: "No HTML available." };
    const blocks = collectJsonLd(html);
    if (!hasType(blocks, "Organization") && !hasType(blocks, "LocalBusiness")) {
      return {
        passed: false,
        evidence: "No Organization / LocalBusiness JSON-LD present.",
        suggestion: "Add an Organization block with name, url, logo, sameAs[] (links to social/GitHub).",
      };
    }
    const nodes = [
      ...findNodesByType(blocks, "Organization"),
      ...findNodesByType(blocks, "LocalBusiness"),
    ];
    if (!nodes.some((n) => n["name"] && n["url"])) {
      return {
        passed: false,
        evidence: "Organization schema present but missing name or url.",
        suggestion: "Ensure name and url are populated.",
      };
    }
    return { passed: true, evidence: "Organization schema present and well-formed." };
  },
};
