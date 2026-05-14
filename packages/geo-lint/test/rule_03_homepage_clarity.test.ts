import { describe, it, expect } from "vitest";
import { rule } from "../src/rules/rule_03_homepage_clarity.js";
import { mockUrlTarget } from "./helpers.js";

describe("rule_03_homepage_clarity", () => {
  it("passes for a clear hero with category and audience", async () => {
    const html = `<!doctype html><html><body>
      <h1>Synapse is a GEO growth layer for vibe coders</h1>
      <p>Synapse helps developers and founders make their products discoverable by AI coding agents like Cursor and Claude Code.</p>
    </body></html>`;
    const target = mockUrlTarget({ html });
    const r = await rule.check(target);
    expect(r.passed).toBe(true);
  });

  it("fails for a vague tagline-only hero", async () => {
    const html = `<!doctype html><html><body><h1>Welcome</h1><p>Made with love.</p></body></html>`;
    const target = mockUrlTarget({ html });
    const r = await rule.check(target);
    expect(r.passed).toBe(false);
  });

  it("fails when the hero is missing entirely", async () => {
    const html = `<!doctype html><html><body></body></html>`;
    const target = mockUrlTarget({ html });
    const r = await rule.check(target);
    expect(r.passed).toBe(false);
  });
});
