"use client";

import { useState } from "react";
import { CopyableCommand } from "@/components/CopyableCommand";

type Tab = "cli" | "mcp" | "web";

const MCP_BLOCKS: Array<{ name: string; body: string }> = [
  {
    name: "Cursor — .cursor/mcp.json",
    body: `{
  "mcpServers": {
    "synapse-geo": {
      "command": "npx",
      "args": ["-y", "@calvin8miles/mcp-server"]
    }
  }
}`,
  },
  {
    name: "Claude Code",
    body: `claude mcp add synapse-geo -- npx -y @calvin8miles/mcp-server`,
  },
  {
    name: "Windsurf — ~/.codeium/windsurf/mcp_config.json",
    body: `{
  "mcpServers": {
    "synapse-geo": { "command": "npx", "args": ["-y", "@calvin8miles/mcp-server"] }
  }
}`,
  },
  {
    name: "Cline / Continue / Zed",
    body: `Add the same { "command": "npx", "args": ["-y", "@calvin8miles/mcp-server"] } block
under each tool's mcpServers / context_servers section.`,
  },
];

export default function InstallPage() {
  const [tab, setTab] = useState<Tab>("cli");
  return (
    <div className="mx-auto max-w-4xl px-6 py-16">
      <h1 className="text-3xl font-semibold tracking-tight text-ink-50">Install</h1>
      <p className="mt-3 text-ink-400">
        Three entry points, one engine. Use the CLI on your machine, install the
        MCP server in your agent, or just register your site from the web.
      </p>

      <div className="mt-8 flex gap-2 border-b border-ink-800" role="tablist">
        {(["cli", "mcp", "web"] as const).map((t) => (
          <button
            key={t}
            role="tab"
            aria-selected={tab === t}
            onClick={() => setTab(t)}
            className={`-mb-px border-b-2 px-4 py-2 text-sm font-medium transition-colors ${
              tab === t
                ? "border-accent text-accent"
                : "border-transparent text-ink-400 hover:text-ink-100"
            }`}
          >
            {t.toUpperCase()}
          </button>
        ))}
      </div>

      {tab === "cli" && <CliTab />}
      {tab === "mcp" && <McpTab />}
      {tab === "web" && <WebTab />}
    </div>
  );
}

function CliTab() {
  return (
    <div className="mt-8 space-y-4">
      <CopyableCommand command="npx @calvin8miles/cli init" />
      <CopyableCommand command="npx @calvin8miles/cli check" />
      <CopyableCommand command="npx @calvin8miles/cli fix" />
      <p className="text-sm text-ink-400">
        Or use the meta-package for the canonical 60-second flow:
      </p>
      <CopyableCommand command="npx synapse-geo init && npx synapse-geo check" />
      <p className="text-sm text-ink-500">
        Verification: <code className="rounded bg-ink-800 px-1.5 py-0.5">synapse --version</code>{" "}
        should print <code className="rounded bg-ink-800 px-1.5 py-0.5">0.1.0</code> or later.
      </p>
    </div>
  );
}

function McpTab() {
  return (
    <div className="mt-8 space-y-6">
      <p className="text-sm text-ink-400">
        Paste the config block below into your agent. The MCP server runs over
        stdio by default — no daemon to start.
      </p>
      {MCP_BLOCKS.map((b) => (
        <div key={b.name} className="rounded-xl border border-ink-800 bg-ink-900/60 p-4">
          <p className="text-xs uppercase tracking-widest text-ink-500">{b.name}</p>
          <pre className="mt-3 overflow-x-auto rounded-lg border border-ink-800 bg-ink-950 p-4 text-xs leading-relaxed text-ink-100">
            <code>{b.body}</code>
          </pre>
        </div>
      ))}
      <div className="rounded-xl border border-accent/40 bg-accent/[0.04] p-4 text-sm">
        <p className="font-medium text-accent">Verify the install</p>
        <p className="mt-1 text-ink-300">
          In a fresh agent chat, type:{" "}
          <em>“Use the synapse-geo MCP to call geo_check on this project.”</em>
        </p>
      </div>
    </div>
  );
}

function WebTab() {
  return (
    <div className="mt-8 space-y-4">
      <p className="text-sm text-ink-400">
        No install required — drop a URL into the leaderboard signup and we'll
        run <code className="rounded bg-ink-800 px-1.5 py-0.5">geo_check</code>{" "}
        for you and publish a public dashboard at{" "}
        <code className="rounded bg-ink-800 px-1.5 py-0.5">/s/your-slug</code>.
      </p>
      <a
        href="/leaderboard"
        className="inline-flex rounded-md bg-accent px-4 py-2 text-sm font-medium text-ink-950 hover:opacity-90"
      >
        Submit a URL on the leaderboard →
      </a>
    </div>
  );
}
