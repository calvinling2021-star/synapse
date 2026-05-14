import { describe, it, expect } from "vitest";
import { rule } from "../src/rules/rule_04_software_application_schema.js";
import { mockUrlTarget } from "./helpers.js";

describe("rule_04_software_application_schema", () => {
  it("fails when no SoftwareApplication block exists", async () => {
    const target = mockUrlTarget({
      html: "<!doctype html><html><body><h1>hi</h1></body></html>",
    });
    const r = await rule.check(target);
    expect(r.passed).toBe(false);
  });

  it("passes when a complete SoftwareApplication block exists", async () => {
    const block = {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      name: "Synapse",
      applicationCategory: "DeveloperApplication",
      operatingSystem: "Web",
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    };
    const html = `<!doctype html><html><body><script type="application/ld+json">${JSON.stringify(block)}</script></body></html>`;
    const target = mockUrlTarget({ html });
    const r = await rule.check(target);
    expect(r.passed).toBe(true);
  });

  it("fails when SoftwareApplication exists but lacks offers", async () => {
    const block = {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      name: "X",
      applicationCategory: "Tool",
      operatingSystem: "Web",
    };
    const html = `<script type="application/ld+json">${JSON.stringify(block)}</script>`;
    const target = mockUrlTarget({ html });
    const r = await rule.check(target);
    expect(r.passed).toBe(false);
    expect(r.evidence).toMatch(/offers/);
  });
});
