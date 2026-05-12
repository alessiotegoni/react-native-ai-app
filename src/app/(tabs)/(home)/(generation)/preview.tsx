import {
  androidHeaderActions,
  ScreenHeader,
  ScreenToolbar,
  type ScreenAction,
} from "@/components/navigation";
import { GenerationPreviewScreen } from "@/components/screens/GenerationPreviewScreen";
import { GenerationContext } from "@/context/GenerationContext";
import { useBrandColors } from "@/theme/colors";
import * as Haptics from "expo-haptics";
import { router, Stack, useLocalSearchParams } from "expo-router";
import { use } from "react";
import { useTranslation } from "react-i18next";
import { Platform } from "react-native";

export default function GenerationPreview() {
  const { imageUri } = useLocalSearchParams<{ imageUri: string }>();
  const { saveImage, shareImage } = use(GenerationContext);
  const { primary } = useBrandColors();
  const { t } = useTranslation();

  function handleSave() {
    if (!imageUri) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    saveImage(imageUri);
  }

  function handleShare() {
    if (!imageUri) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    shareImage(imageUri);
  }

  const actions: ScreenAction[] = [
    {
      key: "share",
      label: t("share"),
      onPress: handleShare,
      ios: {
        variant: "plain",
        icon: "square.and.arrow.up",
        tintColor: "primary",
      },
      android: { icon: "share", rippleColor: "transparent" },
    },
    {
      key: "save",
      label: t("save"),
      onPress: handleSave,
      ios: { variant: "done", tintColor: primary },
      android: { icon: "save" },
    },
  ];

  const leftActions: ScreenAction[] = [
    {
      key: "close",
      label: t("close"),
      onPress: router.back,
      ios: {
        variant: "plain",
        icon: "xmark",
        tintColor: "default",
      },
    },
  ];

  return (
    <Stack.Screen
      options={{
        title: t("preview"),
        headerBackButtonDisplayMode: "minimal",
        ...androidHeaderActions(actions),
        headerTransparent: Platform.select({ ios: true }),
      }}
    >
      <ScreenHeader />
      <ScreenToolbar actions={actions} placement="right" />
      <ScreenToolbar actions={leftActions} placement="left" />
      <GenerationPreviewScreen />
    </Stack.Screen>
  );
}
