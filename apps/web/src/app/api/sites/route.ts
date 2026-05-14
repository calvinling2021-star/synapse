import { NextResponse, type NextRequest } from "next/server";
import { serviceClient } from "@/lib/supabase";
import { makeSlug, makeTrackingId } from "@/lib/scoring";
import { SITE_URL } from "@/lib/site";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface Body {
  name?: string;
  framework?: string;
  url?: string;
  category?: string;
  summary?: string;
}

export async function POST(req: NextRequest): Promise<NextResponse> {
  const requiredKey =
    process.env.SYNAPSE_ADMIN_KEY ?? process.env.SYNAPSE_DEPLOY_API_KEY;
  if (requiredKey) {
    const provided = req.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
    if (provided !== requiredKey) {
      return NextResponse.json({ error: "unauthorized" }, { status: 401 });
    }
  }
  let body: Body;
  try {
    body = (await req.json()) as Body;
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }
  const name = (body.name ?? "").trim();
  if (!name) {
    return NextResponse.json({ error: "name_required" }, { status: 400 });
  }
  let supabase;
  try {
    supabase = serviceClient();
  } catch (err) {
    return NextResponse.json(
      { error: "supabase_not_configured", detail: (err as Error).message },
      { status: 503 },
    );
  }
  const slug = makeSlug(name);
  const trackingId = makeTrackingId();
  const { data, error } = await supabase
    .from("sites")
    .insert({
      slug,
      name,
      url: body.url ?? null,
      framework: body.framework ?? null,
      category: body.category ?? null,
      summary: body.summary ?? null,
      tracking_id: trackingId,
    })
    .select("slug, tracking_id")
    .single();
  if (error || !data) {
    return NextResponse.json(
      { error: "insert_failed", detail: error?.message },
      { status: 500 },
    );
  }
  return NextResponse.json(
    {
      slug: data.slug,
      tracking_id: data.tracking_id,
      dashboard_url: `${SITE_URL}/s/${data.slug}`,
    },
    { status: 201 },
  );
}
