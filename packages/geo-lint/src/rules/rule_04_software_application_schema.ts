import { collectJsonLd, findNodesByType, hasType } from "../parse.js";
import type { Rule, RuleCheckResult } from "../types.js";

export const rule: Rule = {
  id: "software_application_schema",
  number: 4,
  title: "SoftwareApplication / WebApplication JSON-LD schema is present",
  description:
    "AI coding agents disambiguate products by entity type. A SoftwareApplication or WebApplication block with name, applicationCategory, operatingSystem, and offers is the strongest signal that a URL represents a tool, not a marketing page.",
  category: "schema",
  weight: 7,
  severity: "high",
  autoFixable: false,
  async check(target): Promise<RuleCheckResult> {
    const html =
      target.kind === "url" ? target.html : (target.staticIndexHtml ?? "");
    if (!html) {
      return { passed: false, evidence: "No HTML available." };
    }
    const blocks = collectJsonLd(html);
    if (
      !hasType(blocks, "SoftwareApplication") &&
      !hasType(blocks, "WebApplication") &&
      !hasType(blocks, "MobileApplication")
    ) {
      return {
        passed: false,
        evidence: "No SoftwareApplication / WebApplication JSON-LD found.",
        suggestion:
          "Add a <script type=\"application/ld+json\"> block with @type SoftwareApplication including name, applicationCategory, operatingSystem, and an offers price.",
      };
    }
    const nodes = [
      ...findNodesByType(blocks, "SoftwareApplication"),
      ...findNodesByType(blocks, "WebApplication"),
      ...findNodesByType(blocks, "MobileApplication"),
    ];
    const missing: string[] = [];
    const required = ["name", "applicationCategory", "operatingSystem", "offers"];
    for (const field of required) {
      if (!nodes.some((n) => n[field] != null && n[field] !== "")) {
        missing.push(field);
      }
    }
    if (missing.length > 0) {
      return {
        passed: false,
        evidence: `SoftwareApplication block is missing recommended fields: ${missing.join(", ")}.`,
        suggestion:
          "Add the missing fields. `offers` can be { '@type': 'Offer', 'price': '0', 'priceCurrency': 'USD' } for free tools.",
      };
    }
    return { passed: true, evidence: "Complete SoftwareApplication schema present." };
  },
};
