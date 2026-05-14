import ora from "ora";
import chalk from "chalk";
import { lint } from "@calvin8miles/geo-lint";
import { printReport } from "../output.js";

export interface CheckOptions {
  json?: boolean;
  failOn?: "critical" | "high" | "medium" | "low" | "never";
}

export async function runCheck(
  target: string,
  opts: CheckOptions,
): Promise<{ exitCode: number; result: unknown }> {
  const spinner = opts.json
    ? null
    : ora({ text: `Running 24-rule GEO lint on ${target}…`, color: "cyan" }).start();
  let report;
  try {
    report = await lint(target);
  } catch (err) {
    spinner?.fail((err as Error).message);
    if (opts.json) {
      process.stdout.write(
        JSON.stringify({ ok: false, error: (err as Error).message }) + "\n",
      );
    }
    return { exitCode: 2, result: { ok: false, error: (err as Error).message } };
  }
  spinner?.succeed(`Linted ${target}`);

  if (opts.json) {
    process.stdout.write(JSON.stringify(report, null, 2) + "\n");
  } else {
    printReport(report);
  }

  const failOn = opts.failOn ?? "never";
  const exitCode = shouldFail(report.issues, failOn) ? 1 : 0;
  if (!opts.json && exitCode === 1) {
    console.log(
      chalk.red(`\nExiting with code 1 (--fail-on=${failOn} threshold tripped).`),
    );
  }
  return { exitCode, result: report };
}

function shouldFail(
  issues: import("@calvin8miles/geo-lint").Issue[],
  threshold: NonNullable<CheckOptions["failOn"]>,
): boolean {
  if (threshold === "never") return false;
  const order = { low: 0, medium: 1, high: 2, critical: 3 } as const;
  const min = order[threshold];
  return issues.some((i) => !i.passed && order[i.severity] >= min);
}
