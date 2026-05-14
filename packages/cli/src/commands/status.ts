import chalk from "chalk";
import ora from "ora";
import { DEFAULT_BACKEND } from "../constants.js";
import { loadConfig } from "../config.js";

export interface StatusOptions {
  json?: boolean;
  slug?: string;
  apiKey?: string;
}

export async function runStatus(
  cwd: string,
  opts: StatusOptions,
): Promise<{ exitCode: number; result: unknown }> {
  const cfg = await loadConfig(cwd);
  const slug = opts.slug ?? cfg?.slug;
  if (!slug) {
    const msg =
      "No site slug. Pass --slug or run `synapse deploy` to register the project.";
    if (opts.json) {
      process.stdout.write(JSON.stringify({ ok: false, error: msg }) + "\n");
    } else {
      console.error(chalk.red(msg));
    }
    return { exitCode: 2, result: { ok: false, error: msg } };
  }
  const spinner = opts.json
    ? null
    : ora({ text: `Fetching status for ${slug}…`, color: "cyan" }).start();
  try {
    const apiKey = opts.apiKey ?? process.env.SYNAPSE_API_KEY;
    const res = await fetch(`${DEFAULT_BACKEND}/api/sites/${slug}/status`, {
      headers: apiKey ? { authorization: `Bearer ${apiKey}` } : {},
    });
    if (!res.ok) {
      spinner?.fail(`Status request failed (${res.status})`);
      const msg = `HTTP ${res.status}`;
      if (opts.json) {
        process.stdout.write(JSON.stringify({ ok: false, error: msg }) + "\n");
      } else {
        console.error(chalk.red(msg));
      }
      return { exitCode: 1, result: { ok: false, error: msg } };
    }
    const body = (await res.json()) as Record<string, unknown>;
    spinner?.succeed("Status");
    if (opts.json) {
      process.stdout.write(JSON.stringify({ ok: true, ...body }, null, 2) + "\n");
    } else {
      console.log();
      console.log(chalk.bold(`Synapse status for ${slug}`));
      console.log(`  ${chalk.dim("Growth Score:")} ${body.growth_score ?? "—"}`);
      console.log(`  ${chalk.dim("Agent mentions:")} ${body.agent_mentions ?? 0}`);
      console.log(`  ${chalk.dim("Visits:")} ${body.visits ?? 0}`);
      console.log(`  ${chalk.dim("Activations:")} ${body.activations ?? 0}`);
      console.log(
        `  ${chalk.dim("Dashboard:")} ${DEFAULT_BACKEND}/s/${slug}`,
      );
    }
    return { exitCode: 0, result: { ok: true, ...body } };
  } catch (err) {
    spinner?.fail((err as Error).message);
    if (opts.json) {
      process.stdout.write(
        JSON.stringify({ ok: false, error: (err as Error).message }) + "\n",
      );
    }
    return { exitCode: 2, result: { ok: false, error: (err as Error).message } };
  }
}
