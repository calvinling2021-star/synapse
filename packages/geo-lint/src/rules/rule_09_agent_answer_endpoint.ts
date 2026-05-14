import path from "node:path";
import fs from "node:fs/promises";
import type { Rule, RuleCheckResult, RuleFixResult } from "../types.js";
import { readFileSafe } from "../framework.js";

export const rule: Rule = {
  id: "agent_answer_endpoint",
  number: 9,
  title: "/.well-known/agent-answer endpoint exists",
  description:
    "Exposes a stable, machine-readable summary at /.well-known/agent-answer.json that agents can hit instead of scraping HTML. Includes product name, one-line pitch, primary use cases, install URL, and pricing.",
  category: "agent-readiness",
  weight: 6,
  severity: "high",
  autoFixable: true,
  async check(target): Promise<RuleCheckResult> {
    if (target.kind === "url") {
      const r = target.agentAnswer;
      if (r.found) {
        try {
          const json = JSON.parse(r.text);
          const required = ["name", "summary", "install_url"];
          const missing = required.filter(
            (k) => !(k in (json as Record<string, unknown>)),
          );
          if (missing.length === 0) {
            return {
              passed: true,
              evidence: "agent-answer JSON found with required fields.",
            };
          }
          return {
            passed: false,
            evidence: `agent-answer present but missing fields: ${missing.join(", ")}.`,
            suggestion:
              "Add the missing fields to /.well-known/agent-answer.json.",
          };
        } catch {
          return {
            passed: false,
            evidence: "agent-answer endpoint returned non-JSON content.",
            suggestion: "Return application/json with at least name, summary, install_url.",
          };
        }
      }
      return {
        passed: false,
        evidence: r.status
          ? `agent-answer endpoint responded ${r.status}.`
          : "agent-answer endpoint not reachable.",
        suggestion:
          "Publish /.well-known/agent-answer.json. `synapse fix` will generate a starter file.",
      };
    }
    const candidates = [
      target.publicDir &&
        path.join(target.publicDir, ".well-known", "agent-answer.json"),
      target.buildOutputDir &&
        path.join(target.buildOutputDir, ".well-known", "agent-answer.json"),
    ].filter(Boolean) as string[];
    for (const p of candidates) {
      const t = await readFileSafe(p);
      if (t && t.trim().startsWith("{")) {
        return { passed: true, evidence: `Found ${p}` };
      }
    }
    return {
      passed: false,
      evidence: "No /.well-known/agent-answer.json in public assets.",
      suggestion: "Run `synapse fix` to generate a starter.",
    };
  },
  async fix(target): Promise<RuleFixResult> {
    if (target.kind !== "project") return { applied: false, filesWritten: [] };
    const publicDir = target.publicDir ?? path.join(target.root, "public");
    const dir = path.join(publicDir, ".well-known");
    await fs.mkdir(dir, { recursive: true });
    const dest = path.join(dir, "agent-answer.json");
    const projectName = path.basename(target.root);
    const body = {
      name: projectName,
      summary: `${projectName} is <one-line pitch>.`,
      audience: ["<audience>"],
      use_cases: ["<primary use case>", "<secondary use case>"],
      install_url: "https://<your-domain>",
      docs_url: "https://<your-domain>/docs",
      pricing_url: "https://<your-domain>/pricing",
      categories: ["<category-slug>"],
      synapse_version: "0.1",
    };
    await fs.writeFile(dest, JSON.stringify(body, null, 2) + "\n", "utf8");
    return { applied: true, filesWritten: [dest] };
  },
};
