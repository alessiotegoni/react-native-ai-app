import { BLURHASH } from "@/core/image-cache";
import { BORDER_RADIUS, SPACING } from "@/theme/dimensions";
import { Image } from "expo-image";
import * as MediaLibrary from "expo-media-library";
import { type Href, Link } from "expo-router";
import { Dimensions, Pressable, StyleSheet } from "react-native";

const CARD_WIDTH = Dimensions.get("window").width / 2;
const CARD_HEIGHT = 300;

interface CreationCardProps {
  asset: MediaLibrary.Asset;
  href: Href;
  subtitle?: string;
}

export function CreationCard({ asset, href, subtitle }: CreationCardProps) {
  return (
    <Link href={href} asChild>
      <Pressable style={styles.container}>
        <Link.AppleZoom>
          <Image
            source={{ uri: asset.uri }}
            style={styles.image}
            contentFit="cover"
            contentPosition="center"
            placeholder={{ blurhash: BLURHASH }}
            cachePolicy="memory-disk"
            transition={300}
          />
        </Link.AppleZoom>

        {/* {subtitle && (
          <View style={styles.overlay}>
            <Text
              type="sm"
              weight="600"
              style={styles.subtitle}
              numberOfLines={1}
            >
              {subtitle}
            </Text>
          </View>
        )} */}
      </Pressable>
    </Link>
  );
}

const styles = StyleSheet.create({
  container: {
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    borderRadius: BORDER_RADIUS.LG,
    overflow: "hidden",
    position: "relative",
    padding: SPACING.SM,
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
  },
  image: {
    width: CARD_WIDTH - SPACING.SM,
    height: CARD_HEIGHT - SPACING.SM,
    borderRadius: BORDER_RADIUS.MD,
    borderWidth: 1,
    borderColor: "#FFFFFF50",
  },
  overlay: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    paddingVertical: SPACING.SM,
    paddingHorizontal: SPACING.MD,
    experimental_backgroundImage:
      "linear-gradient(to bottom, transparent, rgba(0, 0, 0, 0.7))",
  },
  subtitle: {
    color: "#FFFFFF",
  },
});
