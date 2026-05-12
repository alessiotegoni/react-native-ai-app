# Setup

Interactive first-build checklist. Reads the current project state and guides through only the steps that still need to be completed. Run this after scaffolding with `@codewithbeto/ship` or after cloning the repo.

**IMPORTANT:** NEVER create, modify, or delete files inside `src/core/`. This directory is managed upstream.

## Instructions

### Step 1: Read current state

Read the following files (do NOT modify anything yet):

1. **`.env.local`** — check if it exists and what values it contains
2. **`.env.local.example`** — reference for required variables
3. **`src/config/app.ts`** — check `APP_NAME`, `bundleId`, `features.payments`, `monetization.revenueCatApiKeyTestStore`, and `monetization.entitlements`

Build a mental checklist of what is done vs. what remains.

### Step 2: Environment variables

**Check `.env.local`:**

- If the file does **not exist**, tell the user you will create it from `.env.local.example`, then copy the example file:
  ```bash
  cp .env.local.example .env.local
  ```

- If the file exists, read it and check each variable:

**`GEMINI_API_KEY`:**
- If missing or still `your-gemini-api-key` → tell the user:
  > You need a Google Gemini API key. Get one for free at https://aistudio.google.com/apikey
  >
  > Once you have it, paste it here.

  Use AskUserQuestion to ask for the key. Once provided, update `.env.local` with the key.

- If already set to a real value → mark as done.

**`EXPO_PUBLIC_API_SECRET`:**
- If missing or still `generate-a-random-string-see-instructions-above` → generate a UUID and set it:
  ```bash
  node -e "console.log(crypto.randomUUID())"
  ```
  Update `.env.local` with the generated UUID.

- If already set to a real value → mark as done.

### Step 3: App identity

Read `src/config/app.ts` and check:

- If `APP_NAME` is still `"Platano"` AND `bundleId` is still `"com.mycompany.platano"`:
  > Your app is still using the default Platano name and bundle ID. Run `/rebrand` to set your app's identity before building.

- If either has been customized → mark as done.

### Step 4: Payments configuration

Read `src/config/app.ts` and check `features.payments`:

**If `features.payments` is `true`:**
- Check `monetization.revenueCatApiKeyTestStore` — if the keys are still the default `"test_FUmxEkimHhXqzNUcQdZzknYltmx"`:
  > Payments are enabled but you're using the default test store key. You have two options:
  >
  > **Option A: Skip payments for now** — Set `features.payments: false` in `src/config/app.ts`. This disables the paywall entirely and gives unlimited generations. Good for initial development.
  >
  > **Option B: Set up your own RevenueCat project** — Follow `docs/REVENUECAT.md` to create a project and get your own test store key, or run `/configure-monetization`.

  Use AskUserQuestion to ask which option they prefer. If they choose Option A, update `features.payments` to `false`.

**If `features.payments` is `false`:**
- Mark as done (payments disabled for development).

### Step 5: Print checklist summary

Print a summary showing the status of each item:

```
Setup Checklist
───────────────────────────────────
[done/todo] .env.local exists
[done/todo] GEMINI_API_KEY configured
[done/todo] EXPO_PUBLIC_API_SECRET configured
[done/todo] App rebranded (not default "Platano")
[done/todo] Payments configured
───────────────────────────────────
```

Use checkmarks for done items and arrows or x marks for items that still need attention.

### Step 6: Next steps

If all items are done, tell the user:

> You're ready to build! Run:
> ```bash
> npx expo prebuild --clean
> npx expo run:ios
> # or
> npx expo run:android
> ```

If any items remain, list what still needs to be done and offer to help with each one.

Also mention:
- Run `/customize-onboarding` to tailor the onboarding flow to your app
- Check `docs/CUSTOMIZATION.md` for theme and UI customization options
