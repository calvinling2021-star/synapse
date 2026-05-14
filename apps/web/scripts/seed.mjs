// One-shot seeder. Reads .env.local in memory (never prints it), upserts
// the 3 seed sites via Supabase's PostgREST endpoint using the service-role
// key. Robust to .env.local quirks (escape sequences, trailing /rest/v1/).

import fs from "node:fs/promises";

const raw = await fs.readFile(".env.local", "utf8");

function unescape(s) {
  // Handles \n \r \t \\ in double-quoted .env values written by vercel env pull.
  return s
    .replace(/\\n/g, "")   // we don't want embedded newlines in any of our values
    .replace(/\\r/g, "")
    .replace(/\\t/g, "")
    .replace(/\\\\/g, "\\");
}

const env = Object.fromEntries(
  raw
    .split(/\r?\n/)
    .map((line) => /^([A-Z0-9_]+)\s*=\s*(.*)$/.exec(line))
    .filter(Boolean)
    .map((m) => {
      let v = m[2].trim();
      const wasDouble = v.startsWith('"') && v.endsWith('"');
      if (wasDouble || (v.startsWith("'") && v.endsWith("'"))) v = v.slice(1, -1);
      if (wasDouble) v = unescape(v);
      return [m[1], v.trim()];
    }),
);

let url = env.NEXT_PUBLIC_SUPABASE_URL ?? "";
// Strip /rest/v1[/] suffix if accidentally included.
url = url.replace(/\/rest\/v1\/?$/i, "").replace(/\/+$/, "");
const serviceKey = env.SUPABASE_SERVICE_ROLE_KEY ?? "";

if (!url || !serviceKey) {
  console.error("[seed] missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY.");
  process.exit(2);
}
console.log(`[seed] target: ${url}`);
console.log(`[seed] key fingerprint: len=${serviceKey.length} starts="${serviceKey.slice(0, 11)}"`);

const headers = {
  apikey: serviceKey,
  authorization: `Bearer ${serviceKey}`,
  "content-type": "application/json",
};

const seeds = [
  { slug: "synapse",    name: "Synapse",    url: "https://synapse-omega-jade.vercel.app", framework: "next",  tracking_id: "trk_seed_synapse", category: "dev-tools", summary: "The GEO growth layer every new product runs before launching.", growth_score: 92, lint_score: 92, grade: "A" },
  { slug: "promptmark", name: "PromptMark", url: "https://example.invalid/promptmark",    framework: "astro", tracking_id: "trk_seed_pmark",   category: "analytics", summary: "Lightweight analytics for AI-driven referrals.",                  growth_score: 78, lint_score: 80, grade: "B" },
  { slug: "vibedeploy", name: "VibeDeploy", url: "https://example.invalid/vibedeploy",    framework: "next",  tracking_id: "trk_seed_vd",      category: "devops",    summary: "One-command static deploys for solo founders.",                    growth_score: 71, lint_score: 73, grade: "C" },
];

const upsertRes = await fetch(`${url}/rest/v1/sites?on_conflict=slug`, {
  method: "POST",
  headers: { ...headers, Prefer: "resolution=merge-duplicates,return=representation" },
  body: JSON.stringify(seeds),
});
const upsertBody = await upsertRes.text();
if (!upsertRes.ok) {
  console.error(`[seed] upsert HTTP ${upsertRes.status}:`);
  console.error(upsertBody.slice(0, 600));
  process.exit(1);
}
console.log(`[seed] upsert OK (HTTP ${upsertRes.status})`);

const listRes = await fetch(
  `${url}/rest/v1/sites?select=slug,name,growth_score,grade&order=growth_score.desc`,
  { headers },
);
const list = await listRes.json();
console.log(`[seed] sites table now has ${list.length} row(s):`);
for (const r of list) {
  console.log(`        ${String(r.slug).padEnd(12)} ${String(r.name).padEnd(12)} score=${r.growth_score} grade=${r.grade}`);
}
process.exit(0);
