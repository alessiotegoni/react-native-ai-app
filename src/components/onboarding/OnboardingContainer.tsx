import {
  androidHeaderActions,
  ScreenAction,
  ScreenHeader,
  ScreenToolbar,
} from "@/components/navigation";
import { CircleProgress } from "@/components/onboarding/CircleProgress";
import { OnboardingCTA } from "@/components/onboarding/OnboardingCTA";
import type {
  BeforeAfterStep,
  MultiChoiceStep,
  OnboardingStep,
} from "@/components/onboarding/onboardingTypes";
import { BeforeAfterSlider } from "@/components/onboarding/steps/BeforeAfterSlider";
import { CongratulationsStepBody } from "@/components/onboarding/steps/CongratulationsStepBody";
import { ReviewsStepBody } from "@/components/onboarding/steps/ReviewsStepBody";
import { SelectableOptionsBody } from "@/components/onboarding/steps/SelectableOptionsBody";
import { TextStepBody } from "@/components/onboarding/steps/TextStepBody";
import { appConfig } from "@/config/app";
import {
  getNextStepIndex,
  isStepComplete,
  ONBOARDING_ANSWERS_VERSION,
  ONBOARDING_STEPS,
} from "@/config/onboardingSteps";
import { AppSettingsContext } from "@/context/AppSettings";
import { useSystemColors } from "@/theme/colors";
import { SPACING } from "@/theme/dimensions";
import { Text } from "@codewithbeto/ui";
import * as Haptics from "expo-haptics";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useVideoPlayer, VideoView } from "expo-video";
import { use, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Platform, StyleSheet, useColorScheme, View } from "react-native";
import { EaseView } from "react-native-ease";
import { KeyboardStickyView } from "react-native-keyboard-controller";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const HEADER_HEIGHT = 56;
const FADE_TRANSITION = { type: "timing" as const, duration: 150 };

/**
 * LinearGradient needs resolved hex values — semantic platform colors won't
 * work. Falls back to standard light/dark defaults when background is "native".
 */
function getGradientBackground(dark: boolean): string {
  const bg = appConfig.theme.system.background;
  if (bg !== "native") return bg;
  return dark ? "#000000" : "#FFFFFF";
}

// Text on image/video backgrounds uses hardcoded contrast because system
// colors may not contrast with arbitrary media content.
const MEDIA_OVERLAY_TEXT = { light: "#000000", dark: "#FFFFFF" } as const;
const MEDIA_OVERLAY_SECONDARY = {
  light: "rgba(0,0,0,0.5)",
  dark: "rgba(255,255,255,0.6)",
} as const;
const MEDIA_OVERLAY_TRACK = "rgba(255,255,255,0.15)";

// ---------------------------------------------------------------------------
// Background components for each media type
// ---------------------------------------------------------------------------

function VideoBackground({
  videoUrl,
  gradientEndColor,
}: {
  videoUrl: string;
  gradientEndColor: string;
}) {
  const player = useVideoPlayer(videoUrl, (p) => {
    p.loop = true;
    p.muted = true;
    p.play();
  });

  return (
    <View style={StyleSheet.absoluteFill}>
      <VideoView
        player={player}
        style={styles.flex}
        contentFit="cover"
        nativeControls={false}
      />
      <LinearGradient
        colors={[
          "transparent",
          "transparent",
          `${gradientEndColor}10`,
          `${gradientEndColor}80`,
          `${gradientEndColor}90`,
          `${gradientEndColor}`,
          gradientEndColor,
        ]}
        style={StyleSheet.absoluteFill}
      />
    </View>
  );
}

function ImageBackground({
  uri,
  gradientEndColor,
}: {
  uri: string;
  gradientEndColor: string;
}) {
  return (
    <View style={StyleSheet.absoluteFill}>
      <Image source={{ uri }} style={styles.flex} contentFit="cover" />
      <LinearGradient
        colors={[
          "transparent",
          "transparent",
          `${gradientEndColor}10`,
          `${gradientEndColor}50`,
          `${gradientEndColor}99`,
          `${gradientEndColor}99`,
          gradientEndColor,
        ]}
        style={StyleSheet.absoluteFill}
      />
    </View>
  );
}

function BeforeAfterBackground({
  step,
  gradientEndColor,
}: {
  step: BeforeAfterStep;
  gradientEndColor: string;
}) {
  return (
    <View style={styles.fillRelative}>
      <LinearGradient
        colors={[
          "transparent",
          "transparent",
          `${gradientEndColor}10`,
          `${gradientEndColor}80`,
          `${gradientEndColor}90`,
          `${gradientEndColor}`,
          gradientEndColor,
        ]}
        locations={[0, 0.35, 0.5, 0.6, 0.72, 0.85, 1]}
        style={[{ width: "100%", height: "100%" }, styles.zFront]}
      />
      <BeforeAfterSlider imagePairs={step.imagePairs} />
    </View>
  );
}

function StepBackground({
  step,
  gradientEndColor,
}: {
  step: OnboardingStep;
  gradientEndColor: string;
}) {
  if (step.kind === "beforeAfter") {
    return (
      <BeforeAfterBackground
        step={step as BeforeAfterStep}
        gradientEndColor={gradientEndColor}
      />
    );
  }
  if (step.video) {
    return (
      <VideoBackground
        videoUrl={step.video}
        gradientEndColor={gradientEndColor}
      />
    );
  }
  if (step.image) {
    return (
      <ImageBackground uri={step.image} gradientEndColor={gradientEndColor} />
    );
  }
  return null;
}

// ---------------------------------------------------------------------------
// Main component
// ---------------------------------------------------------------------------

export default function OnboardingContainer() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [visible, setVisible] = useState(true);
  const pendingIndex = useRef<number | null>(null);
  const hasPlayedEntranceHaptic = useRef(false);

  const { settings, updateSettingsSync, setIsOnboardedSync } =
    use(AppSettingsContext);
  const { top, bottom } = useSafeAreaInsets();
  const colorScheme = useColorScheme();
  const dark = colorScheme === "dark";
  const {
    text: systemText,
    secondaryText,
    separator,
    secondaryBackground,
  } = useSystemColors();

  const { t } = useTranslation("onboarding");
  const tc = useTranslation().t;

  const answers = settings.onboardingAnswers ?? {};
  const currentStep = ONBOARDING_STEPS[currentIndex] ?? ONBOARDING_STEPS[0];
  const canAdvance = isStepComplete(currentStep, answers);
  const ctaLabel = currentStep.cta ?? tc("continue");
  const canGoBack =
    currentIndex > 0 && currentIndex < ONBOARDING_STEPS.length - 2;

  const hasMediaBackground = Boolean(
    currentStep.image ||
    currentStep.video ||
    currentStep.kind === "beforeAfter",
  );
  const gradientEndColor = getGradientBackground(dark);
  const mode = dark ? "dark" : "light";
  const titleColor = hasMediaBackground ? MEDIA_OVERLAY_TEXT[mode] : systemText;
  const descriptionColor = hasMediaBackground
    ? MEDIA_OVERLAY_SECONDARY[mode]
    : secondaryText;
  const circleProgressColor = hasMediaBackground
    ? MEDIA_OVERLAY_TEXT[mode]
    : systemText;
  const circleTrackColor = hasMediaBackground
    ? MEDIA_OVERLAY_TRACK
    : Platform.select({ android: secondaryBackground, default: separator });

  // --- Effects ---------------------------------------------------------------

  useEffect(() => {
    if (!hasPlayedEntranceHaptic.current) {
      hasPlayedEntranceHaptic.current = true;
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  }, []);

  useEffect(() => {
    if (settings.onboardingAnswersVersion !== ONBOARDING_ANSWERS_VERSION) {
      updateSettingsSync({
        onboardingAnswers: {},
        onboardingAnswersVersion: ONBOARDING_ANSWERS_VERSION,
      });
    }
  }, [settings.onboardingAnswersVersion, updateSettingsSync]);

  // --- Handlers --------------------------------------------------------------

  const navigateToStep = (stepIndex: number) => {
    if (stepIndex === currentIndex) return;
    pendingIndex.current = stepIndex;
    setVisible(false);
  };

  const handleFadeComplete = () => {
    if (pendingIndex.current !== null && !visible) {
      setCurrentIndex(pendingIndex.current);
      pendingIndex.current = null;
      setVisible(true);
    }
  };

  const setAnswer = (stepId: string, value: string | string[]) => {
    updateSettingsSync({
      onboardingAnswers: { ...answers, [stepId]: value },
      onboardingAnswersVersion: ONBOARDING_ANSWERS_VERSION,
    });
  };

  const toggleMultiChoice = (step: MultiChoiceStep, value: string) => {
    const existing = Array.isArray(answers[step.id])
      ? (answers[step.id] as string[])
      : [];
    if (existing.includes(value)) {
      setAnswer(
        step.id,
        existing.filter((item) => item !== value),
      );
      return;
    }
    if (step.max && existing.length > step.max) return;
    setAnswer(step.id, [...existing, value]);
  };

  const handleAdvance = () => {
    const nextIndex = getNextStepIndex(currentStep, currentIndex);
    if (nextIndex >= ONBOARDING_STEPS.length) {
      setIsOnboardedSync(true);
    } else {
      navigateToStep(nextIndex);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  };

  // --- Answer helpers --------------------------------------------------------

  const getStringAnswer = (id: string) =>
    typeof answers[id] === "string" ? (answers[id] as string) : undefined;

  const getArrayAnswer = (id: string) =>
    Array.isArray(answers[id]) ? (answers[id] as string[]) : [];

  // --- Step body renderer ----------------------------------------------------

  const stepBody = (() => {
    switch (currentStep.kind) {
      case "singleChoice":
        return (
          <SelectableOptionsBody
            step={currentStep}
            value={getStringAnswer(currentStep.id)}
            onSelect={(value) => setAnswer(currentStep.id, value)}
          />
        );
      case "multiChoice":
      case "multiChoiceChips":
        return (
          <SelectableOptionsBody
            step={currentStep}
            values={getArrayAnswer(currentStep.id)}
            onToggle={(value) => toggleMultiChoice(currentStep, value)}
          />
        );
      case "text":
        return (
          <TextStepBody
            step={currentStep}
            value={getStringAnswer(currentStep.id) ?? ""}
            onChange={(text) => setAnswer(currentStep.id, text.trim())}
            onSubmit={() =>
              navigateToStep(getNextStepIndex(currentStep, currentIndex))
            }
          />
        );
      case "congratulations":
        return <CongratulationsStepBody step={currentStep} answers={answers} />;
      case "beforeAfter":
        return null;
      case "reviews":
        return (
          <ReviewsStepBody
            step={currentStep}
            answers={answers}
            onReady={() => {
              Haptics.notificationAsync(
                Haptics.NotificationFeedbackType.Success,
              );
              navigateToStep(getNextStepIndex(currentStep, currentIndex));
            }}
          />
        );
      default:
        return null;
    }
  })();

  // --- Title resolver --------------------------------------------------------

  const titleText = (() => {
    if (currentStep.kind === "congratulations" && answers["user-name"]) {
      return t("welcomeAboard", { name: answers["user-name"] });
    }
    if (currentStep.id === "feature-welcome" && answers["user-name"]) {
      return t("welcomeName", { name: answers["user-name"] });
    }
    return t(`steps.${currentStep.id}.title` as any);
  })();

  const descriptionText = t(`steps.${currentStep.id}.description` as any, {
    defaultValue: "",
  });

  // --- Progress indicator ----------------------------------------------------

  const progress = currentIndex / (ONBOARDING_STEPS.length - 1);

  // --- Header actions

  const leftActions: ScreenAction[] = [
    {
      key: "back",
      label: tc("back"),
      onPress: () => navigateToStep(currentIndex - 1),
      ios: {
        variant: "plain",
        icon: "chevron.left",
        hidesSharedBackground: true,
        hidden: !canGoBack,
      },
      android: { icon: "chevron_left", hidden: !canGoBack },
    },
  ];

  const rightActions: ScreenAction[] = [
    {
      key: "next",
      label: tc("next"),
      onPress: handleAdvance,
      ios: {
        variant: "prominent",
        element: (
          <EaseView
            initialAnimate={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ type: "timing", duration: 300 }}
          >
            <CircleProgress
              progress={progress}
              size={36}
              strokeWidth={5}
              trackColor={circleTrackColor}
              progressColor={circleProgressColor}
            />
          </EaseView>
        ),
        hidesSharedBackground: true,
        hidden: currentIndex === 0,
      },
      android: {
        icon: "chevron_right",
        hidden: currentIndex === 0,
        element: (
          <EaseView
            initialAnimate={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ type: "timing", duration: 300 }}
          >
            <CircleProgress
              progress={progress}
              size={36}
              strokeWidth={5}
              trackColor={circleTrackColor}
              progressColor={circleProgressColor}
            />
          </EaseView>
        ),
      },
    },
  ];

  // --- Render ----------------------------------------------------------------

  return (
    <>
      <StatusBar hidden />
      <Stack.Screen
        options={{
          headerTransparent: true,
          title: "",
          ...androidHeaderActions(leftActions, "left"),
          ...androidHeaderActions(rightActions, "right"),
        }}
      >
        <ScreenHeader blurEffect={undefined} />
        <ScreenToolbar placement="left" actions={leftActions} />
        <ScreenToolbar placement="right" actions={rightActions} />

        {/* Background media layer */}
        <View style={styles.backgroundLayer}>
          <EaseView
            animate={{ opacity: visible ? 1 : 0 }}
            transition={FADE_TRANSITION}
            onTransitionEnd={handleFadeComplete}
            style={StyleSheet.absoluteFill}
          >
            <StepBackground
              step={currentStep}
              gradientEndColor={gradientEndColor}
            />
          </EaseView>
        </View>

        {/* Foreground content layer */}
        <EaseView
          animate={{ opacity: visible ? 1 : 0 }}
          transition={FADE_TRANSITION}
          style={[
            styles.foregroundLayer,
            {
              paddingTop: top + HEADER_HEIGHT,
              paddingBottom: SPACING.LG + 60 + Math.max(bottom, SPACING.MD),
            },
          ]}
          pointerEvents="box-none"
        >
          <View pointerEvents="none" style={styles.titleSection}>
            <Text
              type="4xl"
              weight="bold"
              style={[{ color: titleColor, textAlign: "center" }]}
            >
              {titleText}
            </Text>
            <Text
              type="xl"
              style={[
                styles.description,
                {
                  opacity: hasMediaBackground ? 0.7 : 1,
                  color: descriptionColor,
                },
              ]}
            >
              {descriptionText}
            </Text>
          </View>

          {stepBody && (
            <View style={styles.flex} pointerEvents="box-none">
              {stepBody}
            </View>
          )}
        </EaseView>

        {currentStep.kind !== "reviews" && (
          <View style={styles.ctaLayer} pointerEvents="box-none">
            <KeyboardStickyView
              offset={{ opened: top - SPACING.LG, closed: 0 }}
            >
              <OnboardingCTA
                testID="continue-btn"
                label={ctaLabel}
                canAdvance={canAdvance}
                onPress={handleAdvance}
              />
            </KeyboardStickyView>
          </View>
        )}
      </Stack.Screen>
    </>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  backgroundLayer: {
    ...StyleSheet.absoluteFill,
    zIndex: 1,
  },
  foregroundLayer: {
    flex: 1,
    position: "relative",
    zIndex: 2,
    justifyContent: "flex-end",
    width: "100%",
  },
  ctaLayer: {
    ...StyleSheet.absoluteFill,
    zIndex: 3,
    paddingHorizontal: SPACING.MD,
    justifyContent: "flex-end",
  },
  fillRelative: {
    width: "100%",
    height: "100%",
    position: "relative",
  },
  zFront: {
    zIndex: 1,
  },
  titleSection: {
    width: "100%",
  },
  title: {
    width: "100%",
    alignSelf: "center",
    textAlign: "center",
    lineHeight: 34,
  },
  description: {
    textAlign: "center",
    letterSpacing: -0.3,
    paddingHorizontal: SPACING.MD,
  },
});
