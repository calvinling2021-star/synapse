import { NextResponse, type NextRequest } from "next/server";
import { serviceClient } from "@/lib/supabase";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface Body {
  tracking_id?: string;
  event?: "visit" | "activation";
  url?: string;
  agent_hint?: string;
  referrer?: string;
}

export async function POST(req: NextRequest): Promise<NextResponse> {
  let body: Body;
  try {
    body = (await req.json()) as Body;
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }
  if (!body.tracking_id || !body.event) {
    return NextResponse.json({ error: "missing_fields" }, { status: 400 });
  }
  if (!["visit", "activation"].includes(body.event)) {
    return NextResponse.json({ error: "invalid_event" }, { status: 400 });
  }
  let supabase;
  try {
    supabase = serviceClient();
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: (err as Error).message },
      { status: 503 },
    );
  }
  const { data: site } = await supabase
    .from("sites")
    .select("id")
    .eq("tracking_id", body.tracking_id)
    .maybeSingle();
  await supabase.from("events").insert({
    tracking_id: body.tracking_id,
    site_id: site?.id ?? null,
    event: body.event,
    url: body.url?.slice(0, 1000) ?? null,
    agent_hint: body.agent_hint?.slice(0, 32) ?? null,
    referrer: body.referrer?.slice(0, 1000) ?? null,
    user_agent: req.headers.get("user-agent")?.slice(0, 500) ?? null,
  });
  return NextResponse.json(
    { ok: true },
    {
      status: 202,
      headers: { "access-control-allow-origin": "*" },
    },
  );
}

export async function OPTIONS(): Promise<NextResponse> {
  return new NextResponse(null, {
    status: 204,
    headers: {
      "access-control-allow-origin": "*",
      "access-control-allow-methods": "POST, OPTIONS",
      "access-control-allow-headers": "content-type",
      "access-control-max-age": "86400",
    },
  });
}
