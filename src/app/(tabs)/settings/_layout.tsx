import { Stack } from "expo-router";
import { useTranslation } from "react-i18next";

export default function ThemeLayout() {
  const { t } = useTranslation("settings");
  return (
    <Stack>
      <Stack.Screen name="index" />
      <Stack.Screen
        name="reference"
        options={{
          title: t("themeReference"),
        }}
      />
      <Stack.Screen
        name="paywall"
        options={{
          title: t("paywall"),
          presentation: "fullScreenModal",
          animation: "slide_from_bottom",
          gestureEnabled: false,
        }}
      />
      <Stack.Screen
        name="privacy-policy"
        options={{
          title: t("privacyPolicy"),
          headerBackButtonDisplayMode: "minimal",
        }}
      />
      <Stack.Screen
        name="terms-of-service"
        options={{
          title: t("termsOfService"),
          headerBackButtonDisplayMode: "minimal",
        }}
      />
    </Stack>
  );
}
