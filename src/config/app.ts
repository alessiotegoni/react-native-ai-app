import type { AppConfig } from "./app.types";

/**
 * Derives a URL-safe slug from a display name.
 * "My Cool App" → "my-cool-app"
 */
export function toSlug(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

const APP_NAME = "Ai App";

export const appConfig = {
  // Identity — only `name` and `bundleId` need to be set manually.
  // `slug` and `albumName` are derived from `name`.
  name: APP_NAME,
  slug: toSlug(APP_NAME),
  bundleId: "dev.codewithbeto.platano",
  description: "AI-powered image generation",
  contactEmail: "hello@example.com",
  albumName: `${APP_NAME} - Generations`,

  // Theme
  theme: {
    // Developer customizes these — hex values, dead simple
    brand: {
      primary: { light: "#4CAF50", dark: "#388E3C" }, // Vibrant green for primary actions
      onPrimary: { light: "#FFFFFF", dark: "#000000" }, // High contrast on primary green
      accent: { light: "#8BC34A", dark: "#689F38" }, // Lighter green accent
      onAccent: { light: "#263238", dark: "#FFFFFF" }, // For text/icons on accent
      useAndroidDynamic: true,
    },
    // Native by default, optional hex override
    system: {
      background: "native",
      secondaryBackground: "native",
      text: "native",
      secondaryText: "native",
      separator: "native",
      link: "native",
    },

    // Pick a preset — the entire app adapts
    spacing: "default",
    borderRadius: "large",
    borderWidth: "none",
  },

  // AI Generation
  ai: {
    model: "nanobanana-pro-2",
    defaultPrompts: ["Transform this photo into...", "Generate a realistic..."],
    multiTurnChat: true, // Enable for conversational image editing (follow-up prompts preserve context)
    // Gemini thinking — controls quality vs. speed.
    // "minimal" = fast, "high" = better composition on complex prompts (costs more thinking tokens).
    // See docs/NANO-BANANA-API-UTILIZATION-REPORT.md § 6 for details.
    thinkingConfig: {
      thinkingLevel: "minimal",
      includeThoughts: false,
    },
  },

  // Paywall
  paywall: {
    backgroundImage:
      "https://d3ynb031qx3d1.cloudfront.net/platano/before-after/avif/avatar-3d-before.avif",
    // "https://d3ynb031qx3d1.cloudfront.net/ai-tattoo/demos/paywall-bg.avif",
  },

  // Monetization
  monetization: {
    // Test store key — create a project at revenuecat.com and paste your test key here.
    // Same key for iOS and Android. See docs/REVENUECAT.md for setup instructions.
    revenueCatApiKeyTestStore: {
      ios: "test_FUmxEkimHhXqzNUcQdZzknYltmx",
      android: "test_FUmxEkimHhXqzNUcQdZzknYltmx",
    },
    // Production keys — required for App Store / Play Store builds.
    // See docs/REVENUECAT.md for how to configure store subscriptions.
    revenueCatApiKey: {
      ios: "appl_...",
      android: "goog_...",
    },
    paywallMode: "soft",
    freeGenerations: 0,
    entitlements: ["Platano Premium"],
  },

  // Feature Flags
  features: {
    payments: false,
  },

  // Onboarding steps are configured in src/config/onboardingSteps.ts
  onboarding: {
    enabled: true,
  },

  // Internationalization — see docs/I18N.md
  i18n: {
    enabled: true,
    defaultLanguage: "device",
    fallbackLanguage: "en",
    supportedLanguages: ["en", "es"],
  },

  // Links
  links: {
    privacyPolicy: "https://...",
    termsOfService: "https://...",
    support: "mailto:...",
  },
} as const satisfies AppConfig;
