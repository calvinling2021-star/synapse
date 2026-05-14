import path from "node:path";
import fs from "node:fs/promises";
import type { Rule, RuleCheckResult, RuleFixResult } from "../types.js";
import { readFileSafe } from "../framework.js";

const REQUIRED_AGENTS = [
  "GPTBot",
  "ChatGPT-User",
  "OAI-SearchBot",
  "PerplexityBot",
  "Perplexity-User",
  "ClaudeBot",
  "Claude-User",
  "anthropic-ai",
  "Google-Extended",
  "Applebot-Extended",
];

export const rule: Rule = {
  id: "robots_txt_ai_bots",
  number: 11,
  title: "robots.txt explicitly allows AI agent crawlers",
  description:
    "Most stacks default to blocking or omitting GPTBot, ClaudeBot, PerplexityBot, Google-Extended, etc. If those agents are disallowed (or implicitly disallowed by a `User-agent: * Disallow: /` rule with no override), the product is invisible to AI engines. Critical and the single most-failed rule.",
  category: "agent-readiness",
  weight: 10,
  severity: "critical",
  autoFixable: true,
  async check(target): Promise<RuleCheckResult> {
    const text = await readRobots(target);
    if (text == null) {
      return {
        passed: false,
        evidence: "No robots.txt found.",
        suggestion:
          "Create a robots.txt that explicitly allows GPTBot, ClaudeBot, PerplexityBot, and Google-Extended. `synapse fix` writes one.",
      };
    }
    const analysis = analyzeRobots(text);
    if (analysis.blockedAgents.length > 0) {
      return {
        passed: false,
        evidence: `robots.txt blocks: ${analysis.blockedAgents.join(", ")}.`,
        suggestion:
          "Replace the disallow with `User-agent: <Bot>` then `Allow: /` for each AI agent you want to admit.",
      };
    }
    if (analysis.implicitlyBlocked.length > 0) {
      return {
        passed: false,
        evidence: `robots.txt has a wildcard disallow with no explicit override for: ${analysis.implicitlyBlocked.join(", ")}.`,
        suggestion:
          "Add explicit `User-agent: <Bot>` + `Allow: /` blocks for each agent that should crawl the site.",
      };
    }
    if (analysis.explicitlyAllowed.length === 0) {
      return {
        passed: false,
        evidence:
          "robots.txt does not mention any AI agents — most engines fall back to default policy, which often blocks them.",
        suggestion:
          "Add explicit `User-agent: GPTBot` / `ClaudeBot` / `PerplexityBot` / `Google-Extended` blocks with `Allow: /`.",
      };
    }
    return {
      passed: true,
      evidence: `robots.txt explicitly allows: ${analysis.explicitlyAllowed.join(", ")}.`,
    };
  },
  async fix(target): Promise<RuleFixResult> {
    if (target.kind !== "project") return { applied: false, filesWritten: [] };
    const publicDir = target.publicDir ?? path.join(target.root, "public");
    await fs.mkdir(publicDir, { recursive: true });
    const dest = path.join(publicDir, "robots.txt");
    const existing = (await readFileSafe(dest)) ?? "";
    const merged = mergeRobots(existing);
    await fs.writeFile(dest, merged, "utf8");
    return { applied: true, filesWritten: [dest] };
  },
};

async function readRobots(target: import("../types.js").RuleTarget): Promise<string | null> {
  if (target.kind === "url") {
    return target.robotsTxt.found ? target.robotsTxt.text : null;
  }
  const candidates = [
    target.publicDir && path.join(target.publicDir, "robots.txt"),
    target.buildOutputDir && path.join(target.buildOutputDir, "robots.txt"),
    path.join(target.root, "robots.txt"),
  ].filter(Boolean) as string[];
  for (const p of candidates) {
    const t = await readFileSafe(p);
    if (t != null) return t;
  }
  return null;
}

interface RobotsAnalysis {
  blockedAgents: string[];
  implicitlyBlocked: string[];
  explicitlyAllowed: string[];
}

function analyzeRobots(text: string): RobotsAnalysis {
  const groups: Array<{ agents: string[]; allow: string[]; disallow: string[] }> = [];
  let current: { agents: string[]; allow: string[]; disallow: string[] } | null = null;
  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.replace(/#.*$/, "").trim();
    if (!line) {
      if (current) groups.push(current);
      current = null;
      continue;
    }
    const m = /^([A-Za-z-]+)\s*:\s*(.*)$/.exec(line);
    if (!m) continue;
    const key = m[1].toLowerCase();
    const value = m[2].trim();
    if (key === "user-agent") {
      if (!current) current = { agents: [], allow: [], disallow: [] };
      else if (current.allow.length === 0 && current.disallow.length === 0) {
        // continuation: another user-agent line in the same group
      } else {
        groups.push(current);
        current = { agents: [], allow: [], disallow: [] };
      }
      current.agents.push(value);
    } else if (current && key === "allow") {
      current.allow.push(value);
    } else if (current && key === "disallow") {
      current.disallow.push(value);
    }
  }
  if (current) groups.push(current);

  const blockedAgents: string[] = [];
  const explicitlyAllowed: string[] = [];
  const mentioned = new Set<string>();
  const wildcardDisallowsAll = groups.some(
    (g) =>
      g.agents.includes("*") &&
      g.disallow.some((d) => d === "/" || d === "/*"),
  );

  for (const g of groups) {
    for (const a of g.agents) {
      const known = REQUIRED_AGENTS.find(
        (x) => x.toLowerCase() === a.toLowerCase(),
      );
      if (!known) continue;
      mentioned.add(known);
      const blocks = g.disallow.some((d) => d === "/" || d === "/*");
      const allowsRoot =
        g.allow.includes("/") ||
        (g.disallow.length === 0 && g.allow.length === 0);
      if (blocks && !allowsRoot) blockedAgents.push(known);
      else explicitlyAllowed.push(known);
    }
  }
  const implicitlyBlocked = wildcardDisallowsAll
    ? REQUIRED_AGENTS.filter((a) => !mentioned.has(a))
    : [];
  return { blockedAgents, implicitlyBlocked, explicitlyAllowed };
}

function mergeRobots(existing: string): string {
  const banner =
    "# Synapse — explicit AI agent allowlist (rule_11_robots_txt_ai_bots)\n";
  const blocks = REQUIRED_AGENTS.map(
    (a) => `User-agent: ${a}\nAllow: /\n`,
  ).join("\n");
  const trimmed = existing.trim();
  if (trimmed.includes("# Synapse —")) {
    // already managed
    return existing;
  }
  const sep = trimmed.length > 0 ? trimmed + "\n\n" : "";
  return `${sep}${banner}\n${blocks}`;
}
