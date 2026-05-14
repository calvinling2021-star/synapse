// Test what the anon key can see. Reads .env.local in memory.

import fs from "node:fs/promises";

const raw = await fs.readFile(".env.local", "utf8");
function unescape(s) {
  return s.replace(/\\n/g, "").replace(/\\r/g, "").replace(/\\t/g, "").replace(/\\\\/g, "\\");
}
const env = Object.fromEntries(
  raw.split(/\r?\n/).map(l => /^([A-Z0-9_]+)\s*=\s*(.*)$/.exec(l)).filter(Boolean).map(m => {
    let v = m[2].trim();
    const wasDouble = v.startsWith('"') && v.endsWith('"');
    if (wasDouble || (v.startsWith("'") && v.endsWith("'"))) v = v.slice(1,-1);
    if (wasDouble) v = unescape(v);
    return [m[1], v.trim()];
  })
);

let url = (env.NEXT_PUBLIC_SUPABASE_URL ?? "").replace(/\/rest\/v1\/?$/, "").replace(/\/+$/, "");
const anon = env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";
const service = env.SUPABASE_SERVICE_ROLE_KEY ?? "";

async function probe(label, key) {
  const r = await fetch(`${url}/rest/v1/sites?select=slug,name,visible&limit=10`, {
    headers: { apikey: key, authorization: `Bearer ${key}` },
  });
  const body = await r.text();
  console.log(`${label}: HTTP ${r.status} body=${body.slice(0,400)}`);
}
console.log(`target: ${url}`);
await probe("anon   ", anon);
await probe("service", service);

// Also list policies on sites via service role.
const polRes = await fetch(`${url}/rest/v1/rpc/exec_sql`, {
  method: "POST",
  headers: {
    apikey: service,
    authorization: `Bearer ${service}`,
    "content-type": "application/json",
  },
  body: JSON.stringify({ sql: "select policyname, cmd, qual::text from pg_policies where tablename='sites'" }),
}).catch(() => null);
if (polRes) {
  console.log(`policies probe HTTP ${polRes.status}`);
}
