# core/

This folder contains the business logic, hooks, and utilities that power the template. It is maintained by Code with Beto and designed to be **upgradeable without breaking your app**.

## Do not modify these files

Everything in `core/` is intentionally separated from your screens and components so you can receive updates — bug fixes, new model support, improved logic — without merge conflicts in code you've customized.

When an update is available:

```bash
git fetch platano
git checkout platano/main -- src/core/
```

This replaces `core/` with the latest version. Your screens (`app/`), components (`components/`), config (`config/`), and assets stay untouched.

## What lives here

| File / Folder        | Purpose                                                                                                                             |
| -------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| `api-client.ts`      | Fetch wrapper for Expo API routes. Injects the `x-api-secret` header, handles JSON parsing, and throws typed `ApiError` on failure  |
| `api-types.ts`       | Shared request/response types for all API endpoints (`TextToImageInput`, `GenerationResponse`, etc.)                                |
| `mutations.ts`       | Pre-built mutation functions for each generation endpoint — pass directly to `useMutation`                                           |
| `server/log.ts`      | Server-only logging utility. Prefixed console methods for API routes and middleware                                                  |
| `server/gemini.ts`   | Gemini API client. Fetch with retry, response parsing, error mapping, image utils. Used by both API routes                           |
| `useGeneration.ts`   | Hook that manages the full generation flow: entitlement check, API call, loading/error states, saving the result                    |
| `useSubscription.ts` | RevenueCat integration. Initializes conditionally based on the `payments` feature flag, exposes subscription state and entitlements |
| `useFeatureFlag.ts`  | Reads feature flags from `config/app.ts`                                                                                            |
| `useOnboarding.ts`   | Onboarding completion state (reads/writes `isOnboarded` from AppSettings)                                                           |
| `images.ts`          | Save, load, and delete generated images using expo-file-system                                                                      |
| `save-to-album.ts`   | Save images to a named Photos album (configured via `appConfig.albumName`) and list album assets for in-app galleries               |
| `storage.ts`         | SQLite setup for generation count tracking per billing period                                                                       |

## What lives elsewhere

| Folder                     | What goes there                          | You modify it?       |
| -------------------------- | ---------------------------------------- | -------------------- |
| `app/`                     | Screens and navigation                   | Yes                  |
| `components/`              | UI components                            | Yes                  |
| `config/`                  | Centralized app configuration            | Yes                  |
| `assets/`                  | Images, onboarding media                 | Yes                  |
| `core/`                    | Business logic and hooks                 | No — updated via git |
| `@codewithbeto/*` packages | Reusable libraries (zoom, haptics, etc.) | No — updated via npm |

## How it connects

```
config/app.ts (your settings)
      │
      ▼
   core/ (reads config, provides hooks)
      │
      ▼
  app/ + components/ (your screens consume hooks)
```

Your config drives everything. Core reads it. Your screens use the hooks core provides. This keeps the boundary clean and upgrades safe.
