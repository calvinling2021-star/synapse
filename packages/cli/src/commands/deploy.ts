import chalk from "chalk";
import ora from "ora";
import { DEFAULT_BACKEND } from "../constants.js";
import { loadConfig, saveConfig } from "../config.js";

export interface DeployOptions {
  json?: boolean;
  apiKey?: string;
  url?: string;
}

export async function runDeploy(
  cwd: string,
  opts: DeployOptions,
): Promise<{ exitCode: number; result: unknown }> {
  const cfg = await loadConfig(cwd);
  if (!cfg) {
    const msg = "No synapse.config.json found. Run `synapse init` first.";
    if (opts.json) {
      process.stdout.write(JSON.stringify({ ok: false, error: msg }) + "\n");
    } else {
      console.error(chalk.red(msg));
    }
    return { exitCode: 2, result: { ok: false, error: msg } };
  }
  const apiKey = opts.apiKey ?? process.env.SYNAPSE_API_KEY;
  if (!apiKey) {
    const msg =
      "Set SYNAPSE_API_KEY (or pass --api-key). Sign up at https://runsynapse.dev to get a key.";
    if (opts.json) {
      process.stdout.write(JSON.stringify({ ok: false, error: msg }) + "\n");
    } else {
      console.error(chalk.red(msg));
    }
    return { exitCode: 2, result: { ok: false, error: msg } };
  }

  const spinner = opts.json
    ? null
    : ora({ text: "Registering site with Synapse…", color: "cyan" }).start();
  try {
    const res = await fetch(`${DEFAULT_BACKEND}/api/sites`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        name: cfg.name,
        framework: cfg.framework,
        url: opts.url,
      }),
    });
    const body = (await safeJson(res)) as {
      slug?: string;
      tracking_id?: string;
      dashboard_url?: string;
      error?: string;
    };
    if (!res.ok || !body.slug) {
      spinner?.fail(`Registration failed (${res.status})`);
      const msg = body.error ?? `HTTP ${res.status}`;
      if (opts.json) {
        process.stdout.write(JSON.stringify({ ok: false, error: msg }) + "\n");
      } else {
        console.error(chalk.red(msg));
      }
      return { exitCode: 1, result: { ok: false, error: msg } };
    }
    cfg.slug = body.slug;
    cfg.trackingId = body.tracking_id;
    await saveConfig(cwd, cfg);
    spinner?.succeed("Deployed");
    const result = {
      ok: true,
      slug: body.slug,
      trackingId: body.tracking_id,
      dashboardUrl:
        body.dashboard_url ?? `${DEFAULT_BACKEND}/s/${body.slug}`,
    };
    if (opts.json) {
      process.stdout.write(JSON.stringify(result, null, 2) + "\n");
    } else {
      console.log();
      console.log(chalk.green.bold("Site registered."));
      console.log(`  ${chalk.dim("Slug:")} ${result.slug}`);
      console.log(`  ${chalk.dim("Dashboard:")} ${result.dashboardUrl}`);
    }
    return { exitCode: 0, result };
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

async function safeJson(res: Response): Promise<unknown> {
  try {
    return await res.json();
  } catch {
    return {};
  }
}
