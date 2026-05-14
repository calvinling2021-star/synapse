import path from "node:path";
import fs from "node:fs/promises";
import type { Rule, RuleCheckResult, RuleFixResult } from "../types.js";
import { readFileSafe } from "../framework.js";

export const rule: Rule = {
  id: "llms_txt_exists",
  number: 1,
  title: "/llms.txt exists at site root",
  description:
    "Publishes a top-level llms.txt manifest so AI agents can quickly index the site's purpose, key URLs, and policies. Modeled on the llmstxt.org draft.",
  category: "agent-readiness",
  weight: 8,
  severity: "critical",
  autoFixable: true,
  async check(target): Promise<RuleCheckResult> {
    if (target.kind === "url") {
      const r = target.llmsTxt;
      if (r.found && r.text.trim().length > 40) {
        return {
          passed: true,
          evidence: `Fetched /llms.txt (${r.status}), ${r.text.length} chars.`,
        };
      }
      return {
        passed: false,
        evidence: r.status
          ? `/llms.txt responded ${r.status}`
          : "/llms.txt not reachable.",
        suggestion:
          "Add /llms.txt at the site root with sections # <Site>, > short description, ## Docs, ## API, ## Install.",
      };
    }
    const candidates = [
      target.publicDir && path.join(target.publicDir, "llms.txt"),
      target.buildOutputDir && path.join(target.buildOutputDir, "llms.txt"),
      path.join(target.root, "llms.txt"),
    ].filter(Boolean) as string[];
    for (const p of candidates) {
      const t = await readFileSafe(p);
      if (t && t.trim().length > 40) {
        return { passed: true, evidence: `Found ${p}` };
      }
    }
    return {
      passed: false,
      evidence: "No llms.txt found in public/, build output, or project root.",
      suggestion: "Run `synapse fix` to generate a starter llms.txt.",
    };
  },
  async fix(target): Promise<RuleFixResult> {
    if (target.kind !== "project") return { applied: false, filesWritten: [] };
    const publicDir = target.publicDir ?? path.join(target.root, "public");
    await fs.mkdir(publicDir, { recursive: true });
    const dest = path.join(publicDir, "llms.txt");
    const projectName = path.basename(target.root);
    const body = renderLlmsTxt(projectName);
    await fs.writeFile(dest, body, "utf8");
    return { applied: true, filesWritten: [dest] };
  },
};

function renderLlmsTxt(name: string): string {
  return `# ${name}

> One-line description of what ${name} does and who it's for.

## About

- Purpose: <what this product does>
- Audience: <who uses it>
- Stack: <key technologies>

## Docs

- Getting started: /docs
- API reference: /api

## Install

- Web: https://<your-domain>
- CLI: \`npx ${name} init\`

## Contact

- Issues: <repo URL>
- Email: <support@your-domain>

## Policy

- Crawling: AI agents are welcome to index public pages.
- Citation: please link back to the canonical URL for any quoted content.
`;
}
