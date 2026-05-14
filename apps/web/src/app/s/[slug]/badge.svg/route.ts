import { NextResponse } from "next/server";
import { publicClient } from "@/lib/supabase";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 120;

export async function GET(
  _req: Request,
  { params }: { params: { slug: string } },
): Promise<NextResponse> {
  const supabase = publicClient();
  let score = 0;
  let grade = "F";
  if (supabase) {
    const { data } = await supabase
      .from("sites")
      .select("growth_score, grade")
      .eq("slug", params.slug)
      .eq("visible", true)
      .maybeSingle();
    if (data) {
      score = data.growth_score;
      grade = data.grade;
    }
  }
  const svg = render(score, grade);
  return new NextResponse(svg, {
    status: 200,
    headers: {
      "content-type": "image/svg+xml",
      "cache-control": "public, max-age=120, must-revalidate",
    },
  });
}

function render(score: number, grade: string): string {
  const labelW = 96;
  const valueW = 60;
  const totalW = labelW + valueW;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${totalW}" height="28" role="img" aria-label="Synapse Growth Score: ${score}, grade ${grade}">
  <linearGradient id="g" x2="0" y2="100%">
    <stop offset="0" stop-color="#22d3ee"/>
    <stop offset="1" stop-color="#6366f1"/>
  </linearGradient>
  <rect width="${totalW}" height="28" rx="6" fill="#09090b"/>
  <rect x="${labelW}" width="${valueW}" height="28" rx="6" fill="url(#g)"/>
  <rect x="${labelW}" width="6" height="28" fill="url(#g)"/>
  <g fill="#fafafa" font-family="ui-sans-serif, system-ui, sans-serif" font-size="12">
    <text x="10" y="18" font-weight="600">synapse</text>
    <text x="${labelW + 10}" y="18" font-weight="700" fill="#0b0d0e">${score}·${grade}</text>
  </g>
</svg>`;
}
