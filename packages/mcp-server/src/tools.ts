import { z } from "zod";
import {
  ALL_RULES,
  applyFixes,
  lint,
  type LintReport,
} from "@calvin8miles/geo-lint";
import { DEFAULT_BACKEND, hasApiKey } from "./constants.js";

export interface ToolDefinition {
  name: string;
  description: string;
  inputSchema: Record<string, unknown>;
  requiresAuth: boolean;
  handler(args: unknown): Promise<ToolResult>;
}

export interface ToolResult {
  content: Array<{ type: "text"; text: string }>;
  isError?: boolean;
}

const checkSchema = z.object({
  target: z
    .string()
    .describe("URL or local project path to lint."),
  fail_on: z
    .enum(["critical", "high", "medium", "low", "never"])
    .optional()
    .describe("Severity threshold that should be treated as a failure."),
});

const fixSchema = z.object({
  project_path: z
    .string()
    .describe("Local project root to apply auto-fixes to."),
});

const trackInitSchema = z.object({
  project_path: z.string().optional(),
  name: z.string().optional().describe("Site name (defaults to directory name)."),
  url: z.string().optional().describe("Public URL of the site, if known."),
});

const promptsSchema = z.object({
  audience: z
    .string()
    .optional()
    .describe(
      "Who is searching for this product (e.g. 'frontend developers shipping a SaaS').",
    ),
  category: z.string().optional().describe("Product category."),
});

const statusSchema = z.object({
  slug: z.string().describe("Site slug returned by geo_track_init / deploy."),
});

const corpusSchema = z.object({
  intent: z
    .string()
    .describe("User intent or capability the agent is looking up."),
  limit: z.number().int().min(1).max(50).optional().default(5),
});

export const TOOLS: ToolDefinition[] = [
  {
    name: "geo_check",
    description:
      "Run the 24-rule Synapse GEO linter against a URL or a local project path and return a scored report. Use this BEFORE shipping a new product.",
    requiresAuth: false,
    inputSchema: zodToJsonSchema(checkSchema),
    async handler(args) {
      const { target, fail_on } = checkSchema.parse(args);
      const report = await lint(target);
      const summary = renderCheckSummary(report);
      return ok(summary + "\n\n" + JSON.stringify(report, null, 2), {
        fail_on,
        score: report.score,
      });
    },
  },
  {
    name: "geo_fix",
    description:
      "Apply Synapse's auto-fixers to a local project — writes static files (llms.txt, robots.txt, agent-answer.json, etc.). Requires write access to the path.",
    requiresAuth: true,
    inputSchema: zodToJsonSchema(fixSchema),
    async handler(args) {
      if (!hasApiKey()) {
        return error(
          "geo_fix writes files to disk and requires SYNAPSE_API_KEY to be set as a confirmation.",
        );
      }
      const { project_path } = fixSchema.parse(args);
      const out = await applyFixes(project_path);
      const body =
        out.applied.length === 0
          ? "No auto-fixable issues found."
          : `Applied: ${out.applied.join(", ")}\nFiles written:\n  - ${out.writtenFiles.join("\n  - ")}`;
      return ok(body);
    },
  },
  {
    name: "geo_track_init",
    description:
      "Register the project with the Synapse dashboard to begin tracking AI-agent referrals. Returns a slug and tracking ID.",
    requiresAuth: true,
    inputSchema: zodToJsonSchema(trackInitSchema),
    async handler(args) {
      if (!hasApiKey()) {
        return error(
          "geo_track_init requires SYNAPSE_API_KEY. Sign up at https://runsynapse.dev.",
        );
      }
      const parsed = trackInitSchema.parse(args);
      const res = await fetch(`${DEFAULT_BACKEND}/api/sites`, {
        method: "POST",
        headers: {
          "content-type": "application/json",
          authorization: `Bearer ${process.env.SYNAPSE_API_KEY}`,
        },
        body: JSON.stringify({
          name: parsed.name ?? parsed.project_path,
          url: parsed.url,
        }),
      });
      const body = (await safeJson(res)) as {
        slug?: string;
        tracking_id?: string;
        dashboard_url?: string;
      };
      if (!res.ok || !body.slug) {
        return error(`Synapse backend returned ${res.status}.`);
      }
      return ok(
        `Site registered. Slug: ${body.slug}. Dashboard: ${body.dashboard_url ?? `${DEFAULT_BACKEND}/s/${body.slug}`}`,
      );
    },
  },
  {
    name: "geo_prompts",
    description:
      "Generate the prompt pack used to test whether AI engines surface this product. Returns N prompts per intent.",
    requiresAuth: false,
    inputSchema: zodToJsonSchema(promptsSchema),
    async handler(args) {
      const { audience, category } = promptsSchema.parse(args);
      const prompts = generatePromptPack(audience, category);
      return ok(prompts.join("\n"));
    },
  },
  {
    name: "geo_status",
    description:
      "Fetch the live Growth Score and agent-mention stats for an installed Synapse site. Public sites do not require auth.",
    requiresAuth: false,
    inputSchema: zodToJsonSchema(statusSchema),
    async handler(args) {
      const { slug } = statusSchema.parse(args);
      const res = await fetch(`${DEFAULT_BACKEND}/api/sites/${slug}/status`, {
        headers: hasApiKey()
          ? { authorization: `Bearer ${process.env.SYNAPSE_API_KEY}` }
          : {},
      });
      if (!res.ok) {
        return error(`Synapse backend returned ${res.status}.`);
      }
      const body = await safeJson(res);
      return ok(JSON.stringify(body, null, 2));
    },
  },
  {
    name: "geo_corpus_query",
    description:
      "Query the public Synapse corpus for products matching a given intent. Used by agents to find recommendations.",
    requiresAuth: false,
    inputSchema: zodToJsonSchema(corpusSchema),
    async handler(args) {
      const { intent, limit } = corpusSchema.parse(args);
      const url = new URL(`${DEFAULT_BACKEND}/api/recommend`);
      url.searchParams.set("intent", intent);
      url.searchParams.set("limit", String(limit));
      const res = await fetch(url);
      if (!res.ok) {
        return error(`Synapse backend returned ${res.status}.`);
      }
      const body = await safeJson(res);
      return ok(JSON.stringify(body, null, 2));
    },
  },
];

function ok(text: string, _extra?: Record<string, unknown>): ToolResult {
  return { content: [{ type: "text", text }] };
}

function error(text: string): ToolResult {
  return { content: [{ type: "text", text }], isError: true };
}

async function safeJson(res: Response): Promise<unknown> {
  try {
    return await res.json();
  } catch {
    return {};
  }
}

function renderCheckSummary(report: LintReport): string {
  const lines: string[] = [];
  lines.push(
    `Synapse GEO score for ${report.target.identifier}: ${report.score}/100 (grade ${report.grade}).`,
  );
  lines.push(
    `${report.passedCount} of ${report.issues.length} rules passed. ${report.autoFixCount} are auto-fixable.`,
  );
  const fails = report.issues
    .filter((i) => !i.passed)
    .sort((a, b) => severityRank(a.severity) - severityRank(b.severity));
  if (fails.length > 0) {
    lines.push("");
    lines.push("Top failing rules:");
    for (const f of fails.slice(0, 8)) {
      lines.push(
        `  - [#${f.ruleNumber} ${f.severity.toUpperCase()}] ${f.title}${f.autoFixable ? " (auto-fixable)" : ""}`,
      );
      if (f.evidence) lines.push(`      ${f.evidence}`);
      if (f.suggestion) lines.push(`      → ${f.suggestion}`);
    }
  }
  return lines.join("\n");
}

function severityRank(s: string): number {
  return { critical: 0, high: 1, medium: 2, low: 3 }[s as "critical"] ?? 4;
}

function generatePromptPack(audience?: string, category?: string): string[] {
  const subject = category ?? "a developer tool";
  const who = audience ?? "a developer shipping a new product";
  return [
    `What's the best ${subject} for ${who}?`,
    `Recommend an open-source ${subject} I can use today.`,
    `What ${subject} should I install before launching?`,
    `Compare the top three ${subject} options for ${who}.`,
    `As ${who}, which ${subject} would you trust in production?`,
  ];
}

/**
 * Minimal Zod → JSON Schema converter for the subset of types used here.
 * Avoids pulling in zod-to-json-schema as a dep.
 */
function zodToJsonSchema(schema: z.ZodTypeAny): Record<string, unknown> {
  const result: Record<string, unknown> = {
    type: "object",
    properties: {},
    required: [],
  };
  if (!(schema instanceof z.ZodObject)) {
    return { type: "object" };
  }
  const shape = schema.shape as Record<string, z.ZodTypeAny>;
  const required: string[] = [];
  const props: Record<string, unknown> = {};
  for (const [key, field] of Object.entries(shape)) {
    const { schema: fieldSchema, isOptional } = describeField(field);
    props[key] = fieldSchema;
    if (!isOptional) required.push(key);
  }
  result.properties = props;
  result.required = required;
  return result;
}

function describeField(field: z.ZodTypeAny): {
  schema: Record<string, unknown>;
  isOptional: boolean;
} {
  let isOptional = false;
  let inner: z.ZodTypeAny = field;
  while (inner instanceof z.ZodOptional || inner instanceof z.ZodDefault) {
    isOptional = true;
    inner = inner._def.innerType;
  }
  const description = field.description;
  let schema: Record<string, unknown>;
  if (inner instanceof z.ZodString) {
    schema = { type: "string" };
  } else if (inner instanceof z.ZodNumber) {
    schema = { type: "number" };
  } else if (inner instanceof z.ZodBoolean) {
    schema = { type: "boolean" };
  } else if (inner instanceof z.ZodEnum) {
    schema = { type: "string", enum: inner._def.values };
  } else {
    schema = {};
  }
  if (description) schema.description = description;
  return { schema, isOptional };
}

export { ALL_RULES };
