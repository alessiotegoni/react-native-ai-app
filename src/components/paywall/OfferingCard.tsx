import { AppSettingsContext } from "@/context/AppSettings";
import { useBrandColors, useSystemColors } from "@/theme/colors";
import { Text } from "@codewithbeto/ui";
import { SymbolView } from "expo-symbols";
import { PressableScale } from "pressto";
import { use, useState } from "react";
import { useTranslation } from "react-i18next";
import { Platform, View } from "react-native";
import type { PurchasesPackage } from "react-native-purchases";

type OfferingCardProps = {
  title: string;
  package: PurchasesPackage;
  onPress?: () => void;
  isCurrentPlan?: boolean;
  isSelected?: boolean;
  disabled?: boolean;
  term: "Week" | "Month";
  discountBadge?: string;
};

export function OfferingCard({
  title,
  package: pkg,
  onPress,
  isCurrentPlan = false,
  disabled = false,
  isSelected = false,
  term,
  discountBadge,
}: OfferingCardProps) {
  const { text, secondaryText, secondaryBackground, background, separator } =
    useSystemColors();
  const brand = useBrandColors();
  const { BORDER_RADIUS, SPACING, BORDER_WIDTH } = use(AppSettingsContext);
  const { t } = useTranslation();
  const [isPurchasing, setIsPurchasing] = useState(false);

  const handlePress = async () => {
    if (disabled || isCurrentPlan || !onPress || isPurchasing) return;

    try {
      setIsPurchasing(true);
      onPress();
    } catch (error) {
      console.error("Purchase error:", error);
    } finally {
      setIsPurchasing(false);
    }
  };

  const product = pkg.product;

  return (
    <PressableScale
      onPress={handlePress}
      style={{
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: SPACING.SM,
        paddingHorizontal: SPACING.MD,
        paddingVertical: SPACING.SM,
        borderWidth: 1,
        borderRadius: BORDER_RADIUS.LG,
        borderCurve: "continuous",
        borderColor: isSelected ? brand.primary : "transparent",
        backgroundColor: isSelected ? background : secondaryBackground,
      }}
    >
      <View
        style={{ flexDirection: "row", alignItems: "center", gap: SPACING.SM }}
      >
        <SymbolView
          name={
            isSelected
              ? { ios: "checkmark.circle.fill", android: "check_circle" }
              : { ios: "circle.fill", android: "circle" }
          }
          colors={
            isSelected ? [brand.onPrimary, brand.primary] : [text, background]
          }
          tintColor={isSelected ? brand.primary : separator}
        />
        <View
          style={{
            flexDirection: "column",
            gap: SPACING.XS,
            marginBottom: SPACING.SM,
          }}
        >
          <Text weight="bold" style={{ color: text }}>
            {title}
          </Text>
          <Text weight={500} type="base" style={{ color: secondaryText }}>
            {product.priceString.replace(/\s/g, "")}/
            {t(`per${term}`, { ns: "paywall" }).replace("/", "")}
          </Text>
        </View>
      </View>

      {product.pricePerWeekString && (
        <Text type="sm" style={{ color: secondaryText }}>
          {product.pricePerWeekString.replace(/\s/g, "")}/
          {t("perWeek", { ns: "paywall" }).replace("/", "")}
        </Text>
      )}

      {discountBadge && !isCurrentPlan && (
        <View
          style={{
            position: "absolute",
            top: -SPACING.SM,
            right: SPACING.MD,
            backgroundColor: brand.primary,
            paddingHorizontal: Platform.select({
              ios: SPACING.SM,
              android: SPACING.MD,
            }),
            paddingVertical: SPACING.XXS,
            borderRadius: BORDER_RADIUS.FULL,
          }}
        >
          <Text weight={600} type="xs" style={{ color: brand.onPrimary }}>
            {discountBadge}
          </Text>
        </View>
      )}

      {isCurrentPlan && (
        <View
          style={{
            position: "absolute",
            top: -SPACING.SM,
            right: SPACING.MD,
            backgroundColor: secondaryBackground,
            paddingHorizontal: SPACING.SM,
            borderRadius: BORDER_RADIUS.FULL,
          }}
        >
          <Text weight={600} type="xs" style={{ color: brand.onAccent }}>
            {t("currentPlan", { ns: "paywall" })}
          </Text>
        </View>
      )}
    </PressableScale>
  );
}
