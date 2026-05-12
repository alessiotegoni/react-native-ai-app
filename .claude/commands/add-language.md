# Add Language

Add a new language to the Platano app's i18n system.

## Instructions

You are adding a new language to the Platano app. Follow these steps carefully.

### Step 1: Gather information

Use the AskUserQuestion tool to ask the user:

1. **Language code** — the ISO 639-1 code (e.g., `fr`, `pt`, `de`, `ja`, `ko`, `zh`, `it`, `ar`, `hi`, `ru`)
2. **Native label** — how the language name appears in its own language (e.g., `Français`, `Português`, `Deutsch`, `日本語`)

Ask both questions in a single message. Do not proceed until you have both answers.

### Step 2: Check for conflicts

Before making any changes:
- Read `src/config/app.ts` and verify the language code is NOT already in the `supportedLanguages` array.
- Check that `src/i18n/locales/{code}.ts` does NOT already exist.
- If the language already exists, tell the user and stop.

### Step 3: Create the locale file

Read `src/i18n/locales/en.ts` to get the latest English translations (this is the source of truth).

Create `src/i18n/locales/{code}.ts` with this exact structure:

```typescript
import type { Translations } from "./en";

const {code}: Translations = {
  // ... all translated keys matching en.ts structure exactly
};

export default {code};
```

**Translation rules:**
- Translate ALL values naturally and idiomatically — do not transliterate.
- Preserve all interpolation variables exactly as they appear (e.g., `{{name}}`, `{{count}}`, `{{slots}}`).
- Preserve all `\n` line breaks in the same positions.
- Keep the same key structure and nesting as `en.ts`.
- The type annotation `Translations` ensures TypeScript will catch any missing or extra keys.
- For right-to-left languages (Arabic, Hebrew, etc.), note this in a comment at the top of the file.

### Step 4: Register the language in i18next

Edit `src/i18n/i18next.ts`:

1. Add an import for the new locale file after the existing imports:
   ```typescript
   import {code} from "./locales/{code}";
   ```

2. Add the locale to the `resources` object:
   ```typescript
   export const resources = { en, es, {code} } as const;
   ```

3. Add the native label to `LANGUAGE_LABELS`:
   ```typescript
   export const LANGUAGE_LABELS: Record<string, string> = {
     en: "English",
     es: "Español",
     {code}: "{nativeLabel}",
   };
   ```

### Step 5: Update supported languages config

Edit `src/config/app.ts` — add the new language code to the `supportedLanguages` array:

```typescript
supportedLanguages: ["en", "es", "{code}"],
```

### Step 6: Verify

Run `npx tsc --noEmit` to verify the new locale file has no TypeScript errors (missing keys, wrong types, etc.). If there are errors, fix them before finishing.

### Step 7: Summary

Tell the user:
- The new language has been added successfully.
- List the 4 files that were created/modified.
- Remind them they can test by going to **Settings > Language** and selecting the new language.
