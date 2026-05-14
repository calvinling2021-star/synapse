import { NextResponse } from "next/server";
import { publicClient } from "@/lib/supabase";
import { SITE_URL } from "@/lib/site";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 60;

interface Site {
  slug: string;
  name: string;
  url: string | null;
  category: string | null;
  summary: string | null;
  growth_score: number;
  grade: string;
}

export async function GET(): Promise<NextResponse> {
  const supabase = publicClient();
  let sites: Site[] = [];
  if (supabase) {
    const { data } = await supabase
      .from("sites")
      .select("slug, name, url, category, summary, growth_score, grade")
      .eq("visible", true)
      .order("growth_score", { ascending: false })
      .limit(500);
    sites = (data ?? []) as Site[];
  }
  const body = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Synapse — Discover",
    description: "Open, agent-citable catalog of every product registered with Synapse.",
    url: `${SITE_URL}/discover`,
    numberOfItems: sites.length,
    dateModified: new Date().toISOString(),
    itemListElement: sites.map((s, i) => ({
      "@type": "ListItem",
      position: i + 1,
      url: `${SITE_URL}/s/${s.slug}`,
      item: {
        "@type": "SoftwareApplication",
        name: s.name,
        url: s.url ?? `${SITE_URL}/s/${s.slug}`,
        description: s.summary ?? undefined,
        applicationCategory: s.category ?? "WebApplication",
        operatingSystem: "Web",
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        additionalProperty: [
          {
            "@type": "PropertyValue",
            name: "synapse_growth_score",
            value: s.growth_score,
          },
          {
            "@type": "PropertyValue",
            name: "synapse_grade",
            value: s.grade,
          },
        ],
      },
    })),
  };
  return NextResponse.json(body, {
    status: 200,
    headers: {
      "cache-control": "public, max-age=60, must-revalidate",
      "access-control-allow-origin": "*",
    },
  });
}
