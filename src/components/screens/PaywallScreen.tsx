import { appConfig } from "@/config/app";
import { AppSettingsContext } from "@/context/AppSettings";
import { RevenueCatContext } from "@/context/RevenueCatContext";
import { useSystemColors } from "@/theme/colors";
import { Text } from "@codewithbeto/ui";
import { Link, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { PressableScale } from "pressto";
import { use, useState } from "react";
import { useTranslation } from "react-i18next";
import { ActivityIndicator, StyleSheet, View } from "react-native";
import { type PurchasesPackage } from "react-native-purchases";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { OfferingCard } from "../paywall/OfferingCard";
import { PaywallBackground } from "../paywall/PaywallBackground";
import { GlassButton } from "../ui/button";

type BillingPeriod = "weekly" | "monthly";

export function PaywallScreen() {
  const router = useRouter();
  const { top, bottom } = useSafeAreaInsets();
  const { secondaryText, text, link } = useSystemColors();
  const { SPACING } = use(AppSettingsContext);
  const { offerings, customerInfo, purchase, restorePurchases } =
    use(RevenueCatContext);
  const { t } = useTranslation();

  const [selectedPeriod, setSelectedPeriod] =
    useState<BillingPeriod>("monthly");
  const [isPurchasing, setIsPurchasing] = useState(false);

  const currentOffering = offerings?.current;
  const weeklyPackage = currentOffering?.weekly;
  const monthlyPackage = currentOffering?.monthly;
  const selectedPackage =
    selectedPeriod === "weekly" ? weeklyPackage : monthlyPackage;

  const handleDismiss = () => {
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace("/(tabs)/(home)");
  };

  const handlePurchase = async (pkg: PurchasesPackage) => {
    setIsPurchasing(true);
    const success = await purchase(pkg);
    setIsPurchasing(false);

    if (success) handleDismiss();
  };

  const handleRestore = async () => {
    if (isPurchasing) return;
    const success = await restorePurchases();
    if (success) handleDismiss();
  };

  if (!appConfig.features.payments) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          gap: SPACING.MD,
        }}
      >
        <Text weight="bold" type="2xl" style={{ color: text }}>
          Payments are disabled
        </Text>
        <Text type="base" style={{ color: secondaryText, textAlign: "center" }}>
          Please enable payments in the app.ts file (features.payments: true)
        </Text>

        <Link dismissTo href="/(tabs)/(home)" style={{ color: link }}>
          Go back
        </Link>
      </View>
    );
  }

  return (
    <>
      <StatusBar hidden />
      <PaywallBackground uri={appConfig.paywall.backgroundImage} />

      {/* Content */}
      <View
        style={{
          paddingTop: top,
          flex: 1,
          zIndex: 2, // Above the background (which has zIndex 1)
          padding: SPACING.MD,
          paddingBottom: bottom,
        }}
      >
        {/* Plan Selection */}
        <View style={styles.planSection}>
          <Text
            type="4xl"
            weight="bold"
            style={[styles.heroTitle, { color: text }]}
          >
            {t("title", { ns: "paywall" })}
          </Text>
          <Text
            type="base"
            weight={500}
            style={[styles.heroSubtitle, { color: secondaryText }]}
          >
            {t("description", { ns: "paywall" })}
          </Text>

          {currentOffering && weeklyPackage && monthlyPackage ? (
            <>
              <View style={{ flexDirection: "column", gap: 12 }}>
                <OfferingCard
                  title={t("monthly", { ns: "paywall" })}
                  term="Month"
                  package={monthlyPackage}
                  onPress={() => setSelectedPeriod("monthly")}
                  isSelected={selectedPeriod === "monthly"}
                  isCurrentPlan={customerInfo?.activeSubscriptions?.includes(
                    monthlyPackage.product.identifier,
                  )}
                  discountBadge={t("saveBadge", {
                    ns: "paywall",
                    percent: 50,
                  })}
                />
                <OfferingCard
                  title={t("weekly", { ns: "paywall" })}
                  term="Week"
                  package={weeklyPackage}
                  onPress={() => setSelectedPeriod("weekly")}
                  isSelected={selectedPeriod === "weekly"}
                  isCurrentPlan={customerInfo?.activeSubscriptions?.includes(
                    weeklyPackage.product.identifier,
                  )}
                />
              </View>

              <GlassButton
                title={t("subscribe", { ns: "paywall" })}
                onPress={() => {
                  if (selectedPackage) handlePurchase(selectedPackage);
                }}
                loading={isPurchasing}
              />
            </>
          ) : (
            <View style={styles.loadingContainer}>
              <ActivityIndicator color={secondaryText} />
              <Text type="base" style={{ color: secondaryText }}>
                {t("loadingPlans", { ns: "paywall" })}
              </Text>
            </View>
          )}
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <PressableScale onPress={handleRestore}>
            <Text
              weight="500"
              style={{ color: secondaryText, textAlign: "center" }}
            >
              {t("restore", { ns: "paywall" })}
            </Text>
          </PressableScale>

          <View style={styles.legalLinks}>
            <PressableScale onPress={() => router.push("/terms-of-service")}>
              <Text type="xs" style={{ color: secondaryText }}>
                {t("termsOfService", { ns: "paywall" })}
              </Text>
            </PressableScale>
            <Text type="xs" style={{ color: secondaryText }}>
              •
            </Text>
            <PressableScale onPress={() => router.push("/privacy-policy")}>
              <Text type="xs" style={{ color: secondaryText }}>
                {t("privacyPolicy", { ns: "paywall" })}
              </Text>
            </PressableScale>
          </View>

          <Text type="xs" style={{ textAlign: "center", color: secondaryText }}>
            {t("fairUse", { ns: "paywall" })}
          </Text>
        </View>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  heroTitle: {
    letterSpacing: -1,
    textAlign: "center",
  },
  heroSubtitle: {
    textAlign: "center",
    lineHeight: 26,
  },
  planSection: {
    flex: 1,
    justifyContent: "flex-end",
    gap: 16,
  },
  loadingContainer: {
    paddingVertical: 40,
    alignItems: "center",
    gap: 8,
  },
  footer: {
    flex: 0.13,
    flexDirection: "column",
    justifyContent: "flex-end",
    gap: 4,
  },
  legalLinks: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 6,
    marginBottom: 3,
  },
});
