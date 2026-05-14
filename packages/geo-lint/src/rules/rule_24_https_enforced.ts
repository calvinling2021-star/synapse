import type { Rule, RuleCheckResult } from "../types.js";

export const rule: Rule = {
  id: "https_enforced",
  number: 24,
  title: "HTTPS is enforced",
  description:
    "Almost all AI crawlers will skip HTTP-only origins or downgrade them in retrieval. HSTS is a strong signal.",
  category: "trust",
  weight: 2,
  severity: "low",
  autoFixable: false,
  async check(target): Promise<RuleCheckResult> {
    if (target.kind !== "url") {
      return {
        passed: true,
        evidence: "Local target — HTTPS enforcement only checked against live URLs.",
      };
    }
    const finalUrl = target.finalUrl || target.url;
    if (!finalUrl.startsWith("https://")) {
      return {
        passed: false,
        evidence: `Final URL is ${finalUrl} — not HTTPS.`,
        suggestion: "Redirect HTTP to HTTPS.",
      };
    }
    const hsts = target.headers["strict-transport-security"];
    if (!hsts) {
      return {
        passed: false,
        evidence: "Served over HTTPS but no Strict-Transport-Security header.",
        suggestion: "Add an HSTS header with max-age=31536000.",
      };
    }
    return { passed: true, evidence: `HTTPS + HSTS (${hsts}).` };
  },
};
