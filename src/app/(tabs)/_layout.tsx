import { isAndroidDynamic, useBrandColors } from "@/theme/colors";
import { useSegments } from "expo-router";
import { NativeTabs } from "expo-router/unstable-native-tabs";
import { useTranslation } from "react-i18next";
import { Platform } from "react-native";

export default function TabLayout() {
  const brandColors = useBrandColors();
  const segments = useSegments();
  const { t } = useTranslation("tabs");

  const segmentsToHideTabs = [
    "(generation)",
    "privacy-policy",
    "terms-of-service",
  ];

  const isHidden = segments.some((segment) =>
    segmentsToHideTabs.includes(segment),
  );

  return (
    <NativeTabs
      disableTransparentOnScrollEdge={true}
      tintColor={Platform.select({
        ios: brandColors.primary,
        android: isAndroidDynamic ? undefined : brandColors.primary,
      })}
      minimizeBehavior="onScrollDown"
      hidden={isHidden}
    >
      <NativeTabs.Trigger name="(home)">
        <NativeTabs.Trigger.Label>{t("home")}</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="house.fill" md="home" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="settings">
        <NativeTabs.Trigger.Label>{t("settings")}</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="gearshape.fill" md="settings" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger
        name="camera-view"
        role="search"
        hidden={Platform.OS === "android"} // doesn't look good on Android
      >
        <NativeTabs.Trigger.Label>{t("camera")}</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          sf={{ default: "camera.fill", selected: "camera.fill" }}
        />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
