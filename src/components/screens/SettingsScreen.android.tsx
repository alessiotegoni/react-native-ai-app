// Android only screen that uses expo-ui/jetpack-compose for a fully native experience
import {
  Button,
  Column,
  HorizontalDivider,
  Host,
  LazyColumn,
  ListItem,
  OutlinedButton,
  RadioButton,
  Row,
  SegmentedButton,
  SingleChoiceSegmentedButtonRow,
  Slider,
  Spacer,
  Switch,
  Text,
} from "@expo/ui/jetpack-compose";
import {
  clip,
  fillMaxWidth,
  height,
  padding,
  Shapes,
} from "@expo/ui/jetpack-compose/modifiers";
import { useRouter } from "expo-router";
import { use, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { Linking } from "react-native";

import { appConfig } from "@/config/app";
import { AppSettingsContext } from "@/context/AppSettings";
import { RevenueCatContext } from "@/context/RevenueCatContext";
import i18next, {
  LANGUAGE_LABELS,
  resolveDeviceLanguage,
} from "@/i18n/i18next";
import { useBrandColors, useSystemColors } from "@/theme/colors";
import {
  type BorderRadiusPreset,
  type BorderWidthPreset,
  type SpacingPreset,
} from "@/theme/dimensions";
import * as Clipboard from "expo-clipboard";
import { impactAsync, ImpactFeedbackStyle } from "expo-haptics";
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

function cornerRadii(radius: number, position?: "leading" | "trailing") {
  const inner = Math.min(radius > 0 ? 4 : 0, radius);
  switch (position) {
    case "leading":
      return {
        topStart: radius,
        topEnd: radius,
        bottomStart: inner,
        bottomEnd: inner,
      };
    case "trailing":
      return {
        topStart: inner,
        topEnd: inner,
        bottomStart: radius,
        bottomEnd: radius,
      };
    default:
      return {
        topStart: inner,
        topEnd: inner,
        bottomStart: inner,
        bottomEnd: inner,
      };
  }
}

export function SettingsScreen() {
  const {
    settings,
    SPACING,
    BORDER_RADIUS,
    setSpacing,
    setBorderRadius,
    setBorderWidth,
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

  const borderWidthIndex = BORDER_WIDTH_OPTIONS.indexOf(settings.borderWidth);

  return (
    <Host style={{ flex: 1 }}>
      <LazyColumn
        verticalArrangement={{ spacedBy: SPACING.SM }}
        contentPadding={{
          start: SPACING.MD,
          end: SPACING.MD,
          top: SPACING.MD,
          bottom: SPACING.XL,
        }}
      >
        {/* ── Plan ──────────────────────────────────────────── */}
        <Text
          color={systemColors.text}
          style={{ typography: "labelLarge" }}
          modifiers={[]}
        >
          {t("plan")}
        </Text>

        <Column verticalArrangement={{ spacedBy: 2 }}>
          <ListItem
            colors={{ containerColor: systemColors.secondaryBackground }}
            modifiers={[
              clip(
                Shapes.RoundedCorner(
                  cornerRadii(
                    BORDER_RADIUS.MD,
                    isProUser && activeSubscription?.expirationDate
                      ? "leading"
                      : undefined,
                  ),
                ),
              ),
            ]}
          >
            <ListItem.HeadlineContent>
              <Text style={{ typography: "titleMedium" }}>{t("plan")}</Text>
            </ListItem.HeadlineContent>
            <ListItem.TrailingContent>
              <Text
                color={isProUser ? brandColors.primary : systemColors.text}
                style={{ typography: "bodyLarge", fontWeight: "bold" }}
              >
                {isProUser ? t("pro") : t("free")}
                {customerInfo?.entitlements.active[
                  appConfig.monetization.entitlements[0]
                ]?.productIdentifier
                  ? ` - ${customerInfo.entitlements.active[appConfig.monetization.entitlements[0]].productIdentifier}`
                  : ""}
              </Text>
            </ListItem.TrailingContent>
          </ListItem>

          {isProUser && (
            <ListItem
              colors={{ containerColor: systemColors.secondaryBackground }}
              modifiers={[
                clip(
                  Shapes.RoundedCorner(
                    cornerRadii(
                      BORDER_RADIUS.MD,
                      activeSubscription?.expirationDate
                        ? undefined
                        : "trailing",
                    ),
                  ),
                ),
              ]}
            >
              <ListItem.HeadlineContent>
                <Text style={{ typography: "titleMedium" }}>{t("status")}</Text>
              </ListItem.HeadlineContent>
              <ListItem.TrailingContent>
                <Text
                  color={
                    activeSubscription?.isCancelled ? "#f59e0b" : "#10b981"
                  }
                  style={{ typography: "bodyLarge", fontWeight: "bold" }}
                >
                  {activeSubscription?.isCancelled
                    ? t("cancelled")
                    : t("active")}
                </Text>
              </ListItem.TrailingContent>
            </ListItem>
          )}

          {isProUser && activeSubscription?.expirationDate && (
            <ListItem
              colors={{ containerColor: systemColors.secondaryBackground }}
              modifiers={[
                clip(
                  Shapes.RoundedCorner(
                    cornerRadii(BORDER_RADIUS.MD, "trailing"),
                  ),
                ),
              ]}
            >
              <ListItem.HeadlineContent>
                <Text style={{ typography: "titleMedium" }}>
                  {activeSubscription.willRenew
                    ? t("renewsOn")
                    : t("expiresOn")}
                </Text>
              </ListItem.HeadlineContent>
              <ListItem.TrailingContent>
                <Text style={{ typography: "bodyMedium" }}>
                  {activeSubscription.expirationDate}
                </Text>
              </ListItem.TrailingContent>
            </ListItem>
          )}
        </Column>

        {isProUser && (
          <Text
            color={systemColors.secondaryText}
            style={{ typography: "bodySmall" }}
            modifiers={[padding(SPACING.XS, 0, 0, 0)]}
          >
            {t("subscriptionFooter")}
          </Text>
        )}

        <Column verticalArrangement={{ spacedBy: SPACING.XS }}>
          {isProUser ? (
            <OutlinedButton
              onClick={() => router.push("/(paywall)")}
              modifiers={[fillMaxWidth()]}
            >
              <Text>{t("managePlan")}</Text>
            </OutlinedButton>
          ) : (
            <Button
              onClick={() => router.push("/(paywall)")}
              modifiers={[fillMaxWidth()]}
            >
              <Text>{t("unlockFullAccess")}</Text>
            </Button>
          )}
        </Column>

        {customerInfo?.originalAppUserId && (
          <OutlinedButton
            onClick={async () => {
              impactAsync(ImpactFeedbackStyle.Medium);
              await Clipboard.setStringAsync(
                customerInfo.originalAppUserId ?? "",
              );
              toast.success(t("userIdCopiedToClipboard"));
            }}
          >
            <Text style={{ typography: "labelSmall" }}>
              {customerInfo.originalAppUserId.replace(
                "$RCAnonymousID:",
                "User ID: ",
              )}
            </Text>
          </OutlinedButton>
        )}

        <HorizontalDivider
          modifiers={[padding(0, SPACING.MD, 0, SPACING.MD)]}
        />

        {/* ── Appearance ─────────────────────────────────────── */}
        <Text
          color={systemColors.text}
          style={{ typography: "labelLarge" }}
          modifiers={[]}
        >
          {t("appearance")}
        </Text>

        <Column verticalArrangement={{ spacedBy: 2 }}>
          {/* Spacing */}
          <ListItem
            colors={{ containerColor: systemColors.secondaryBackground }}
            modifiers={[
              clip(
                Shapes.RoundedCorner(cornerRadii(BORDER_RADIUS.MD, "leading")),
              ),
            ]}
          >
            <ListItem.HeadlineContent>
              <Text style={{ typography: "titleMedium" }}>{t("spacing")}</Text>
            </ListItem.HeadlineContent>
            <ListItem.SupportingContent>
              <Column modifiers={[fillMaxWidth()]}>
                <Text
                  color={systemColors.secondaryText}
                  style={{ typography: "bodySmall" }}
                >
                  {t("spacingDescription")}
                </Text>
                <Spacer modifiers={[height(SPACING.XS)]} />
                <SingleChoiceSegmentedButtonRow modifiers={[fillMaxWidth()]}>
                  {SPACING_OPTIONS.map((opt) => (
                    <SegmentedButton
                      key={opt}
                      selected={settings.spacing === opt}
                      onClick={() => setSpacing(opt)}
                    >
                      <SegmentedButton.Label>
                        <Text>{opt}</Text>
                      </SegmentedButton.Label>
                    </SegmentedButton>
                  ))}
                </SingleChoiceSegmentedButtonRow>
              </Column>
            </ListItem.SupportingContent>
          </ListItem>

          {/* Corner Radius */}
          <ListItem
            modifiers={[
              clip(Shapes.RoundedCorner(cornerRadii(BORDER_RADIUS.MD))),
            ]}
          >
            <ListItem.HeadlineContent>
              <Text style={{ typography: "titleMedium" }}>
                {t("cornerRadius")}
              </Text>
            </ListItem.HeadlineContent>
            <ListItem.SupportingContent>
              <Column modifiers={[fillMaxWidth()]}>
                <Text
                  color={systemColors.secondaryText}
                  style={{ typography: "bodySmall" }}
                >
                  {t("cornerRadiusDescription")}
                </Text>
                {/* Preview */}
                {/* <Row
                  horizontalArrangement="center"
                  verticalAlignment="center"
                  modifiers={[
                    fillMaxWidth(),
                    height(48),
                    clip(
                      Shapes.RoundedCorner({
                        topStart: BORDER_RADIUS.MD,
                        topEnd: BORDER_RADIUS.MD,
                        bottomStart: BORDER_RADIUS.MD,
                        bottomEnd: BORDER_RADIUS.MD,
                      }),
                    ),
                    background(brand.accent),
                  ]}
                >
                  <Text
                    color={systemColors.secondaryBackground}
                    style={{ typography: "bodyLarge" }}
                  >
                    Preview
                  </Text>
                </Row> */}
                <Spacer modifiers={[height(SPACING.SM)]} />
                <SingleChoiceSegmentedButtonRow modifiers={[fillMaxWidth()]}>
                  {BORDER_RADIUS_OPTIONS.map((opt) => (
                    <SegmentedButton
                      key={opt}
                      selected={settings.borderRadius === opt}
                      onClick={() => setBorderRadius(opt)}
                    >
                      <SegmentedButton.Label>
                        <Text>{opt}</Text>
                      </SegmentedButton.Label>
                    </SegmentedButton>
                  ))}
                </SingleChoiceSegmentedButtonRow>
              </Column>
            </ListItem.SupportingContent>
          </ListItem>

          {/* Border Width — stepped slider */}
          <ListItem
            colors={{ containerColor: systemColors.secondaryBackground }}
            modifiers={[
              clip(
                Shapes.RoundedCorner(cornerRadii(BORDER_RADIUS.MD, "trailing")),
              ),
            ]}
          >
            <ListItem.HeadlineContent>
              <Text style={{ typography: "titleMedium" }}>
                {t("borderWidth")}
              </Text>
            </ListItem.HeadlineContent>
            <ListItem.SupportingContent>
              <Column modifiers={[fillMaxWidth()]}>
                <Text
                  color={systemColors.secondaryText}
                  style={{ typography: "bodySmall" }}
                >
                  {t("borderWidthDescription")}
                </Text>
                <Spacer modifiers={[height(SPACING.XS)]} />
                <Row
                  horizontalArrangement="spaceBetween"
                  modifiers={[fillMaxWidth()]}
                >
                  {BORDER_WIDTH_OPTIONS.map((opt) => (
                    <Text
                      key={opt}
                      color={
                        settings.borderWidth === opt
                          ? systemColors.text
                          : undefined
                      }
                      style={{
                        typography: "labelSmall",
                        fontWeight:
                          settings.borderWidth === opt ? "bold" : "normal",
                      }}
                    >
                      {opt}
                    </Text>
                  ))}
                </Row>
                <Slider
                  value={borderWidthIndex}
                  min={0}
                  max={BORDER_WIDTH_OPTIONS.length - 1}
                  steps={BORDER_WIDTH_OPTIONS.length - 2}
                  onValueChange={(v) =>
                    setBorderWidth(BORDER_WIDTH_OPTIONS[Math.round(v)])
                  }
                  modifiers={[fillMaxWidth()]}
                />
              </Column>
            </ListItem.SupportingContent>
          </ListItem>
        </Column>

        {appConfig.i18n.enabled && (
          <>
            <HorizontalDivider
              modifiers={[padding(0, SPACING.MD, 0, SPACING.MD)]}
            />

            <Text
              color={systemColors.text}
              style={{ typography: "labelLarge" }}
              modifiers={[]}
            >
              {t("language")}
            </Text>

            <Column verticalArrangement={{ spacedBy: 0 }}>
              <Row
                verticalAlignment="center"
                horizontalArrangement={{ spacedBy: SPACING.SM }}
              >
                <RadioButton
                  selected={settings.language === null}
                  onClick={() => {
                    setLanguage(null);
                    i18next.changeLanguage(resolveDeviceLanguage());
                  }}
                />
                <Text color={systemColors.text}>{t("deviceLanguage")}</Text>
              </Row>
              {(appConfig.i18n.supportedLanguages as unknown as string[]).map(
                (code) => (
                  <Row
                    key={code}
                    verticalAlignment="center"
                    horizontalArrangement={{ spacedBy: SPACING.SM }}
                  >
                    <RadioButton
                      selected={settings.language === code}
                      onClick={() => {
                        i18next.changeLanguage(code);
                        setLanguage(code);
                      }}
                    />
                    <Text color={systemColors.text}>
                      {LANGUAGE_LABELS[code] ?? code}
                    </Text>
                  </Row>
                ),
              )}
            </Column>
          </>
        )}

        <HorizontalDivider
          modifiers={[padding(0, SPACING.MD, 0, SPACING.MD)]}
        />

        {/* ── Support ───────────────────────────────────────────── */}
        <Text
          color={systemColors.text}
          style={{ typography: "labelLarge" }}
          modifiers={[]}
        >
          {t("support")}
        </Text>

        <Column verticalArrangement={{ spacedBy: SPACING.XS }}>
          <Button
            onClick={() => Linking.openURL(`mailto:${appConfig.contactEmail}`)}
            modifiers={[fillMaxWidth()]}
          >
            <Text>{t("contactUs")}</Text>
          </Button>
        </Column>

        <HorizontalDivider
          modifiers={[padding(0, SPACING.MD, 0, SPACING.MD)]}
        />

        {/* ── Legal ────────────────────────────────────────────── */}
        <Text
          color={systemColors.text}
          style={{ typography: "labelLarge" }}
          modifiers={[]}
        >
          {t("legal")}
        </Text>

        <Column verticalArrangement={{ spacedBy: SPACING.XS }}>
          <OutlinedButton
            onClick={() => router.push("/privacy-policy")}
            modifiers={[fillMaxWidth()]}
          >
            <Text>{t("privacyPolicy")}</Text>
          </OutlinedButton>
          <OutlinedButton
            onClick={() => router.push("/terms-of-service")}
            modifiers={[fillMaxWidth()]}
          >
            <Text>{t("termsOfService")}</Text>
          </OutlinedButton>
        </Column>

        {__DEV__ && (
          <>
            <HorizontalDivider
              modifiers={[padding(0, SPACING.MD, 0, SPACING.MD)]}
            />

            {/* ── Developer ──────────────────────────────────────── */}
            <Text
              color={systemColors.text}
              style={{ typography: "labelLarge" }}
              modifiers={[]}
            >
              {t("developer")}
            </Text>

            <Column verticalArrangement={{ spacedBy: 2 }}>
              {/* Onboarding */}
              <ListItem
                colors={{ containerColor: systemColors.secondaryBackground }}
                modifiers={[
                  clip(
                    Shapes.RoundedCorner(
                      cornerRadii(BORDER_RADIUS.MD, "leading"),
                    ),
                  ),
                ]}
              >
                <ListItem.HeadlineContent>
                  <Text style={{ typography: "titleMedium" }}>
                    {t("onboarding")}
                  </Text>
                </ListItem.HeadlineContent>
                <ListItem.SupportingContent>
                  <Text
                    color={systemColors.secondaryText}
                    style={{ typography: "bodySmall" }}
                  >
                    {t("onboardingDescription")}
                  </Text>
                </ListItem.SupportingContent>
                <ListItem.TrailingContent>
                  <Switch
                    value={!settings.isOnboarded}
                    onCheckedChange={(v) =>
                      updateSettingsSync({
                        isOnboarded: !v,
                        ...(v && { hasSeenPaywall: false }),
                      })
                    }
                  />
                </ListItem.TrailingContent>
              </ListItem>

              {/* Paywall */}
              <ListItem
                colors={{ containerColor: systemColors.secondaryBackground }}
                modifiers={[
                  clip(
                    Shapes.RoundedCorner(
                      cornerRadii(BORDER_RADIUS.MD, "trailing"),
                    ),
                  ),
                ]}
              >
                <ListItem.HeadlineContent>
                  <Text style={{ typography: "titleMedium" }}>
                    {t("paywall")}
                  </Text>
                </ListItem.HeadlineContent>
                <ListItem.SupportingContent>
                  <Text
                    color={systemColors.secondaryText}
                    style={{ typography: "bodySmall" }}
                  >
                    {t("paywallDescription")}
                  </Text>
                </ListItem.SupportingContent>
                <ListItem.TrailingContent>
                  <Switch
                    value={!settings.hasSeenPaywall}
                    onCheckedChange={(v) =>
                      updateSettingsSync({ hasSeenPaywall: !v })
                    }
                  />
                </ListItem.TrailingContent>
              </ListItem>
            </Column>

            <HorizontalDivider
              modifiers={[padding(0, SPACING.MD, 0, SPACING.MD)]}
            />

            {/* ── Reference ──────────────────────────────────────── */}
            <Text
              color={systemColors.text}
              style={{ typography: "labelLarge" }}
              modifiers={[]}
            >
              {t("reference")}
            </Text>

            <Column verticalArrangement={{ spacedBy: 2 }}>
              <Button
                onClick={() => {
                  router.push("/settings/reference");
                }}
                modifiers={[fillMaxWidth()]}
              >
                <Text>{t("themeReference")}</Text>
              </Button>
            </Column>

            {/* Reset */}
            <OutlinedButton
              onClick={resetSettings}
              modifiers={[fillMaxWidth()]}
            >
              <Text>{t("resetAllSettings", { ns: "common" })}</Text>
            </OutlinedButton>
          </>
        )}
      </LazyColumn>
    </Host>
  );
}
