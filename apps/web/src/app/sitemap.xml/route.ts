import { NextResponse } from "next/server";
import { SITE_URL } from "@/lib/site";
import { publicClient } from "@/lib/supabase";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 600;

const STATIC_PATHS = [
  "/",
  "/install",
  "/guide",
  "/methodology",
  "/leaderboard",
  "/discover",
  "/corpus",
  "/llms.txt",
  "/llms-full.txt",
];

export async function GET(): Promise<NextResponse> {
  const slugs = await loadSlugs();
  const now = new Date().toISOString();
  const urls = [
    ...STATIC_PATHS.map((p) => urlNode(`${SITE_URL}${p}`, now, "weekly")),
    ...slugs.map((s) => urlNode(`${SITE_URL}/s/${s}`, now, "daily")),
  ];
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join("\n")}
</urlset>`;
  return new NextResponse(body, {
    status: 200,
    headers: {
      "content-type": "application/xml; charset=utf-8",
      "cache-control": "public, max-age=600, must-revalidate",
    },
  });
}

async function loadSlugs(): Promise<string[]> {
  const supabase = publicClient();
  if (!supabase) return [];
  const { data } = await supabase
    .from("sites")
    .select("slug")
    .eq("visible", true)
    .limit(5000);
  return (data ?? []).map((r) => r.slug);
}

function urlNode(loc: string, lastmod: string, freq: string): string {
  return `  <url>
    <loc>${escapeXml(loc)}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>${freq}</changefreq>
  </url>`;
}

function escapeXml(s: string): string {
  return s.replace(/[<>&'"]/g, (c) => {
    switch (c) {
      case "<": return "&lt;";
      case ">": return "&gt;";
      case "&": return "&amp;";
      case "'": return "&apos;";
      case '"': return "&quot;";
      default: return c;
    }
  });
}
