import { GenerationContext } from "@/context/GenerationContext";
import { BLURHASH } from "@/core/image-cache";
import { useSystemColors } from "@/theme/colors";
import { BORDER_RADIUS, SPACING } from "@/theme/dimensions";
import {
  ContextMenu,
  Host,
  HStack,
  Button as SwiftUIButton,
  Image as SwiftUIImage,
} from "@expo/ui/swift-ui";
import { frame, glassEffect, padding } from "@expo/ui/swift-ui/modifiers";
import * as Haptics from "expo-haptics";
import { Image } from "expo-image";
import { use } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import type { GenerationResultImageProps } from "./GenerationResultImage.types";

const REMOVE_BUTTON_SIZE = 28;

export function GenerationResultImage({
  uri,
  onPress,
  onRemove,
  isSingleImage,
}: GenerationResultImageProps) {
  const { saveImage, shareImage } = use(GenerationContext);
  const { secondaryText } = useSystemColors();

  const imageWidth = isSingleImage ? "100%" : "48%";
  const imageHeight = isSingleImage ? 400 : 200;

  return (
    <View
      style={[styles.container, { width: imageWidth, height: imageHeight }]}
    >
      <Host matchContents style={styles.hostFill} ignoreSafeArea="all">
        <ContextMenu>
          <ContextMenu.Items>
            <SwiftUIButton
              systemImage="square.and.arrow.down"
              onPress={() => {
                Haptics.notificationAsync(
                  Haptics.NotificationFeedbackType.Success,
                );
                saveImage(uri);
              }}
              label="Save to Gallery"
            />
            <SwiftUIButton
              systemImage="square.and.arrow.up"
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                shareImage(uri);
              }}
              label="Share"
            />
            <SwiftUIButton
              systemImage="trash"
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Soft);
                onRemove();
              }}
              role="destructive"
              label="Remove"
            />
          </ContextMenu.Items>
          <ContextMenu.Trigger>
            <Pressable
              onPress={onPress}
              onLongPress={() => {
                // prevents navigating to the preview screen (in this case we want to show the context menu)
              }}
            >
              <Image
                source={{ uri }}
                placeholder={{ blurhash: BLURHASH }}
                cachePolicy="memory-disk"
                style={[styles.image, { height: imageHeight }]}
                contentFit="cover"
                contentPosition="center"
                transition={300}
              />
            </Pressable>
          </ContextMenu.Trigger>
        </ContextMenu>
      </Host>

      <Host
        style={styles.removeButtonWrapper}
        matchContents
        ignoreSafeArea="all"
      >
        <SwiftUIButton onPress={onRemove}>
          <HStack
            modifiers={[
              padding({ vertical: 8, horizontal: 8 }),
              glassEffect({
                glass: { variant: "regular", interactive: true },
                shape: "circle",
              }),
            ]}
          >
            <SwiftUIImage
              systemName="trash"
              size={12}
              modifiers={[frame({ width: 12, height: 12 })]}
              color={secondaryText}
            />
          </HStack>
        </SwiftUIButton>
      </Host>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "relative",
  },
  hostFill: {
    flex: 1,
  },
  image: {
    width: "100%",
    borderRadius: BORDER_RADIUS.SM,
  },
  removeButtonWrapper: {
    position: "absolute",
    bottom: SPACING.SM,
    right: SPACING.SM,
    width: REMOVE_BUTTON_SIZE,
    height: REMOVE_BUTTON_SIZE,
    zIndex: 10,
  },
});
