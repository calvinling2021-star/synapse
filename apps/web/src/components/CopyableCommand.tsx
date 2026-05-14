"use client";
import { useState } from "react";

export function CopyableCommand({
  command,
  label = "Copy",
  className = "",
}: {
  command: string;
  label?: string;
  className?: string;
}) {
  const [copied, setCopied] = useState(false);
  return (
    <div
      className={`group flex items-center justify-between gap-3 rounded-lg border border-ink-800 bg-ink-900 px-4 py-3 font-mono text-sm text-ink-100 shadow-[0_0_0_1px_rgba(34,211,238,0.06)_inset] ${className}`}
    >
      <span aria-hidden className="text-accent">$</span>
      <code className="flex-1 truncate">{command}</code>
      <button
        type="button"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(command);
            setCopied(true);
            setTimeout(() => setCopied(false), 1500);
          } catch {
            // clipboard blocked — fall back to noop
          }
        }}
        className="rounded border border-ink-700 px-2 py-1 text-xs text-ink-400 transition-colors hover:border-accent hover:text-accent"
        aria-label={`Copy command: ${command}`}
      >
        {copied ? "Copied" : label}
      </button>
    </div>
  );
}
