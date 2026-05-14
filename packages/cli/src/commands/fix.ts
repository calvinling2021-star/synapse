import chalk from "chalk";
import ora from "ora";
import { applyFixes } from "@calvin8miles/geo-lint";

export interface FixOptions {
  json?: boolean;
}

export async function runFix(
  cwd: string,
  opts: FixOptions,
): Promise<{ exitCode: number; result: unknown }> {
  const spinner = opts.json
    ? null
    : ora({ text: "Applying GEO auto-fixes…", color: "cyan" }).start();
  try {
    const out = await applyFixes(cwd);
    spinner?.succeed(`Applied ${out.applied.length} fix(es)`);
    if (opts.json) {
      process.stdout.write(JSON.stringify({ ok: true, ...out }, null, 2) + "\n");
    } else {
      if (out.applied.length === 0) {
        console.log(chalk.dim("Nothing to fix — all auto-fixable rules already pass."));
      } else {
        console.log();
        for (const id of out.applied) console.log(chalk.green(`  ✓ ${id}`));
        console.log();
        console.log(chalk.bold("Files written"));
        for (const f of out.writtenFiles) console.log(`  · ${f}`);
        console.log(
          chalk.dim(
            "\nReview the changes, then run `synapse check` to confirm the new score.",
          ),
        );
      }
    }
    return { exitCode: 0, result: out };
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
