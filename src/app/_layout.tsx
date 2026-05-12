import { AppSettingsContext, AppSettingsProvider } from "@/context/AppSettings";
import { GenerationProvider } from "@/context/GenerationContext";
import { RevenueCatProvider } from "@/context/RevenueCatContext";
import "@/i18n/i18next";
import { getNavigationTheme, getSystemColor } from "@/theme/colors";
import { BORDER_RADIUS } from "@/theme/dimensions";
import { ThemeProvider } from "@react-navigation/native";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import * as Haptics from "expo-haptics";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { PressablesConfig } from "pressto";
import { use } from "react";
import { useTranslation } from "react-i18next";
import { useColorScheme } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { KeyboardProvider } from "react-native-keyboard-controller";
import { Toaster } from "sonner-native";

const queryClient = new QueryClient();

export default function RootLayout() {
  return (
    <QueryClientProvider client={queryClient}>
      <AppSettingsProvider>
        <RevenueCatProvider>
          <GestureHandlerRootView>
            <KeyboardProvider>
              <PressablesConfig
                globalHandlers={{
                  onPress: () => {
                    Haptics.selectionAsync();
                  },
                }}
                config={{ minScale: 0.97 }}
              >
                <GenerationProvider>
                  <RootLayoutInner />
                </GenerationProvider>
              </PressablesConfig>
            </KeyboardProvider>
          </GestureHandlerRootView>
        </RevenueCatProvider>
      </AppSettingsProvider>
    </QueryClientProvider>
  );
}

function RootLayoutInner() {
  const colorScheme = useColorScheme();
  const { settings } = use(AppSettingsContext);
  const { t } = useTranslation("settings");
  const dark = colorScheme === "dark";
  const brandPrimary = dark
    ? settings.brandPrimaryDark
    : settings.brandPrimaryLight;

  return (
    <>
      <ThemeProvider value={getNavigationTheme(dark, brandPrimary)}>
        <Stack>
          <Stack.Protected guard={!settings.isOnboarded}>
            <Stack.Screen
              name="(onboarding)"
              options={{ headerShown: false }}
            />
          </Stack.Protected>

          <Stack.Protected guard={settings.isOnboarded}>
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen name="(paywall)" options={{ headerShown: false }} />
          </Stack.Protected>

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
      </ThemeProvider>
      <Toaster
        style={{
          backgroundColor: getSystemColor("secondaryBackground") as string,
          borderRadius: BORDER_RADIUS.MD,
        }}
      />
      <StatusBar style={dark ? "light" : "dark"} />
    </>
  );
}
