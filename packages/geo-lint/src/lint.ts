import path from "node:path";
import fs from "node:fs/promises";
import { fetchText, joinUrl, tryFetchText } from "./fetch.js";
import {
  detectFramework,
  pickBuildOutputDir,
  pickPublicDir,
  readFileSafe,
} from "./framework.js";
import { ALL_RULES } from "./rules/index.js";
import type {
  Grade,
  Issue,
  LintReport,
  ProjectTargetContext,
  Rule,
  RuleTarget,
  UrlTargetContext,
} from "./types.js";

export interface LintOptions {
  ruleIds?: string[];
  skipRules?: string[];
}

export async function lint(
  target: string,
  opts: LintOptions = {},
): Promise<LintReport> {
  const start = Date.now();
  const ctx = await buildTargetContext(target);
  const rules = filterRules(ALL_RULES, opts);
  const settled = await Promise.all(
    rules.map(async (rule) => {
      try {
        const result = await rule.check(ctx);
        return { rule, result, error: null as Error | null };
      } catch (err) {
        return {
          rule,
          result: {
            passed: false,
            evidence: `Rule threw: ${(err as Error).message}`,
          },
          error: err as Error,
        };
      }
    }),
  );

  const issues: Issue[] = settled.map(({ rule, result }) => ({
    ruleId: rule.id,
    ruleNumber: rule.number,
    title: rule.title,
    severity: rule.severity,
    category: rule.category,
    weight: rule.weight,
    passed: result.passed,
    evidence: result.evidence,
    suggestion: result.suggestion,
    autoFixable: rule.autoFixable,
  }));

  const maxScore = rules.reduce((a, r) => a + r.weight, 0);
  const earned = issues.reduce(
    (a, i) => a + (i.passed ? i.weight : 0),
    0,
  );
  const score = maxScore === 0 ? 0 : Math.round((earned / maxScore) * 100);
  const grade = gradeFor(score);
  const passedCount = issues.filter((i) => i.passed).length;
  const failedCount = issues.length - passedCount;
  const autoFixCount = issues.filter(
    (i) => !i.passed && i.autoFixable,
  ).length;

  return {
    target: {
      kind: ctx.kind,
      identifier: ctx.kind === "url" ? ctx.url : ctx.root,
    },
    score,
    grade,
    maxScore,
    earnedScore: earned,
    issues,
    passedCount,
    failedCount,
    autoFixCount,
    ranAt: new Date().toISOString(),
    durationMs: Date.now() - start,
  };
}

export async function applyFixes(
  target: string,
  opts: LintOptions = {},
): Promise<{ writtenFiles: string[]; applied: string[]; skipped: string[] }> {
  const ctx = await buildTargetContext(target);
  if (ctx.kind !== "project") {
    throw new Error(
      "Auto-fix only supported against a local project path, not a remote URL.",
    );
  }
  const rules = filterRules(ALL_RULES, opts).filter(
    (r): r is Rule & { fix: NonNullable<Rule["fix"]> } =>
      r.autoFixable && typeof r.fix === "function",
  );
  const writtenFiles: string[] = [];
  const applied: string[] = [];
  const skipped: string[] = [];
  for (const r of rules) {
    const result = await r.check(ctx);
    if (result.passed) {
      skipped.push(r.id);
      continue;
    }
    const fix = await r.fix(ctx);
    if (fix.applied) {
      writtenFiles.push(...fix.filesWritten);
      applied.push(r.id);
    } else {
      skipped.push(r.id);
    }
  }
  return { writtenFiles, applied, skipped };
}

async function buildTargetContext(target: string): Promise<RuleTarget> {
  if (/^https?:\/\//i.test(target)) {
    return buildUrlContext(target);
  }
  const stat = await safeStat(target);
  if (stat && stat.isDirectory()) {
    return buildProjectContext(target);
  }
  throw new Error(
    `Target must be either an http(s) URL or a directory path; got: ${target}`,
  );
}

async function buildUrlContext(url: string): Promise<UrlTargetContext> {
  const main = await fetchText(url);
  const origin = new URL(main.finalUrl || url).origin;
  const [robotsTxt, sitemapXml, llmsTxt, llmsFullTxt, agentAnswer] =
    await Promise.all([
      tryFetchText(joinUrl(origin, "/robots.txt")),
      tryFetchText(joinUrl(origin, "/sitemap.xml")),
      tryFetchText(joinUrl(origin, "/llms.txt")),
      tryFetchText(joinUrl(origin, "/llms-full.txt")),
      tryFetchText(joinUrl(origin, "/.well-known/agent-answer.json")),
    ]);
  return {
    kind: "url",
    url,
    finalUrl: main.finalUrl,
    status: main.status,
    contentType: main.contentType,
    html: main.text,
    headers: main.headers,
    robotsTxt,
    sitemapXml,
    llmsTxt,
    llmsFullTxt,
    agentAnswer,
    fetchedAt: new Date().toISOString(),
  };
}

async function buildProjectContext(
  root: string,
): Promise<ProjectTargetContext> {
  const framework = await detectFramework(root);
  const buildOutputDir = await pickBuildOutputDir(root, framework);
  const publicDir = await pickPublicDir(root);
  let staticIndexHtml: string | null = null;
  let staticIndexPath: string | null = null;
  const candidates = [
    buildOutputDir && path.join(buildOutputDir, "index.html"),
    publicDir && path.join(publicDir, "index.html"),
    path.join(root, "index.html"),
  ].filter(Boolean) as string[];
  for (const c of candidates) {
    const t = await readFileSafe(c);
    if (t) {
      staticIndexHtml = t;
      staticIndexPath = c;
      break;
    }
  }
  return {
    kind: "project",
    root,
    framework,
    buildOutputDir,
    publicDir,
    files: {},
    staticIndexHtml,
    staticIndexPath,
  };
}

async function safeStat(p: string) {
  try {
    return await fs.stat(p);
  } catch {
    return null;
  }
}

function filterRules(rules: Rule[], opts: LintOptions): Rule[] {
  return rules.filter((r) => {
    if (opts.ruleIds && opts.ruleIds.length > 0) {
      return opts.ruleIds.includes(r.id);
    }
    if (opts.skipRules && opts.skipRules.includes(r.id)) return false;
    return true;
  });
}

function gradeFor(score: number): Grade {
  if (score >= 90) return "A";
  if (score >= 75) return "B";
  if (score >= 60) return "C";
  if (score >= 45) return "D";
  return "F";
}
