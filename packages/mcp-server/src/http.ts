#!/usr/bin/env node
import { createServer as createHttpServer } from "node:http";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { createServer } from "./server.js";

const PORT = Number.parseInt(process.env.PORT ?? "8787", 10);

async function main(): Promise<void> {
  const mcp = createServer();
  const transport = new StreamableHTTPServerTransport({
    sessionIdGenerator: () => crypto.randomUUID(),
  });
  await mcp.connect(transport);

  const http = createHttpServer((req, res) => {
    if (!req.url) {
      res.statusCode = 400;
      res.end();
      return;
    }
    const url = new URL(req.url, `http://${req.headers.host ?? "localhost"}`);
    if (url.pathname === "/healthz") {
      res.setHeader("content-type", "application/json");
      res.end(JSON.stringify({ ok: true, name: "synapse-geo" }));
      return;
    }
    if (url.pathname !== "/mcp") {
      res.statusCode = 404;
      res.end("Not found. Connect to /mcp.");
      return;
    }
    transport.handleRequest(req, res).catch((err) => {
      console.error("[synapse-mcp-http] transport error:", err);
      if (!res.headersSent) res.statusCode = 500;
      res.end();
    });
  });

  http.listen(PORT, () => {
    console.error(
      `[synapse-mcp-http] listening on http://0.0.0.0:${PORT}/mcp (healthz: /healthz)`,
    );
  });
}

main().catch((err) => {
  console.error(`[synapse-mcp-http] fatal: ${err}`);
  process.exit(1);
});
