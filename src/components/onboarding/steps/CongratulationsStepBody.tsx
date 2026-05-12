import { useBrandColors, useSystemColors } from "@/theme/colors";
import { BORDER_RADIUS, SPACING } from "@/theme/dimensions";
import { Text } from "@codewithbeto/ui";
import { SymbolView, type SymbolViewProps } from "expo-symbols";
import type { TFunction } from "i18next";
import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { StyleSheet, View } from "react-native";
import { EaseView } from "react-native-ease";
import type {
  CongratulationsStep,
  OnboardingAnswers,
} from "../onboardingTypes";

type CongratulationsStepBodyProps = {
  step: CongratulationsStep;
  answers?: OnboardingAnswers;
};

type PlatformIcon = Extract<SymbolViewProps["name"], { ios?: string }>;

type Feature = {
  icon: PlatformIcon;
  title: string;
  description: string;
};

function getArrayValue(
  answers: OnboardingAnswers,
  key: string,
): string[] | undefined {
  const value = answers[key];
  if (Array.isArray(value) && value.length > 0) {
    return value.filter((v) => typeof v === "string" && v.trim().length > 0);
  }
  return undefined;
}

type TFn = TFunction<"onboarding">;

function generateFeatures(answers: OnboardingAnswers, t: TFn): Feature[] {
  const goals = getArrayValue(answers, "goal");
  const userType = getArrayValue(answers, "user-type");
  const features: Feature[] = [];

  if (goals?.includes("transform")) {
    features.push({
      icon: { ios: "wand.and.stars", android: "auto_awesome" },
      title: t("congratulations.photoTransformation"),
      description: t("congratulations.photoTransformationDescription"),
    });
  }

  if (goals?.includes("generate")) {
    features.push({
      icon: { ios: "sparkles", android: "auto_awesome" },
      title: t("congratulations.aiImageGenerator"),
      description: t("congratulations.aiImageGeneratorDescription"),
    });
  }

  if (goals?.includes("art")) {
    features.push({
      icon: { ios: "paintbrush.pointed.fill", android: "brush" },
      title: t("congratulations.digitalArtStudio"),
      description: t("congratulations.digitalArtStudioDescription"),
    });
  }

  if (userType?.includes("creator")) {
    features.push({
      icon: { ios: "camera.fill", android: "photo_camera" },
      title: t("congratulations.creatorTools"),
      description: t("congratulations.creatorToolsDescription"),
    });
  }

  const defaultFeatures: Feature[] = [
    {
      icon: { ios: "wand.and.stars", android: "auto_awesome" },
      title: t("congratulations.hdGeneration"),
      description: t("congratulations.hdGenerationDescription"),
    },
    {
      icon: { ios: "square.grid.2x2.fill", android: "grid_view" },
      title: t("congratulations.styleOptions"),
      description: t("congratulations.styleOptionsDescription"),
    },
    {
      icon: { ios: "square.and.arrow.down.fill", android: "download" },
      title: t("congratulations.unlimitedSaves"),
      description: t("congratulations.unlimitedSavesDescription"),
    },
  ];

  for (const defaultFeature of defaultFeatures) {
    if (features.length >= 6) break;
    if (!features.find((f) => f.icon.ios === defaultFeature.icon.ios)) {
      features.push(defaultFeature);
    }
  }

  return features.slice(0, 6);
}

function getPersonalizedGreeting(answers: OnboardingAnswers, t: TFn): string {
  const userType = getArrayValue(answers, "user-type");
  const goals = getArrayValue(answers, "goal");

  if (userType?.includes("creator"))
    return t("congratulations.greetingCreator");
  if (goals?.includes("transform"))
    return t("congratulations.greetingTransform");
  if (goals?.includes("generate")) return t("congratulations.greetingGenerate");
  return t("congratulations.greetingDefault");
}

function getUrgencyMessage(answers: OnboardingAnswers, t: TFn): string {
  const userType = getArrayValue(answers, "user-type");
  const goals = getArrayValue(answers, "goal");

  if (userType?.includes("creator")) return t("congratulations.urgencyCreator");
  if (goals?.includes("transform"))
    return t("congratulations.urgencyTransform");
  if (goals?.includes("generate")) return t("congratulations.urgencyGenerate");
  return t("congratulations.urgencyDefault");
}

const HIDDEN = { opacity: 0, translateY: 20 } as const;
const VISIBLE = { opacity: 1, translateY: 0 } as const;
const SPRING: Parameters<typeof EaseView>[0]["transition"] = {
  type: "spring",
  damping: 15,
  stiffness: 120,
  mass: 1,
};

const REVEAL_DELAYS = [100, 300, 450, 600, 750, 900, 1050, 1200] as const;

export function CongratulationsStepBody({
  step,
  answers = {},
}: CongratulationsStepBodyProps) {
  const brand = useBrandColors();
  const { text, secondaryText } = useSystemColors();
  const { t } = useTranslation("onboarding");
  const features = useMemo(() => generateFeatures(answers, t), [answers, t]);
  const greeting = useMemo(
    () => getPersonalizedGreeting(answers, t),
    [answers, t],
  );
  const urgencyMessage = useMemo(
    () => getUrgencyMessage(answers, t),
    [answers, t],
  );
  const [revealStep, setRevealStep] = useState(0);

  useEffect(() => {
    const timers = REVEAL_DELAYS.map((delay, i) =>
      setTimeout(() => setRevealStep(i + 1), delay),
    );
    return () => timers.forEach(clearTimeout);
  }, []);

  return (
    <View style={styles.container}>
      <EaseView
        style={styles.header}
        animate={revealStep >= 1 ? VISIBLE : HIDDEN}
        transition={SPRING}
      >
        {/*  <Text
          type="lg"
          style={{
            textAlign: "center",
            color: secondaryText,
            marginTop: SPACING.SM,
          }}
        >
          {greeting}
        </Text> */}
      </EaseView>
      <View style={styles.featuresContainer}>
        {features.map((feature, index) => (
          <EaseView
            key={feature.icon.ios}
            style={styles.featureCard}
            animate={revealStep >= 2 + index ? VISIBLE : HIDDEN}
            transition={SPRING}
          >
            <View
              style={[
                styles.iconContainer,
                { backgroundColor: brand.primary + "20" },
              ]}
            >
              <SymbolView
                name={feature.icon}
                size={24}
                tintColor={brand.primary}
              />
            </View>
            <View style={styles.featureContent}>
              <Text type="default" weight="600" style={{ color: text }}>
                {feature.title}
              </Text>
              <Text
                type="sm"
                style={{ color: secondaryText, marginTop: SPACING.XXS }}
              >
                {feature.description}
              </Text>
            </View>
          </EaseView>
        ))}
      </View>
      {/*    <EaseView
        style={styles.urgencyContainer}
        animate={revealStep >= 5 ? VISIBLE : HIDDEN}
        transition={SPRING}
      >
        <Text
          type="default"
          weight="500"
          style={{ color: text, textAlign: "center" }}
        >
          {urgencyMessage}
        </Text>
      </EaseView> */}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: SPACING.LG,
    paddingHorizontal: SPACING.MD,
  },
  header: {
    alignItems: "center",
    marginBottom: SPACING.LG,
  },
  featuresContainer: {
    flex: 1,
    justifyContent: "center",
    gap: SPACING.SM,
  },
  featureCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: SPACING.MD,
    gap: SPACING.MD,
  },
  featureContent: {
    flex: 1,
  },

  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: BORDER_RADIUS.SM,
    alignItems: "center",
    justifyContent: "center",
  },

  urgencyContainer: {
    marginTop: SPACING.LG,
    alignItems: "center",
  },
});
