# Server Fetch Timeout (Expo SDK 55+)

Expo SDK 55 introduced `fetch-nodeshim` as the server-side `fetch` implementation for API routes during local development. This library has a **hardcoded 5-second socket timeout** — any outbound request from an API route that takes longer than 5 seconds to receive the first response byte will fail with:

```
Error: Request timed out
code: ETIMEDOUT
```

This does **not** affect production. Deployed API routes (Cloudflare Workers, Vercel, etc.) use the platform's native `fetch`, which has no such limit.

## Why this matters

AI APIs like Gemini image generation routinely take 8–60+ seconds to respond. Payment providers, database queries, and file uploads can also exceed 5 seconds. Any of these will silently fail in local dev with a misleading "network error."

## Where it lives

The timeout is set in `node_modules/fetch-nodeshim/dist/minifetch.mjs`:

```js
// Line ~449 — hardcoded on every outbound request
const b = {
  ...urlToHttpOptions(p),
  timeout: 5e3, // 5000ms
  method: ...
};

// Lines ~509-515 — fires when no response headers arrive in time
l.on("timeout", () => {
  if (!T) {
    const e = new Error("Request timed out");
    e.code = "ETIMEDOUT";
    destroy(e);
  }
});
```

There is no way to configure this timeout through the standard `fetch` API.

## How Platano fixes it

In `src/core/server/gemini.ts`, outbound requests to the Gemini API use `serverFetch` instead of the global `fetch`. This function uses `node:https` directly in local dev (Node.js) with a 120-second timeout, and falls back to native `fetch` in production (Cloudflare Workers) where the timeout isn't an issue.

```ts
const SERVER_TIMEOUT_MS = 120_000;

async function serverFetch(url, options) {
  let nodeHttps;
  try {
    nodeHttps = await import("node:https");
  } catch {}

  // Production (Cloudflare Workers) — native fetch works fine
  if (!nodeHttps) {
    return fetch(url, { ... });
  }

  // Local dev (Node.js) — bypass fetch-nodeshim's 5s timeout
  const https = nodeHttps;
  return new Promise((resolve, reject) => {
    const req = https.request({ ..., timeout: SERVER_TIMEOUT_MS }, (res) => {
      // collect response and resolve
    });
    req.on("timeout", () => req.destroy(new Error("...")));
    req.on("error", reject);
    req.write(options.body);
    req.end();
  });
}
```

## Applying this in your own Expo app

If you're calling any slow external API from an Expo API route and seeing `ETIMEDOUT` errors in local dev, here's a drop-in `serverFetch` you can add to your server code:

```ts
const SERVER_TIMEOUT_MS = 120_000; // 2 minutes — adjust to your needs

interface ServerFetchResponse {
  ok: boolean;
  status: number;
  statusText: string;
  json(): Promise<any>;
}

async function serverFetch(
  url: string,
  options: { method: string; headers: Record<string, string>; body: string },
): Promise<ServerFetchResponse> {
  // Try to load node:https (available in local dev, not in Cloudflare Workers)
  let nodeHttps: typeof import("node:https") | undefined;
  try {
    nodeHttps = await import("node:https");
  } catch {}

  // If node:https isn't available, we're in production — native fetch is fine
  if (!nodeHttps) {
    return fetch(url, {
      method: options.method,
      headers: options.headers,
      body: options.body,
    }).then((r) => ({
      ok: r.ok,
      status: r.status,
      statusText: r.statusText,
      json: () => r.json(),
    }));
  }

  // Local dev — use node:https with a proper timeout
  const https = nodeHttps;
  return new Promise((resolve, reject) => {
    const parsed = new URL(url);
    const req = https.request(
      {
        hostname: parsed.hostname,
        path: parsed.pathname + parsed.search,
        method: options.method,
        headers: {
          ...options.headers,
          "Content-Length": Buffer.byteLength(options.body).toString(),
        },
        timeout: SERVER_TIMEOUT_MS,
      },
      (res) => {
        const chunks: Buffer[] = [];
        res.on("data", (chunk) => chunks.push(chunk));
        res.on("end", () => {
          const raw = Buffer.concat(chunks).toString("utf-8");
          resolve({
            ok: (res.statusCode ?? 0) >= 200 && (res.statusCode ?? 0) < 300,
            status: res.statusCode ?? 0,
            statusText: res.statusMessage ?? "",
            json: () => Promise.resolve(JSON.parse(raw)),
          });
        });
        res.on("error", reject);
      },
    );

    req.on("timeout", () => {
      req.destroy(
        new Error(`Request timed out after ${SERVER_TIMEOUT_MS}ms`),
      );
    });
    req.on("error", reject);
    req.write(options.body);
    req.end();
  });
}
```

Then replace `fetch(url, options)` with `serverFetch(url, options)` in any API route that calls a slow external service.

### Example: using it in an API route

```ts
// src/app/api/generate+api.ts
import { serverFetch } from "@/core/server/fetch"; // or wherever you put it

export const POST = async (request: Request) => {
  const { prompt } = await request.json();

  const response = await serverFetch(
    "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": process.env.GEMINI_API_KEY!,
      },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
      }),
    },
  );

  const data = await response.json();
  return Response.json(data);
};
```

## Tracking

- **Package**: [`fetch-nodeshim`](https://github.com/kitten/fetch-nodeshim) (used by Expo Router for server-side fetch)
- **Issue**: hardcoded `timeout: 5e3` (5 seconds) on all outbound `http.ClientRequest` calls
- **Affects**: Expo SDK 55+ API routes in local development only
- **Production**: not affected (Cloudflare Workers / Vercel / etc. use native `fetch`)
