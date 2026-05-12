import { useBrandColors, useSystemColors } from "@/theme/colors";
import { BORDER_RADIUS, SPACING } from "@/theme/dimensions";
import { Text } from "@codewithbeto/ui";
import { SymbolView } from "expo-symbols";
import { PressableScale } from "pressto";
import { useTranslation } from "react-i18next";
import { StyleSheet, View } from "react-native";
import { EaseView } from "react-native-ease";

interface GenerationErrorProps {
  errorMessage?: string;
  onDismiss: () => void;
}

export function GenerationError({
  errorMessage,
  onDismiss,
}: GenerationErrorProps) {
  const brand = useBrandColors();
  const { text, secondaryText, secondaryBackground } = useSystemColors();
  const { t } = useTranslation("generation");
  const tc = useTranslation().t;

  return (
    <EaseView
      initialAnimate={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ type: "timing", duration: 400 }}
      style={styles.container}
    >
      <View style={[styles.card, { backgroundColor: secondaryBackground }]}>
        <SymbolView
          name={{ ios: "exclamationmark.triangle", android: "warning" }}
          size={36}
          tintColor={secondaryText}
        />

        <Text
          type="lg"
          weight="600"
          style={{ color: text, textAlign: "center" }}
        >
          {t("somethingWentWrong")}
        </Text>

        {errorMessage && (
          <Text type="sm" style={{ color: secondaryText, textAlign: "center" }}>
            {errorMessage}
          </Text>
        )}

        <PressableScale
          onPress={onDismiss}
          style={[styles.button, { backgroundColor: brand.primary }]}
        >
          <Text type="sm" weight="600" style={{ color: brand.onPrimary }}>
            {tc("dismiss")}
          </Text>
        </PressableScale>
      </View>
    </EaseView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 0.5,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: SPACING.LG,
  },
  card: {
    width: "100%",
    padding: SPACING.LG,
    borderRadius: BORDER_RADIUS.LG,
    alignItems: "center",
    gap: SPACING.SM,
  },
  button: {
    marginTop: SPACING.SM,
    paddingVertical: SPACING.SM,
    paddingHorizontal: SPACING.LG,
    borderRadius: BORDER_RADIUS.SM,
  },
});
