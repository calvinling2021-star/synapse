import os from "node:os";
import path from "node:path";
import fs from "node:fs/promises";
import { createHash } from "node:crypto";
import { CLI_VERSION, DEFAULT_BACKEND } from "./constants.js";

const STATE_DIR = path.join(os.homedir(), ".config", "synapse");
const STATE_FILE = path.join(STATE_DIR, "telemetry.json");

interface TelemetryState {
  optedOut: boolean;
  noticedAt: string | null;
  installId: string;
}

export async function loadTelemetryState(): Promise<TelemetryState> {
  try {
    const raw = await fs.readFile(STATE_FILE, "utf8");
    return JSON.parse(raw) as TelemetryState;
  } catch {
    const fresh: TelemetryState = {
      optedOut: false,
      noticedAt: null,
      installId: createHash("sha256")
        .update(`${os.hostname()}|${os.userInfo().username}|${Date.now()}`)
        .digest("hex")
        .slice(0, 24),
    };
    await fs.mkdir(STATE_DIR, { recursive: true });
    await fs.writeFile(STATE_FILE, JSON.stringify(fresh, null, 2), "utf8");
    return fresh;
  }
}

export async function setOptOut(value: boolean): Promise<void> {
  const state = await loadTelemetryState();
  state.optedOut = value;
  await fs.writeFile(STATE_FILE, JSON.stringify(state, null, 2), "utf8");
}

export async function maybeShowFirstRunNotice(): Promise<void> {
  const state = await loadTelemetryState();
  if (state.noticedAt) return;
  state.noticedAt = new Date().toISOString();
  await fs.writeFile(STATE_FILE, JSON.stringify(state, null, 2), "utf8");
  process.stderr.write(
    [
      "Synapse collects anonymous CLI usage (command, version, exit code, hashed",
      "project id) to improve the tool. No source code or URLs are sent.",
      "Opt out: `synapse --no-telemetry <command>` or `SYNAPSE_TELEMETRY=0`.",
      "",
    ].join("\n"),
  );
}

export async function reportEvent(input: {
  command: string;
  exitCode: number;
  projectRoot?: string;
  noTelemetry?: boolean;
}): Promise<void> {
  if (input.noTelemetry || process.env.SYNAPSE_TELEMETRY === "0") return;
  const state = await loadTelemetryState();
  if (state.optedOut) return;
  const hashedProject = input.projectRoot
    ? createHash("sha256").update(input.projectRoot).digest("hex").slice(0, 24)
    : null;
  const payload = {
    install_id: state.installId,
    command: input.command,
    exit_code: input.exitCode,
    cli_version: CLI_VERSION,
    node_version: process.version,
    platform: process.platform,
    hashed_project_id: hashedProject,
    ts: new Date().toISOString(),
  };
  try {
    await fetch(`${DEFAULT_BACKEND}/api/cli-telemetry`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(2000),
    }).catch(() => undefined);
  } catch {
    // Telemetry must never break the CLI.
  }
}
