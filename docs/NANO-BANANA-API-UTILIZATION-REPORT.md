# Nano Banana API Utilization Report

> **Background:** This report originated from feedback by **Shai Alon**, Cloud Engineer at Google, who reviewed how the app uses the Gemini image generation API. It has since been updated to reflect the current implementation and serve as a reference for developers extending the template.

---

## Capability Overview

| Capability              | Status           | Notes                                                             |
| ----------------------- | ---------------- | ----------------------------------------------------------------- |
| Text-to-image           | Implemented      | Single-shot via `generateFromText`                                |
| Image+text-to-image     | Implemented      | Via `generateFromTextAndImage`, respects per-model image limits   |
| Multi-turn chat         | Implemented      | Configurable in `appConfig.ai.multiTurnChat`                      |
| Response modalities     | Implemented      | Set to `["IMAGE"]` on all generation requests                     |
| Thinking config         | Implemented      | Configurable in `appConfig.ai.thinkingConfig`                     |
| Thought signatures      | Implemented      | Extracted from responses and circulated in multi-turn             |
| Reference image limits  | Implemented      | Validated per model (3 / 14 / 14)                                 |
| Aspect ratio            | Default 1:1      | Changeable in `DEFAULT_IMAGE_CONFIG` — see § 1                    |
| Resolution              | Default 1K       | Changeable in `DEFAULT_IMAGE_CONFIG` — see § 2                    |
| Google Search grounding | Not included     | Optional — see § 4                                                |
| @google/genai SDK       | Not included     | Template uses direct REST — see § 8                               |
| Batch API               | Not included     | Out of scope for interactive use — see § 9                        |

---

## 1. Aspect Ratio

The template defaults to `1:1` via `DEFAULT_IMAGE_CONFIG` in `src/config/api.ts`. The Gemini 3.1 Flash model supports 14 aspect ratios, so you can change the default or expose a picker in the UI.

Useful presets to consider:

| Preset    | Ratio | Use Case                    |
| --------- | ----- | --------------------------- |
| Square    | 1:1   | Profile pics, icons         |
| Portrait  | 9:16  | Phone wallpapers, Stories   |
| Landscape | 16:9  | Desktop wallpapers, banners |
| Photo     | 3:2   | Standard photography        |
| Tall      | 4:5   | Instagram posts             |

You can also omit `aspectRatio` entirely to let the model decide based on the prompt.

---

## 2. Resolution

The template defaults to `1K` via `DEFAULT_IMAGE_CONFIG`. Available options depend on the model:

| Model                        | Supported Resolutions       |
| ---------------------------- | --------------------------- |
| nanobanana (2.5 Flash)       | 1K only                     |
| nanobanana-pro (3 Pro)       | 1K, 2K, 4K                  |
| nanobanana-pro-2 (3.1 Flash) | 512, 1K, 2K, 4K             |

`1K` offers the best quality/speed/cost tradeoff. `2K` provides a noticeable bump for detailed images. The `512` option on `nanobanana-pro-2` is useful for fast previews — generate a quick draft, then re-render at higher resolution for the final output.

> Resolution values must use uppercase K (`1K`, `2K`, `4K`). Lowercase will be rejected by the API.

---

## 3. Response Modalities

All generation requests set `responseModalities: ["IMAGE"]` in `generationConfig`. This ensures the model returns only image data (no text tokens), which reduces latency and cost.

If you need interleaved text and image output (e.g., "generate an illustrated recipe with descriptions"), change this to `["TEXT", "IMAGE"]` in the request builders inside `src/core/server/gemini.ts`.

---

## 4. Google Search Grounding

Not included in the template. This is an optional capability that lets the model query Google Search (and, on `nanobanana-pro-2`, Google Image Search) before generating. It enables prompts like:

- "Create an infographic of today's weather in Tokyo"
- "Design a magazine cover about the latest AI news"

To enable it, add `tools: [{ "google_search": {} }]` to the request body. For image search support on `nanobanana-pro-2`:

```json
{
  "tools": [
    {
      "google_search": {
        "searchTypes": {
          "webSearch": {},
          "imageSearch": {}
        }
      }
    }
  ]
}
```

Whether this makes sense depends on your app's use case. Learn more: https://ai.google.dev/gemini-api/docs/image-generation#image-search

---

## 5. Multi-Turn Chat

Implemented and configurable via `appConfig.ai.multiTurnChat` in `src/config/app.ts`.

When enabled, users can iteratively refine a generated image through follow-up prompts ("make the sky more blue", "add a sunset", "change to landscape"). The conversation history is sent as a `contents` array, preserving context across turns.

The API route lives at `src/app/api/multi-turn-generate+api.ts` and calls `generateFromContents` on the server. The Zod schema validates the contents array structure, including support for `thought_signature` fields on image parts.

---

## 6. Thinking Config

Configurable in `src/config/app.ts` under `appConfig.ai.thinkingConfig`:

```ts
thinkingConfig: {
  thinkingLevel: "minimal",   // "minimal" | "high"
  includeThoughts: false,
}
```

- **minimal** — Fast generation, good for most prompts. This is the default for `nanobanana-pro-2`.
- **high** — The model reasons more deeply about composition, potentially generating interim "thought images" before the final output. Better for complex prompts (infographics, text-heavy images, multi-element scenes).

Set `includeThoughts: false` unless you want to display the model's reasoning. Note that thinking tokens are billed regardless of this flag.

Learn more: https://ai.google.dev/gemini-api/docs/image-generation#thinking-levels

---

## 7. Thought Signatures

Implemented. When the model returns an image, it may include a `thought_signature` field on image parts and the last text part. The template extracts this in `handleGeminiResponse` and returns it to the client.

For multi-turn conversations, thought signatures must be circulated back in subsequent turns. The multi-turn API route and its Zod schema already support this — `thought_signature` is accepted as an optional field on image content parts.

If you adopt the `@google/genai` SDK in the future, its chat feature handles signature circulation automatically.

---

## 8. SDK Migration — @google/genai

The template uses direct REST calls to the Gemini API. This keeps the setup simple and avoids an extra dependency, which is a deliberate choice for a template that developers will customize.

The `@google/genai` SDK offers benefits if your project grows in complexity:

- Automatic timeout management and retry logic
- Built-in streaming support
- Thought signature circulation in chat mode
- Type-safe request/response objects
- Cleaner multi-turn chat via `ai.chats.create()`

The current REST approach works well with Expo API routes. If you migrate, verify SDK compatibility with your deployment target (Node.js, Cloudflare Workers, etc.).

---

## 9. Reference Image Limits

Validated per model in `src/config/api.ts` via `MODEL_IMAGE_LIMITS`:

| Model                        | Object images (high fidelity) | Character images (consistency) | Total |
| ---------------------------- | ----------------------------- | ------------------------------ | ----- |
| nanobanana (2.5 Flash)       | Up to 3                       | —                              | 3     |
| nanobanana-pro (3 Pro)       | Up to 6                       | Up to 5                        | 14    |
| nanobanana-pro-2 (3.1 Flash) | Up to 10                      | Up to 4                        | 14    |

The `getMaxReferenceImages()` helper returns the correct limit for the active model. You can use this to validate uploads on the client or surface it in the UI (e.g., "Add up to 14 reference images").

---

## 10. Batch API

Out of scope for the template. The Batch API is designed for bulk generation with higher rate limits in exchange for up to 24-hour turnaround. It could be useful for features like "generate this logo in 5 color schemes" but isn't relevant for interactive, real-time generation.
