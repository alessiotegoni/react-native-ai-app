import { GenerationContext } from "@/context/GenerationContext";
import { useBrandColors, useSystemColors } from "@/theme/colors";
import { BORDER_WIDTH, SPACING } from "@/theme/dimensions";
import { Text } from "@codewithbeto/ui";
import * as Haptics from "expo-haptics";
import { Image } from "expo-image";
import { use, useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Platform, StyleSheet, View } from "react-native";
import { TextShimmer } from "../ui/TextShimmer";

const THUMBNAIL_SIZE = 56;
const MESSAGE_CYCLE_MS = 3000;
const SHIMMER_MASK_HEIGHT = 70;

export function GenerationLoading() {
  const { activeGenerationUris } = use(GenerationContext);
  const brand = useBrandColors();
  const { secondaryText, text } = useSystemColors();
  const { t } = useTranslation("generation");
  const hasImages = activeGenerationUris.length > 0;

  const LOADING_MESSAGES = useMemo(
    () => [
      t("loadingMessages.starting"),
      t("loadingMessages.warmingUp"),
      t("loadingMessages.summoning"),
      t("loadingMessages.drawing"),
      t("loadingMessages.almostThere"),
      t("loadingMessages.finishing"),
      t("loadingMessages.perfecting"),
      t("loadingMessages.mixing"),
      t("loadingMessages.calibrating"),
      t("loadingMessages.justAMoment"),
    ],
    [t],
  );

  const [messageIndex, setMessageIndex] = useState(0);

  useEffect(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Rigid);
    const vibrationInterval = setInterval(() => {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Rigid);
    }, 2000);
    return () => clearInterval(vibrationInterval);
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setMessageIndex((prev) => (prev + 1) % LOADING_MESSAGES.length);
    }, MESSAGE_CYCLE_MS);
    return () => clearInterval(interval);
  }, []);

  return (
    <View style={styles.container}>
      <TextShimmer
        text={LOADING_MESSAGES[messageIndex]}
        color={Platform.select({ android: secondaryText })}
        colorDark={Platform.select({ android: text })}
      />

      {hasImages && (
        <View style={styles.thumbnailRow}>
          {activeGenerationUris.slice(0, 3).map((uri, index) => (
            <Image
              key={uri}
              source={{ uri }}
              style={[
                styles.thumbnail,
                {
                  borderColor: brand.primary,
                  borderWidth: BORDER_WIDTH.MEDIUM,
                  marginLeft: index > 0 ? -SPACING.SM : 0,
                },
              ]}
              contentFit="cover"
              transition={300}
            />
          ))}
          {activeGenerationUris.length > 3 && (
            <View
              style={[
                styles.thumbnail,
                styles.extraBadge,
                {
                  backgroundColor: brand.primary,
                  marginLeft: -SPACING.SM,
                },
              ]}
            >
              <Text type="sm" weight="700" style={{ color: brand.onPrimary }}>
                +{activeGenerationUris.length - 3}
              </Text>
            </View>
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 0.5,
    alignItems: "center",
    justifyContent: "center",
    padding: SPACING.LG,
  },
  thumbnailRow: {
    position: "absolute",
    top: "15%",
    marginBottom: SHIMMER_MASK_HEIGHT / 2,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },
  thumbnail: {
    width: THUMBNAIL_SIZE,
    height: THUMBNAIL_SIZE,
    borderRadius: THUMBNAIL_SIZE / 2,
  },
  extraBadge: {
    alignItems: "center",
    justifyContent: "center",
  },
});
