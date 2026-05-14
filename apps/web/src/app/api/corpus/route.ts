import { NextResponse, type NextRequest } from "next/server";
import { publicClient } from "@/lib/supabase";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest): Promise<NextResponse> {
  const url = new URL(req.url);
  const limit = clamp(
    Number.parseInt(url.searchParams.get("limit") ?? "20", 10),
    1,
    50,
  );
  const supabase = publicClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "supabase_not_configured" },
      { status: 503 },
    );
  }
  const { data, error } = await supabase
    .from("corpus_tuples")
    .select("intent, product_name, product_url, confidence, created_at")
    .eq("is_public", true)
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({
    count: data?.length ?? 0,
    tuples: data ?? [],
  });
}

function clamp(v: number, lo: number, hi: number): number {
  if (Number.isNaN(v)) return lo;
  return Math.max(lo, Math.min(hi, v));
}
