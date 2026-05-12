import { useBrandColors } from "@/theme/colors";
import { BORDER_RADIUS, BORDER_WIDTH } from "@/theme/dimensions";
import { Text } from "@codewithbeto/ui";
import { Button, ContextMenu, Host, HStack } from "@expo/ui/swift-ui";
import { frame, padding } from "@expo/ui/swift-ui/modifiers";
import * as Haptics from "expo-haptics";
import { Image as ExpoImage } from "expo-image";
import { memo } from "react";
import { useTranslation } from "react-i18next";
import { StyleSheet, View } from "react-native";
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
  const { t } = useTranslation();
  const hasMultiple = imageCount > 1 && secondUri;
  const extraCount = imageCount - 2;

  return (
    <View>
      <Host matchContents>
        <ContextMenu
          modifiers={[
            frame({
              width: hasMultiple ? THUMBNAIL_SIZE + 20 : THUMBNAIL_SIZE,
              height: THUMBNAIL_SIZE,
            }),
            padding({ vertical: 9 }),
          ]}
        >
          <ContextMenu.Items>
            <Button
              systemImage="square.and.arrow.down"
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                onSave();
              }}
              label={t("saveToGallery")}
            />
            <Button
              systemImage="square.and.arrow.up"
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                onShare();
              }}
              label={t("share")}
            />
            <Button
              systemImage="trash"
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                onDelete();
              }}
              role="destructive"
              label={t("delete")}
            />
          </ContextMenu.Items>
          <ContextMenu.Trigger>
            <Button onPress={onPress}>
              <HStack spacing={-20}>
                <ExpoImage
                  source={{ uri }}
                  style={{
                    width: THUMBNAIL_SIZE,
                    height: THUMBNAIL_SIZE,
                    borderRadius: THUMBNAIL_SIZE / 2,
                    borderWidth: BORDER_WIDTH.MEDIUM || 2,
                    borderColor: isActive ? brand.primary : "transparent",
                  }}
                />
                {hasMultiple && (
                  <ExpoImage
                    source={{ uri: secondUri }}
                    style={{
                      width: THUMBNAIL_SIZE,
                      height: THUMBNAIL_SIZE,
                      borderRadius: THUMBNAIL_SIZE / 2,
                      borderWidth: BORDER_WIDTH.MEDIUM || 2,
                      borderColor: isActive ? brand.primary : "transparent",
                    }}
                  />
                )}
              </HStack>
            </Button>
          </ContextMenu.Trigger>
        </ContextMenu>
      </Host>
      {extraCount > 0 && (
        <View
          style={[styles.badge, { backgroundColor: brand.primary }]}
          pointerEvents="none"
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
