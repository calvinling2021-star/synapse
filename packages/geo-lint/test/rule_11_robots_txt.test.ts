import { describe, it, expect } from "vitest";
import { rule } from "../src/rules/rule_11_robots_txt_ai_bots.js";
import { mockUrlTarget, makeProjectFixture } from "./helpers.js";

describe("rule_11_robots_txt_ai_bots", () => {
  it("fails when robots.txt has a wildcard disallow and no AI override", async () => {
    const target = mockUrlTarget({
      robotsTxt: {
        found: true,
        status: 200,
        text: "User-agent: *\nDisallow: /\n",
      },
    });
    const r = await rule.check(target);
    expect(r.passed).toBe(false);
    expect(r.evidence).toMatch(/implicitly|disallow|blocks/i);
  });

  it("passes when GPTBot / ClaudeBot / PerplexityBot are explicitly allowed", async () => {
    const text = [
      "User-agent: GPTBot",
      "Allow: /",
      "",
      "User-agent: ClaudeBot",
      "Allow: /",
      "",
      "User-agent: PerplexityBot",
      "Allow: /",
      "",
      "User-agent: Google-Extended",
      "Allow: /",
      "",
    ].join("\n");
    const target = mockUrlTarget({
      robotsTxt: { found: true, status: 200, text },
    });
    const r = await rule.check(target);
    expect(r.passed).toBe(true);
  });

  it("fails when GPTBot is explicitly disallowed", async () => {
    const target = mockUrlTarget({
      robotsTxt: {
        found: true,
        status: 200,
        text: "User-agent: GPTBot\nDisallow: /\n",
      },
    });
    const r = await rule.check(target);
    expect(r.passed).toBe(false);
    expect(r.evidence).toMatch(/GPTBot/);
  });

  it("auto-fix writes a robots.txt with the agent allowlist", async () => {
    const fixture = await makeProjectFixture({});
    const out = await rule.fix!(fixture);
    expect(out.applied).toBe(true);
    const fs = await import("node:fs/promises");
    const txt = await fs.readFile(out.filesWritten[0], "utf8");
    expect(txt).toMatch(/GPTBot/);
    expect(txt).toMatch(/ClaudeBot/);
    expect(txt).toMatch(/PerplexityBot/);
  });
});
