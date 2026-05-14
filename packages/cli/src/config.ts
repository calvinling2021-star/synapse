import path from "node:path";
import fs from "node:fs/promises";
import { CONFIG_FILE } from "./constants.js";

export interface SynapseConfig {
  name: string;
  framework: string;
  slug?: string;
  trackingId?: string;
  createdAt: string;
  telemetry: { enabled: boolean };
}

export async function loadConfig(root: string): Promise<SynapseConfig | null> {
  try {
    const raw = await fs.readFile(path.join(root, CONFIG_FILE), "utf8");
    return JSON.parse(raw) as SynapseConfig;
  } catch {
    return null;
  }
}

export async function saveConfig(
  root: string,
  cfg: SynapseConfig,
): Promise<string> {
  const target = path.join(root, CONFIG_FILE);
  await fs.writeFile(target, JSON.stringify(cfg, null, 2) + "\n", "utf8");
  return target;
}
