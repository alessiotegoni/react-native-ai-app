# Configure Monetization

Set up RevenueCat payments from scratch, or adjust paywall behavior and generation limits. Walks through the full setup: account creation, entitlement naming, key placement, and testing.

**IMPORTANT:** NEVER create, modify, or delete files inside `src/core/`. This directory is managed upstream.

## Instructions

### Step 1: Read current state

Read the following files:

1. **`src/config/app.ts`** — check the `monetization` section and `features.payments`
2. **`docs/REVENUECAT.md`** — reference for setup steps and configuration
3. **`docs/REVENUECAT_TEST_STORE.md`** — reference for test store sandbox behavior

Note the current values:
- `features.payments` — is it enabled?
- `revenueCatApiKeyTestStore` — is it still the default `"test_FUmxEkimHhXqzNUcQdZzknYltmx"`?
- `revenueCatApiKey` — are production keys configured?
- `entitlements` — what entitlement name is set?
- `freeGenerations` — how many free gens before paywall?
- `paywallMode` — what mode is active?

### Step 2: Determine what the user needs

Use AskUserQuestion to ask:

1. **What would you like to do?**
   - Set up RevenueCat from scratch (I don't have an account yet)
   - Connect my existing RevenueCat project (I have API keys)
   - Adjust paywall settings (free generations, paywall mode)
   - Set up production keys (I'm ready to ship)

Proceed based on their answer.

### Step 3a: New RevenueCat setup (from scratch)

If the user doesn't have a RevenueCat account:

1. Tell them to:
   > **Create your RevenueCat project:**
   > 1. Sign up at [revenuecat.com](https://www.revenuecat.com)
   > 2. Create a new **Project** (e.g., your app name)
   > 3. Create an **Entitlement** — this gates access in the app. Name it to match your `monetization.entitlements` value in `src/config/app.ts`.

   Check what the current entitlement name is (e.g., "Platano Premium" or "MyApp Premium") and tell them to use that exact name in RevenueCat.

   > 4. Create an **Offering** with at least one package (e.g., weekly and/or monthly)
   > 5. Go to **API Keys** and copy your **Test Store API Key** (starts with `test_`)

2. Use AskUserQuestion to ask for their test store API key.

3. Once provided, update `src/config/app.ts`:
   ```typescript
   revenueCatApiKeyTestStore: {
     ios: "test_THEIR_KEY",
     android: "test_THEIR_KEY",
   },
   ```

4. Ensure `features.payments` is `true`:
   ```typescript
   features: {
     payments: true,
   },
   ```

### Step 3b: Connect existing project

If the user already has API keys:

1. Use AskUserQuestion to ask for:
   - Test store API key (starts with `test_`)
   - The entitlement name they created in RevenueCat

2. Update `src/config/app.ts`:
   - Set `revenueCatApiKeyTestStore.ios` and `.android` to their test key
   - Set `monetization.entitlements` to match their RevenueCat entitlement name
   - Set `features.payments: true`

3. **CRITICAL:** Warn them if the entitlement name in `monetization.entitlements` doesn't match what they created in RevenueCat:
   > The entitlement name in the app config MUST exactly match the identifier you created in the RevenueCat dashboard. A mismatch means purchases will succeed but the app won't recognize the user as subscribed.

### Step 3c: Adjust paywall settings

If the user wants to tweak paywall behavior:

Explain the available options and ask which they want to change:

**`freeGenerations`** — number of free AI generations before the paywall appears.
- `0` = paywall appears before the very first generation (current default)
- `3` = user gets 3 free generations, then sees the paywall
- This is tracked locally on the device using SQLite

**`paywallMode`** — how the paywall behaves when shown:
- `"hard"` = user MUST subscribe. No dismiss button. Use this if your app has no value without AI generation.
- `"soft"` = dismiss button appears after a short delay (~2 seconds). Gives the user a chance to read the offering before dismissing. **(current default)**
- `"dismissible"` = dismiss button appears immediately. Least aggressive.

Use AskUserQuestion to ask what values they want, then update `src/config/app.ts` accordingly.

### Step 3d: Production keys

If the user is ready to ship:

1. Tell them:
   > **For production, you need platform-specific API keys:**
   > - **iOS:** An Apple API key from RevenueCat (starts with `appl_`). Requires setting up subscriptions in App Store Connect first.
   > - **Android:** A Google API key from RevenueCat (starts with `goog_`). Requires setting up subscriptions in Google Play Console first.
   >
   > See `docs/REVENUECAT.md` → "Going to Production" for the full checklist.

2. Use AskUserQuestion to ask for their production keys (iOS and Android separately).

3. Update `src/config/app.ts`:
   ```typescript
   revenueCatApiKey: {
     ios: "appl_THEIR_KEY",
     android: "goog_THEIR_KEY",
   },
   ```

4. **WARN:** Tell them:
   > **Never ship with test store keys in production.** In development (`__DEV__`), the app automatically uses `revenueCatApiKeyTestStore`. In production builds, it uses `revenueCatApiKey`. Make sure both are correctly configured before submitting to the stores.

### Step 4: Verify

Run `npx tsc --noEmit` to verify there are no TypeScript errors.

### Step 5: Summary

Tell the user:
- What was configured and the current state of monetization.
- Print a summary:
  ```
  Monetization Configuration
  ──────────────────────────────────
  Payments enabled:    true/false
  Test store key:      configured/default/missing
  Production iOS key:  configured/placeholder
  Production Android:  configured/placeholder
  Entitlement:         "App Name Premium"
  Free generations:    0
  Paywall mode:        soft
  ──────────────────────────────────
  ```
- **Remind them:** To test purchases locally, run `npx expo run:ios` (or Android). The test store provides sandbox products — no real charges.
- **Remind them:** See `docs/REVENUECAT_TEST_STORE.md` for sandbox subscription renewal timing (iOS sandbox renewals happen every few minutes, not weekly/monthly).
