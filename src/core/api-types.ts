import { MODELS } from "@/config/api";

export type Model = (typeof MODELS)[number];

export type TextToImageInput = {
  prompt: string;
  model: Model;
};

export type TextAndImageToImageInput = {
  prompt: string;
  images_base64: string[];
  model: Model;
};

export type GenerationResponse = {
  imageData: string;
  thoughtSignature?: string;
};

// Multi-turn chat types (Gemini contents format)
export type ContentPart =
  | { text: string }
  | {
      inline_data: { mime_type: string; data: string };
      thought_signature?: string;
    };

export type ConversationTurn = {
  role: "user" | "model";
  parts: ContentPart[];
};

export type MultiTurnGenerateInput = {
  contents: ConversationTurn[];
  model: Model;
};
