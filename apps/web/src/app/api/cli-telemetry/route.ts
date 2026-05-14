import { NextResponse, type NextRequest } from "next/server";
import { serviceClient } from "@/lib/supabase";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface Body {
  install_id?: string;
  command?: string;
  exit_code?: number;
  cli_version?: string;
  node_version?: string;
  platform?: string;
  hashed_project_id?: string | null;
}

export async function POST(req: NextRequest): Promise<NextResponse> {
  let body: Body;
  try {
    body = (await req.json()) as Body;
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }
  if (!body.install_id || !body.command) {
    return NextResponse.json({ error: "missing_fields" }, { status: 400 });
  }
  let supabase;
  try {
    supabase = serviceClient();
  } catch {
    // No Supabase configured — accept and drop. Telemetry is best-effort.
    return NextResponse.json({ ok: true, sink: "noop" }, { status: 202 });
  }
  await supabase.from("cli_telemetry").insert({
    install_id: body.install_id.slice(0, 64),
    command: body.command.slice(0, 32),
    exit_code: typeof body.exit_code === "number" ? body.exit_code : 0,
    cli_version: body.cli_version?.slice(0, 32) ?? null,
    node_version: body.node_version?.slice(0, 32) ?? null,
    platform: body.platform?.slice(0, 32) ?? null,
    hashed_project_id: body.hashed_project_id?.slice(0, 64) ?? null,
  });
  return NextResponse.json({ ok: true }, { status: 202 });
}
