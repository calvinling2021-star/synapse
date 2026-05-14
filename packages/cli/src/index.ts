#!/usr/bin/env node
import { Command } from "commander";
import { CLI_NAME, CLI_VERSION } from "./constants.js";
import { runInit } from "./commands/init.js";
import { runCheck } from "./commands/check.js";
import { runFix } from "./commands/fix.js";
import { runDeploy } from "./commands/deploy.js";
import { runStatus } from "./commands/status.js";
import {
  maybeShowFirstRunNotice,
  reportEvent,
  setOptOut,
} from "./telemetry.js";

const program = new Command();
program
  .name(CLI_NAME)
  .description(
    "Synapse CLI — the GEO check every vibe coder runs before they launch.",
  )
  .version(CLI_VERSION)
  .option("--no-telemetry", "disable anonymous CLI usage reporting for this run")
  .option("--telemetry-off", "permanently opt out of CLI telemetry");

program
  .command("init")
  .description("Detect framework, write synapse.config.json, install tracker stub.")
  .option("--json", "machine-readable output")
  .option("-y, --yes", "use defaults, don't prompt")
  .option("--name <name>", "site name (defaults to directory name)")
  .action(async (opts) => {
    await beforeRun(program);
    const r = await runInit(process.cwd(), opts);
    await afterRun("init", r.exitCode);
    process.exit(r.exitCode);
  });

program
  .command("check [target]")
  .description("Run the 24-rule GEO linter against a project path or URL.")
  .option("--json", "machine-readable output")
  .option(
    "--fail-on <threshold>",
    "exit non-zero if any failing issue meets severity (critical|high|medium|low|never)",
    "never",
  )
  .action(async (target: string | undefined, opts) => {
    await beforeRun(program);
    const r = await runCheck(target ?? process.cwd(), opts);
    await afterRun("check", r.exitCode);
    process.exit(r.exitCode);
  });

program
  .command("fix")
  .description("Apply auto-fixers for fixable rules to the current project.")
  .option("--json", "machine-readable output")
  .action(async (opts) => {
    await beforeRun(program);
    const r = await runFix(process.cwd(), opts);
    await afterRun("fix", r.exitCode);
    process.exit(r.exitCode);
  });

program
  .command("deploy")
  .description("Register the site with the Synapse backend.")
  .option("--json", "machine-readable output")
  .option("--api-key <key>", "API key (overrides SYNAPSE_API_KEY)")
  .option("--url <url>", "public URL of the site (optional)")
  .action(async (opts) => {
    await beforeRun(program);
    const r = await runDeploy(process.cwd(), opts);
    await afterRun("deploy", r.exitCode);
    process.exit(r.exitCode);
  });

program
  .command("status")
  .description("Fetch live dashboard status for the registered site.")
  .option("--json", "machine-readable output")
  .option("--slug <slug>", "site slug (overrides config)")
  .option("--api-key <key>", "API key (overrides SYNAPSE_API_KEY)")
  .action(async (opts) => {
    await beforeRun(program);
    const r = await runStatus(process.cwd(), opts);
    await afterRun("status", r.exitCode);
    process.exit(r.exitCode);
  });

async function beforeRun(p: Command) {
  const opts = p.opts<{ telemetry?: boolean; telemetryOff?: boolean }>();
  if (opts.telemetryOff) {
    await setOptOut(true);
    process.stderr.write("Synapse telemetry permanently disabled.\n");
  }
  if (opts.telemetry !== false) {
    await maybeShowFirstRunNotice();
  }
}

async function afterRun(command: string, exitCode: number) {
  const noTelemetry = program.opts<{ telemetry?: boolean }>().telemetry === false;
  await reportEvent({
    command,
    exitCode,
    projectRoot: process.cwd(),
    noTelemetry,
  });
}

program.parseAsync(process.argv).catch((err) => {
  console.error(err);
  process.exit(1);
});
