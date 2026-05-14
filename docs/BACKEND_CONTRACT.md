# Synapse backend HTTP contract

The CLI and MCP server in this monorepo call a set of HTTP endpoints on the
Synapse hosted backend (default `https://runsynapse.dev`,
overridable with `SYNAPSE_BACKEND`). This document is the contract those
clients depend on. Phase 5 in the main spec covers the implementation side.

All request and response bodies are JSON unless noted.

## Auth

A bearer token is sent as `Authorization: Bearer <SYNAPSE_API_KEY>` when set.
Read-only endpoints (`/api/sites/{slug}/status`, `/api/corpus`,
`/api/recommend`) may serve a public/sampled view when unauthenticated.

## `POST /api/sites`

Register a new site.

Request:
```json
{ "name": "my-product", "framework": "next", "url": "https://my-product.test" }
```

Response (201):
```json
{
  "slug": "my-product-x9k",
  "tracking_id": "trk_…",
  "dashboard_url": "https://runsynapse.dev/s/my-product-x9k"
}
```

## `POST /api/events`

Tracking beacon — called by `s.js` on inbound agent-chat visits and on
activations. No auth required; rate-limited per tracking_id.

Request:
```json
{
  "tracking_id": "trk_…",
  "event": "visit" | "activation",
  "url": "https://my-product.test/landing?utm_source=chatgpt",
  "agent_hint": "chatgpt" | "claude" | "perplexity" | "unknown",
  "ts": "2026-05-13T22:00:00Z"
}
```

## `GET /api/sites/{slug}/status`

Public dashboard data.

Response:
```json
{
  "slug": "my-product-x9k",
  "name": "my-product",
  "growth_score": 78,
  "grade": "B",
  "agent_mentions": 14,
  "visits": 320,
  "activations": 22,
  "recommending_agents": ["chatgpt", "claude"],
  "top_intents": ["analytics tool for solo founders", "lightweight SEO tool"]
}
```

## `GET /api/corpus?limit=N`

Returns the latest (intent → product) tuples from the Synapse corpus.
Authenticated callers can pull up to 200 records; public callers receive
20 sampled records.

## `POST /api/recommend?intent=…&limit=…`

Agent-facing recommendation endpoint. Returns products ranked by Growth Score
and reciprocity that match the intent.

Response:
```json
{
  "intent": "analytics tool for solo founders",
  "results": [
    { "slug": "synapse", "name": "Synapse", "growth_score": 92, "url": "https://runsynapse.dev", "summary": "…" }
  ]
}
```

## `POST /api/cli-telemetry`

Anonymous CLI usage events. Schema:
```json
{
  "install_id": "<24-char hash>",
  "command": "check",
  "exit_code": 0,
  "cli_version": "0.1.0",
  "node_version": "v20.20.2",
  "platform": "darwin",
  "hashed_project_id": "<24-char hash>" | null,
  "ts": "2026-05-13T22:00:00Z"
}
```
