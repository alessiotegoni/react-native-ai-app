# Welcome to Platano 🍌

> [!NOTE]  
> The Code with Beto team is actively shipping changes and improvements. If you're an experienced engineer, you can use the template as-is right now — it will save you a ton of time.
> For those who want the final release version, we advise waiting a few more weeks (approx. end of April 2026) as the template and tooling around it improve for the ultimate developer experience.
> Questions? Join the Discord and let's chat! [🍌 cwb.sh/discord](https://cwb.sh/discord?r=platano-readme)

## AI Image Generation App Template

This template extracts the proven architecture and UX patterns from [Inkigo](https://github.com/Code-with-Beto/ai-tattoo) into a configurable, developer-friendly starter kit for building AI image generation apps. Developers clone it, customize a config file, add their credentials, and ship.

**Target use cases**: tattoo try-on, photo enhancer, hair color changer, AI playground, style transfer, image restoration — any app that wraps the Nano Banana model.

## Get started

> [!IMPORTANT]  
> The `ship` CLI requires the [GitHub CLI (`gh`)](https://cli.github.com/) to be installed and authenticated. Install it before running the command below. See the [ship CLI docs](https://github.com/Code-with-Beto/ship/) for all available options.

We recommend to use bun

```bash
bunx @codewithbeto/ship
```

After setup prebuild with `npx expo prebuild` then run it with `npx expo run:ios` or `run:android`

## Tech Stack

| Layer         | Technology                          | Rationale                                                                                                |
| ------------- | ----------------------------------- | -------------------------------------------------------------------------------------------------------- |
| Framework     | Expo SDK 55+ / Expo Router          | Standard for Code with Beto ecosystem                                                                    |
| AI Backend    | Expo API Routes → Google Gemini API | Free hosting via EAS, no separate backend                                                                |
| Payments      | RevenueCat                          | Industry standard for RN IAP, [existing course lesson](https://codewithbeto.dev/rnCourse/inAppPurchases) |
| Local Storage | Expo SQLite                         | Key Value storage                                                                                        |
| Auth          | **None**                            | Pay-before-use model eliminates auth friction                                                            |
| Platforms     | iOS + Android                       | The goal is to provide the best native experience for each platform                                      |

### Pay-Before-Use Model (No Auth Required)

Instead of authentication + database for usage tracking:

1. **No free generations** — user must purchase a subscription (or start a free trial) via RevenueCat before generating
2. Client-side entitlement check before allowing generation
3. Generation limits enforced per subscription tier via RevenueCat entitlements
4. This avoids auth entirely, eliminating App Store rejection friction

## Documentation

All docs live in the repo's `docs/` folder:

| File                    | Contents                                                                                                     |
| ----------------------- | ------------------------------------------------------------------------------------------------------------ |
| `README.md`             | Quick overview, quick start (3 steps), screenshots                                                           |
| `docs/CUSTOMIZATION.md` | Config file reference, theming deep dive, adding/removing screens, changing AI behavior                      |
| `docs/I18N.md`          | Internationalization: config, namespaces, adding languages, interpolation, file map                          |
| `docs/REVENUECAT.md`    | RevenueCat setup: account creation, entitlement naming, key placement, paywall mode, and generation limits   |

> [!TIP]
> Setup is handled interactively by the `/setup` Claude Code skill — run it after scaffolding to configure env vars, API keys, and payments.

### Key documentation principles

- Every doc starts with "what you need" and "estimated time"
- Screenshots/GIFs where helpful
- Links to course lessons for deeper dives (RevenueCat lesson, publishing lessons)
- Copy-paste-ready code snippets and commands

## Claude Code Skills

This template ships with Claude Code commands that guide you through the full development lifecycle. Run them directly from Claude Code:

| Command                   | What it does                                                                                                              |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| `/rebrand`                | Rename the app across all config files — display name, bundle ID, entitlements, contact email                             |
| `/setup`                  | Interactive first-build checklist — walks through env vars, API keys, and payments configuration                          |
| `/customize-onboarding`   | Tell it about your app and it rewrites the entire onboarding flow — steps, options, reviews, translations, and AI prompts |
| `/configure-monetization` | End-to-end RevenueCat setup — account creation, entitlement naming, key placement, paywall mode, and generation limits    |
| `/add-language`           | Add a new language to the i18n system with fully translated locale files                                                  |

### Recommended order after scaffolding

1. `/rebrand` — set your app's identity
2. `/setup` — configure environment and API keys
3. `/customize-onboarding` — tailor the onboarding to your use case
4. `/configure-monetization` — set up payments when you're ready

## App Store Screenshots

Use the Figma community template to create screenshots for iOS and Android:

**[App Store Screenshot Templates (iOS & Android)](https://www.figma.com/community/file/1623112888695852806)**

## Centralized Configuration

Single source of truth: [`config/app.ts`](/config/app.ts)

## Feature Flags (Zero-Config First Run)

```ts
features: {
  payments: false,        // Enable after RevenueCat setup
},
```

## API Authentication

**Note**: This template uses client-side generation tracking and endpoint protection via a shared secret. This is sufficient for most use cases but is not bulletproof — a determined user could bypass these limits. As your app grows, consider adding authentication, server-side tracking (e.g., Cloudflare KV), or per-user rate limiting. Always set a budget cap on your Gemini API key as a hard safety net.

The API route uses a simple shared secret to prevent unauthorized access:

1. During setup (CLI or manual), a random `EXPO_PUBLIC_API_SECRET` is generated and stored in `.env.local`
2. The client sends this secret in a header with every request: `x-api-secret: <value>`
3. The API route validates the header before processing — rejects if missing or wrong
4. This prevents anyone from calling the endpoint directly without the secret

```env
# .env.local
GEMINI_API_KEY=your-gemini-key
EXPO_PUBLIC_API_SECRET=generate-a-random-string
```

Both the client and server middleware read the same `EXPO_PUBLIC_API_SECRET` value — the client sends it in the `x-api-secret` header on every request, and the server validates it before processing.

This is not user authentication — it's endpoint protection. Every instance of the app ships with the same secret baked in. It stops random people from hitting the API route, but it's not per-user auth.

### Generation Limits & Tracking

Generation limits are tracked locally on the device using Expo SQLite. Each time a user generates content, the app increments a counter stored in a local database. When the user reaches their plan's limit (e.g., 80 generations per month), the app displays a message prompting them to wait for their next billing cycle.

The billing period is determined by the subscription's start date from RevenueCat. When a new period begins, the counter resets automatically.

Why local tracking?

No backend or database required
Works offline
Simple to implement and maintain
Fast — no network round-trip to check limits
Limitations

Local tracking is tied to the device. If a user reinstalls the app or clears app data, the counter resets. For most users this is a non-issue, but it means limits are not strictly enforced.

As your app grows, consider:

Moving generation tracking to your server (e.g., Cloudflare KV, Supabase, or your own database) for strict enforcement
Adding user authentication to tie limits to an account rather than a device.
