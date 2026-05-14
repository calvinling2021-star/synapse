import path from "node:path";
import readline from "node:readline/promises";
import chalk from "chalk";
import ora from "ora";
import fs from "node:fs/promises";
import { saveConfig } from "../config.js";
import { detectLocalFramework } from "../framework.js";

export interface InitOptions {
  json?: boolean;
  yes?: boolean;
  name?: string;
}

export async function runInit(
  cwd: string,
  opts: InitOptions,
): Promise<{ exitCode: number; result: Record<string, unknown> }> {
  const spinner = opts.json
    ? null
    : ora({ text: "Detecting framework…", color: "cyan" }).start();
  const framework = await detectLocalFramework(cwd);
  spinner?.succeed(`Detected ${chalk.bold(framework)} project`);

  let name = opts.name ?? path.basename(cwd);
  if (!opts.yes && !opts.json && !opts.name) {
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
    });
    const answer = (await rl.question(`Site name (${name}): `)).trim();
    rl.close();
    if (answer) name = answer;
  }

  const cfg = {
    name,
    framework,
    createdAt: new Date().toISOString(),
    telemetry: { enabled: true },
  };
  const written = await saveConfig(cwd, cfg);

  // Install a minimal tracker stub in public/.
  const publicDir = path.join(cwd, "public");
  await fs.mkdir(publicDir, { recursive: true });
  const trackerPath = path.join(publicDir, "synapse-tracker.html");
  const trackerSnippet = renderTrackerSnippet(name);
  await fs.writeFile(trackerPath, trackerSnippet, "utf8");

  const result = {
    ok: true,
    config: written,
    framework,
    name,
    nextSteps: [
      "Embed the <script src=\"/synapse-tracker.html\"> snippet in your <head> (preview at public/synapse-tracker.html).",
      "Run `synapse check` to score your project.",
      "Run `synapse fix` to apply auto-fixes.",
      "Run `synapse deploy` to register the site on the Synapse dashboard.",
    ],
  };

  if (opts.json) {
    process.stdout.write(JSON.stringify(result, null, 2) + "\n");
  } else {
    console.log();
    console.log(chalk.green.bold("Synapse initialized."));
    console.log(`  ${chalk.dim("Config:")} ${written}`);
    console.log(`  ${chalk.dim("Tracker snippet:")} ${trackerPath}`);
    console.log();
    console.log(chalk.bold("Next steps"));
    for (const s of result.nextSteps) console.log(`  · ${s}`);
  }
  return { exitCode: 0, result };
}

function renderTrackerSnippet(name: string): string {
  return `<!--
  Synapse tracker snippet — paste the contents of the <script> tag below
  into the <head> of your site's HTML. It is a <3KB beacon that records
  inbound agent-chat visits and activations to your dashboard.
-->
<script defer data-synapse-site="${escapeAttr(name)}" src="https://runsynapse.dev/s.js"></script>
`;
}

function escapeAttr(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/"/g, "&quot;");
}
