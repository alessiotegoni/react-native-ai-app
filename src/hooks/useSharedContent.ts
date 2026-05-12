import { GenerationContext } from "@/context/GenerationContext";
import { cacheLocalImage } from "@/core/image-cache";
import { useIncomingShare } from "expo-sharing";
import { use, useEffect, useRef } from "react";

/**
 * Resolves images received from the OS share sheet, caches them to the
 * session directory, and imports them into the generation session as
 * chunked groups (respecting the per-group model limit).
 *
 * Call this hook in the route that receives shared content.
 */
export function useSharedContent() {
  const { resolvedSharedPayloads, isResolving, clearSharedPayloads } =
    useIncomingShare();
  const { importSharedImages } = use(GenerationContext);
  const importedRef = useRef(false);

  useEffect(() => {
    if (isResolving || importedRef.current) return;

    const imagePayloads = resolvedSharedPayloads.filter(
      (p) => p.contentType === "image" && p.contentUri,
    );
    if (imagePayloads.length === 0) return;

    const cachedUris = imagePayloads.map((p) =>
      cacheLocalImage(p.contentUri!, "png"),
    );

    importSharedImages(cachedUris);
    clearSharedPayloads();
    importedRef.current = true;
  }, [
    isResolving,
    resolvedSharedPayloads,
    importSharedImages,
    clearSharedPayloads,
  ]);

  return { isResolving };
}
