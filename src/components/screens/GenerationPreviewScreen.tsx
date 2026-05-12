import { useLocalSearchParams } from "expo-router";
import { FullScreenPreview } from "./ImagePreviewScreen";

export function GenerationPreviewScreen() {
  const { imageUri } = useLocalSearchParams<{ imageUri: string }>();
  return <FullScreenPreview uri={imageUri} />;
}
