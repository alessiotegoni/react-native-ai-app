import type { AIImageProvider } from "./ai-provider";
import { geminiProvider } from "./providers/gemini";

export const ai: AIImageProvider = geminiProvider;
