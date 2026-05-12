# Customization

Everything starts in **`src/config/app.ts`**. Change values there and the entire app adapts — colors, spacing, radii, onboarding, monetization, everything.

## Quick start

Open `src/config/app.ts` and set your brand:

```ts
theme: {
  brand: {
    primary: "#6200EE",                             // hex or { light, dark }
    onPrimary: "#FFFFFF",
    accent: { light: "#03DAC6", dark: "#018786" },  // per-mode example
    onAccent: "#000000",
  },
  spacing: "default",      // "compact" | "default" | "spacious"
  borderRadius: "large",   // "none" | "small" | "medium" | "large"
  borderWidth: "none",     // "none" | "thin" | "medium" | "thick"
}
```

That's it. Every screen, button, card, and layout picks up these values automatically.

## Colors

### Brand colors

Set four values in `theme.brand`. Each accepts a plain hex string (same in both modes) or a `{ light, dark }` object for per-mode values:

```ts
brand: {
  primary: "#FFC107",                              // same both modes
  onPrimary: { light: "#000000", dark: "#FFFFFF" }, // adapts to theme
  accent: { light: "#FF9800", dark: "#FFB74D" },
  onAccent: "#FFFFFF",
}
```

The `on*` tokens are contrast pairs — use `onPrimary` only on a `primary` background, `onAccent` only on `accent`.

In components, use the `useBrandColors` hook to get resolved values for the current mode:

```tsx
import { useBrandColors } from "@/theme/colors";

function MyButton() {
  const brandColors = useBrandColors();

  return (
    <View style={{ backgroundColor: brandColors.primary }}>
      <Text style={{ color: brandColors.onPrimary }}>Tap me</Text>
    </View>
  );
}
```

Outside components (e.g. inside `getNavigationTheme`), use `getBrandColors(dark)`:

```ts
import { getBrandColors } from "@/theme/colors";

const colors = getBrandColors(true); // dark mode
```

### System colors

By default every system color is `"native"` — iOS uses `UIColor` semantic tokens, Android uses Material 3 dynamic colors. Both adapt to dark mode and wallpaper automatically.

```ts
system: {
  background: "native",
  secondaryBackground: "native",
  text: "native",
  secondaryText: "native",
  separator: "native",
  link: "native",
}
```

Override any slot with a hex value to lock it:

```ts
system: {
  background: "#0A0A0A",  // forced dark bg regardless of system theme
  text: "native",         // still follows system
  // ...
}
```

### Using colors in components

Inside components, use the `useSystemColors` hook. It handles dark/light reactivity and is safe with React Compiler:

```tsx
import { useSystemColors } from "@/theme/colors";

function MyScreen() {
  const systemColors = useSystemColors();

  return (
    <View style={{ backgroundColor: systemColors.background }}>
      <Text style={{ color: systemColors.text }}>Hello</Text>
    </View>
  );
}
```

Outside components (stylesheets, helpers), use `getSystemColor`:

```ts
import { getSystemColor } from "@/theme/colors";

const bg = getSystemColor("background");
```

## Dimensions

Three categories, each with a preset string:

| Category       | Presets                               | Tokens                                      |
| -------------- | ------------------------------------- | ------------------------------------------- |
| `spacing`      | `compact` · `default` · `spacious`    | `NONE` `XXS` `XS` `SM` `MD` `LG` `XL` `XXL` |
| `borderRadius` | `none` · `small` · `medium` · `large` | `NONE` `SM` `MD` `LG` `FULL`                |
| `borderWidth`  | `none` · `thin` · `medium` · `thick`  | `NONE` `THIN` `MEDIUM` `THICK`              |

### Inside components — use context

The `AppSettingsContext` provides resolved tokens that react to user runtime overrides:

```tsx
import { use } from "react";
import { AppSettingsContext } from "@/context/AppSettings";

function MyCard() {
  const { SPACING, BORDER_RADIUS, BORDER_WIDTH } = use(AppSettingsContext);

  return (
    <View
      style={{
        padding: SPACING.MD,
        borderRadius: BORDER_RADIUS.LG,
        borderWidth: BORDER_WIDTH.THIN,
      }}
    />
  );
}
```

### Outside components — static imports

For `StyleSheet.create` or constant definitions, import directly from the theme module. These resolve from `appConfig` defaults and don't respond to runtime overrides:

```ts
import { SPACING, BORDER_RADIUS } from "@/theme/dimensions";

const styles = StyleSheet.create({
  container: { padding: SPACING.MD, borderRadius: BORDER_RADIUS.MD },
});
```

## Runtime overrides

The Settings screen (Android) lets users adjust spacing, border radius, and border width at runtime. These overrides persist to storage and take precedence over `appConfig` defaults.

The override flow:

```
appConfig.theme.* → default on first launch
       ↓
User changes setting → stored in expo-sqlite/kv-store
       ↓
AppSettingsContext → provides resolved tokens to all components
```

Reset all overrides back to `appConfig` defaults with `resetSettings()` from context.

## Adding a new dimension preset

1. Add the preset name to the union type in `src/config/app.types.ts`
2. Add the token values to the preset table in `src/theme/dimensions.ts`
3. The Settings screen picker and context resolution handle it automatically

Example — adding an `"extraLarge"` border radius:

```ts
// src/config/app.types.ts
borderRadius: "none" | "small" | "medium" | "large" | "extraLarge";

// src/theme/dimensions.ts
export const BORDER_RADIUS_PRESETS = {
  // ...existing...
  extraLarge: { NONE: 0, SM: 16, MD: 32, LG: 48, FULL: 9999 },
} as const;
```

## Adding a new system color slot

1. Add the key to `theme.system` in `src/config/app.types.ts`
2. Set its value in `src/config/app.ts` (`"native"` or a hex)
3. Add the native platform defaults in `getNativeDefault` inside `src/theme/colors.ts`
4. The `useSystemColors` hook and `getSystemColor` pick it up automatically

## Generation

### Max images per group

Each generation group holds up to `MAX_IMAGES_PER_GROUP` reference images. This constant controls how many photos a user can select from their library at once and how many reference images are sent to the AI model in a single request.

Change it in `src/context/GenerationContext.tsx`:

```ts
export const MAX_IMAGES_PER_GROUP = 2; // bump to 3, 4, etc.  Nano banana has a limit of 14 images at the time (please confirm on their docs)
```

This single value flows through the entire generation pipeline — the action sheet selection limit, the gallery picker limit, and the session group capacity all derive from it.

### Share extension (receiving images from other apps)

The app registers as a share target so users can send images directly from Photos, Safari, etc. Configuration lives in the `expo-sharing` plugin inside `app.config.ts`:

```ts
[
  "expo-sharing",
  {
    ios: {
      enabled: true,
      appGroupId: "group.dev.cwb.platano", // ← must match your Apple app group
      activationRule: {
        supportsImageWithMaxCount: 4, // max images the share sheet offers
      },
    },
    android: {
      enabled: true,
      singleShareMimeTypes: ["image/*"],
      multipleShareMimeTypes: ["image/*"],
    },
  },
];
```

Key points:

- **`appGroupId`** goes on the plugin's `ios` config, not on the top-level `ExpoConfig.ios`. The plugin uses it to create the entitlement and Info.plist entry for the share extension. If you use EAS Build, the default `group.<bundleId>` value works automatically. For local builds, make sure the app group is registered in your Apple Developer account.
- **`supportsImageWithMaxCount`** controls how many images iOS lets the user select in the share sheet. This is an OS-level cap and is independent of `MAX_IMAGES_PER_GROUP`.
- When the user shares more images than fit in a single generation group, `useSharedContent` (`src/hooks/useSharedContent.ts`) automatically splits them into multiple groups of `MAX_IMAGES_PER_GROUP` each. No images are dropped.

The share flow:

```
OS Share Sheet → +native-intent.ts (redirects to generation screen)
  → useSharedContent() resolves payloads, caches to disk
    → importSharedImages() chunks into groups → session updated
```

### Action sheet features

The action sheet (`src/components/screens/GenerationActionSheetScreen.tsx`) shows a horizontal recent-photos picker and a list of feature rows that pre-fill the prompt. To add or modify features, edit the `FEATURES` array at the top of the file:

```ts
const FEATURES: Feature[] = [
  {
    icon: { ios: "wand.and.stars", android: "wand_stars" },
    title: "Generate from Description",
    description: appConfig.description,
    prompt: `Generate an image: ${appConfig.description}`,
  },
  {
    icon: { ios: "photo.on.rectangle", android: "image" },
    title: "Transform Photo",
    description: "Turn any photo into something new",
    prompt: "Transform this photo into a creative and artistic version",
    requiresImage: true, // picks an image first if none is active
  },
];
```

Each feature has:

| Field           | Required | Purpose                                                          |
| --------------- | -------- | ---------------------------------------------------------------- |
| `icon`          | yes      | SF Symbol name (string) or `{ ios, android }` for cross-platform |
| `title`         | yes      | Row title                                                        |
| `description`   | yes      | Subtitle text                                                    |
| `prompt`        | no       | Pre-fills the prompt and focuses the input on press              |
| `requiresImage` | no       | If `true`, opens the gallery picker before dismissing            |

The recent-photos section also has two local constants you can adjust:

```ts
const RECENT_PHOTOS_LIMIT = 20; // how many thumbnails to load
const IMAGE_SIZE = 80; // thumbnail size in px
```

### Action sheet toolbar

The toolbar buttons (Close, All Photos, Add N photos) are defined in the route file `src/app/(tabs)/(home)/(generation)/action-sheet.tsx`. The "Add photos" button uses the iOS `hidden` prop for smooth show/hide transitions when the selection changes.

## AI Provider

Generation is routed through a pluggable `AIImageProvider` interface. The default provider uses Google Gemini.

### Switching providers

1. Create a new file in `src/core/server/providers/` that implements `AIImageProvider`:

```ts
// src/core/server/providers/my-provider.ts
import type { AIImageProvider } from "../ai-provider";

export const myProvider: AIImageProvider = {
  async generateFromText(prompt, model) {
    // Call your API here
    return { success: true, imageData: base64String };
  },
  async generateFromTextAndImage(prompt, imagesBase64, model) {
    // Call your API here
    return { success: true, imageData: base64String };
  },
};
```

2. Point the registry to your provider:

```ts
// src/core/server/ai.ts
import { myProvider } from "./providers/my-provider";
export const ai: AIImageProvider = myProvider;
```

Both API routes (`/api/text-to-image` and `/api/text-and-image-to-image`) use the registry — no route changes needed.

## Legal screens (Privacy Policy & Terms of Service)

The template ships with in-app Privacy Policy and Terms of Service screens. They pull the app name and contact email directly from `appConfig`, so the only thing you need to change is:

```ts
// src/config/app.ts
name: "YourApp",
contactEmail: "you@example.com",
```

The legal text lives in `src/config/legal.ts`. It's written for a generic AI image generation app and works out of the box, but you can edit it if your app has specific requirements.

The default text assumes **no user authentication** and **no direct payment collection** — subscriptions are handled entirely through the App Store / Play Store. If your app adds accounts or its own payment processing, update the relevant sections in `legal.ts` accordingly.

The screens are accessible from both the paywall footer and the Settings screen, and are registered as modals in the root stack so they work from anywhere in the app.

> **App Store requirement:** Apple and Google both require a publicly accessible Privacy Policy URL. The `links.privacyPolicy` and `links.termsOfService` fields in `appConfig` are where you put those URLs. Deploy the same text from `src/config/legal.ts` to a web page (your landing page works great) and paste the URLs there. The in-app screens and the hosted pages should match.

## File map

```
src/config/app.ts             ← single source of truth, edit this
src/config/app.types.ts       ← type definitions for the config
src/config/legal.ts           ← privacy policy & terms of service text
src/theme/colors.ts           ← color resolution (native ↔ hex), hooks
src/theme/dimensions.ts       ← spacing/radius/width preset tables
src/context/AppSettings.tsx   ← runtime overrides, persistence, context
src/context/GenerationContext.tsx ← generation state, photo selection, MAX_IMAGES_PER_GROUP
src/hooks/useSharedContent.ts    ← resolves incoming share payloads, caches & imports images
src/app/+native-intent.ts       ← routes share-extension URLs to the generation screen
src/core/server/ai-provider.ts    ← AIImageProvider interface
src/core/server/ai.ts             ← provider registry (swap providers here)
src/core/server/providers/gemini.ts ← default Gemini implementation
src/components/screens/LegalScreen.tsx         ← shared legal screen renderer
src/components/screens/GenerationActionSheetScreen.tsx ← action sheet UI, FEATURES array
src/app/(tabs)/(home)/(generation)/action-sheet.tsx    ← action sheet route, toolbar config
src/app/privacy-policy.tsx    ← privacy policy route (modal)
src/app/terms-of-service.tsx  ← terms of service route (modal)
```
