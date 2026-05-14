import { describe, it, expect } from "vitest";
import os from "node:os";
import path from "node:path";
import fs from "node:fs/promises";
import { lint, applyFixes } from "../src/lint.js";

describe("lint() — integration", () => {
  it("scores a tiny local project and reports a grade", async () => {
    const root = await fs.mkdtemp(path.join(os.tmpdir(), "synapse-lint-int-"));
    await fs.writeFile(
      path.join(root, "index.html"),
      `<!doctype html><html><head>
        <meta name="viewport" content="width=device-width">
        <meta name="description" content="A tiny test project used to exercise the geo-lint integration test. It needs a long enough description to pass the meta-description rule.">
        <link rel="canonical" href="https://test.example/">
      </head><body><h1>Test</h1><h2>One</h2><h2>Two</h2></body></html>`,
      "utf8",
    );
    const report = await lint(root);
    expect(report.score).toBeGreaterThanOrEqual(0);
    expect(report.score).toBeLessThanOrEqual(100);
    expect(["A", "B", "C", "D", "F"]).toContain(report.grade);
    expect(report.issues.length).toBe(24);
  });

  it("applyFixes writes files for fixable rules", async () => {
    const root = await fs.mkdtemp(path.join(os.tmpdir(), "synapse-lint-fix-"));
    await fs.writeFile(
      path.join(root, "index.html"),
      `<!doctype html><html><body></body></html>`,
      "utf8",
    );
    const result = await applyFixes(root);
    expect(result.applied.length).toBeGreaterThan(0);
    // robots.txt and llms.txt should both end up on disk
    const robots = await fs.readFile(path.join(root, "public", "robots.txt"), "utf8");
    expect(robots).toMatch(/GPTBot/);
  });
});
