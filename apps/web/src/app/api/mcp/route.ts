import { WebStandardStreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js";
import { createSynapseServer } from "@/mcp/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

// Stateless mode — each request creates its own transport + server. Avoids the
// need for sticky sessions on serverless infra. (Stateful sessions would require
// a shared store; stateless is the right fit for Vercel functions.)
async function handle(req: Request): Promise<Response> {
  const transport = new WebStandardStreamableHTTPServerTransport({
    sessionIdGenerator: undefined, // stateless
    enableJsonResponse: true,
  });
  const server = createSynapseServer();
  await server.connect(transport);
  try {
    return await transport.handleRequest(req);
  } finally {
    // Best-effort cleanup. Transport may already be closed by handleRequest.
    try {
      await server.close();
    } catch {
      /* ignore */
    }
  }
}

export const POST = handle;
export const GET = handle;
export const DELETE = handle;

export async function OPTIONS(): Promise<Response> {
  return new Response(null, {
    status: 204,
    headers: {
      "access-control-allow-origin": "*",
      "access-control-allow-methods": "GET, POST, DELETE, OPTIONS",
      "access-control-allow-headers": "content-type, mcp-session-id, mcp-protocol-version",
      "access-control-max-age": "86400",
    },
  });
}
