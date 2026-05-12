import type { AIImageProvider, ImageGenerationResult } from "../ai-provider";
import {
  generateFromContents,
  generateFromText,
  generateFromTextAndImage,
} from "../gemini";

function mapResult(
  result:
    | { success: true; imageData: string; thoughtSignature?: string }
    | { success: false; error: any },
): ImageGenerationResult {
  if (result.success)
    return {
      success: true,
      imageData: result.imageData,
      thoughtSignature: result.thoughtSignature,
    };
  return {
    success: false,
    error: result.error.message ?? "Generation failed",
    retryable: result.error.isRetryable ?? false,
    httpStatus: result.error.httpStatus ?? 500,
  };
}

export const geminiProvider: AIImageProvider = {
  async generateFromText(prompt, model) {
    return mapResult(await generateFromText(prompt, model));
  },
  async generateFromTextAndImage(prompt, imagesBase64, model) {
    return mapResult(
      await generateFromTextAndImage(prompt, imagesBase64, model),
    );
  },
  async generateFromContents(contents, model) {
    return mapResult(await generateFromContents(contents, model));
  },
};
