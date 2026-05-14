import { ImageResponse } from "next/og";

export const runtime = "nodejs";
export const alt = "Synapse — the GEO growth layer every new product runs before launching.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OG() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          backgroundColor: "#09090b",
          backgroundImage:
            "radial-gradient(60% 50% at 18% 12%, rgba(34,211,238,0.20), transparent 60%), radial-gradient(50% 40% at 92% 12%, rgba(99,102,241,0.18), transparent 60%)",
          color: "#fafafa",
          fontFamily: "system-ui, -apple-system, Segoe UI, Inter, sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <div
            style={{
              width: 16,
              height: 16,
              borderRadius: 999,
              background: "#22d3ee",
              boxShadow: "0 0 28px 8px rgba(34,211,238,0.55)",
            }}
          />
          <div style={{ fontSize: 36, letterSpacing: -0.5, opacity: 0.9 }}>
            Synapse
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div style={{ fontSize: 74, fontWeight: 600, lineHeight: 1.05, letterSpacing: -1 }}>
            The GEO check every vibe coder runs before they launch.
          </div>
          <div style={{ fontSize: 30, color: "#a1a1aa", maxWidth: 900 }}>
            CLI · MCP · 24-rule linter. Free, open, one command away.
          </div>
        </div>
        <div style={{ display: "flex" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 14,
              padding: "18px 26px",
              borderRadius: 14,
              border: "1px solid rgba(255,255,255,0.10)",
              background: "rgba(255,255,255,0.04)",
              fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
            }}
          >
            <span style={{ color: "#22d3ee", fontSize: 28 }}>$</span>
            <span style={{ fontSize: 30 }}>npx synapse-geo check</span>
          </div>
        </div>
      </div>
    ),
    size,
  );
}
