import {
  androidHeaderActions,
  ScreenHeader,
  ScreenToolbar,
  type ScreenAction,
} from "@/components/navigation";
import { HomeScreen } from "@/components/screens/HomeScreen";
import { appConfig } from "@/config/app";
import { AppSettingsContext } from "@/context/AppSettings";
import { useBrandColors, useSystemColors } from "@/theme/colors";
import { Text } from "@codewithbeto/ui";
import { Stack, useRouter } from "expo-router";
import { use, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Platform } from "react-native";

// Android NativeTabs don't hide for in-tab fullScreenModals, so navigate to the root-level route instead.
const PAYWALL_ROUTE = Platform.OS === "android" ? "/(paywall)" : "/paywall";

export default function Home() {
  const { primary } = useBrandColors();
  const { text } = useSystemColors();
  const router = useRouter();
  const { t } = useTranslation();
  const { settings, updateSettingsSync } = use(AppSettingsContext);

  useEffect(() => {
    if (!settings.hasSeenPaywall && appConfig.features.payments) {
      updateSettingsSync({ hasSeenPaywall: true });
      router.push(PAYWALL_ROUTE);
    }
  }, [settings.hasSeenPaywall, updateSettingsSync, router]);
  const actions: ScreenAction[] = [
    {
      key: "new",
      label: t("new"),
      onPress: () => router.push("/(tabs)/(home)/(generation)?from=home"),
      ios: { variant: "prominent", tintColor: primary },
      android: { icon: "add" },
    },
  ];

  return (
    <Stack.Screen
      options={{
        title: appConfig.name,
        headerLargeTitleEnabled: true,
        // Stack.Toolbar is iOS-only; show the app name in the native header on Android.
        ...(Platform.OS === "android"
          ? {
              headerTitle: () => (
                <Text type="title" weight="bold" style={{ color: text }}>
                  {appConfig.name}
                </Text>
              ),
            }
          : {}),
        ...androidHeaderActions(actions),
      }}
    >
      <ScreenHeader />
      <ScreenToolbar actions={actions} placement="right" />
      <HomeScreen />
    </Stack.Screen>
  );
}
