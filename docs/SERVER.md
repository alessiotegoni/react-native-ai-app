# Server

Platano is a full-stack app. The mobile app and the API live in the same codebase — no separate backend to deploy or manage.

Your server code lives in `src/app/api/` and runs on [Expo API Routes](https://docs.expo.dev/router/reference/api-routes/). When you deploy with EAS, these routes are hosted for free alongside your app.

## API Routes


| Route                          | Method | What it does                                               |
| ------------------------------ | ------ | ---------------------------------------------------------- |
| `/api/text-to-image`           | POST   | Generates an image from a text prompt                      |
| `/api/text-and-image-to-image` | POST   | Generates an image from a text prompt + reference image(s) |


Both routes validate the request body using Zod and call the Gemini API with the selected model (`nanobanana` or `nanobanana-pro`).

## Middleware

Before any API request reaches a route, the middleware (`src/app/+middleware.ts`) checks for a valid `API_SECRET` in the `x-api-secret` header. If the secret is missing or wrong, the request gets a `401 Unauthorized` response.

This runs automatically on all POST requests to `/api/*`. You don't need to add auth checks inside each route.

## Environment Variables

Your API routes need these set in `.env.local` for local development and in EAS for production:

```
GEMINI_API_KEY=your-gemini-api-key
API_SECRET=your-random-secret
```

See `.env.local.example` for setup instructions.

## Deploying

API routes only run in production after you deploy with EAS. If you change any file in `src/app/api/` or the middleware, you need to deploy for those changes to go live.

```bash
# Preview (test before going live)
bun deploy:web:preview

# Production
bun deploy:web:prod
```

These commands export the web bundle and deploy it to EAS in one step.

## Local Development

During `npx expo start`, API routes run locally on your dev server. No deployment needed — changes are picked up instantly.

## File Map

```
src/app/
├── +middleware.ts                    ← Auth check (runs before every API request)
└── api/
    ├── text-to-image+api.ts         ← Text → image generation
    └── text-and-image-to-image+api.ts ← Text + image → image generation
```

