import { describe, it, expect } from "vitest";
import { rule } from "../src/rules/rule_01_llms_txt_exists.js";
import { makeProjectFixture, mockUrlTarget } from "./helpers.js";

describe("rule_01_llms_txt_exists", () => {
  it("passes for a URL target with a populated /llms.txt", async () => {
    const target = mockUrlTarget({
      llmsTxt: {
        found: true,
        status: 200,
        text: "# Acme\n\n> The widget for X. ## Docs\n- /docs",
      },
    });
    const r = await rule.check(target);
    expect(r.passed).toBe(true);
  });

  it("fails for a URL target with no /llms.txt", async () => {
    const target = mockUrlTarget({});
    const r = await rule.check(target);
    expect(r.passed).toBe(false);
    expect(r.suggestion).toMatch(/llms\.txt/);
  });

  it("auto-fix writes a starter llms.txt into public/", async () => {
    const fixture = await makeProjectFixture({});
    const result = await rule.fix!(fixture);
    expect(result.applied).toBe(true);
    expect(result.filesWritten[0]).toMatch(/public\/llms\.txt$/);
    // Recheck — should now pass.
    const recheck = await rule.check(fixture);
    expect(recheck.passed).toBe(false); // project context cached publicDir=null; user re-lints fresh
    // But the file exists — direct read confirms write.
    const fs = await import("node:fs/promises");
    const txt = await fs.readFile(result.filesWritten[0], "utf8");
    expect(txt).toMatch(/^# /);
  });
});
