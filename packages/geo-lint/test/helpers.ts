import os from "node:os";
import path from "node:path";
import fs from "node:fs/promises";
import type {
  ProjectTargetContext,
  UrlTargetContext,
} from "../src/types.js";

export function mockUrlTarget(
  partial: Partial<UrlTargetContext> & { html?: string },
): UrlTargetContext {
  const html = partial.html ?? "<!doctype html><html><body></body></html>";
  return {
    kind: "url",
    url: "https://example.com",
    finalUrl: "https://example.com/",
    status: 200,
    contentType: "text/html",
    html,
    headers: {},
    robotsTxt: { found: false, status: 404, text: "" },
    sitemapXml: { found: false, status: 404, text: "" },
    llmsTxt: { found: false, status: 404, text: "" },
    llmsFullTxt: { found: false, status: 404, text: "" },
    agentAnswer: { found: false, status: 404, text: "" },
    fetchedAt: new Date().toISOString(),
    ...partial,
  };
}

export async function makeProjectFixture(
  files: Record<string, string>,
): Promise<ProjectTargetContext> {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), "synapse-lint-"));
  for (const [rel, body] of Object.entries(files)) {
    const dest = path.join(root, rel);
    await fs.mkdir(path.dirname(dest), { recursive: true });
    await fs.writeFile(dest, body, "utf8");
  }
  const publicDir = path.join(root, "public");
  const hasPublic = await fileExists(publicDir);
  const indexPath = path.join(hasPublic ? publicDir : root, "index.html");
  let staticIndexHtml: string | null = null;
  try {
    staticIndexHtml = await fs.readFile(indexPath, "utf8");
  } catch {
    staticIndexHtml = null;
  }
  return {
    kind: "project",
    root,
    framework: "html",
    buildOutputDir: null,
    publicDir: hasPublic ? publicDir : null,
    files: {},
    staticIndexHtml,
    staticIndexPath: staticIndexHtml ? indexPath : null,
  };
}

async function fileExists(p: string): Promise<boolean> {
  try {
    await fs.access(p);
    return true;
  } catch {
    return false;
  }
}
