import chalk from "chalk";
import type { Issue, LintReport, Severity } from "@calvin8miles/geo-lint";

export function severityColor(s: Severity): (s: string) => string {
  switch (s) {
    case "critical":
      return chalk.bgRed.white;
    case "high":
      return chalk.red;
    case "medium":
      return chalk.yellow;
    case "low":
      return chalk.blue;
  }
}

export function gradeColor(grade: string): (s: string) => string {
  switch (grade) {
    case "A":
      return chalk.green.bold;
    case "B":
      return chalk.greenBright;
    case "C":
      return chalk.yellow;
    case "D":
      return chalk.redBright;
    default:
      return chalk.red.bold;
  }
}

export function printReport(report: LintReport): void {
  const c = gradeColor(report.grade);
  console.log();
  console.log(
    chalk.bold(
      `Synapse GEO score for ${report.target.identifier}: ${c(
        `${report.score}/100  grade ${report.grade}`,
      )}`,
    ),
  );
  console.log(
    chalk.dim(
      `  ${report.passedCount} passed · ${report.failedCount} failed · ${report.autoFixCount} auto-fixable · ${report.durationMs}ms`,
    ),
  );
  console.log();
  const fails = report.issues.filter((i) => !i.passed);
  if (fails.length === 0) {
    console.log(chalk.green("All 24 rules passed. Ship it."));
    return;
  }
  console.log(chalk.bold("Issues"));
  for (const issue of fails.sort(bySeverityThenWeight)) {
    printIssue(issue);
  }
  console.log();
  console.log(
    chalk.dim(
      `Run ${chalk.white.bold("synapse fix")} to apply auto-fixes for ${report.autoFixCount} issue(s).`,
    ),
  );
}

function printIssue(issue: Issue): void {
  const tag = severityColor(issue.severity)(` ${issue.severity.toUpperCase()} `);
  const id = chalk.dim(`#${issue.ruleNumber} ${issue.ruleId}`);
  const fix = issue.autoFixable ? chalk.cyan(" [auto-fixable]") : "";
  console.log(`${tag} ${chalk.bold(issue.title)} ${id}${fix}`);
  if (issue.evidence) console.log(`    ${chalk.dim(issue.evidence)}`);
  if (issue.suggestion) console.log(`    ${chalk.italic(issue.suggestion)}`);
  console.log();
}

const SEV_ORDER: Record<Severity, number> = {
  critical: 0,
  high: 1,
  medium: 2,
  low: 3,
};

function bySeverityThenWeight(a: Issue, b: Issue): number {
  const s = SEV_ORDER[a.severity] - SEV_ORDER[b.severity];
  return s !== 0 ? s : b.weight - a.weight;
}
