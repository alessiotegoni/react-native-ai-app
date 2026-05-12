import type { Model } from "@/core/api-types";

type HexColor = `#${string}`;
export type BrandColor = HexColor | { light: HexColor; dark: HexColor };

/**
 * Controls Gemini's internal reasoning budget before generating the final image.
 * Higher levels produce better results for complex prompts at the cost of
 * more thinking tokens (billed regardless of `includeThoughts`).
 *
 * @see docs/NANO-BANANA-API-UTILIZATION-REPORT.md § 6 — Thinking Config
 */
export type ThinkingConfig = {
  /** "minimal" for speed, "high" for quality on complex prompts. */
  thinkingLevel: "minimal" | "high";
  /** When false, thought tokens are still billed but not returned in the response. */
  includeThoughts: boolean;
};

export type AppConfig = {
  name: string;
  slug: string;
  bundleId: string;
  description: string;
  contactEmail: string;
  albumName?: string;

  theme: {
    brand: {
      primary: BrandColor;
      onPrimary: BrandColor;
      accent: BrandColor;
      onAccent: BrandColor;
      /** Use Material You dynamic colors for brand tokens on Android (default: true) */
      useAndroidDynamic?: boolean;
    };
    system: Record<
      | "background"
      | "secondaryBackground"
      | "text"
      | "secondaryText"
      | "separator"
      | "link",
      "native" | HexColor
    >;
    spacing: "compact" | "default" | "spacious";
    borderRadius: "none" | "small" | "medium" | "large";
    borderWidth: "none" | "thin" | "medium" | "thick";
  };

  ai: {
    model: Model;
    defaultPrompts: readonly string[];
    /**
     * Enable multi-turn conversation for iterative image editing.
     * When enabled, follow-up prompts preserve context from previous turns
     * (e.g., "add a sunset" after generating an island keeps the original context).
     * Uses Gemini's multi-turn `contents` array under the hood.
     * @default false
     * @see https://ai.google.dev/gemini-api/docs/image-generation#multi-turn-image-editing
     */
    multiTurnChat?: boolean;
    /**
     * Gemini thinking config — controls quality vs. speed tradeoff.
     * @see docs/NANO-BANANA-API-UTILIZATION-REPORT.md § 6
     */
    thinkingConfig?: ThinkingConfig;
  };

  paywall: {
    /** Background image displayed behind the paywall screen */
    backgroundImage: string;
  };

  monetization: {
    revenueCatApiKeyTestStore: { ios: string; android: string };
    revenueCatApiKey: { ios: string; android: string };
    entitlements: readonly string[];
    /**
     * Controls how aggressively the paywall blocks dismissal.
     * - `"hard"` — no dismiss button, no swipe/back gesture; user must subscribe.
     * - `"soft"` — dismiss button hidden for `softPaywallDelaySeconds` (default 3), then appears.
     * - `"dismissible"` — dismiss button shown immediately, no pressure.
     */
    paywallMode: "hard" | "soft" | "dismissible";
    /** Seconds to hide the dismiss button in `"soft"` mode. Defaults to 3. Ignored for other modes. */
    softPaywallDelaySeconds?: number;
    /** Number of free generations before paywall. Set to 0 for hard paywall. */
    freeGenerations: number;
  };

  features: {
    payments: boolean;
  };

  onboarding: {
    enabled: boolean;
  };

  i18n: {
    enabled: boolean;
    defaultLanguage: "device" | (string & {});
    fallbackLanguage: string;
    supportedLanguages: readonly string[];
  };

  links: {
    privacyPolicy: string;
    termsOfService: string;
    support: string;
  };
};
