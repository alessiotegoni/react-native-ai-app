import { ZoomableImage } from "@/components/ui/ZoomableImage";
import { getSystemColor } from "@/theme/colors";
import { Text } from "@codewithbeto/ui";
import { Link, useLocalSearchParams } from "expo-router";
import { useTranslation } from "react-i18next";
import { StyleSheet, View } from "react-native";

export function FullScreenPreview({ uri }: { uri: string | undefined }) {
  const { t } = useTranslation();
  if (!uri) {
    return (
      <View style={styles.errorContainer}>
        <Text type="lg" weight="bold" style={styles.errorText}>
          {t("imageNotFound")}
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Link.AppleZoomTarget>
        <View style={styles.imageContainer}>
          <ZoomableImage uri={uri} />
        </View>
      </Link.AppleZoomTarget>
    </View>
  );
}

export function ImagePreviewScreen() {
  const { assetUri } = useLocalSearchParams<{ assetUri: string }>();
  return <FullScreenPreview uri={assetUri} />;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: getSystemColor("background"),
  },
  imageContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: getSystemColor("background"),
  },
  errorText: {
    color: getSystemColor("text"),
  },
});
