import fs from "node:fs/promises";
import path from "node:path";
import type { Framework } from "./types.js";

export async function detectFramework(root: string): Promise<Framework> {
  const pkgPath = path.join(root, "package.json");
  let pkg: { dependencies?: Record<string, string>; devDependencies?: Record<string, string> } = {};
  try {
    const raw = await fs.readFile(pkgPath, "utf8");
    pkg = JSON.parse(raw);
  } catch {
    // No package.json — likely a plain HTML project.
    if (await pathExists(path.join(root, "index.html"))) return "html";
    return "unknown";
  }
  const deps = { ...(pkg.dependencies ?? {}), ...(pkg.devDependencies ?? {}) };
  if (deps["next"]) return "next";
  if (deps["astro"]) return "astro";
  if (deps["@remix-run/react"] || deps["@remix-run/dev"]) return "remix";
  if (deps["@sveltejs/kit"]) return "sveltekit";
  if (deps["nuxt"] || deps["nuxt3"]) return "nuxt";
  if (deps["vite"]) return "vite";
  if (await pathExists(path.join(root, "index.html"))) return "html";
  return "unknown";
}

export async function pickBuildOutputDir(
  root: string,
  framework: Framework,
): Promise<string | null> {
  const candidates: Record<Framework, string[]> = {
    next: ["out", ".next/static"],
    astro: ["dist"],
    vite: ["dist"],
    remix: ["build/client", "public"],
    sveltekit: [".svelte-kit/output/client", "build"],
    nuxt: [".output/public", "dist"],
    html: ["public", "."],
    unknown: ["dist", "build", "out", "public"],
  };
  for (const rel of candidates[framework]) {
    const p = path.join(root, rel);
    if (await pathExists(p)) return p;
  }
  return null;
}

export async function pickPublicDir(root: string): Promise<string | null> {
  for (const rel of ["public", "static"]) {
    const p = path.join(root, rel);
    if (await pathExists(p)) return p;
  }
  return null;
}

export async function pathExists(p: string): Promise<boolean> {
  try {
    await fs.access(p);
    return true;
  } catch {
    return false;
  }
}

export async function readFileSafe(p: string): Promise<string | null> {
  try {
    return await fs.readFile(p, "utf8");
  } catch {
    return null;
  }
}
