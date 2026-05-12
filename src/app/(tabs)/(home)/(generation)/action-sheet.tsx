import {
  androidHeaderActions,
  ScreenHeader,
  ScreenToolbar,
  type ScreenAction,
} from "@/components/navigation";
import { GenerationActionSheetScreen } from "@/components/screens/GenerationActionSheetScreen";
import { appConfig } from "@/config/app";
import { GenerationContext } from "@/context/GenerationContext";
import { useBrandColors } from "@/theme/colors";
import { router, Stack } from "expo-router";
import { use } from "react";
import { useTranslation } from "react-i18next";

export default function GenerationActionSheet() {
  const {
    recentPhotoSelection,
    commitRecentPhotos,
    clearRecentPhotoSelection,
    pickImageFromGallery,
  } = use(GenerationContext);

  const selectionCount = recentPhotoSelection.length;
  const hasSelection = selectionCount > 0;
  const { primary } = useBrandColors();
  const { t } = useTranslation();

  function handleDismiss() {
    clearRecentPhotoSelection();
    router.back();
  }

  async function handleAllPhotos() {
    const success = await pickImageFromGallery();
    if (success) {
      clearRecentPhotoSelection();
      router.back();
    }
  }

  async function handleAddPhotos() {
    if (!hasSelection) return;
    await commitRecentPhotos();
    router.back();
  }

  const rightActions: ScreenAction[] = [
    {
      key: "all-photos",
      label: t("allPhotos"),
      onPress: handleAllPhotos,
      ios: {
        variant: "plain",
        icon: "photo.on.rectangle.angled",
      },
      android: { icon: "photo_library", rippleColor: "transparent" },
    },
    {
      key: "add-photos",
      label: t("add", { count: selectionCount }),
      onPress: handleAddPhotos,
      ios: {
        variant: "prominent",
        hidden: !hasSelection,
        tintColor: primary,
      },
      android: {
        icon: "add",
      },
    },
  ];

  const leftActions: ScreenAction[] = [
    {
      key: "close",
      label: t("close"),
      onPress: handleDismiss,
      ios: {
        variant: "plain",
        icon: "xmark",
        tintColor: "default",
        hidden: true, // hidden by default, if you want to show it just remove the hidden prop
      },
      android: { icon: "close" },
    },
  ];

  return (
    <Stack.Screen
      options={{
        title: appConfig.name,
        headerBackButtonDisplayMode: "minimal",
        ...androidHeaderActions([rightActions[1]]),
        ...androidHeaderActions(leftActions, "left"),
      }}
    >
      <ScreenHeader />
      <ScreenToolbar actions={leftActions} placement="left" />
      <ScreenToolbar actions={rightActions} placement="right" />
      <GenerationActionSheetScreen />
    </Stack.Screen>
  );
}
