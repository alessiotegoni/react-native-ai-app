/**
 * GenerationContext — central orchestrator for AI image generation.
 *
 * Provides a single, clean API for any screen that needs to:
 *   - Submit a text prompt (text-to-image)
 *   - Submit a prompt + reference images (image-to-image)
 *   - Browse and navigate generated results
 *   - Pick images from the gallery
 *   - Save or share a generated image
 *
 * Extension points:
 *   - Permissions / monetization → src/hooks/useGenerationLimit.ts
 *   - AI model selection        → appConfig.ai.model in src/config/app.ts
 *   - Post-generation side effects (analytics, etc.) → onGenerationSuccess below
 */

import type { InputControlsHandle } from "@/components/generation/InputControls.types";
import { getMaxReferenceImages } from "@/config/api";
import { appConfig } from "@/config/app";
import { AppSettingsContext } from "@/context/AppSettings";
import { RevenueCatContext } from "@/context/RevenueCatContext";
import type { ConversationTurn } from "@/core/api-types";
import {
  SESSION_CACHE_DIR,
  cacheBase64Image,
  clearSessionCache,
  deleteCachedImage,
  getCachedImageAsBase64,
} from "@/core/image-cache";
import {
  multiTurnGenerate,
  textAndImageToImage,
  textToImage,
} from "@/core/mutations";
import { saveToAlbum } from "@/core/save-to-album";
import { useGenerationLimit } from "@/hooks/useGenerationLimit";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Directory, File as FSFile, Paths } from "expo-file-system";
import * as Haptics from "expo-haptics";
import * as ImagePicker from "expo-image-picker";
import * as MediaLibrary from "expo-media-library";
import Storage from "expo-sqlite/kv-store";
import * as StoreReview from "expo-store-review";
import { t } from "i18next";
import * as React from "react";
import { Alert, Keyboard, Linking, Share } from "react-native";
import { toast } from "sonner-native";
export const MAX_IMAGES_PER_GROUP = getMaxReferenceImages();
const MAX_CONVERSATION_TURNS = 10;

// ---------------------------------------------------------------------------
// Multi-turn conversation helpers
// ---------------------------------------------------------------------------

type ConversationEntry = {
  role: "user" | "model";
  prompt?: string;
  imageUris?: string[];
  thoughtSignature?: string;
};

/**
 * Hydrates conversation history (stored as file URIs) into Gemini's
 * multi-turn `contents` format with base64 image data.
 */
async function buildMultiTurnContents(
  turns: ConversationEntry[],
  currentPrompt: string,
  currentImageUris: string[] = [],
): Promise<ConversationTurn[]> {
  const contents: ConversationTurn[] = [];

  for (const turn of turns) {
    const parts: ConversationTurn["parts"] = [];
    if (turn.prompt) parts.push({ text: turn.prompt });
    if (turn.imageUris) {
      for (const uri of turn.imageUris) {
        const dataUrl = await getCachedImageAsBase64(uri);
        const rawBase64 = dataUrl.replace(/^data:[^;]+;base64,/, "");
        parts.push({
          inline_data: { mime_type: "image/png", data: rawBase64 },
          ...(turn.thoughtSignature && {
            thought_signature: turn.thoughtSignature,
          }),
        });
      }
    }
    contents.push({ role: turn.role, parts });
  }

  // Add current user turn (prompt + any attached images)
  const currentParts: ConversationTurn["parts"] = [{ text: currentPrompt }];
  for (const uri of currentImageUris) {
    const dataUrl = await getCachedImageAsBase64(uri);
    const rawBase64 = dataUrl.replace(/^data:[^;]+;base64,/, "");
    currentParts.push({
      inline_data: { mime_type: "image/png", data: rawBase64 },
    });
  }
  contents.push({ role: "user", parts: currentParts });

  // Prune if exceeding limit: keep first user+model pair, drop oldest middle turns
  if (contents.length > MAX_CONVERSATION_TURNS) {
    return [
      contents[0],
      contents[1],
      ...contents.slice(-(MAX_CONVERSATION_TURNS - 2)),
    ];
  }

  return contents;
}

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface SelectedPhoto {
  asset: MediaLibrary.Asset;
  order: number;
}

type SessionState = {
  generations: string[][];
  activeIndex: number | undefined;
};

type SessionAction =
  | { type: "ADD_GENERATION"; uris: string[] }
  | { type: "ADD_TO_ACTIVE"; uris: string[]; activeIndex: number }
  | { type: "EDIT_IMAGE"; fileUri: string }
  | { type: "REMOVE_FROM_GROUP"; uri: string; activeIndex: number }
  | { type: "DELETE_GENERATION"; index: number }
  | { type: "SET_ACTIVE_INDEX"; index: number | undefined }
  | { type: "IMPORT_GROUPS"; groups: string[][] }
  | { type: "RESET" };

export interface GenerationContextValue {
  // Prompt
  prompt: string;
  setPrompt: (text: string) => void;

  // Flat generation status — no mutation proxy objects exposed
  isPending: boolean;
  isError: boolean;
  isSuccess: boolean;
  error: Error | null;

  // Permission (backed by useGenerationLimit)
  canGenerate: boolean;

  // Session: 2D array of disk-cached file URI groups
  // Each element is one "generation group" (1–2 images).
  // Image-to-image uses the URIs in the active group as reference images.
  sessionGenerations: string[][];
  activeGenerationIndex: number | undefined;
  setActiveGenerationIndex: React.Dispatch<
    React.SetStateAction<number | undefined>
  >;
  activeGenerationUris: string[]; // derived from index + sessionGenerations
  availableSlotsInActiveGroup: number; // 0, 1, or 2

  // Actions
  generate: () => Promise<void>;
  cancel: () => void;
  reset: () => void;

  // Image management
  pickImageFromGallery: (options?: {
    selectionLimit?: number;
  }) => Promise<boolean>;
  addImagesToSession: (imageUris: string[]) => void;
  importSharedImages: (imageUris: string[]) => void;
  editImage: (fileUri: string) => void;
  removeImageFromActiveGroup: (uri: string) => void;
  deleteGeneration: (index: number) => Promise<void>;

  // Post-generation
  saveImage: (fileUri: string) => Promise<void>;
  shareImage: (fileUri: string) => Promise<void>;

  // Recent photo selection (action sheet)
  recentPhotoSelection: SelectedPhoto[];
  toggleRecentPhoto: (asset: MediaLibrary.Asset) => void;
  clearRecentPhotoSelection: () => void;
  commitRecentPhotos: () => Promise<void>;

  // Keyboard / input control from anywhere in the tree
  inputControlsRef: React.RefObject<InputControlsHandle | null>;
  focusInput: () => void;
  blurInput: () => void;
}

// ---------------------------------------------------------------------------
// Context
// ---------------------------------------------------------------------------

export const GenerationContext = React.createContext<GenerationContextValue>({
  prompt: "",
  setPrompt: () => {},
  isPending: false,
  isError: false,
  isSuccess: false,
  error: null,
  canGenerate: true,
  sessionGenerations: [],
  activeGenerationIndex: undefined,
  setActiveGenerationIndex: () => {},
  activeGenerationUris: [],
  availableSlotsInActiveGroup: 2,
  generate: () => Promise.resolve(),
  cancel: () => {},
  reset: () => {},
  pickImageFromGallery: () => Promise.resolve(false),
  addImagesToSession: () => {},
  importSharedImages: () => {},
  editImage: () => {},
  removeImageFromActiveGroup: () => {},
  deleteGeneration: () => Promise.resolve(),
  saveImage: () => Promise.resolve(),
  shareImage: () => Promise.resolve(),
  recentPhotoSelection: [],
  toggleRecentPhoto: () => {},
  clearRecentPhotoSelection: () => {},
  commitRecentPhotos: () => Promise.resolve(),
  inputControlsRef: { current: null },
  focusInput: () => {},
  blurInput: () => {},
});

// ---------------------------------------------------------------------------
// Session reducer
// ---------------------------------------------------------------------------

const initialSessionState: SessionState = {
  generations: [],
  activeIndex: undefined,
};

const SESSION_STORAGE_KEY = "@generation_session";

function loadSessionSync(): SessionState {
  try {
    const stored = Storage.getItemSync(SESSION_STORAGE_KEY);
    if (stored) {
      const parsed: SessionState = JSON.parse(stored);
      const validGenerations = parsed.generations
        .map((group) => group.filter((uri) => new FSFile(uri).exists))
        .filter((group) => group.length > 0);

      if (validGenerations.length === 0) return initialSessionState;

      const activeIndex =
        parsed.activeIndex !== undefined &&
        parsed.activeIndex < validGenerations.length
          ? parsed.activeIndex
          : validGenerations.length - 1;

      return { generations: validGenerations, activeIndex };
    }
  } catch (error) {
    console.error("Failed to load session:", error);
  }
  return initialSessionState;
}

function sessionReducer(
  state: SessionState,
  action: SessionAction,
): SessionState {
  switch (action.type) {
    case "ADD_GENERATION": {
      const generations = [...state.generations, action.uris];
      return { generations, activeIndex: generations.length - 1 };
    }
    case "ADD_TO_ACTIVE": {
      const updated = [...state.generations];
      updated[action.activeIndex] = [
        ...updated[action.activeIndex],
        ...action.uris,
      ];
      return { ...state, generations: updated };
    }
    case "EDIT_IMAGE": {
      const generations = [...state.generations, [action.fileUri]];
      return { generations, activeIndex: generations.length - 1 };
    }
    case "REMOVE_FROM_GROUP": {
      const updated = [...state.generations];
      const group = updated[action.activeIndex].filter((u) => u !== action.uri);
      if (group.length === 0) {
        updated.splice(action.activeIndex, 1);
        return { generations: updated, activeIndex: undefined };
      }
      updated[action.activeIndex] = group;
      return { ...state, generations: updated };
    }
    case "DELETE_GENERATION": {
      const generations = state.generations.filter(
        (_, i) => i !== action.index,
      );
      let activeIndex = state.activeIndex;
      if (activeIndex !== undefined) {
        if (activeIndex === action.index) activeIndex = undefined;
        else if (activeIndex > action.index) activeIndex -= 1;
      }
      return { generations, activeIndex };
    }
    case "SET_ACTIVE_INDEX":
      return { ...state, activeIndex: action.index };
    case "IMPORT_GROUPS": {
      const generations = [...state.generations, ...action.groups];
      return { generations, activeIndex: generations.length - 1 };
    }
    case "RESET":
      return initialSessionState;
  }
}

// ---------------------------------------------------------------------------
// Provider
// ---------------------------------------------------------------------------

export function GenerationProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  // External hooks
  const { settings, updateSettings, incrementFreeGenerationCount } =
    React.use(AppSettingsContext);
  const { isProUser } = React.use(RevenueCatContext);
  const { canGenerate, onLimitReached } = useGenerationLimit();
  const queryClient = useQueryClient();

  // State
  const [prompt, setPromptState] = React.useState("");
  const [session, dispatch] = React.useReducer(
    sessionReducer,
    undefined,
    loadSessionSync,
  );

  const setActiveGenerationIndex: React.Dispatch<
    React.SetStateAction<number | undefined>
  > = React.useCallback(
    (action) => {
      if (typeof action === "function") {
        const newIndex = action(session.activeIndex);
        dispatch({ type: "SET_ACTIVE_INDEX", index: newIndex });
      } else {
        dispatch({ type: "SET_ACTIVE_INDEX", index: action });
      }
    },
    [session.activeIndex],
  );

  // Refs
  const abortControllerRef = React.useRef<AbortController | null>(null);
  const inputControlsRef = React.useRef<InputControlsHandle | null>(null);
  const conversationRef = React.useRef<{
    activeGroupIndex: number;
    turns: ConversationEntry[];
  } | null>(null);
  const lastPromptRef = React.useRef<string>("");

  // Prompt setter also updates the text field ref so they stay in sync
  const setPrompt = React.useCallback((text: string) => {
    setPromptState(text);
    inputControlsRef.current?.setText(text);
  }, []);

  const focusInput = React.useCallback(
    () => inputControlsRef.current?.focus(),
    [],
  );
  const blurInput = React.useCallback(
    () => inputControlsRef.current?.blur(),
    [],
  );

  // ---------------------------------------------------------------------------
  // Session persistence
  // ---------------------------------------------------------------------------

  React.useEffect(() => {
    Storage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
  }, [session]);

  React.useEffect(() => {
    try {
      const knownUris = new Set(session.generations.flat());
      const cacheDir = new Directory(Paths.cache, SESSION_CACHE_DIR);
      if (!cacheDir.exists) return;

      for (const entry of cacheDir.list()) {
        const file = new FSFile(entry);
        if (!knownUris.has(file.uri) && file.exists) {
          file.delete();
        }
      }
    } catch (error) {
      console.error("Failed to clean orphaned cache files:", error);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ---------------------------------------------------------------------------
  // Derived state
  // ---------------------------------------------------------------------------

  const activeGenerationUris = React.useMemo(
    () =>
      session.activeIndex !== undefined
        ? (session.generations[session.activeIndex] ?? [])
        : [],
    [session.activeIndex, session.generations],
  );

  const availableSlotsInActiveGroup = React.useMemo(() => {
    if (session.activeIndex === undefined) return MAX_IMAGES_PER_GROUP;
    const currentGroupSize =
      session.generations[session.activeIndex]?.length ?? 0;
    return Math.max(0, MAX_IMAGES_PER_GROUP - currentGroupSize);
  }, [session.activeIndex, session.generations]);

  // ---------------------------------------------------------------------------
  // Shared success handler
  // ---------------------------------------------------------------------------

  const handleGenerationSuccess = React.useCallback(
    async (imageData: string): Promise<string> => {
      const fileUri = await cacheBase64Image(imageData, "png");
      dispatch({ type: "ADD_GENERATION", uris: [fileUri] });

      // Track free generation usage for monetization gating
      if (appConfig.features.payments && !isProUser) {
        incrementFreeGenerationCount();
      }

      return fileUri;
    },
    [isProUser, incrementFreeGenerationCount],
  );

  // ---------------------------------------------------------------------------
  // Mutations (internal — consumers never touch these directly)
  // ---------------------------------------------------------------------------

  const textToImageMutation = useMutation({
    mutationFn: ({
      promptText,
      signal,
    }: {
      promptText: string;
      signal: AbortSignal;
    }) =>
      textToImage(
        {
          prompt: promptText,
          model: appConfig.ai.model,
        },
        signal,
      ),
    onSuccess: async (data) => {
      if (data?.imageData) {
        const fileUri = await handleGenerationSuccess(data.imageData);
        if (appConfig.ai.multiTurnChat) {
          conversationRef.current = {
            activeGroupIndex: session.generations.length,
            turns: [
              { role: "user", prompt: lastPromptRef.current },
              {
                role: "model",
                imageUris: [fileUri],
                thoughtSignature: data.thoughtSignature,
              },
            ],
          };
        }
      }
    },
    onError: (error) => {
      if (error.name === "AbortError") return;
      console.error("[GenerationContext] text-to-image failed:", error.message);
    },
  });

  const textAndImageToImageMutation = useMutation({
    mutationFn: ({
      promptText,
      images_base64,
      signal,
    }: {
      promptText: string;
      images_base64: string[];
      signal: AbortSignal;
    }) =>
      textAndImageToImage(
        {
          prompt: promptText,
          images_base64,
          model: appConfig.ai.model,
        },
        signal,
      ),
    onSuccess: async (data) => {
      if (data?.imageData) {
        const fileUri = await handleGenerationSuccess(data.imageData);
        if (appConfig.ai.multiTurnChat) {
          conversationRef.current = {
            activeGroupIndex: session.generations.length,
            turns: [
              {
                role: "user",
                prompt: lastPromptRef.current,
                imageUris: activeGenerationUris,
              },
              {
                role: "model",
                imageUris: [fileUri],
                thoughtSignature: data.thoughtSignature,
              },
            ],
          };
        }
      }
    },
    onError: (error) => {
      if (error.name === "AbortError") return;
      console.error(
        "[GenerationContext] image-to-image failed:",
        error.message,
      );
    },
  });

  const multiTurnMutation = useMutation({
    mutationFn: ({
      contents,
      signal,
    }: {
      contents: ConversationTurn[];
      userImageUris?: string[];
      signal: AbortSignal;
    }) => multiTurnGenerate({ contents, model: appConfig.ai.model }, signal),
    onSuccess: async (data, variables) => {
      if (data?.imageData) {
        const fileUri = await handleGenerationSuccess(data.imageData);
        if (conversationRef.current) {
          conversationRef.current.turns.push({
            role: "user",
            prompt: lastPromptRef.current,
            imageUris:
              variables.userImageUris && variables.userImageUris.length > 0
                ? variables.userImageUris
                : undefined,
          });
          conversationRef.current.turns.push({
            role: "model",
            imageUris: [fileUri],
            thoughtSignature: data.thoughtSignature,
          });
          conversationRef.current.activeGroupIndex = session.generations.length;
        }
      }
    },
    onError: (error) => {
      if (error.name === "AbortError") return;
      console.error(
        "[GenerationContext] multi-turn-generate failed:",
        error.message,
      );
    },
  });

  // ---------------------------------------------------------------------------
  // Flat status (replaces the activeMutation ternary chain)
  // ---------------------------------------------------------------------------

  const isPending =
    textToImageMutation.isPending ||
    textAndImageToImageMutation.isPending ||
    multiTurnMutation.isPending;

  const isError =
    !isPending &&
    (textToImageMutation.isError ||
      textAndImageToImageMutation.isError ||
      multiTurnMutation.isError);

  const isSuccess =
    !isPending &&
    !isError &&
    (textToImageMutation.isSuccess ||
      textAndImageToImageMutation.isSuccess ||
      multiTurnMutation.isSuccess);

  const error =
    textToImageMutation.error ??
    textAndImageToImageMutation.error ??
    multiTurnMutation.error ??
    null;

  // ---------------------------------------------------------------------------
  // Actions
  // ---------------------------------------------------------------------------

  const generate = React.useCallback(async () => {
    if (isPending) return;

    if (!canGenerate) {
      onLimitReached?.();
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);

      return;
    }

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    const hasImages = activeGenerationUris.length > 0;
    const hasPrompt = prompt.trim().length > 0;

    if (!hasPrompt && activeGenerationUris.length < MAX_IMAGES_PER_GROUP)
      return;

    const promptToSend = prompt;
    lastPromptRef.current = promptToSend;
    setPrompt("");
    Keyboard.dismiss();

    // Cancel any in-flight request
    abortControllerRef.current?.abort();
    abortControllerRef.current = new AbortController();
    const signal = abortControllerRef.current.signal;

    // Multi-turn follow-up: continue an existing conversation
    if (
      appConfig.ai.multiTurnChat &&
      hasPrompt &&
      session.activeIndex !== undefined &&
      conversationRef.current &&
      conversationRef.current.activeGroupIndex === session.activeIndex
    ) {
      const contents = await buildMultiTurnContents(
        conversationRef.current.turns,
        promptToSend,
        activeGenerationUris,
      );
      multiTurnMutation.mutate({
        contents,
        userImageUris: activeGenerationUris,
        signal,
      });
      return;
    }

    if (hasImages) {
      // Rehydrate file URIs back to base64 for the API call
      const images_base64 = await Promise.all(
        activeGenerationUris.map(getCachedImageAsBase64),
      );
      textAndImageToImageMutation.mutate({
        promptText: promptToSend,
        images_base64,
        signal,
      });
    } else {
      dispatch({ type: "SET_ACTIVE_INDEX", index: undefined });
      textToImageMutation.mutate({ promptText: promptToSend, signal });
    }
  }, [
    isPending,
    canGenerate,
    onLimitReached,
    activeGenerationUris,
    prompt,
    setPrompt,
    session.activeIndex,
    textToImageMutation,
    textAndImageToImageMutation,
    multiTurnMutation,
  ]);

  const cancel = React.useCallback(() => {
    abortControllerRef.current?.abort();
    abortControllerRef.current = null;
    textToImageMutation.reset();
    textAndImageToImageMutation.reset();
    multiTurnMutation.reset();
  }, [textToImageMutation, textAndImageToImageMutation, multiTurnMutation]);

  const reset = React.useCallback(() => {
    if (session.generations.length === 0) return;
    Alert.alert(
      "Clear Session?",
      "All generated images will be permanently deleted. Save any images you want to keep before clearing.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Clear All",
          style: "destructive",
          onPress: async () => {
            await clearSessionCache();
            Storage.removeItem(SESSION_STORAGE_KEY);
            dispatch({ type: "RESET" });
            textToImageMutation.reset();
            textAndImageToImageMutation.reset();
            multiTurnMutation.reset();
            conversationRef.current = null;
            setPrompt("");
          },
        },
      ],
    );
  }, [
    session.generations,
    textToImageMutation,
    textAndImageToImageMutation,
    multiTurnMutation,
    setPrompt,
  ]);

  // ---------------------------------------------------------------------------
  // Image management
  // ---------------------------------------------------------------------------

  const pickImageFromGallery = React.useCallback(
    async (options?: { selectionLimit?: number }): Promise<boolean> => {
      const effectiveLimit =
        options?.selectionLimit ??
        (availableSlotsInActiveGroup > 0
          ? availableSlotsInActiveGroup
          : MAX_IMAGES_PER_GROUP);

      try {
        const result = await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ["images"],
          allowsEditing: false,
          quality: 0.3,
          allowsMultipleSelection: effectiveLimit > 1,
          selectionLimit: effectiveLimit,
          base64: true,
        });

        if (result.canceled || result.assets.length === 0) return false;

        const fileUris: string[] = [];
        for (const asset of result.assets) {
          if (asset.base64) {
            fileUris.push(await cacheBase64Image(asset.base64, "png"));
          }
        }

        if (fileUris.length === 0) {
          Alert.alert("Error", "Failed to get image data");
          return false;
        }

        const canAddToActive =
          session.activeIndex !== undefined &&
          session.generations[session.activeIndex] &&
          session.generations[session.activeIndex].length + fileUris.length <=
            MAX_IMAGES_PER_GROUP;

        if (canAddToActive) {
          dispatch({
            type: "ADD_TO_ACTIVE",
            uris: fileUris,
            activeIndex: session.activeIndex!,
          });
        } else {
          dispatch({ type: "ADD_GENERATION", uris: fileUris });
        }

        return true;
      } catch (error) {
        console.error(
          "[GenerationContext] pickImageFromGallery failed:",
          error,
        );
        Alert.alert("Error", "Failed to pick image from gallery");
        return false;
      }
    },
    [session, availableSlotsInActiveGroup],
  );

  const addImagesToSession = React.useCallback(
    (imageUris: string[]) => {
      if (imageUris.length === 0) return;

      const canAddToActive =
        session.activeIndex !== undefined &&
        session.generations[session.activeIndex] &&
        session.generations[session.activeIndex].length + imageUris.length <=
          MAX_IMAGES_PER_GROUP;

      if (canAddToActive) {
        dispatch({
          type: "ADD_TO_ACTIVE",
          uris: imageUris,
          activeIndex: session.activeIndex!,
        });
      } else {
        dispatch({ type: "ADD_GENERATION", uris: imageUris });
      }
    },
    [session],
  );

  const importSharedImages = React.useCallback((imageUris: string[]) => {
    if (imageUris.length === 0) return;
    const groups: string[][] = [];
    for (let i = 0; i < imageUris.length; i += MAX_IMAGES_PER_GROUP) {
      groups.push(imageUris.slice(i, i + MAX_IMAGES_PER_GROUP));
    }
    dispatch({ type: "IMPORT_GROUPS", groups });
  }, []);

  const editImage = React.useCallback((fileUri: string) => {
    dispatch({ type: "EDIT_IMAGE", fileUri });
  }, []);

  const removeImageFromActiveGroup = React.useCallback(
    (uri: string) => {
      if (session.activeIndex === undefined) return;
      dispatch({
        type: "REMOVE_FROM_GROUP",
        uri,
        activeIndex: session.activeIndex,
      });
    },
    [session.activeIndex],
  );

  const deleteGeneration = React.useCallback(
    async (index: number) => {
      const group = session.generations[index];
      if (!group) return;
      for (const uri of group) {
        await deleteCachedImage(uri);
      }
      dispatch({ type: "DELETE_GENERATION", index });
      if (conversationRef.current?.activeGroupIndex === index) {
        conversationRef.current = null;
      }
    },
    [session.generations],
  );

  // ---------------------------------------------------------------------------
  // Recent photo selection (for action sheet)
  // ---------------------------------------------------------------------------

  const [recentPhotoSelection, setRecentPhotoSelection] = React.useState<
    SelectedPhoto[]
  >([]);

  const toggleRecentPhoto = React.useCallback(
    (asset: MediaLibrary.Asset) => {
      setRecentPhotoSelection((prev) => {
        const existingIndex = prev.findIndex((s) => s.asset.id === asset.id);

        if (existingIndex !== -1) {
          const filtered = prev.filter((s) => s.asset.id !== asset.id);
          return filtered.map((item, index) => ({
            ...item,
            order: index + 1,
          }));
        }

        const maxSelection =
          availableSlotsInActiveGroup > 0
            ? availableSlotsInActiveGroup
            : MAX_IMAGES_PER_GROUP;

        if (prev.length >= maxSelection) {
          toast(
            t("generation:referenceImageLimitReached", {
              max: MAX_IMAGES_PER_GROUP,
            }),
          );
          return prev;
        }

        return [...prev, { asset, order: prev.length + 1 }];
      });
    },
    [availableSlotsInActiveGroup],
  );

  const clearRecentPhotoSelection = React.useCallback(() => {
    setRecentPhotoSelection([]);
  }, []);

  const commitRecentPhotos = React.useCallback(async () => {
    if (recentPhotoSelection.length === 0) return;

    try {
      const imageUris: string[] = [];
      for (const selected of recentPhotoSelection) {
        let localUri: string | undefined;
        try {
          const assetInfo = await MediaLibrary.getAssetInfoAsync(
            selected.asset.id,
          );
          localUri = assetInfo.localUri || assetInfo.uri;
        } catch {
          localUri = selected.asset.uri;
        }

        if (localUri) {
          const base64 = await new FSFile(localUri).base64();
          const fileUri = await cacheBase64Image(base64, "png");
          imageUris.push(fileUri);
        }
      }

      if (imageUris.length > 0) {
        addImagesToSession(imageUris);
      }
    } catch (error) {
      console.error("[GenerationContext] commitRecentPhotos failed:", error);
      Alert.alert("Error", "Failed to add selected photos. Please try again.");
    } finally {
      setRecentPhotoSelection([]);
    }
  }, [recentPhotoSelection, addImagesToSession]);

  // ---------------------------------------------------------------------------
  // Post-generation
  // ---------------------------------------------------------------------------

  const saveImage = React.useCallback(
    async (fileUri: string) => {
      if (!fileUri) return;
      try {
        await saveToAlbum(fileUri);

        toast.success("Image saved to gallery!", {
          dismissible: true,
          duration: 1_000,
        });

        queryClient.invalidateQueries({ queryKey: ["recentCreations"] });

        // Request a store review after the first save (only ever once)
        if (!settings.hasRequestedReview) {
          setTimeout(async () => {
            try {
              if (await StoreReview.hasAction()) {
                await StoreReview.requestReview();
                await updateSettings({ hasRequestedReview: true });
              }
            } catch {
              // Non-critical — swallow silently
            }
          }, 1500);
        }
      } catch (error) {
        if ((error as Error).message === "Photos permission denied.") {
          Alert.alert(
            "Photo Access Needed",
            "To save images to your gallery, please enable Photos access in Settings.",
            [
              { text: "Cancel", style: "cancel" },
              {
                text: "Open Settings",
                onPress: () => Linking.openSettings(),
              },
            ],
          );
          return;
        }
        console.error("[GenerationContext] saveImage failed:", error);
        Alert.alert("Failed to save image. Please try again.");
      }
    },
    [settings.hasRequestedReview, updateSettings, queryClient],
  );

  const shareImage = React.useCallback(async (fileUri: string) => {
    if (!fileUri) return;
    try {
      await Share.share({ url: fileUri });
    } catch (error) {
      console.error("[GenerationContext] shareImage failed:", error);
    }
  }, []);

  // ---------------------------------------------------------------------------
  // Provider value
  // ---------------------------------------------------------------------------

  return (
    <GenerationContext.Provider
      value={{
        prompt,
        setPrompt,
        isPending,
        isError,
        isSuccess,
        error,
        canGenerate,
        sessionGenerations: session.generations,
        activeGenerationIndex: session.activeIndex,
        setActiveGenerationIndex,
        activeGenerationUris,
        availableSlotsInActiveGroup,
        generate,
        cancel,
        reset,
        pickImageFromGallery,
        addImagesToSession,
        importSharedImages,
        editImage,
        removeImageFromActiveGroup,
        deleteGeneration,
        saveImage,
        shareImage,
        recentPhotoSelection,
        toggleRecentPhoto,
        clearRecentPhotoSelection,
        commitRecentPhotos,
        inputControlsRef,
        focusInput,
        blurInput,
      }}
    >
      {children}
    </GenerationContext.Provider>
  );
}
