# Rebrand

Rename the app and update all identity-related configuration. This complements the `@codewithbeto/ship` CLI — the CLI configures `app.config.ts`, but this command also updates `src/config/app.ts` where the app name appears in UI strings, entitlements, and the photo album name.

**IMPORTANT:** NEVER create, modify, or delete files inside `src/core/`. This directory is managed upstream.

## Instructions

### Step 1: Gather information

Use the AskUserQuestion tool to ask the user:

1. **App display name** — the name shown to users (e.g., "Hair Studio", "Tattoo Preview", "Room Redesign")
2. **Bundle ID** — reverse-domain identifier (e.g., `com.mycompany.hairstudio`)
3. **Contact email** — support email address (e.g., `support@mycompany.com`)

Ask all three questions in a single message. Do not proceed until you have all answers.

### Step 2: Check current state

Read the following files to understand what is already configured:

1. **`src/config/app.ts`** — check the `APP_NAME` constant (line 15), `bundleId`, `contactEmail`, and `monetization.entitlements`
2. **`app.config.ts`** — check `name`, `slug`, `scheme`, `ios.bundleIdentifier`, and `android.package`

Compare the values. If they already match the user's input, tell the user and stop.

### Step 3: Update `src/config/app.ts`

Edit `src/config/app.ts` with the following changes:

1. **`APP_NAME` constant** — replace the value with the new display name:
   ```typescript
   const APP_NAME = "Hair Studio";
   ```

2. **`bundleId`** — replace with the new bundle ID:
   ```typescript
   bundleId: "com.mycompany.hairstudio",
   ```

3. **`contactEmail`** — replace with the new contact email:
   ```typescript
   contactEmail: "support@mycompany.com",
   ```

4. **`monetization.entitlements`** — update the entitlement name to match the new app name:
   ```typescript
   entitlements: ["Hair Studio Premium"],
   ```

**Do NOT change** `slug` or `albumName` — these are automatically derived from `APP_NAME`.

### Step 4: Update `app.config.ts`

Read `app.config.ts` and check if the values still have defaults or were already set by the CLI.

If they need updating, edit `app.config.ts`:

1. **`name`** — set to the new display name:
   ```typescript
   name: "Hair Studio",
   ```

2. **`slug`** — set to the slugified version of the name (lowercase, hyphens, no special chars):
   ```typescript
   slug: "hair-studio",
   ```

3. **`scheme`** — set to the same slug:
   ```typescript
   scheme: "hair-studio",
   ```

4. **`ios.bundleIdentifier`** — set to the new bundle ID:
   ```typescript
   bundleIdentifier: "com.mycompany.hairstudio",
   ```

5. **`android.package`** — set to the new bundle ID:
   ```typescript
   package: "com.mycompany.hairstudio",
   ```

6. **Permission strings** — update any permission messages that reference the old app name or use case. The `$(PRODUCT_NAME)` placeholder automatically resolves to the app name, but the descriptive text may reference a specific use case (e.g., "try on a tattoo"). Update these to match the new app's purpose.

### Step 5: Verify

Run `npx tsc --noEmit` to verify there are no TypeScript errors after the changes.

### Step 6: Summary

Tell the user:
- The app has been rebranded successfully.
- List the 2 files that were modified and what changed in each.
- **Remind them:** If they use RevenueCat, the entitlement name in the RevenueCat dashboard must match the new value in `monetization.entitlements` (e.g., "Hair Studio Premium").
- **Remind them:** If the project was already prebuilt, they should run `npx expo prebuild --clean` to regenerate native projects with the new bundle ID.
