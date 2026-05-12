import { GenerationContext, MAX_IMAGES_PER_GROUP } from "@/context/GenerationContext";
import { useSystemColors } from "@/theme/colors";
import { SPACING } from "@/theme/dimensions";
import { Text } from "@codewithbeto/ui";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import { use } from "react";
import { useTranslation } from "react-i18next";
import { Platform, StyleSheet, View } from "react-native";
import { EaseView } from "react-native-ease";
import { TextShimmer } from "../ui/TextShimmer";
import { GenerationError } from "./GenerationError";
import { GenerationLoading } from "./GenerationLoading";
import { GenerationResultImage } from "./GenerationResultImage";

export function GenerationResult() {
  const router = useRouter();
  const {
    isPending,
    isError,
    error,
    reset,
    activeGenerationUris,
    removeImageFromActiveGroup,
    blurInput,
    availableSlotsInActiveGroup,
  } = use(GenerationContext);
  const { secondaryText, text } = useSystemColors();
  const { t } = useTranslation("generation");

  if (isPending) {
    return <GenerationLoading />;
  }

  if (isError) {
    return (
      <GenerationError
        errorMessage={error?.message}
        onDismiss={() => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Soft);
          blurInput();
          reset();
        }}
      />
    );
  }

  if (activeGenerationUris.length > 0) {
    const isSingle = activeGenerationUris.length === 1;

    return (
      <EaseView
        style={styles.resultContainer}
        animate={{ opacity: 1 }}
        transition={{ type: "timing", duration: 400 }}
      >
        <View style={styles.imageGrid} key={activeGenerationUris.length}>
          {activeGenerationUris.map((uri) => (
            <GenerationResultImage
              key={uri}
              uri={uri}
              isSingleImage={isSingle}
              onPress={() => {
                blurInput();
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                router.push({
                  pathname: "/(tabs)/(home)/(generation)/preview",
                  params: { imageUri: uri },
                });
              }}
              onRemove={() => {
                blurInput();
                removeImageFromActiveGroup(uri);
              }}
            />
          ))}
        </View>

        {availableSlotsInActiveGroup > 0 && (
          <Text
            type="xs"
            weight="500"
            style={{ color: secondaryText, textAlign: "center" }}
          >
            {activeGenerationUris.length === 1
              ? t("imageSelectedSingular", { max: MAX_IMAGES_PER_GROUP })
              : t("imagesSelectedPlural", {
                  count: activeGenerationUris.length,
                  slots: availableSlotsInActiveGroup,
                  max: MAX_IMAGES_PER_GROUP,
                })}
          </Text>
        )}
      </EaseView>
    );
  }

  return (
    <View style={styles.emptyContainer}>
      <TextShimmer
        style={{ flex: 0.3 }}
        text={t("emptyPrompt")}
        color={Platform.select({
          android: text,
        })}
        colorDark={Platform.select({
          android: secondaryText,
        })}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  resultContainer: {
    flex: 1,
    paddingTop: SPACING.SM,
    paddingHorizontal: SPACING.MD,
    gap: SPACING.SM,
  },
  imageGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: SPACING.SM,
  },
  emptyContainer: {
    flex: 0.5,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: SPACING.XL,
  },
});
