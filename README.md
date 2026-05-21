# @missionsquad/mcp-google-trends

A Mission Squad MCP (Model Context Protocol) server that exposes Google Trends data via the RapidAPI Google Trends Scraper API.

The upstream RapidAPI key is supplied as a **hidden per-user secret** (`apiKey`) through Mission Squad's hidden secret injection. It is never declared in the tool schema, never asked for by the LLM, and never logged.

## Features

- `google_trends_status` — check the upstream API health
- `google_trends_questions` — get trending questions
- `google_trends_trending` — get trending topics

## Mission Squad Configuration

Register the server in `mcp-api` with the following metadata:

```json
{
  "name": "mcp-google-trends",
  "transportType": "stdio",
  "command": "node",
  "args": ["/opt/mcp-google-trends/dist/index.js"],
  "secretNames": ["apiKey"],
  "secretFields": [
    {
      "name": "apiKey",
      "label": "RapidAPI key",
      "description": "Your RapidAPI key for the Google Trends Scraper API. Get one at rapidapi.com.",
      "required": true,
      "inputType": "password"
    }
  ],
  "enabled": true
}
```

Each user then stores their own key through:

```http
POST /mcp/user/servers/mcp-google-trends/secrets
Content-Type: application/json

{
  "username": "user123",
  "secrets": [
    { "name": "apiKey", "value": "your-rapidapi-key" }
  ]
}
```

Mission Squad encrypts the value at rest, scopes it as `mcp-google-trends.apiKey`, and injects it as a hidden argument on every tool call. The server reads it from `context.extraArgs.apiKey` via the resolver in [src/config.ts](src/config.ts).

### Resolution Precedence

1. `context.extraArgs.apiKey` — hidden value injected per call.
2. `GOOGLE_TRENDS_API_KEY` — environment fallback, intended for local standalone use only.
3. If neither is present, the tool call returns a `UserError` explaining that the secret must be configured.

Hidden values **always** override the environment fallback.

## Local Standalone Use

For local development outside Mission Squad:

```bash
# Install dependencies and build
npm install
npm run build

# Configure the env fallback
cp .env.example .env
# then edit .env and set GOOGLE_TRENDS_API_KEY=...

# Run the server (stdio transport)
npm start
```

`npm run dev` starts the server with `tsx watch` for auto-reload.

Get a RapidAPI key at https://rapidapi.com/google-trends-scraper1/api/google-trends-scraper1.

### Notes

- The server starts cleanly **without** any API key configured. The key is only required at tool-call time.
- Do not commit `.env`. The RapidAPI key is a real secret.

## Tools

All tools accept the same optional, LLM-visible parameters. No auth or hidden fields appear in any tool schema.

| Parameter | Type   | Required | Description                          |
| --------- | ------ | -------- | ------------------------------------ |
| language  | string | no       | Language code, e.g. `"en"` (upstream default: `en`) |
| country   | string | no       | Country code, e.g. `"US"` (upstream default: `US`)  |

### `google_trends_status`

Check the status of the Google Trends Scraper API.

### `google_trends_questions`

Get trending questions from Google Trends.

### `google_trends_trending`

Get currently trending topics from Google Trends.

## Development

### Project Structure

```
mcp-google-trends/
├── src/
│   ├── index.ts      # FastMCP server, tool definitions
│   ├── config.ts     # Hidden secret resolver (context.extraArgs → ResolvedRequestConfig)
│   ├── client.ts     # GoogleTrendsClient + createGoogleTrendsClient(extraArgs)
│   └── types.ts      # Response type definitions
├── tests/
│   ├── unit/         # Resolver + schema-safety unit tests
│   ├── integration/  # Live API tests (skipped unless GOOGLE_TRENDS_API_KEY is set)
│   └── helpers/      # Test client that consumes the resolver
├── package.json
├── tsconfig.json
└── .env.example
```

### Testing

```bash
npm test               # all tests; integration suites skip without GOOGLE_TRENDS_API_KEY
npm run test:unit      # unit tests only — no network, no key required
npm run test:integration
```

Unit tests cover:

- hidden `apiKey` overrides the env fallback
- env fallback works when no hidden value is provided
- missing `apiKey` from both sources throws a `UserError`
- wrong type / empty / whitespace-only hidden value throws a `UserError`
- tool schema in `src/index.ts` declares no auth-looking fields
- no top-level `.passthrough()` on the tool schema
- no logging of full `args` or `context.extraArgs` contents

## License

MIT
