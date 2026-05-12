# RevenueCat IAP Implementation Plan

## Context
Platano is a template for shipping AI image apps. It needs payments so devs can clone it, configure their RevenueCat keys, and have a working subscription flow. The app has no auth — purchases are tied to App Store/Play Store accounts via RevenueCat anonymous users. The architecture already has placeholders (config, hook, paywall route, feature flag) that we'll fill in.

## Decisions
- **Custom paywall** (not RC remote paywalls) — full control, matches theme system
- **freeGenerations: 0** default, configurable by devs
- **Weekly + Monthly** tiers
- **No MCP** — document RC dashboard setup for devs instead

---

## Step 1: Install dependency
```bash
npx expo install react-native-purchases
```

## Step 2: Update config types + values

**`src/config/app.types.ts`** — Add `freeGenerations: number` to `monetization`

**`src/config/app.ts`** — Add `freeGenerations: 0` to monetization section

## Step 3: Add `freeGenerationCount` to AppSettings

**`src/context/AppSettings.tsx`**
- Add `freeGenerationCount: number` (default 0) to AppSettings type and defaults
- Add `incrementFreeGenerationCount()` method to context

## Step 4: Create RevenueCat context (NEW FILE)

**`src/context/RevenueCatContext.tsx`**

Provider that:
1. Calls `Purchases.configure()` on mount with platform-specific key from `appConfig.monetization.revenueCatApiKey` (only when `features.payments` is true)
2. Fetches offerings, listens for customerInfo updates
3. Exposes:
   - `customerInfo`, `offerings`, `isProUser` (has "pro" entitlement), `isLoading`
   - `purchase(pkg)` — wraps `Purchases.purchasePackage()`, handles user cancellation vs errors
   - `restorePurchases()` — wraps `Purchases.restorePurchases()`
4. Toast + haptic feedback on errors

Entitlement ID: `"pro"` (constant at top of file)

## Step 5: Wire provider into root layout

**`src/app/_layout.tsx`**

Add `<RevenueCatProvider>` after `AppSettingsProvider`, before `GenerationProvider`:
```
QueryClientProvider > AppSettingsProvider > RevenueCatProvider > GestureHandler > ... > GenerationProvider
```

## Step 6: Rewrite `useGenerationLimit`

**`src/hooks/useGenerationLimit.ts`**

Logic:
1. If `!appConfig.features.payments` → always allow (backwards compatible)
2. If `isProUser` → always allow
3. Else: `canGenerate = settings.freeGenerationCount < appConfig.monetization.freeGenerations`
4. `onLimitReached` → `router.push("/(paywall)")`

## Step 7: Increment free generation counter

**`src/context/GenerationContext.tsx`**

After successful generation, if `features.payments && !isProUser`:
- Call `incrementFreeGenerationCount()`
- Consume `isProUser` from RevenueCatContext and `incrementFreeGenerationCount` from AppSettingsContext

## Step 8: Build custom paywall screen

**`src/app/(paywall)/index.tsx`** — Replace placeholder with:

```
┌─────────────────────────────┐
│                    [Maybe Later] │
│                                  │
│     🎨 Hero / App Icon          │
│     "Unlock Full Access"         │
│     "Get unlimited AI gens"      │
│                                  │
│  ✓ Unlimited AI generations      │
│  ✓ HD quality output             │
│  ✓ Priority processing           │
│                                  │
│  ┌──────────┐ ┌──────────┐      │
│  │ Weekly   │ │ Monthly  │      │
│  │ $9.99/wk │ │$19.99/mo │      │
│  └──────────┘ └──────────┘      │
│                                  │
│  [═══ Subscribe ═══]            │
│                                  │
│  Restore Purchases               │
│  Terms · Privacy                 │
│  Auto-renews. Cancel anytime.    │
└─────────────────────────────────┘
```

- Prices come from RC offerings (not config) via `offering.product.priceString`
- Tier IDs from `appConfig.monetization.tiers` map to RC package identifiers
- Themed with `useBrandColors()`, `useSystemColors()`, spacing/radius from AppSettings
- Loading states on purchase/restore
- Success: haptic + toast + router.back()

## Step 9: Add i18n strings

**`src/i18n/locales/en.ts`** and **`src/i18n/locales/es.ts`**

Add paywall namespace keys: title, description, limitReached, feature bullets, subscribe, restore, legal text, auto-renew disclaimer.

## Step 10: Setup documentation (NEW FILE)

**`docs/REVENUECAT.md`**

See [docs/REVENUECAT.md](../REVENUECAT.md) for the full setup guide.

---

## Critical files
| File | Action |
|------|--------|
| `src/config/app.types.ts` | Add freeGenerations to type |
| `src/config/app.ts` | Add freeGenerations: 0 |
| `src/context/AppSettings.tsx` | Add freeGenerationCount + increment |
| `src/context/RevenueCatContext.tsx` | **NEW** — RC SDK init, state, purchase/restore |
| `src/app/_layout.tsx` | Add RevenueCatProvider |
| `src/hooks/useGenerationLimit.ts` | Rewrite with real RC + free count logic |
| `src/context/GenerationContext.tsx` | Increment free count on success |
| `src/app/(paywall)/index.tsx` | Full custom paywall UI |
| `src/i18n/locales/en.ts` | Paywall strings |
| `src/i18n/locales/es.ts` | Paywall strings (Spanish) |
| `docs/REVENUECAT.md` | **NEW** — Setup guide |

## Verification
1. `features.payments: false` → unlimited generations, no RC init (backwards compatible)
2. `features.payments: true, freeGenerations: 0` → paywall shown before first generation
3. `features.payments: true, freeGenerations: 3` → 3 free gens, then paywall
4. Purchase flow → RC purchase → entitlement active → unlimited gens
5. Restore purchases → same result
6. App restart → entitlement persisted via RC SDK
7. Both iOS and Android builds work with dev client
