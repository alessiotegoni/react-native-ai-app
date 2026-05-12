import { Directory, File, Paths } from "expo-file-system";

export const BLURHASH = "LBDbA}oL00Na~B9u57={XRay-Uj[";

export const SESSION_CACHE_DIR = "generation-session";

// ---------------------------------------------------------------------------
// Base64 helpers
// ---------------------------------------------------------------------------

function base64ToBytes(b64: string): Uint8Array {
  const i = b64.indexOf("base64,");
  const raw = atob(i !== -1 ? b64.slice(i + "base64,".length) : b64);
  return Uint8Array.from(raw, (c) => c.charCodeAt(0));
}

// ---------------------------------------------------------------------------
// Cache directory
// ---------------------------------------------------------------------------

function ensureCacheDirectory(): Directory {
  const cacheDir = new Directory(Paths.cache, SESSION_CACHE_DIR);
  if (!cacheDir.exists) {
    cacheDir.create();
  }
  return cacheDir;
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/**
 * Save a base64 image to disk and return its file URI.
 * Keeps React state lean — store URIs, not base64 blobs.
 */
export async function cacheBase64Image(
  base64: string,
  ext: "png" | "jpg" = "png",
): Promise<string> {
  const cacheDir = ensureCacheDirectory();
  const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${ext}`;
  const file = new File(cacheDir, fileName);
  file.write(base64ToBytes(base64));
  return file.uri;
}

/**
 * Download an image from a URL directly to disk (no base64 intermediate).
 */
export async function cacheImageFromUrl(
  url: string,
  ext?: "png" | "jpg" | "avif",
): Promise<string> {
  const detectedExt =
    ext ??
    (url.match(/\.(png|jpg|jpeg|avif)$/i)?.[1]?.toLowerCase() as
      | "png"
      | "jpg"
      | "avif") ??
    "jpg";
  const cacheDir = ensureCacheDirectory();
  const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${detectedExt}`;
  const destination = new File(cacheDir, fileName);
  const downloaded = await File.downloadFileAsync(url, destination);
  return downloaded.uri;
}

/**
 * Copy a local image file (e.g. from camera temp cache) into the session cache.
 * Faster than base64 round-tripping since it's a direct file copy.
 */
export function cacheLocalImage(sourceUri: string, ext: "png" | "jpg" = "jpg"): string {
  const cacheDir = ensureCacheDirectory();
  const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${ext}`;
  const destination = new File(cacheDir, fileName);
  const source = new File(sourceUri);
  source.copy(destination);
  return destination.uri;
}

/**
 * Read a cached image as a base64 data URL.
 * Useful for passing to APIs that require base64 input.
 */
export async function getCachedImageAsBase64(fileUri: string): Promise<string> {
  const file = new File(fileUri);
  const base64 = await file.base64();
  return `data:image/png;base64,${base64}`;
}

/**
 * Delete a single cached image file.
 */
export async function deleteCachedImage(fileUri: string): Promise<void> {
  try {
    const file = new File(fileUri);
    if (file.exists) {
      file.delete();
    }
  } catch (error) {
    console.error("Error deleting cached image:", error);
  }
}

/**
 * Clear all images cached in the current generation session.
 * Call this when resetting the session (e.g., from reset()).
 */
export async function clearSessionCache(): Promise<void> {
  try {
    const cacheDir = new Directory(Paths.cache, SESSION_CACHE_DIR);
    if (cacheDir.exists) {
      cacheDir.delete();
    }
  } catch (error) {
    console.error("Error clearing session cache:", error);
  }
}
