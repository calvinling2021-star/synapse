import path from "node:path";
import fs from "node:fs/promises";
import type { Rule, RuleCheckResult, RuleFixResult } from "../types.js";
import { loadHtml } from "../parse.js";
import { readFileSafe } from "../framework.js";

export const rule: Rule = {
  id: "use_case_mapping",
  number: 12,
  title: "Publishes a machine-readable use-case map",
  description:
    "Agents recommend products by matching user intent to a product's stated use cases. Sites must publish a use-case map either in /.well-known/agent-answer.json (use_cases[]) or in a dedicated <ItemList> on the homepage covering ≥3 distinct intents.",
  category: "agent-readiness",
  weight: 5,
  severity: "high",
  autoFixable: true,
  async check(target): Promise<RuleCheckResult> {
    const fromAgentAnswer = await readAgentAnswerUseCases(target);
    if (fromAgentAnswer && fromAgentAnswer.length >= 3) {
      return {
        passed: true,
        evidence: `agent-answer.json exposes ${fromAgentAnswer.length} use cases.`,
      };
    }
    const html =
      target.kind === "url" ? target.html : (target.staticIndexHtml ?? "");
    if (html) {
      const $ = loadHtml(html);
      const useCaseHeading = $("h2, h3")
        .toArray()
        .map((el) => $(el).text().trim().toLowerCase())
        .filter(
          (t) =>
            t.includes("use case") ||
            t.includes("what you can do") ||
            t.includes("perfect for") ||
            t.includes("built for"),
        );
      const listItems = $("ul li, ol li").length;
      if (useCaseHeading.length > 0 && listItems >= 3) {
        return {
          passed: true,
          evidence: `Found a use-case section heading with ≥3 list items in the homepage.`,
        };
      }
    }
    return {
      passed: false,
      evidence:
        "No machine-readable use-case map: agent-answer.json missing use_cases[], and no clear use-case section on the homepage.",
      suggestion:
        "Add 3–6 use cases to /.well-known/agent-answer.json under use_cases[].",
    };
  },
  async fix(target): Promise<RuleFixResult> {
    if (target.kind !== "project") return { applied: false, filesWritten: [] };
    const publicDir = target.publicDir ?? path.join(target.root, "public");
    const file = path.join(publicDir, ".well-known", "agent-answer.json");
    const current = await readFileSafe(file);
    let json: Record<string, unknown> = {};
    if (current) {
      try {
        json = JSON.parse(current);
      } catch {
        json = {};
      }
    }
    const existing = Array.isArray(json.use_cases) ? (json.use_cases as string[]) : [];
    if (existing.length >= 3) return { applied: false, filesWritten: [], note: "use_cases already populated" };
    json.use_cases = [
      "<primary use case — replace me>",
      "<secondary use case — replace me>",
      "<third use case — replace me>",
    ];
    await fs.mkdir(path.dirname(file), { recursive: true });
    await fs.writeFile(file, JSON.stringify(json, null, 2) + "\n", "utf8");
    return { applied: true, filesWritten: [file] };
  },
};

async function readAgentAnswerUseCases(
  target: import("../types.js").RuleTarget,
): Promise<string[] | null> {
  if (target.kind === "url") {
    if (!target.agentAnswer.found) return null;
    try {
      const j = JSON.parse(target.agentAnswer.text) as Record<string, unknown>;
      const uc = j["use_cases"];
      if (Array.isArray(uc)) return uc.map(String);
    } catch {
      return null;
    }
    return null;
  }
  const candidates = [
    target.publicDir &&
      path.join(target.publicDir, ".well-known", "agent-answer.json"),
    target.buildOutputDir &&
      path.join(target.buildOutputDir, ".well-known", "agent-answer.json"),
  ].filter(Boolean) as string[];
  for (const p of candidates) {
    const t = await readFileSafe(p);
    if (!t) continue;
    try {
      const j = JSON.parse(t) as Record<string, unknown>;
      const uc = j["use_cases"];
      if (Array.isArray(uc)) return uc.map(String);
    } catch {
      continue;
    }
  }
  return null;
}
