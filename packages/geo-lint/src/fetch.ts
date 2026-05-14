export const USER_AGENT =
  "synapse-geo-lint/0.1 (+https://runsynapse.dev)";

const DEFAULT_TIMEOUT_MS = 12_000;
const MAX_BYTES = 3_500_000;

export interface FetchedResource {
  url: string;
  finalUrl: string;
  status: number;
  contentType: string;
  text: string;
  headers: Record<string, string>;
}

export async function fetchText(
  url: string,
  opts: { timeoutMs?: number; accept?: string } = {},
): Promise<FetchedResource> {
  const parsed = new URL(url);
  if (!/^https?:$/.test(parsed.protocol)) {
    throw new Error(`Only http(s) URLs are supported: ${url}`);
  }
  const controller = new AbortController();
  const timer = setTimeout(
    () => controller.abort(),
    opts.timeoutMs ?? DEFAULT_TIMEOUT_MS,
  );
  try {
    const res = await fetch(parsed.toString(), {
      method: "GET",
      redirect: "follow",
      signal: controller.signal,
      headers: {
        "user-agent": USER_AGENT,
        accept:
          opts.accept ??
          "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
      },
    });
    const headers: Record<string, string> = {};
    res.headers.forEach((v, k) => {
      headers[k.toLowerCase()] = v;
    });
    const reader = res.body?.getReader();
    let received = 0;
    const chunks: Uint8Array[] = [];
    if (reader) {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        if (value) {
          received += value.byteLength;
          chunks.push(value);
          if (received > MAX_BYTES) {
            controller.abort();
            break;
          }
        }
      }
    }
    const buf = Buffer.concat(chunks.map((c) => Buffer.from(c)));
    return {
      url,
      finalUrl: res.url,
      status: res.status,
      contentType: res.headers.get("content-type") ?? "",
      text: buf.toString("utf8"),
      headers,
    };
  } finally {
    clearTimeout(timer);
  }
}

export async function tryFetchText(
  url: string,
): Promise<{ found: boolean; status: number | null; text: string }> {
  try {
    const res = await fetchText(url);
    if (res.status >= 200 && res.status < 300) {
      return { found: true, status: res.status, text: res.text };
    }
    return { found: false, status: res.status, text: "" };
  } catch {
    return { found: false, status: null, text: "" };
  }
}

export function joinUrl(base: string, path: string): string {
  return new URL(path, base).toString();
}
