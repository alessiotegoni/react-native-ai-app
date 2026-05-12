import { appConfig } from "@/config/app";
import { GenerationContext } from "@/context/GenerationContext";
import { useBrandColors, useSystemColors } from "@/theme/colors";
import { BORDER_RADIUS, SPACING } from "@/theme/dimensions";
import { Text } from "@codewithbeto/ui";
import { Image } from "expo-image";
import * as MediaLibrary from "expo-media-library";
import { router } from "expo-router";
import { SymbolView, type SymbolViewProps } from "expo-symbols";
import type { TFunction } from "i18next";
import { PressableScale } from "pressto";
import { use, useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  ActivityIndicator,
  Linking,
  Platform,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";

type SymbolName = SymbolViewProps["name"];

const RECENT_PHOTOS_LIMIT = 20;
const IMAGE_SIZE = 80;

// ---------------------------------------------------------------------------
// Feature rows — extend this array to add more actions to the sheet
// ---------------------------------------------------------------------------

interface Feature {
  icon: SymbolName;
  title: string;
  description: string;
  prompt?: string;
  requiresImage?: boolean;
  hidden?: { ios: boolean; android: boolean };
}

function getFeatures(t: TFunction<"generation">): Feature[] {
  return [
    {
      icon: { ios: "wand.and.stars", android: "wand_stars" },
      title: t("generateFromDescription"),
      description: appConfig.description,
      prompt: `Generate an image: ${appConfig.description}`,
    },
    {
      icon: { ios: "photo.on.rectangle", android: "image" },
      title: t("transformPhoto"),
      description: t("transformPhotoDescription"),
      prompt: t("transformPhotoPrompt"),
      requiresImage: true,
    },
    {
      icon: { android: "photo_library" },
      title: t("openImageLibrary"),
      description: t("openImageLibraryDescription"),
      hidden: { ios: true, android: false },
      requiresImage: true,
    },
  ];
}

// ---------------------------------------------------------------------------
// Screen
// ---------------------------------------------------------------------------

export function GenerationActionSheetScreen() {
  const {
    setPrompt,
    pickImageFromGallery,
    focusInput,
    recentPhotoSelection,
    toggleRecentPhoto,
    blurInput,
  } = use(GenerationContext);

  const { text } = useSystemColors();
  const { t } = useTranslation("generation");
  const features = getFeatures(t);

  const [recentPhotos, setRecentPhotos] = useState<MediaLibrary.Asset[]>([]);
  const [loading, setLoading] = useState(true);
  const [permission, requestPermission] = MediaLibrary.usePermissions();

  const loadRecentPhotos = useCallback(async () => {
    if (permission?.status !== MediaLibrary.PermissionStatus.GRANTED) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const { assets } = await MediaLibrary.getAssetsAsync({
        sortBy: [MediaLibrary.SortBy.creationTime],
        mediaType: ["photo"],
        first: RECENT_PHOTOS_LIMIT,
      });
      setRecentPhotos(assets);
    } catch (error) {
      console.error("Error loading recent photos:", error);
    } finally {
      setLoading(false);
    }
  }, [permission?.status]);

  useEffect(() => {
    loadRecentPhotos();
  }, [loadRecentPhotos]);

  function getSelectionOrder(assetId: string): number | undefined {
    return recentPhotoSelection.find((s) => s.asset.id === assetId)?.order;
  }

  function handleFeaturePress(feature: Feature) {
    if (feature.prompt) {
      setPrompt(feature.prompt);
    }
    if (feature.requiresImage) {
      pickImageFromGallery({ selectionLimit: 1 });
    }
    router.back();
    setTimeout(() => focusInput(), 100);
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
      contentInsetAdjustmentBehavior="automatic"
      showsVerticalScrollIndicator={false}
    >
      {/* Recent Photos */}
      <View style={styles.section}>
        <Text
          type="sm"
          weight="600"
          style={[styles.sectionTitle, { color: text }]}
        >
          {t("recentPhotos")}
        </Text>
        <RecentPhotosStrip
          permission={permission}
          requestPermission={requestPermission}
          loading={loading}
          recentPhotos={recentPhotos}
          getSelectionOrder={getSelectionOrder}
          onToggle={toggleRecentPhoto}
        />
      </View>

      {/* Feature Options */}
      <View style={styles.optionsSection}>
        {features.map((feature) => (
          <OptionRow
            key={feature.title}
            hidden={feature.hidden}
            icon={feature.icon}
            title={feature.title}
            description={feature.description}
            onPress={() => handleFeaturePress(feature)}
          />
        ))}
      </View>
    </ScrollView>
  );
}

// ---------------------------------------------------------------------------
// Recent Photos Strip (handles permission states)
// ---------------------------------------------------------------------------

function RecentPhotosStrip({
  permission,
  requestPermission,
  loading,
  recentPhotos,
  getSelectionOrder,
  onToggle,
}: {
  permission: MediaLibrary.PermissionResponse | null;
  requestPermission: () => void;
  loading: boolean;
  recentPhotos: MediaLibrary.Asset[];
  getSelectionOrder: (assetId: string) => number | undefined;
  onToggle: (asset: MediaLibrary.Asset) => void;
}) {
  const brand = useBrandColors();
  const { text, secondaryText, secondaryBackground, background } =
    useSystemColors();
  const { t } = useTranslation("generation");
  const tc = useTranslation().t;

  if (permission?.status === MediaLibrary.PermissionStatus.UNDETERMINED) {
    return (
      <View
        style={[
          styles.fallbackContainer,
          { backgroundColor: secondaryBackground },
        ]}
      >
        <SymbolView
          name={{ ios: "photo.on.rectangle.angled", android: "photo_library" }}
          size={32}
          tintColor={text}
        />
        <Text type="sm" style={[styles.fallbackText, { color: secondaryText }]}>
          {t("photoAccessPrompt")}
        </Text>
        <PressableScale
          onPress={requestPermission}
          style={[styles.fallbackButton, { backgroundColor: brand.primary }]}
        >
          <Text type="sm" weight="600" style={{ color: brand.onPrimary }}>
            {tc("allowPhotoAccess")}
          </Text>
        </PressableScale>
      </View>
    );
  }

  if (permission?.status === MediaLibrary.PermissionStatus.DENIED) {
    return (
      <View
        style={[
          styles.fallbackContainer,
          { backgroundColor: secondaryBackground },
        ]}
      >
        <SymbolView
          name={{ ios: "lock.shield", android: "lock" }}
          size={32}
          tintColor={secondaryText}
        />
        <Text type="sm" style={[styles.fallbackText, { color: secondaryText }]}>
          {t("photoAccessDenied")}
        </Text>
        <PressableScale
          onPress={() =>
            Linking.openSettings()
          }
          style={[styles.fallbackButton, { backgroundColor: brand.primary }]}
        >
          <Text type="sm" weight="600" style={{ color: brand.onPrimary }}>
            {tc("openSettings")}
          </Text>
        </PressableScale>
      </View>
    );
  }

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="small" />
      </View>
    );
  }

  if (recentPhotos.length === 0) {
    return (
      <View
        style={[
          styles.fallbackContainer,
          { backgroundColor: secondaryBackground },
        ]}
      >
        <Text type="sm" style={[styles.fallbackText, { color: secondaryText }]}>
          {t("noPhotosFound")}
        </Text>
      </View>
    );
  }

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.photosScrollContent}
    >
      {/* Camera button */}
      <PressableScale
        onPress={() =>
          router.dismissTo(
            "/(tabs)/(home)/(generation)/camera-view?from=generation",
          )
        }
        style={[styles.cameraButton, { backgroundColor: secondaryBackground }]}
      >
        <SymbolView
          name={{ ios: "camera.fill", android: "photo_camera" }}
          size={32}
          tintColor={text}
        />
      </PressableScale>
      {recentPhotos.map((asset) => {
        const selectionOrder = getSelectionOrder(asset.id);
        const isSelected = selectionOrder !== undefined;

        return (
          <PressableScale
            key={asset.id}
            onPress={() => onToggle(asset)}
            style={styles.imageWrapper}
            rippleColor={"transparent"}
          >
            <Image
              source={{ uri: asset.uri }}
              style={[
                styles.image,
                isSelected && { borderColor: brand.primary },
              ]}
              contentFit="cover"
            />
            {isSelected && (
              <View
                style={[
                  styles.selectionBadge,
                  { backgroundColor: brand.primary },
                ]}
              >
                <Text
                  type="xs"
                  weight="700"
                  style={{ color: brand.onPrimary, fontSize: 12 }}
                >
                  {selectionOrder}
                </Text>
              </View>
            )}
          </PressableScale>
        );
      })}
    </ScrollView>
  );
}

// ---------------------------------------------------------------------------
// Option Row
// ---------------------------------------------------------------------------

interface OptionRowProps {
  hidden?: { ios: boolean; android: boolean };
  icon: SymbolName;
  title: string;
  description: string;
  onPress: () => void;
}

function OptionRow({
  hidden,
  icon,
  title,
  description,
  onPress,
}: OptionRowProps) {
  const { text, secondaryText, secondaryBackground } = useSystemColors();

  if (hidden?.ios && Platform.OS === "ios") return null;
  if (hidden?.android && Platform.OS === "android") return null;
  return (
    <PressableScale onPress={onPress} style={styles.optionRow}>
      <View
        style={[
          styles.optionIconContainer,
          { backgroundColor: secondaryBackground },
        ]}
      >
        <SymbolView name={icon} size={22} tintColor={text} />
      </View>
      <View style={styles.optionContent}>
        <Text weight="500" style={{ color: text }}>
          {title}
        </Text>
        <Text type="xs" style={{ color: secondaryText }}>
          {description}
        </Text>
      </View>
      <SymbolView name="chevron.right" size={14} tintColor={secondaryText} />
    </PressableScale>
  );
}

// ---------------------------------------------------------------------------
// Styles
// ---------------------------------------------------------------------------

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  contentContainer: {
    paddingVertical: SPACING.MD,
    paddingBottom: SPACING.XXL,
  },
  section: {
    marginBottom: SPACING.MD,
  },
  sectionTitle: {
    paddingHorizontal: SPACING.MD,
    marginBottom: SPACING.SM,
  },
  photosScrollContent: {
    gap: SPACING.SM,
    paddingHorizontal: SPACING.MD,
  },
  imageWrapper: {
    position: "relative",
  },
  image: {
    width: IMAGE_SIZE,
    height: IMAGE_SIZE,
    borderRadius: BORDER_RADIUS.MD,
    borderWidth: 2,
    borderColor: "transparent",
  },
  selectionBadge: {
    position: "absolute",
    top: 4,
    right: 4,
    width: 22,
    height: 22,
    borderRadius: BORDER_RADIUS.FULL,
    alignItems: "center",
    justifyContent: "center",
  },
  loadingContainer: {
    height: IMAGE_SIZE,
    justifyContent: "center",
    alignItems: "center",
  },
  fallbackContainer: {
    marginHorizontal: SPACING.MD,
    padding: SPACING.MD,
    paddingVertical: SPACING.LG,
    borderRadius: BORDER_RADIUS.MD,
    alignItems: "center",
    gap: SPACING.SM,
  },
  fallbackText: {
    textAlign: "center",
  },
  fallbackButton: {
    paddingVertical: SPACING.SM,
    paddingHorizontal: SPACING.MD,
    borderRadius: BORDER_RADIUS.SM,
  },
  optionsSection: {
    paddingHorizontal: SPACING.MD,
    gap: SPACING.XXS,
  },
  optionRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: SPACING.SM,
    paddingHorizontal: SPACING.XS,
    gap: SPACING.SM,
  },
  optionIconContainer: {
    width: 36,
    height: 36,
    borderRadius: BORDER_RADIUS.SM,
    alignItems: "center",
    justifyContent: "center",
  },
  optionContent: {
    flex: 1,
    gap: 2,
  },
  cameraButton: {
    width: IMAGE_SIZE,
    height: IMAGE_SIZE,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
});
