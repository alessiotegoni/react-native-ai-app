import { useSystemColors } from "@/theme/colors";
import { Image } from "expo-image";
import { Platform, StyleSheet, useColorScheme, View } from "react-native";

const IMAGE_HEIGHT = 400;

export function PaywallBackground({ uri }: { uri: string }) {
  const { background } = useSystemColors();
  const isDark = useColorScheme() === "dark";

  const gradientStyle =
    Platform.OS === "ios"
      ? {
          experimental_backgroundImage: isDark
            ? "linear-gradient(to bottom, transparent 0%, transparent 35%, rgba(0,0,0,0.08) 50%, rgba(0,0,0,0.25) 60%, rgba(0,0,0,0.50) 72%, rgba(0,0,0,0.80) 85%, #000 100%)"
            : "linear-gradient(to bottom, transparent 0%, transparent 35%, rgba(255,255,255,0.08) 50%, rgba(255,255,255,0.25) 60%, rgba(255,255,255,0.50) 72%, rgba(255,255,255,0.80) 85%, #fff 100%)",
        }
      : {
          experimental_backgroundImage: `linear-gradient(to bottom, transparent 0%, transparent 35%, ${background} 100%)`,
        };

  return (
    <View style={StyleSheet.absoluteFill}>
      <View style={[styles.gradient, gradientStyle]} />
      <Image
        source={{ uri }}
        contentFit="cover"
        contentPosition="top center"
        style={[StyleSheet.absoluteFill, { height: IMAGE_HEIGHT }]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  gradient: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: IMAGE_HEIGHT,
    zIndex: 1,
  },
});
