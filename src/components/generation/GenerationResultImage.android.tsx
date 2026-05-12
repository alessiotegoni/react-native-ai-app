import { GenerationContext } from "@/context/GenerationContext";
import { BLURHASH } from "@/core/image-cache";
import { useSystemColors } from "@/theme/colors";
import { BORDER_RADIUS, SPACING } from "@/theme/dimensions";
import * as Haptics from "expo-haptics";
import { Image } from "expo-image";
import { SymbolView } from "expo-symbols";
import { PressableScale } from "pressto";
import { use } from "react";
import { Alert, StyleSheet } from "react-native";
import { EaseView } from "react-native-ease";
import type { GenerationResultImageProps } from "./GenerationResultImage.types";

const REMOVE_BUTTON_SIZE = 28;

export function GenerationResultImage({
  uri,
  onPress,
  onRemove,
  isSingleImage,
}: GenerationResultImageProps) {
  const { saveImage, shareImage } = use(GenerationContext);
  const { secondaryBackground, secondaryText } = useSystemColors();

  const imageWidth = isSingleImage ? "100%" : "48%";
  const imageHeight = isSingleImage ? 400 : 200;

  function handleLongPress() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    Alert.alert("Options", undefined, [
      {
        text: "Save to Gallery",
        onPress: () => {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          saveImage(uri);
        },
      },
      {
        text: "Share",
        onPress: () => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
          shareImage(uri);
        },
      },
      { text: "Cancel", style: "cancel" },
    ]);
  }

  return (
    <EaseView
      initialAnimate={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ type: "timing", duration: 400 }}
      style={[styles.container, { width: imageWidth, height: imageHeight }]}
    >
      <PressableScale
        onPress={onPress}
        onLongPress={handleLongPress}
        style={styles.pressable}
      >
        <Image
          source={{ uri }}
          placeholder={{ blurhash: BLURHASH }}
          cachePolicy="memory-disk"
          style={styles.image}
          contentFit="cover"
          contentPosition="center"
          transition={300}
        />
      </PressableScale>

      <PressableScale
        onPress={() => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Soft);
          onRemove();
        }}
        style={[styles.removeButton, { backgroundColor: secondaryBackground }]}
      >
        <SymbolView
          name={{ ios: "trash", android: "delete" }}
          size={12}
          tintColor={secondaryText}
        />
      </PressableScale>
    </EaseView>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "relative",
  },
  pressable: {
    flex: 1,
    borderRadius: BORDER_RADIUS.MD,
    overflow: "hidden",
  },
  image: {
    width: "100%",
    height: "100%",
    borderRadius: BORDER_RADIUS.MD,
  },
  removeButton: {
    position: "absolute",
    bottom: SPACING.SM,
    right: SPACING.SM,
    width: REMOVE_BUTTON_SIZE,
    height: REMOVE_BUTTON_SIZE,
    borderRadius: BORDER_RADIUS.FULL,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 10,
  },
});
