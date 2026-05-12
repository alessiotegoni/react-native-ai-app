import { ScreenHeader } from "@/components/navigation";
import { SettingsScreen } from "@/components/screens/SettingsScreen";
import { Stack } from "expo-router";
import { useTranslation } from "react-i18next";

export default function Settings() {
  const { t } = useTranslation("settings");
  return (
    <Stack.Screen
      options={{
        title: t("title"),
        headerLargeTitleEnabled: true,
      }}
    >
      <ScreenHeader />
      <SettingsScreen />
    </Stack.Screen>
  );
}
