import { apiFetch } from "./api-client";
import type {
  GenerationResponse,
  MultiTurnGenerateInput,
  TextAndImageToImageInput,
  TextToImageInput,
} from "./api-types";

export function textToImage(
  input: TextToImageInput,
  signal?: AbortSignal,
): Promise<GenerationResponse> {
  return apiFetch<GenerationResponse>("/api/text-to-image", {
    body: input,
    signal,
  });
}

export function textAndImageToImage(
  input: TextAndImageToImageInput,
  signal?: AbortSignal,
): Promise<GenerationResponse> {
  return apiFetch<GenerationResponse>("/api/text-and-image-to-image", {
    body: input,
    signal,
  });
}

export function multiTurnGenerate(
  input: MultiTurnGenerateInput,
  signal?: AbortSignal,
): Promise<GenerationResponse> {
  return apiFetch<GenerationResponse>("/api/multi-turn-generate", {
    body: input,
    signal,
  });
}
