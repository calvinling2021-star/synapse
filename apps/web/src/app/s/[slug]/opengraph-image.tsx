import { ImageResponse } from "next/og";
import { publicClient } from "@/lib/supabase";

export const runtime = "nodejs";
export const alt = "Synapse Growth Score";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OG({ params }: { params: { slug: string } }) {
  const supabase = publicClient();
  let name = params.slug;
  let score = 0;
  let grade = "F";
  let summary = "Growth Score";
  if (supabase) {
    const { data } = await supabase
      .from("sites")
      .select("name, growth_score, grade, summary")
      .eq("slug", params.slug)
      .eq("visible", true)
      .maybeSingle();
    if (data) {
      name = data.name;
      score = data.growth_score;
      grade = data.grade;
      summary = data.summary ?? "Growth Score";
    }
  }
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 64,
          backgroundColor: "#09090b",
          backgroundImage:
            "radial-gradient(60% 50% at 20% 10%, rgba(34,211,238,0.18), transparent 60%), radial-gradient(50% 40% at 90% 10%, rgba(99,102,241,0.18), transparent 60%)",
          color: "#fafafa",
          fontFamily: "system-ui, -apple-system, Segoe UI, Inter, sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div
            style={{
              width: 14,
              height: 14,
              borderRadius: 999,
              background: "#22d3ee",
              boxShadow: "0 0 24px 6px rgba(34,211,238,0.5)",
            }}
          />
          <div style={{ fontSize: 28, letterSpacing: -0.5, opacity: 0.85 }}>
            Synapse
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <div style={{ fontSize: 64, fontWeight: 600, lineHeight: 1.05 }}>
            {name}
          </div>
          <div style={{ fontSize: 28, color: "#a1a1aa" }}>{summary}</div>
        </div>
        <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "baseline", gap: 16 }}>
            <div style={{ fontSize: 132, fontWeight: 700, color: "#22d3ee" }}>
              {score}
            </div>
            <div style={{ fontSize: 36, color: "#a1a1aa" }}>/ 100</div>
          </div>
          <div
            style={{
              padding: "12px 20px",
              borderRadius: 16,
              border: "2px solid rgba(34,211,238,0.6)",
              fontSize: 64,
              fontWeight: 700,
              color: "#67e8f9",
            }}
          >
            {grade}
          </div>
        </div>
      </div>
    ),
    size,
  );
}
