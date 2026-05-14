import * as cheerio from "cheerio";

export type Dom = ReturnType<typeof cheerio.load>;

export function loadHtml(html: string): Dom {
  return cheerio.load(html);
}

export function collectJsonLd(html: string): unknown[] {
  const $ = cheerio.load(html);
  const out: unknown[] = [];
  $('script[type="application/ld+json"]').each((_: number, el) => {
    const raw = $(el).contents().text().trim();
    if (!raw) return;
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) out.push(...parsed);
      else out.push(parsed);
    } catch {
      // tolerate invalid blocks; the schema rule reports them separately
    }
  });
  return out;
}

export function collectTypes(blocks: unknown[]): string[] {
  const types: string[] = [];
  const walk = (n: unknown) => {
    if (!n || typeof n !== "object") return;
    const obj = n as Record<string, unknown>;
    const t = obj["@type"];
    if (typeof t === "string") types.push(t);
    else if (Array.isArray(t))
      for (const x of t) if (typeof x === "string") types.push(x);
    for (const v of Object.values(obj)) {
      if (v && typeof v === "object") walk(v);
    }
  };
  for (const b of blocks) walk(b);
  return types;
}

export function hasType(blocks: unknown[], type: string): boolean {
  const lower = type.toLowerCase();
  return collectTypes(blocks).some((t) => t.toLowerCase() === lower);
}

export function findNodesByType(
  blocks: unknown[],
  type: string,
): Record<string, unknown>[] {
  const lower = type.toLowerCase();
  const out: Record<string, unknown>[] = [];
  const walk = (n: unknown) => {
    if (!n || typeof n !== "object") return;
    const obj = n as Record<string, unknown>;
    const t = obj["@type"];
    const matches =
      (typeof t === "string" && t.toLowerCase() === lower) ||
      (Array.isArray(t) &&
        t.some((x) => typeof x === "string" && x.toLowerCase() === lower));
    if (matches) out.push(obj);
    for (const v of Object.values(obj)) {
      if (v && typeof v === "object") walk(v);
    }
  };
  for (const b of blocks) walk(b);
  return out;
}
