import { describe, it, expect } from "vitest";
import { rule } from "../src/rules/rule_12_use_case_mapping.js";
import { mockUrlTarget, makeProjectFixture } from "./helpers.js";

describe("rule_12_use_case_mapping", () => {
  it("passes when agent-answer.json exposes ≥3 use cases", async () => {
    const target = mockUrlTarget({
      agentAnswer: {
        found: true,
        status: 200,
        text: JSON.stringify({
          name: "X",
          summary: "Y",
          install_url: "https://x.test",
          use_cases: ["a", "b", "c"],
        }),
      },
    });
    const r = await rule.check(target);
    expect(r.passed).toBe(true);
  });

  it("passes when homepage has a clear use-case section with ≥3 list items", async () => {
    const html = `<!doctype html><html><body>
      <h2>Use cases</h2>
      <ul><li>One</li><li>Two</li><li>Three</li></ul>
    </body></html>`;
    const target = mockUrlTarget({ html });
    const r = await rule.check(target);
    expect(r.passed).toBe(true);
  });

  it("fails when neither agent-answer nor homepage exposes use cases", async () => {
    const target = mockUrlTarget({
      html: `<!doctype html><html><body><h1>hi</h1></body></html>`,
    });
    const r = await rule.check(target);
    expect(r.passed).toBe(false);
  });

  it("auto-fix writes placeholder use cases into agent-answer.json", async () => {
    const fixture = await makeProjectFixture({
      "public/.well-known/agent-answer.json": JSON.stringify({ name: "X" }),
    });
    const out = await rule.fix!(fixture);
    expect(out.applied).toBe(true);
    const fs = await import("node:fs/promises");
    const json = JSON.parse(await fs.readFile(out.filesWritten[0], "utf8"));
    expect(Array.isArray(json.use_cases)).toBe(true);
    expect(json.use_cases.length).toBeGreaterThanOrEqual(3);
  });
});
