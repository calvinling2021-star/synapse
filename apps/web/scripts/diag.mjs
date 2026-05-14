// Diagnostic: prints only lengths + first/last 4 chars (so we can spot a
// truncated or empty value without exposing the secret).

import fs from "node:fs/promises";
const raw = await fs.readFile(".env.local", "utf8");
const env = Object.fromEntries(
  raw.split(/\r?\n/).map(l => /^([A-Z0-9_]+)\s*=\s*(.*)$/.exec(l)).filter(Boolean).map(m => {
    let v = m[2].trim();
    if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) v = v.slice(1,-1);
    return [m[1], v];
  })
);
function fingerprint(k) {
  const v = env[k] ?? "";
  if (!v) return `${k}: <EMPTY OR MISSING>`;
  return `${k}: len=${v.length}  starts="${v.slice(0,8)}"  ends="${v.slice(-4)}"`;
}
for (const k of ["NEXT_PUBLIC_SUPABASE_URL","NEXT_PUBLIC_SUPABASE_ANON_KEY","SUPABASE_SERVICE_ROLE_KEY","SYNAPSE_ADMIN_KEY"]) {
  console.log(fingerprint(k));
}
