import {
  androidHeaderActions,
  ScreenHeader,
  ScreenToolbar,
  type ScreenAction,
} from "@/components/navigation";
import { ImagePreviewScreen } from "@/components/screens/ImagePreviewScreen";
import { GenerationContext } from "@/context/GenerationContext";
import { cacheBase64Image } from "@/core/image-cache";
import { useBrandColors } from "@/theme/colors";
import { File } from "expo-file-system";
import * as MediaLibrary from "expo-media-library";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { use, useState } from "react";
import { useTranslation } from "react-i18next";

export default function Preview() {
  const { primary } = useBrandColors();
  const router = useRouter();
  const { assetId } = useLocalSearchParams<{
    assetUri: string;
    assetId: string;
  }>();
  const { editImage } = use(GenerationContext);
  const [isLoading, setIsLoading] = useState(false);
  const { t } = useTranslation();

  const handleEdit = async () => {
    if (!assetId || isLoading) return;
    setIsLoading(true);
    try {
      const assetInfo = await MediaLibrary.getAssetInfoAsync(assetId);
      const localUri = assetInfo.localUri || assetInfo.uri;
      const base64 = await new File(localUri).base64();
      const fileUri = await cacheBase64Image(base64, "png");
      editImage(fileUri);
      router.navigate("/(tabs)/(home)/(generation)?from=home");
    } catch (error) {
      console.error("[Preview] Failed to load image for editing:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const actions: ScreenAction[] = [
    {
      key: "edit",
      label: t("edit"),
      onPress: handleEdit,
      ios: { variant: "prominent", tintColor: primary },
      android: { icon: "edit" },
    },
  ];

  return (
    <Stack.Screen
      options={{
        title: "",
        headerTransparent: true,
        headerStyle: { backgroundColor: "transparent" },
        headerBackButtonDisplayMode: "minimal",
        ...androidHeaderActions(actions),
      }}
    >
      <ScreenHeader
        style={{ shadowColor: "transparent" }}
        blurEffect={undefined}
        largeStyle={{ backgroundColor: "transparent" }}
      />
      <ScreenToolbar actions={actions} placement="right" />
      <ImagePreviewScreen />
    </Stack.Screen>
  );
}
