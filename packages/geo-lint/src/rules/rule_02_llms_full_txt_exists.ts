import path from "node:path";
import type { Rule, RuleCheckResult } from "../types.js";
import { readFileSafe } from "../framework.js";

export const rule: Rule = {
  id: "llms_full_txt_exists",
  number: 2,
  title: "/llms-full.txt exists (long-form context for agents)",
  description:
    "Complements /llms.txt with the full prose context — product description, FAQs, key docs concatenated. Agents fetch this when they need depth.",
  category: "agent-readiness",
  weight: 4,
  severity: "medium",
  autoFixable: false,
  async check(target): Promise<RuleCheckResult> {
    if (target.kind === "url") {
      const r = target.llmsFullTxt;
      if (r.found && r.text.length > 500) {
        return { passed: true, evidence: `Fetched /llms-full.txt (${r.text.length} chars).` };
      }
      return {
        passed: false,
        evidence: r.status ? `/llms-full.txt responded ${r.status}` : "Not reachable.",
        suggestion: "Add /llms-full.txt with the long-form product context.",
      };
    }
    const candidates = [
      target.publicDir && path.join(target.publicDir, "llms-full.txt"),
      target.buildOutputDir && path.join(target.buildOutputDir, "llms-full.txt"),
    ].filter(Boolean) as string[];
    for (const p of candidates) {
      const t = await readFileSafe(p);
      if (t && t.length > 500) return { passed: true, evidence: `Found ${p}` };
    }
    return {
      passed: false,
      evidence: "No llms-full.txt found.",
      suggestion: "Write a longer /llms-full.txt with product context, FAQs, and key docs.",
    };
  },
};
