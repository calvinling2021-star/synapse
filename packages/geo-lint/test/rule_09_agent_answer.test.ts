import { describe, it, expect } from "vitest";
import { rule } from "../src/rules/rule_09_agent_answer_endpoint.js";
import { mockUrlTarget, makeProjectFixture } from "./helpers.js";

describe("rule_09_agent_answer_endpoint", () => {
  it("passes when agent-answer JSON has the required fields", async () => {
    const target = mockUrlTarget({
      agentAnswer: {
        found: true,
        status: 200,
        text: JSON.stringify({
          name: "Acme",
          summary: "Acme is a foo tool for bar people.",
          install_url: "https://acme.test",
        }),
      },
    });
    const r = await rule.check(target);
    expect(r.passed).toBe(true);
  });

  it("fails when agent-answer is missing required fields", async () => {
    const target = mockUrlTarget({
      agentAnswer: {
        found: true,
        status: 200,
        text: JSON.stringify({ name: "Acme" }),
      },
    });
    const r = await rule.check(target);
    expect(r.passed).toBe(false);
    expect(r.evidence).toMatch(/summary|install_url/);
  });

  it("auto-fix writes a starter agent-answer.json", async () => {
    const fixture = await makeProjectFixture({});
    const out = await rule.fix!(fixture);
    expect(out.applied).toBe(true);
    expect(out.filesWritten[0]).toMatch(/\.well-known\/agent-answer\.json$/);
    const fs = await import("node:fs/promises");
    const json = JSON.parse(await fs.readFile(out.filesWritten[0], "utf8"));
    expect(json.name).toBeDefined();
    expect(json.summary).toBeDefined();
    expect(json.install_url).toBeDefined();
    expect(Array.isArray(json.use_cases)).toBe(true);
  });
});
