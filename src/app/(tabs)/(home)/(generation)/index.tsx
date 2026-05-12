import {
  androidHeaderActions,
  ScreenHeader,
  ScreenToolbar,
  type ScreenAction,
} from "@/components/navigation";
import { GenerationScreen } from "@/components/screens/GenerationScreen";
import { appConfig } from "@/config/app";
import { GenerationContext } from "@/context/GenerationContext";
import { useSharedContent } from "@/hooks/useSharedContent";
import { useBrandColors } from "@/theme/colors";
import { Stack } from "expo-router";
import { use } from "react";
import { useTranslation } from "react-i18next";

export default function Generation() {
  const { primary } = useBrandColors();
  const { saveImage, shareImage, activeGenerationUris } =
    use(GenerationContext);
  const { t } = useTranslation();
  useSharedContent();

  const actions: ScreenAction[] = [
    {
      key: "share",
      label: t("share"),
      onPress: () => shareImage(activeGenerationUris[0]),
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
      onPress: () => saveImage(activeGenerationUris[0]),
      ios: { variant: "done", tintColor: primary },
      android: { icon: "check" },
    },
  ];

  return (
    <Stack.Screen
      options={{
        title: appConfig.name,
        headerBackButtonDisplayMode: "minimal",
        ...androidHeaderActions([actions[1]]),
      }}
    >
      <ScreenHeader blurEffect={undefined} />
      <ScreenToolbar actions={actions} placement="right" />
      <GenerationScreen />
    </Stack.Screen>
  );
}
