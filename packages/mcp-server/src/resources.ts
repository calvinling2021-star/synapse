import { ALL_RULES } from "@calvin8miles/geo-lint";
import { DEFAULT_BACKEND, hasApiKey } from "./constants.js";

export interface ResourceDefinition {
  uri: string;
  name: string;
  description: string;
  mimeType: string;
  requiresAuth: boolean;
  read(): Promise<{ uri: string; mimeType: string; text: string }>;
}

export const RESOURCES: ResourceDefinition[] = [
  {
    uri: "synapse://docs/llms-txt-spec",
    name: "llms.txt spec",
    description:
      "Canonical llms.txt format reference — what every site should publish at /llms.txt.",
    mimeType: "text/markdown",
    requiresAuth: false,
    async read() {
      return {
        uri: "synapse://docs/llms-txt-spec",
        mimeType: "text/markdown",
        text: LLMS_TXT_SPEC,
      };
    },
  },
  {
    uri: "synapse://docs/geo-checklist",
    name: "Synapse 24-rule GEO checklist",
    description:
      "The full 24-rule linter rubric used by Synapse to score a product's discoverability by AI coding agents.",
    mimeType: "text/markdown",
    requiresAuth: false,
    async read() {
      return {
        uri: "synapse://docs/geo-checklist",
        mimeType: "text/markdown",
        text: renderChecklist(),
      };
    },
  },
  {
    uri: "synapse://corpus/latest",
    name: "Synapse corpus — latest tuples",
    description:
      "Recent (intent → product) tuples from the Synapse corpus. Restricted to authenticated callers; public callers receive a sampled subset.",
    mimeType: "application/json",
    requiresAuth: false,
    async read() {
      const res = await fetch(
        `${DEFAULT_BACKEND}/api/corpus?limit=${hasApiKey() ? 200 : 20}`,
        {
          headers: hasApiKey()
            ? { authorization: `Bearer ${process.env.SYNAPSE_API_KEY}` }
            : {},
        },
      );
      const text = res.ok
        ? await res.text()
        : JSON.stringify(
            { error: `Synapse backend returned ${res.status}`, gated: !hasApiKey() },
            null,
            2,
          );
      return {
        uri: "synapse://corpus/latest",
        mimeType: "application/json",
        text,
      };
    },
  },
];

function renderChecklist(): string {
  const lines: string[] = [];
  lines.push("# Synapse GEO Checklist (24 rules)\n");
  lines.push(
    "Each rule reports pass/fail with evidence; weights roll up to a 0–100 Growth Score.\n",
  );
  for (const r of ALL_RULES) {
    lines.push(`## #${r.number} ${r.title}`);
    lines.push(`- **id**: \`${r.id}\``);
    lines.push(`- **category**: ${r.category}`);
    lines.push(`- **severity**: ${r.severity}`);
    lines.push(`- **weight**: ${r.weight}`);
    lines.push(`- **auto-fix**: ${r.autoFixable ? "yes" : "no"}`);
    lines.push("");
    lines.push(r.description);
    lines.push("");
  }
  return lines.join("\n");
}

const LLMS_TXT_SPEC = `# /llms.txt — quick reference

A top-level Markdown file at the root of every site that gives AI agents a
fast, deterministic index of the site.

\`\`\`
# <Site name>

> One-sentence description of what this product is.

## About
- Purpose: …
- Audience: …
- Stack: …

## Docs
- Getting started: /docs
- API reference: /api

## Install
- CLI: \`npx <product> init\`

## Policy
- Crawling: allowed for GPTBot, ClaudeBot, PerplexityBot, Google-Extended
- Citation: please link back to the canonical URL
\`\`\`

Also expose **/llms-full.txt** with the long-form prose (FAQs, key docs
concatenated). Synapse's \`geo_check\` enforces both.
`;
