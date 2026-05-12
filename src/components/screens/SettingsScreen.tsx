import {
  Button,
  ColorPicker,
  Form,
  Host,
  HStack,
  Label,
  LabeledContent,
  Picker,
  RNHostView,
  Section,
  Slider,
  Text,
  Toggle,
} from "@expo/ui/swift-ui";
import {
  font,
  foregroundStyle,
  onLongPressGesture,
  pickerStyle,
  tag,
  tint,
} from "@expo/ui/swift-ui/modifiers";
import { useRouter } from "expo-router";
import { Activity, use, useMemo } from "react";
import { useTranslation } from "react-i18next";

import { appConfig } from "@/config/app";
import { AppSettingsContext } from "@/context/AppSettings";
import { RevenueCatContext } from "@/context/RevenueCatContext";
import i18next, {
  LANGUAGE_LABELS,
  resolveDeviceLanguage,
} from "@/i18n/i18next";
import { useBrandColors, useSystemColors } from "@/theme/colors";
import type {
  BorderRadiusPreset,
  BorderWidthPreset,
  SpacingPreset,
} from "@/theme/dimensions";
import * as Clipboard from "expo-clipboard";
import { impactAsync, ImpactFeedbackStyle } from "expo-haptics";
import { Linking, View } from "react-native";
import { toast } from "sonner-native";

const SPACING_OPTIONS: SpacingPreset[] = ["compact", "default", "spacious"];
const BORDER_RADIUS_OPTIONS: BorderRadiusPreset[] = [
  "none",
  "small",
  "medium",
  "large",
];
const BORDER_WIDTH_OPTIONS: BorderWidthPreset[] = [
  "none",
  "thin",
  "medium",
  "thick",
];

export function SettingsScreen() {
  const {
    settings,
    SPACING,
    BORDER_RADIUS,
    BORDER_WIDTH,
    setSpacing,
    setBorderRadius,
    setBorderWidth,
    setBrandPrimaryLight,
    setBrandPrimaryDark,
    setLanguage,
    resetSettings,
    updateSettingsSync,
  } = use(AppSettingsContext);

  const { customerInfo, isProUser } = use(RevenueCatContext);

  const activeSubscription = useMemo(() => {
    if (!customerInfo || !isProUser) return null;
    const active = Object.values(customerInfo.entitlements.active);
    if (active.length === 0) return null;
    const entitlement = active[0];
    return {
      expirationDate: entitlement.expirationDate
        ? new Date(entitlement.expirationDate).toLocaleDateString(undefined, {
            month: "long",
            day: "numeric",
            year: "numeric",
          })
        : null,
      willRenew: entitlement.willRenew,
      isCancelled: entitlement.unsubscribeDetectedAt !== null,
    };
  }, [customerInfo, isProUser]);

  const brandColors = useBrandColors();
  const systemColors = useSystemColors();
  const router = useRouter();
  const { t } = useTranslation("settings");

  return (
    <Host style={{ flex: 1 }}>
      <Form>
        <Section
          title={t("plan")}
          footer={
            <>
              <Activity mode={isProUser ? "visible" : "hidden"}>
                <Text
                  modifiers={[
                    font({ size: 12 }),
                    onLongPressGesture(async () => {
                      impactAsync(ImpactFeedbackStyle.Medium);
                      await Clipboard.setStringAsync(
                        customerInfo?.originalAppUserId ?? "",
                      );
                      toast.success(t("userIdCopiedToClipboard"));
                    }),
                  ]}
                >
                  {t("subscriptionFooter")}
                </Text>
              </Activity>
              <Activity mode={isProUser ? "hidden" : "visible"}>
                <Text
                  modifiers={[
                    font({ size: 12 }),
                    onLongPressGesture(async () => {
                      impactAsync(ImpactFeedbackStyle.Medium);
                      await Clipboard.setStringAsync(
                        customerInfo?.originalAppUserId ?? "",
                      );
                      toast.success(t("userIdCopiedToClipboard"));
                    }),
                  ]}
                >
                  {customerInfo?.originalAppUserId
                    ? `${customerInfo.originalAppUserId.replace("$RCAnonymousID:", "User ID: ")}`
                    : ""}
                </Text>
              </Activity>
            </>
          }
        >
          <LabeledContent label={t("plan")}>
            <HStack spacing={6}>
              <Label systemImage={"star.fill"} />
              <Text
                modifiers={[
                  foregroundStyle({
                    type: "color",
                    color: isProUser ? brandColors.primary : "secondary",
                  }),
                  font({ weight: "bold" }),
                ]}
              >
                {isProUser
                  ? `${t("pro")} - ${customerInfo?.entitlements.active[appConfig.monetization.entitlements[0]]?.productIdentifier}`
                  : t("free")}
              </Text>
            </HStack>
          </LabeledContent>

          <Activity mode={isProUser ? "visible" : "hidden"}>
            <LabeledContent label={t("status")}>
              <Text
                modifiers={[
                  foregroundStyle({
                    type: "color",
                    color: activeSubscription?.isCancelled ? "orange" : "green",
                  }),
                  font({ weight: "bold" }),
                ]}
              >
                {activeSubscription?.isCancelled ? t("cancelled") : t("active")}
              </Text>
            </LabeledContent>
          </Activity>

          <Activity
            mode={
              isProUser && activeSubscription?.expirationDate
                ? "visible"
                : "hidden"
            }
          >
            <LabeledContent
              label={
                activeSubscription?.willRenew ? t("renewsOn") : t("expiresOn")
              }
            >
              <Text>{activeSubscription?.expirationDate ?? ""}</Text>
            </LabeledContent>
          </Activity>

          <Activity mode={isProUser ? "visible" : "hidden"}>
            <Button
              label={t("managePlan")}
              systemImage="arrow.triangle.2.circlepath"
              onPress={() => router.push("/settings/paywall")}
            />
          </Activity>

          <Activity mode={isProUser ? "hidden" : "visible"}>
            <Button
              label={t("unlockFullAccess")}
              systemImage="star.fill"
              onPress={() => router.push("/settings/paywall")}
            />
          </Activity>
        </Section>

        <Section
          title={t("preview")}
          footer={<Text>{t("previewFooter")}</Text>}
        >
          <RNHostView matchContents>
            <View style={{ paddingHorizontal: 30 }}>
              <View
                style={{
                  backgroundColor: brandColors.primary,
                  padding: SPACING.MD,
                  borderRadius: BORDER_RADIUS.MD,
                  borderWidth: BORDER_WIDTH.THIN,
                  borderColor: brandColors.accent,
                  gap: SPACING.SM,
                }}
              >
                <View
                  style={{
                    backgroundColor: systemColors.background,
                    padding: SPACING.SM,
                    borderRadius: BORDER_RADIUS.SM,
                    borderWidth: BORDER_WIDTH.THIN,
                    borderColor: systemColors.separator,
                    flexDirection: "row",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <View style={{ gap: SPACING.XXS }}>
                    <View
                      style={{
                        width: 80,
                        height: 10,
                        borderRadius: BORDER_RADIUS.SM,
                        backgroundColor: systemColors.text,
                        opacity: 0.8,
                      }}
                    />
                    <View
                      style={{
                        width: 120,
                        height: 8,
                        borderRadius: BORDER_RADIUS.SM,
                        backgroundColor: systemColors.secondaryText,
                        opacity: 0.4,
                      }}
                    />
                  </View>
                  <View
                    style={{
                      width: 32,
                      height: 32,
                      borderRadius: BORDER_RADIUS.FULL,
                      backgroundColor: brandColors.accent,
                    }}
                  />
                </View>
                <View style={{ flexDirection: "row", gap: SPACING.SM }}>
                  <View
                    style={{
                      flex: 1,
                      height: 36,
                      borderRadius: BORDER_RADIUS.MD,
                      backgroundColor: brandColors.onPrimary,
                      opacity: 0.2,
                    }}
                  />
                  <View
                    style={{
                      flex: 1,
                      height: 36,
                      borderRadius: BORDER_RADIUS.MD,
                      backgroundColor: brandColors.onPrimary,
                      opacity: 0.2,
                    }}
                  />
                </View>
              </View>
            </View>
          </RNHostView>
        </Section>
        <Section title={t("appearance")}>
          <HStack spacing={SPACING.MD}>
            <Label title={t("spacing")} />
            <Picker
              label={t("spacing")}
              selection={settings.spacing}
              onSelectionChange={(v) => setSpacing(v as SpacingPreset)}
              modifiers={[pickerStyle("segmented")]}
            >
              {SPACING_OPTIONS.map((opt) => (
                <Text key={opt} modifiers={[tag(opt)]}>
                  {opt}
                </Text>
              ))}
            </Picker>
          </HStack>

          <HStack spacing={SPACING.MD}>
            <Label title={t("roundness")} />
            <Slider
              value={BORDER_RADIUS_OPTIONS.indexOf(settings.borderRadius)}
              onValueChange={(v) =>
                setBorderRadius(BORDER_RADIUS_OPTIONS[Math.round(v)])
              }
              step={1}
              min={0}
              max={BORDER_RADIUS_OPTIONS.length - 1}
              maximumValueLabel={
                <Text>
                  {BORDER_RADIUS_OPTIONS[BORDER_RADIUS_OPTIONS.length - 1]}
                </Text>
              }
              minimumValueLabel={<Text>{BORDER_RADIUS_OPTIONS[0]}</Text>}
            />
          </HStack>

          <HStack spacing={SPACING.MD}>
            <Label title={t("stroke")} />
            <Picker
              label={t("stroke")}
              selection={settings.borderWidth}
              onSelectionChange={(v) => setBorderWidth(v as BorderWidthPreset)}
              modifiers={[pickerStyle("segmented")]}
            >
              {BORDER_WIDTH_OPTIONS.map((opt) => (
                <Text key={opt} modifiers={[tag(opt)]}>
                  {opt}
                </Text>
              ))}
            </Picker>
          </HStack>
        </Section>

        <Section title={t("brandColor")}>
          <ColorPicker
            label={t("lightMode")}
            selection={settings.brandPrimaryLight}
            onSelectionChange={setBrandPrimaryLight}
            supportsOpacity={false}
          />
          <ColorPicker
            label={t("darkMode")}
            selection={settings.brandPrimaryDark}
            onSelectionChange={setBrandPrimaryDark}
            supportsOpacity={false}
          />
        </Section>

        {appConfig.i18n.enabled && (
          <Section title={t("language")}>
            <Picker
              label={t("language")}
              selection={settings.language ?? "device"}
              onSelectionChange={(value) => {
                if (value === "device") {
                  setLanguage(null);
                  i18next.changeLanguage(resolveDeviceLanguage());
                } else {
                  setLanguage(value);
                  i18next.changeLanguage(value);
                }
              }}
            >
              <Text modifiers={[tag("device")]}>{t("deviceLanguage")}</Text>
              {(appConfig.i18n.supportedLanguages as unknown as string[]).map(
                (code) => (
                  <Text key={code} modifiers={[tag(code)]}>
                    {LANGUAGE_LABELS[code] ?? code}
                  </Text>
                ),
              )}
            </Picker>
          </Section>
        )}

        <Section title={t("support")} modifiers={[tint("primary")]}>
          <Button
            label={t("contactUs")}
            systemImage="envelope"
            onPress={() => Linking.openURL(`mailto:${appConfig.contactEmail}`)}
          />
        </Section>

        <Section title={t("legal")} modifiers={[tint("primary")]}>
          <Button
            label={t("privacyPolicy")}
            systemImage="hand.raised"
            onPress={() => router.push("/settings/privacy-policy")}
          />
          <Button
            label={t("termsOfService")}
            systemImage="doc.text"
            onPress={() => router.push("/settings/terms-of-service")}
          />
        </Section>

        {__DEV__ && (
          <>
            <Section title={t("developer")}>
              <Toggle
                label={t("showOnboarding")}
                isOn={!settings.isOnboarded}
                onIsOnChange={(v) =>
                  updateSettingsSync({
                    isOnboarded: !v,
                    ...(v && { hasSeenPaywall: false }),
                  })
                }
                modifiers={[tint(brandColors.primary)]}
              />
              <Toggle
                label={t("showPaywall")}
                isOn={!settings.hasSeenPaywall}
                onIsOnChange={(v) => updateSettingsSync({ hasSeenPaywall: !v })}
                modifiers={[tint(brandColors.primary)]}
              />
            </Section>

            <Section modifiers={[tint("primary")]}>
              <Button
                label={t("themeReference")}
                systemImage="paintpalette"
                onPress={() => router.push("/settings/reference")}
              />
            </Section>

            <Section>
              <Button
                label={t("resetAllSettings", { ns: "common" })}
                role="destructive"
                onPress={() => resetSettings()}
              />
            </Section>
          </>
        )}
      </Form>
    </Host>
  );
}
