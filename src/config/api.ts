import { appConfig } from "./app";

/**
 * Server-side API configuration.
 * These values are used in API routes / server functions — NOT on the client.
 */

// Models — friendly aliases → Gemini model IDs
export const MODELS = [
  "nanobanana",
  "nanobanana-pro",
  "nanobanana-pro-2",
] as const;

export const GEMINI_MODEL_IDS: Record<(typeof MODELS)[number], string> = {
  nanobanana: "gemini-2.5-flash-image",
  "nanobanana-pro": "gemini-3-pro-image-preview",
  "nanobanana-pro-2": "gemini-3.1-flash-image-preview", // https://ai.google.dev/gemini-api/docs/pricing#gemini-3.1-flash-image-preview
};

const GEMINI_BASE = "https://generativelanguage.googleapis.com/v1beta/models";

export function getGeminiEndpoint(model: (typeof MODELS)[number]): string {
  return `${GEMINI_BASE}/${GEMINI_MODEL_IDS[model]}:generateContent`;
}

// Keys
export const GEMINI_API_KEY = process.env.GEMINI_API_KEY || "";

// Per-model reference image limits
// https://ai.google.dev/gemini-api/docs/image-generation#text-and-image-to-image
export const MODEL_IMAGE_LIMITS: Record<(typeof MODELS)[number], number> = {
  nanobanana: 3,
  "nanobanana-pro": 14,
  "nanobanana-pro-2": 14,
};

export function getMaxReferenceImages(
  model: (typeof MODELS)[number] = appConfig.ai.model,
): number {
  return MODEL_IMAGE_LIMITS[model];
}

// Default generation config — https://ai.google.dev/api/generate-content#v1beta.GenerationConfig
export const DEFAULT_IMAGE_CONFIG = {
  aspectRatio: "1:1",
  imageSize: "1K",
} as const;

// Thinking config — resolved from appConfig.ai.thinkingConfig
// https://ai.google.dev/gemini-api/docs/thinking — § thinkingConfig
export const DEFAULT_THINKING_CONFIG = appConfig.ai.thinkingConfig
  ? {
      thinkingLevel: appConfig.ai.thinkingConfig.thinkingLevel.toUpperCase(),
      includeThoughts: appConfig.ai.thinkingConfig.includeThoughts,
    }
  : undefined;
