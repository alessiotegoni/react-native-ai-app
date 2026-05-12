import { listAlbumAssets } from "@/core/save-to-album";
import { useBrandColors, useSystemColors } from "@/theme/colors";
import { BORDER_RADIUS, SPACING } from "@/theme/dimensions";
import { Text } from "@codewithbeto/ui";
import { useQuery } from "@tanstack/react-query";
import * as MediaLibrary from "expo-media-library";
import { type Href } from "expo-router";
import { SymbolView } from "expo-symbols";
import { PressableScale } from "pressto";
import { useTranslation } from "react-i18next";
import { FlatList, Linking, StyleSheet, View } from "react-native";
import { CreationCard } from "./CreationCard";

const RECENT_LIMIT = 20;

export function RecentCreations() {
  const { secondaryText, text, secondaryBackground } = useSystemColors();
  const brand = useBrandColors();
  const { t } = useTranslation("generation");
  const tc = useTranslation().t;

  const [permission, requestPermission] = MediaLibrary.usePermissions();
  const isGranted =
    permission?.status === MediaLibrary.PermissionStatus.GRANTED;

  const { data: assets, isLoading } = useQuery({
    queryKey: ["recentCreations"],
    queryFn: () => listAlbumAssets(RECENT_LIMIT),
    refetchOnWindowFocus: true,
    enabled: isGranted,
  });

  if (permission?.status === MediaLibrary.PermissionStatus.UNDETERMINED) {
    return (
      <View style={styles.section}>
        <Text
          type="default"
          weight="700"
          style={[styles.header, { color: secondaryText }]}
        >
          {t("recentCreations")}
        </Text>
        <View
          style={[
            styles.fallbackContainer,
            { backgroundColor: secondaryBackground },
          ]}
        >
          <SymbolView
            name={{
              ios: "photo.on.rectangle.angled",
              android: "photo_library",
            }}
            size={32}
            tintColor={text}
          />
          <Text
            type="sm"
            style={[styles.fallbackText, { color: secondaryText }]}
          >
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
      </View>
    );
  }

  if (permission?.status === MediaLibrary.PermissionStatus.DENIED) {
    return (
      <View style={styles.section}>
        <Text
          type="default"
          weight="700"
          style={[styles.header, { color: secondaryText }]}
        >
          {t("recentCreations")}
        </Text>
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
          <Text
            type="sm"
            style={[styles.fallbackText, { color: secondaryText }]}
          >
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
      </View>
    );
  }

  if (isLoading || !assets) return null;

  if (assets.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Text type="default" weight="500" style={{ color: secondaryText }}>
          {t("emptyCreations")}
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.section}>
      <View style={styles.headerContainer}>
        <View style={styles.headerTitleContainer}>
          <Text type="subtitle" weight="bold" style={[{ color: text }]}>
            {t("recentCreations")}
          </Text>
          <SymbolView
            name={{ ios: "chevron.right", android: "collections" }}
            size={16}
            style={styles.headerIcon}
            tintColor={secondaryText}
          />
        </View>
        <Text
          type="base"
          weight="400"
          style={[styles.header, { color: secondaryText }]}
        >
          {t("recentCreationsDescription")}
        </Text>
      </View>
      <FlatList
        data={assets}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <CreationCard
            asset={item}
            subtitle={"2026-04-02 12:00:00"}
            href={
              {
                pathname: "/(tabs)/(home)/preview",
                params: { assetUri: item.uri, assetId: item.id },
              } as Href
            }
          />
        )}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        ItemSeparatorComponent={() => <View style={{ width: SPACING.XS }} />}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: SPACING.SM,
  },
  header: {
    paddingHorizontal: SPACING.MD,
    flex: 1,
  },
  headerIcon: {
    marginTop: SPACING.XS + 0.5,
  },
  headerContainer: {},
  headerTitleContainer: {
    paddingHorizontal: SPACING.MD,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-start",
  },
  listContent: {
    paddingHorizontal: SPACING.MD,
  },
  emptyContainer: {
    paddingHorizontal: SPACING.MD,
    paddingVertical: SPACING.XL,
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
});
