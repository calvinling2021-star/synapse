import path from "node:path";
import fs from "node:fs/promises";

export async function detectLocalFramework(root: string): Promise<string> {
  const pkgPath = path.join(root, "package.json");
  try {
    const pkg = JSON.parse(await fs.readFile(pkgPath, "utf8")) as {
      dependencies?: Record<string, string>;
      devDependencies?: Record<string, string>;
    };
    const deps = { ...(pkg.dependencies ?? {}), ...(pkg.devDependencies ?? {}) };
    if (deps.next) return "next";
    if (deps.astro) return "astro";
    if (deps["@remix-run/react"] || deps["@remix-run/dev"]) return "remix";
    if (deps["@sveltejs/kit"]) return "sveltekit";
    if (deps.nuxt) return "nuxt";
    if (deps.vite) return "vite";
  } catch {
    // no package.json — treat as a static html project
  }
  try {
    await fs.access(path.join(root, "index.html"));
    return "html";
  } catch {
    return "unknown";
  }
}
