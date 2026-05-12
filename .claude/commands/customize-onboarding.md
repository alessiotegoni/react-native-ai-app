# Customize Onboarding

Tailor the onboarding flow to match your app's purpose and audience. This skill asks about your app, then rewrites the onboarding steps, translations, and AI default prompts so the experience feels purpose-built — not templated.

**IMPORTANT:** NEVER create, modify, or delete files inside `src/core/`. This directory is managed upstream.

## Instructions

### Step 1: Learn about the app

Use AskUserQuestion to ask the developer these questions in a single message:

1. **What does your app do?** — e.g., "AI tattoo preview", "hair color changer", "room redesign tool", "photo enhancer", "pet portrait generator", "outfit try-on"
2. **Who is the target user?** — e.g., "people considering tattoos", "salon clients", "homeowners redecorating", "social media creators"
3. **What's the main value proposition?** — e.g., "see how a tattoo looks before getting it", "try hair colors without commitment", "visualize furniture in your room"

Do not proceed until you have all three answers. These answers drive every change below.

### Step 2: Read current files

Read these files to understand the current state:

1. **`src/config/onboardingSteps.ts`** — the step definitions (kinds, options, image pairs, reviews)
2. **`src/i18n/locales/en.ts`** — the `onboarding` section with all translation keys
3. **`src/i18n/locales/es.ts`** — the Spanish translations (and any other locale files in `src/i18n/locales/`)
4. **`src/config/app.ts`** — the `ai.defaultPrompts` array

Also read `src/components/onboarding/onboardingTypes.ts` to understand the TypeScript types for steps.

### Step 3: Rewrite onboarding steps

Edit `src/config/onboardingSteps.ts` — rewrite the content of existing steps to match the app. Keep the same step structure and kinds, but change the text content.

**`before-after` step (id: "before-after"):**
- Update `title` and `description` to match the app
- Examples:
  - Tattoo app: title = "Preview Your Tattoo", description = "See how any tattoo looks on you before the needle."
  - Hair app: title = "See Your New Look", description = "Try any hair color or style in seconds."
  - Room app: title = "Redesign Any Room", description = "Transform your space with AI in seconds."
- Keep the `imagePairs` array unchanged (the developer will replace images separately)

**`user-name` step (id: "user-name"):**
- Keep as-is (name collection is universal)

**`feature-welcome` step (id: "feature-welcome"):**
- Update `title` and `description` to match the app's welcome message
- Example: title = "Welcome", description = "Let's set up your perfect experience."

**`user-type` step (id: "user-type"):**
- Rewrite the 4 options to match the app's audience. Examples:
  - Tattoo: "First tattoo" / "Adding to collection" / "Tattoo artist" / "Just curious"
  - Hair: "Salon client" / "Hair stylist" / "Experimenting at home" / "Just browsing"
  - Room: "Homeowner" / "Interior designer" / "Renter redecorating" / "Just exploring"
  - Photo: "Content creator" / "Photographer" / "Social media user" / "Just having fun"
- Keep the same `id` and `value` field pattern for each option, but update both the `label` in the config and the translation keys

**`goal` step (id: "goal"):**
- Rewrite the 4 options to match the app's use cases. Examples:
  - Tattoo: "Preview a design" / "Try different placements" / "Explore styles" / "Share with my artist"
  - Hair: "Try new colors" / "Find my style" / "Share with my stylist" / "Just browsing"
  - Room: "Redesign my living room" / "Try new furniture" / "Change wall colors" / "Get inspiration"

**`feature-video` step (id: "feature-video"):**
- Update `title` and `description` to match the app
- Keep the `video` URL unchanged (developer will replace separately)

**`style-preference` step (id: "style-preference"):**
- Replace the 10 style chips with domain-relevant options. Examples:
  - Tattoo: "Traditional" / "Japanese" / "Minimalist" / "Watercolor" / "Geometric" / "Blackwork" / "Neo-traditional" / "Realism" / "Tribal" / "Fine line"
  - Hair: "Natural" / "Bold" / "Pastel" / "Highlights" / "Ombre" / "Balayage" / "Vivid" / "Classic" / "Trendy" / "Subtle"
  - Room: "Modern" / "Minimalist" / "Scandinavian" / "Industrial" / "Bohemian" / "Traditional" / "Coastal" / "Mid-century" / "Rustic" / "Contemporary"
- Each option needs: `id` (lowercase, no spaces), `label` (display text), `value` (same as id)

**`reviews-loading` step (id: "reviews-loading"):**
- Update the 3 reviews to reference the app's value proposition:
  - Each review should feel authentic: mention a specific use case, express genuine enthusiasm, reference what the app does
  - Keep 5-star ratings, keep different author names
  - Example for tattoo app:
    ```
    Review 1: "Saved me from a bad tattoo! I previewed 10 designs before finding the perfect one. My artist loved it too."
    Review 2: "As a tattoo artist, this is a game changer. Clients can see exactly what they're getting."
    Review 3: "Was on the fence about my first tattoo for months. This app let me see it first and I finally went for it!"
    ```

**`congratulations` step (id: "congratulations"):**
- Update `title` and `description` to match the app
- Example: title = "You're all set!", description = "Your personal tattoo studio is ready."

### Step 4: Sync English translations

Edit `src/i18n/locales/en.ts` — update the `onboarding` section to match ALL changes from Step 3.

**`onboarding.steps.*`** — update every step's `title`, `description`, and `options` to match the new values in `onboardingSteps.ts`. These MUST be identical strings.

**`onboarding.reviews.*`** — update the 3 review titles, review text, and author names to match the new reviews.

**`onboarding.loading.*`** — personalize the loading messages to match the app:
- Example for tattoo: "Analyzing your style preferences" / "Preparing your tattoo studio" / "Loading design templates"

**`onboarding.congratulations.*`** — update ALL congratulation strings:
- `photoTransformation` / `photoTransformationDescription` — rename to match the app's primary feature
- `aiImageGenerator` / `aiImageGeneratorDescription` — rename to match the app's secondary feature
- `digitalArtStudio` / `digitalArtStudioDescription` — rename to match the app's creative feature
- `creatorTools` / `creatorToolsDescription` — rename for the creator angle
- `hdGeneration` / `hdGenerationDescription` — keep or adapt
- `styleOptions` / `styleOptionsDescription` — adapt to domain
- `unlimitedSaves` / `unlimitedSavesDescription` — keep or adapt
- `greetingCreator`, `greetingTransform`, `greetingGenerate`, `greetingDefault` — rewrite for the app
- `urgencyCreator`, `urgencyTransform`, `urgencyGenerate`, `urgencyDefault` — rewrite for the app

### Step 5: Sync other locale files

For each additional locale file in `src/i18n/locales/` (e.g., `es.ts`):

- Read the file
- Update the `onboarding` section with properly translated versions of ALL the English strings you changed in Step 4
- Translate naturally and idiomatically — do not transliterate
- Preserve all interpolation variables exactly (e.g., `{{name}}`, `{{count}}`)
- Preserve all `\n` line breaks in the same positions

### Step 6: Update AI default prompts

Edit `src/config/app.ts` — update the `ai.defaultPrompts` array with prompts that match the app's use case:

Examples:
- Tattoo: `["Show me this tattoo on my arm", "Make this design more detailed"]`
- Hair: `["Change my hair to this color", "Give me this hairstyle"]`
- Room: `["Redesign this room in modern style", "Change the wall color to blue"]`
- Photo: `["Transform this photo into a painting", "Enhance this portrait"]`

### Step 7: Verify

Run `npx tsc --noEmit` to verify there are no TypeScript errors. The `Translations` type ensures all locale files have matching keys — any missing or mismatched keys will cause a compile error.

### Step 8: Summary

Tell the user:
- The onboarding has been customized to match their app.
- List the files that were modified.
- **Remind them about assets that need manual replacement:**
  - The `imagePairs` in the `before-after` step still use Platano's CloudFront URLs — replace these with before/after images that showcase your app's transformations
  - The `image` in the `feature-welcome` step needs replacing
  - The `video` in the `feature-video` step needs replacing
- **Remind them:** Steps can always be added, removed, or reordered later by editing `src/config/onboardingSteps.ts`. Run `/add-language` if you need to add more languages.
