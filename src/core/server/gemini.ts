import {
  DEFAULT_IMAGE_CONFIG,
  DEFAULT_THINKING_CONFIG,
  GEMINI_API_KEY,
  getGeminiEndpoint,
} from "@/config/api";
import { Model } from "../api-types";
import { log } from "./log";

// ============================================================================
// Types
// ============================================================================

export type GeminiErrorStatus =
  | "INVALID_ARGUMENT"
  | "FAILED_PRECONDITION"
  | "UNAUTHENTICATED"
  | "PERMISSION_DENIED"
  | "NOT_FOUND"
  | "RESOURCE_EXHAUSTED"
  | "INTERNAL"
  | "UNKNOWN"
  | "UNAVAILABLE"
  | "DEADLINE_EXCEEDED";

export type GeminiFinishReason =
  | "STOP"
  | "SAFETY"
  | "IMAGE_SAFETY"
  | "RECITATION"
  | "OTHER"
  | "MAX_TOKENS"
  | "BLOCKLIST";

export interface GeminiError {
  httpStatus: number;
  status: GeminiErrorStatus;
  message: string;
  reason?: string;
  isRetryable: boolean;
  retryAfterMs?: number;
}

export type GeminiImageResult =
  | { success: true; imageData: string; thoughtSignature?: string }
  | { success: false; error: GeminiError };

// ============================================================================
// Error Messages
// ============================================================================

const USER_ERROR_MESSAGES: Record<string, string> = {
  SAFETY:
    "This request can't be processed due to safety restrictions. Try rephrasing your prompt.",
  IMAGE_SAFETY:
    "This image can't be processed due to safety restrictions. Try using a different image.",
  RESOURCE_EXHAUSTED:
    "The service is currently busy. Please try again in a moment.",
  INVALID_ARGUMENT:
    "We couldn't process this request. Try adjusting your prompt and try again.",
  PERMISSION_DENIED:
    "You don't have access to this feature right now. Please try again later.",
  NOT_FOUND:
    "Something is misconfigured on our side. Please contact support if this keeps happening.",
  UNAVAILABLE:
    "The service is temporarily unavailable. Please try again shortly.",
  DEADLINE_EXCEEDED:
    "This request took too long to complete. Please try again.",
  DEFAULT: "Something went wrong. Please try again.",
};

// ============================================================================
// Retryable sets
// ============================================================================

const RETRYABLE_HTTP_CODES = new Set([429, 500, 503, 504]);

const RETRYABLE_STATUSES = new Set<GeminiErrorStatus>([
  "RESOURCE_EXHAUSTED",
  "INTERNAL",
  "UNKNOWN",
  "UNAVAILABLE",
  "DEADLINE_EXCEEDED",
]);

// ============================================================================
// Error Parsing
// ============================================================================

function parseGeminiError(
  httpStatus: number,
  data: any,
  attempt: number = 0,
): GeminiError {
  const error = data?.error;
  const status: GeminiErrorStatus = error?.status || "UNKNOWN";
  const message = error?.message || "Unknown error occurred";

  const errorInfo = error?.details?.find(
    (d: any) => d["@type"] === "type.googleapis.com/google.rpc.ErrorInfo",
  );
  const reason = errorInfo?.reason;

  const isRetryable =
    RETRYABLE_HTTP_CODES.has(httpStatus) || RETRYABLE_STATUSES.has(status);
  const retryAfterMs = isRetryable ? Math.pow(2, attempt) * 1000 : undefined;

  return { httpStatus, status, message, reason, isRetryable, retryAfterMs };
}

// ============================================================================
// Response Handling
// ============================================================================

export function handleGeminiResponse(
  response: { ok: boolean; status: number; statusText: string },
  data: any,
  attempt: number = 0,
): GeminiImageResult {
  if (!response.ok) {
    const error = parseGeminiError(response.status, data, attempt);
    log.error("gemini", "API error", {
      httpStatus: error.httpStatus,
      status: error.status,
      message: error.message,
      reason: error.reason,
      attempt,
    });
    return { success: false, error };
  }

  if (data?.promptFeedback?.blockReason) {
    const blockReason = data.promptFeedback.blockReason;
    log.warn("gemini", "Prompt blocked", { blockReason });
    return {
      success: false,
      error: {
        httpStatus: 200,
        status: "INVALID_ARGUMENT",
        message: `Prompt blocked: ${blockReason}`,
        reason: "SAFETY",
        isRetryable: false,
      },
    };
  }

  const candidates = data?.candidates;
  if (!candidates || candidates.length === 0) {
    log.warn("gemini", "Empty candidates");
    return {
      success: false,
      error: {
        httpStatus: 200,
        status: "UNKNOWN",
        message: "No candidates returned from Gemini",
        isRetryable: true,
        retryAfterMs: Math.pow(2, attempt) * 1000,
      },
    };
  }

  const finishReason = candidates[0]?.finishReason as
    | GeminiFinishReason
    | undefined;

  if (finishReason && finishReason !== "STOP") {
    log.warn("gemini", "Generation stopped", { finishReason });

    if (finishReason === "SAFETY" || finishReason === "IMAGE_SAFETY") {
      return {
        success: false,
        error: {
          httpStatus: 200,
          status: "INVALID_ARGUMENT",
          message: `Generation stopped: ${finishReason}`,
          reason: finishReason,
          isRetryable: false,
        },
      };
    }

    return {
      success: false,
      error: {
        httpStatus: 200,
        status: "UNKNOWN",
        message: `Generation stopped: ${finishReason}`,
        reason: finishReason,
        isRetryable: finishReason === "OTHER",
        retryAfterMs:
          finishReason === "OTHER" ? Math.pow(2, attempt) * 1000 : undefined,
      },
    };
  }

  const parts = candidates[0]?.content?.parts;
  const imagePart = parts?.find((part: any) => part.inlineData);
  const imageData = imagePart?.inlineData?.data;

  if (!imageData) {
    log.warn("gemini", "No image data in response");
    return {
      success: false,
      error: {
        httpStatus: 200,
        status: "UNKNOWN",
        message: "No image data found in response",
        isRetryable: true,
        retryAfterMs: Math.pow(2, attempt) * 1000,
      },
    };
  }

  const lastPart = parts?.[parts.length - 1];
  const thoughtSignature: string | undefined =
    imagePart?.thoughtSignature ?? lastPart?.thoughtSignature;

  log.info("gemini", `Image generated (${imageData.length} chars)`);
  return { success: true, imageData, thoughtSignature };
}

// ============================================================================
// Server Fetch (bypasses fetch-nodeshim's 5s timeout in local dev)
// ============================================================================

const SERVER_TIMEOUT_MS = 120_000;

interface ServerFetchResponse {
  ok: boolean;
  status: number;
  statusText: string;
  json(): Promise<any>;
}

/**
 * In local dev, Expo's fetch-nodeshim replaces the global fetch with a 5s
 * hardcoded socket timeout — too short for Gemini image generation.
 * We use node:https directly in Node.js (local dev) to set a proper timeout.
 * In production (Cloudflare Workers), the native fetch works fine.
 */
async function serverFetch(
  url: string,
  options: { method: string; headers: Record<string, string>; body: string },
): Promise<ServerFetchResponse> {
  let nodeHttps: typeof import("node:https") | undefined;
  try {
    nodeHttps = await import("node:https");
  } catch {}

  if (!nodeHttps) {
    return fetch(url, {
      method: options.method,
      headers: options.headers,
      body: options.body,
    }).then((r) => ({
      ok: r.ok,
      status: r.status,
      statusText: r.statusText,
      json: () => r.json(),
    }));
  }

  const https = nodeHttps;
  return new Promise((resolve, reject) => {
    const parsed = new URL(url);
    const req = https.request(
      {
        hostname: parsed.hostname,
        path: parsed.pathname + parsed.search,
        method: options.method,
        headers: {
          ...options.headers,
          "Content-Length": Buffer.byteLength(options.body).toString(),
        },
        timeout: SERVER_TIMEOUT_MS,
      },
      (res) => {
        const chunks: Buffer[] = [];
        res.on("data", (chunk) => chunks.push(chunk));
        res.on("end", () => {
          const raw = Buffer.concat(chunks).toString("utf-8");
          resolve({
            ok: (res.statusCode ?? 0) >= 200 && (res.statusCode ?? 0) < 300,
            status: res.statusCode ?? 0,
            statusText: res.statusMessage ?? "",
            json: () => Promise.resolve(JSON.parse(raw)),
          });
        });
        res.on("error", reject);
      },
    );

    req.on("timeout", () => {
      req.destroy(
        new Error(`Gemini request timed out after ${SERVER_TIMEOUT_MS}ms`),
      );
    });
    req.on("error", reject);
    req.write(options.body);
    req.end();
  });
}

// ============================================================================
// Fetch with Retry
// ============================================================================

const DEFAULT_MAX_RETRIES = 1;

export async function fetchGeminiWithRetry(
  url: string,
  options: { method: string; headers: Record<string, string>; body: string },
  maxRetries: number = DEFAULT_MAX_RETRIES,
): Promise<GeminiImageResult> {
  let lastError: GeminiError | null = null;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      if (attempt > 0) {
        const delayMs = lastError?.retryAfterMs ?? Math.pow(2, attempt) * 1000;
        log.info("gemini", `Retrying in ${delayMs}ms (attempt ${attempt + 1})`);
        await new Promise((resolve) => setTimeout(resolve, delayMs));
      }

      const response = await serverFetch(url, options);

      let data: any;
      try {
        data = await response.json();
      } catch {
        return {
          success: false,
          error: {
            httpStatus: response.status,
            status: "INTERNAL",
            message: "Failed to parse API response",
            isRetryable: true,
            retryAfterMs: Math.pow(2, attempt) * 1000,
          },
        };
      }

      const result = handleGeminiResponse(response, data, attempt);

      if (result.success || !result.error.isRetryable) {
        return result;
      }

      lastError = result.error;
    } catch (networkError) {
      log.error("gemini", "Network error", {
        error:
          networkError instanceof Error
            ? networkError.message
            : String(networkError),
        attempt,
      });

      lastError = {
        httpStatus: 0,
        status: "UNAVAILABLE",
        message:
          networkError instanceof Error
            ? networkError.message
            : "Network error",
        isRetryable: true,
        retryAfterMs: Math.pow(2, attempt) * 1000,
      };
    }
  }

  log.error("gemini", "All retries exhausted");
  return {
    success: false,
    error: lastError ?? {
      httpStatus: 0,
      status: "UNKNOWN",
      message: "All retries exhausted",
      isRetryable: false,
    },
  };
}

// ============================================================================
// Error Response Helper
// ============================================================================

export function createGeminiErrorResponse(error: GeminiError): Response {
  const userMessage =
    USER_ERROR_MESSAGES[error.reason ?? ""] ??
    USER_ERROR_MESSAGES[error.status] ??
    USER_ERROR_MESSAGES.DEFAULT;

  let httpStatus: number;
  switch (error.status) {
    case "INVALID_ARGUMENT":
    case "FAILED_PRECONDITION":
      httpStatus = 400;
      break;
    case "PERMISSION_DENIED":
      httpStatus = 403;
      break;
    case "NOT_FOUND":
      httpStatus = 404;
      break;
    case "RESOURCE_EXHAUSTED":
      httpStatus = 429;
      break;
    case "UNAVAILABLE":
    case "DEADLINE_EXCEEDED":
      httpStatus = 503;
      break;
    default:
      httpStatus = 500;
  }

  return Response.json(
    {
      success: false,
      error: userMessage,
      errorCode: error.reason ?? error.status,
      retryable: error.isRetryable,
    },
    { status: httpStatus },
  );
}

// ============================================================================
// Image Utilities
// ============================================================================

export function extractMimeAndData(input: string): {
  mime_type: string;
  data: string;
} {
  const trimmed = input.trim();

  if (trimmed.startsWith("data:")) {
    const match = /^data:([^;]+);base64,(.*)$/i.exec(trimmed);
    if (match?.[1] && match[2]) {
      return { mime_type: match[1], data: match[2] };
    }
  }

  if (trimmed.startsWith("iVBORw0KGgo"))
    return { mime_type: "image/png", data: trimmed };
  if (trimmed.startsWith("/9j/"))
    return { mime_type: "image/jpeg", data: trimmed };
  if (trimmed.startsWith("UklG"))
    return { mime_type: "image/webp", data: trimmed };

  return { mime_type: "image/jpeg", data: trimmed };
}

export function toGeminiImageParts(
  images: string[],
): { inline_data: { mime_type: string; data: string } }[] {
  return images.map((img) => {
    const { mime_type, data } = extractMimeAndData(img);
    return { inline_data: { mime_type, data } };
  });
}

// ============================================================================
// Request Builders
// ============================================================================

function getModelUrl(model: Model): string {
  return getGeminiEndpoint(model);
}

function geminiHeaders(): Record<string, string> {
  return {
    "Content-Type": "application/json",
    "x-goog-api-key": GEMINI_API_KEY,
  };
}

/**
 * Generate an image from a text prompt.
 */
export function generateFromText(
  prompt: string,
  model: Model,
): Promise<GeminiImageResult> {
  return fetchGeminiWithRetry(getModelUrl(model), {
    method: "POST",
    headers: geminiHeaders(),
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        imageConfig: DEFAULT_IMAGE_CONFIG,
        responseModalities: ["IMAGE"], //  If you ever want interleaved text+image (e.g., "generate an illustrated recipe"), use `["TEXT", "IMAGE"]`.
        ...(DEFAULT_THINKING_CONFIG && {
          thinkingConfig: DEFAULT_THINKING_CONFIG,
        }),
      },
    }),
  });
}

/**
 * Generate an image from a multi-turn conversation (contents array).
 * Used for iterative image editing where follow-up prompts preserve context.
 */
export function generateFromContents(
  contents: { role: string; parts: any[] }[],
  model: Model,
): Promise<GeminiImageResult> {
  return fetchGeminiWithRetry(getModelUrl(model), {
    method: "POST",
    headers: geminiHeaders(),
    body: JSON.stringify({
      contents,
      generationConfig: {
        imageConfig: DEFAULT_IMAGE_CONFIG,
        responseModalities: ["IMAGE"],
        ...(DEFAULT_THINKING_CONFIG && {
          thinkingConfig: DEFAULT_THINKING_CONFIG,
        }),
      },
    }),
  });
}

/**
 * Generate an image from a text prompt + reference image(s).
 */
export function generateFromTextAndImage(
  prompt: string,
  imagesBase64: string[],
  model: Model,
): Promise<GeminiImageResult> {
  const imageParts = toGeminiImageParts(imagesBase64);
  return fetchGeminiWithRetry(getModelUrl(model), {
    method: "POST",
    headers: geminiHeaders(),
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }, ...imageParts] }],
      generationConfig: {
        imageConfig: DEFAULT_IMAGE_CONFIG,
        responseModalities: ["IMAGE"], //  If you ever want interleaved text+image (e.g., "generate an illustrated recipe"), use `["TEXT", "IMAGE"]`.
        ...(DEFAULT_THINKING_CONFIG && {
          thinkingConfig: DEFAULT_THINKING_CONFIG,
        }),
      },
    }),
  });
}
