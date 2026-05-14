export interface PromptDefinition {
  name: string;
  description: string;
  arguments?: Array<{ name: string; description: string; required?: boolean }>;
  build(args: Record<string, string | undefined>): {
    messages: Array<{ role: "user"; content: { type: "text"; text: string } }>;
  };
}

export const PROMPTS: PromptDefinition[] = [
  {
    name: "audit-my-project",
    description:
      "Step-by-step audit prompt: run geo_check on the current project, then geo_fix any auto-fixable issues, then re-check.",
    arguments: [
      { name: "project_path", description: "Path to the project", required: true },
    ],
    build(args) {
      const project = args.project_path ?? ".";
      return {
        messages: [
          {
            role: "user",
            content: {
              type: "text",
              text:
                `Audit ${project} for AI discoverability:\n` +
                `1. Call geo_check with target='${project}'.\n` +
                `2. For every failing rule, decide whether to auto-fix.\n` +
                `3. Call geo_fix with project_path='${project}' to apply auto-fixes.\n` +
                `4. Re-run geo_check and report the new score.\n` +
                `Focus first on critical-severity rules (robots.txt AI bots, llms.txt, agent-answer).`,
            },
          },
        ],
      };
    },
  },
  {
    name: "launch-checklist",
    description:
      "Pre-launch checklist — runs the GEO check, suggests improvements, and (optionally) calls geo_track_init to begin measurement.",
    arguments: [
      { name: "url", description: "Public URL of the site", required: true },
      { name: "audience", description: "Who the product is for" },
    ],
    build(args) {
      const url = args.url ?? "<URL>";
      const audience = args.audience ?? "the target audience";
      return {
        messages: [
          {
            role: "user",
            content: {
              type: "text",
              text:
                `Run the Synapse launch checklist for ${url}:\n` +
                `1. geo_check target='${url}' — get the score and grade.\n` +
                `2. geo_prompts audience='${audience}' — generate 5 visibility-test prompts.\n` +
                `3. Decide which prompts to run against ChatGPT/Claude/Perplexity manually.\n` +
                `4. If the score is < 75, summarize what to fix before launching.\n` +
                `5. After fixes, call geo_track_init to start measuring agent-driven traffic.`,
            },
          },
        ],
      };
    },
  },
  {
    name: "competitive-geo",
    description:
      "Compare a product against named competitors by running geo_check on each and summarizing gaps.",
    arguments: [
      { name: "me", description: "Your product URL", required: true },
      {
        name: "competitors",
        description: "Comma-separated list of competitor URLs",
        required: true,
      },
    ],
    build(args) {
      const me = args.me ?? "<my-url>";
      const competitors = (args.competitors ?? "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      const calls = [me, ...competitors]
        .map((u) => `  - geo_check target='${u}'`)
        .join("\n");
      return {
        messages: [
          {
            role: "user",
            content: {
              type: "text",
              text:
                `Competitive GEO analysis. Run:\n${calls}\n` +
                `For each, capture the score, grade, and the top 3 failing rules. ` +
                `Then produce a single comparison table and a 'wins' / 'gaps' summary for ${me}.`,
            },
          },
        ],
      };
    },
  },
];
