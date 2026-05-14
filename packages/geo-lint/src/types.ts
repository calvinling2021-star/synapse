export type Severity = "critical" | "high" | "medium" | "low";
export type Grade = "A" | "B" | "C" | "D" | "F";

export interface RuleCheckResult {
  passed: boolean;
  evidence?: string;
  suggestion?: string;
}

export interface RuleFixResult {
  applied: boolean;
  filesWritten: string[];
  note?: string;
}

export interface UrlTargetContext {
  kind: "url";
  url: string;
  finalUrl: string;
  status: number;
  contentType: string;
  html: string;
  headers: Record<string, string>;
  robotsTxt: { found: boolean; status: number | null; text: string };
  sitemapXml: { found: boolean; status: number | null; text: string };
  llmsTxt: { found: boolean; status: number | null; text: string };
  llmsFullTxt: { found: boolean; status: number | null; text: string };
  agentAnswer: { found: boolean; status: number | null; text: string };
  fetchedAt: string;
}

export interface ProjectTargetContext {
  kind: "project";
  root: string;
  framework: Framework;
  buildOutputDir: string | null;
  publicDir: string | null;
  files: Record<string, string>;
  staticIndexHtml: string | null;
  staticIndexPath: string | null;
}

export type RuleTarget = UrlTargetContext | ProjectTargetContext;

export type Framework =
  | "next"
  | "astro"
  | "vite"
  | "remix"
  | "sveltekit"
  | "nuxt"
  | "html"
  | "unknown";

export interface Rule {
  id: string;
  number: number;
  title: string;
  description: string;
  category:
    | "discoverability"
    | "schema"
    | "answerability"
    | "trust"
    | "structure"
    | "agent-readiness";
  weight: number;
  severity: Severity;
  autoFixable: boolean;
  check(target: RuleTarget): Promise<RuleCheckResult>;
  fix?(target: RuleTarget): Promise<RuleFixResult>;
}

export interface Issue {
  ruleId: string;
  ruleNumber: number;
  title: string;
  severity: Severity;
  category: Rule["category"];
  weight: number;
  passed: boolean;
  evidence?: string;
  suggestion?: string;
  autoFixable: boolean;
}

export interface LintReport {
  target: { kind: "url" | "project"; identifier: string };
  score: number;
  grade: Grade;
  maxScore: number;
  earnedScore: number;
  issues: Issue[];
  passedCount: number;
  failedCount: number;
  autoFixCount: number;
  ranAt: string;
  durationMs: number;
}
