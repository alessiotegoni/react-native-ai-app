import type { Model } from "../api-types";

export type ImageGenerationResult =
  | { success: true; imageData: string; thoughtSignature?: string }
  | { success: false; error: string; retryable: boolean; httpStatus: number };

export interface AIImageProvider {
  generateFromText(
    prompt: string,
    model: Model,
  ): Promise<ImageGenerationResult>;
  generateFromTextAndImage(
    prompt: string,
    imagesBase64: string[],
    model: Model,
  ): Promise<ImageGenerationResult>;
  generateFromContents(
    contents: { role: string; parts: any[] }[],
    model: Model,
  ): Promise<ImageGenerationResult>;
}
