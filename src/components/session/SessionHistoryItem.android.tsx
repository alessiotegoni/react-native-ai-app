import { useBrandColors, useSystemColors } from "@/theme/colors";
import { BORDER_RADIUS, BORDER_WIDTH } from "@/theme/dimensions";
import { Text } from "@codewithbeto/ui";
import * as Haptics from "expo-haptics";
import { Image as ExpoImage } from "expo-image";
import { PressableScale } from "pressto";
import { memo } from "react";
import { useTranslation } from "react-i18next";
import { Alert, StyleSheet, View } from "react-native";
import type { SessionHistoryItemProps } from "./SessionHistoryItem.types";

const THUMBNAIL_SIZE = 40;
const BADGE_SIZE = 18;

function SessionHistoryItemComponent({
  uri,
  secondUri,
  imageCount,
  onSave,
  onShare,
  onDelete,
  isActive,
  onPress,
}: SessionHistoryItemProps) {
  const brand = useBrandColors();
  const system = useSystemColors();
  const { t } = useTranslation();
  const hasMultiple = imageCount > 1 && secondUri;
  const extraCount = imageCount - 2;

  function handleLongPress() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    Alert.alert("Options", undefined, [
      {
        text: t("saveToGallery"),
        onPress: () => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
          onSave();
        },
      },
      {
        text: t("share"),
        onPress: () => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
          onShare();
        },
      },
      {
        text: t("delete"),
        style: "destructive",
        onPress: () => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
          onDelete();
        },
      },
      { text: t("close"), style: "cancel" },
    ]);
  }

  const borderColor = isActive ? brand.primary : "transparent";

  return (
    <PressableScale onPress={onPress} onLongPress={handleLongPress}>
      <View style={styles.row}>
        <ExpoImage
          source={{ uri }}
          style={[
            styles.thumbnail,
            {
              borderColor,
              borderWidth: BORDER_WIDTH.MEDIUM || 2,
            },
          ]}
        />
        {hasMultiple && (
          <ExpoImage
            source={{ uri: secondUri }}
            style={[
              styles.thumbnail,
              styles.overlapping,
              {
                borderColor,
                borderWidth: BORDER_WIDTH.MEDIUM || 2,
                backgroundColor: system.background,
              },
            ]}
          />
        )}
        {extraCount > 0 && (
          <View
            style={[styles.badge, { backgroundColor: brand.primary }]}
          >
            <Text
              type="xs"
              weight="700"
              style={{ color: brand.onPrimary, fontSize: 10 }}
            >
              +{extraCount}
            </Text>
          </View>
        )}
      </View>
    </PressableScale>
  );
}

export const SessionHistoryItem = memo(
  SessionHistoryItemComponent,
  (prevProps, nextProps) =>
    prevProps.uri === nextProps.uri &&
    prevProps.secondUri === nextProps.secondUri &&
    prevProps.imageCount === nextProps.imageCount &&
    prevProps.isActive === nextProps.isActive,
);

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
  },
  thumbnail: {
    width: THUMBNAIL_SIZE,
    height: THUMBNAIL_SIZE,
    borderRadius: THUMBNAIL_SIZE / 2,
  },
  overlapping: {
    marginLeft: -20,
  },
  badge: {
    position: "absolute",
    top: 0,
    right: 0,
    width: BADGE_SIZE,
    height: BADGE_SIZE,
    borderRadius: BORDER_RADIUS.FULL,
    alignItems: "center",
    justifyContent: "center",
  },
});
