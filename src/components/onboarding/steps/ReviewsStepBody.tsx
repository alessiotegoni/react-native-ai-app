import { TextShimmer } from "@/components/ui/TextShimmer";
import { useBrandColors, useSystemColors } from "@/theme/colors";
import { BORDER_RADIUS, BORDER_WIDTH, SPACING } from "@/theme/dimensions";
import { Text } from "@codewithbeto/ui";
import * as Haptics from "expo-haptics";
import type { TFunction } from "i18next";
import { useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Dimensions, FlatList, View } from "react-native";
import { EaseView } from "react-native-ease";
import type {
  OnboardingAnswers,
  Review,
  ReviewsStep,
} from "../onboardingTypes";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const DEFAULT_TIMEOUT = 8_000;
const CARD_WIDTH = 320;
const CARD_SNAP_INTERVAL = CARD_WIDTH + SPACING.SM;

type TFn = TFunction<"onboarding">;

function formatDate(date: Date, t: TFn): string {
  const now = new Date();
  const diffTime = Math.abs(now.getTime() - date.getTime());
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
  if (diffDays === 0) return t("relativeDate.today");
  if (diffDays === 1) return t("relativeDate.yesterday");
  if (diffDays < 7) return t("relativeDate.daysAgo", { count: diffDays });
  if (diffDays < 30) return t("relativeDate.weeksAgo", { count: Math.floor(diffDays / 7) });
  if (diffDays < 365) return t("relativeDate.monthsAgo", { count: Math.floor(diffDays / 30) });
  return t("relativeDate.yearsAgo", { count: Math.floor(diffDays / 365) });
}

type ReviewCardProps = {
  review: Review;
  index: number;
  starColor: string;
  cardBackground: string;
  textColor: string;
  secondaryTextColor: string;
  separatorColor: string;
  t: TFn;
};

function ReviewCard({
  review,
  index,
  starColor,
  cardBackground,
  textColor,
  secondaryTextColor,
  separatorColor,
  t,
}: ReviewCardProps) {
  const delay = 200 + index * 100;
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setRevealed(true), delay);
    return () => clearTimeout(timer);
  }, [delay]);

  return (
    <EaseView
      animate={revealed ? { opacity: 1 } : { opacity: 0 }}
      transition={{ type: "timing", duration: 350 }}
      style={{
        borderWidth: BORDER_WIDTH.THIN,
        borderColor: separatorColor,
        borderRadius: BORDER_RADIUS.SM,
        backgroundColor: cardBackground,
        paddingHorizontal: SPACING.MD,
        paddingVertical: SPACING.MD,
        marginRight: SPACING.SM,
        width: CARD_WIDTH,
        height: 200,
      }}
    >
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: SPACING.SM,
        }}
      >
        <View style={{ flexDirection: "row", gap: SPACING.XS }}>
          {Array.from({ length: 5 }).map((_, i) => (
            <Text
              key={i}
              style={{
                color: i < review.stars ? starColor : secondaryTextColor,
              }}
            >
              ★
            </Text>
          ))}
        </View>
        <Text type="xs" style={{ color: secondaryTextColor }}>
          {formatDate(review.createdAt, t)}
        </Text>
      </View>
      <Text weight="500" style={{ marginBottom: SPACING.SM, color: textColor }}>
        {review.title}
      </Text>
      <Text
        type="sm"
        style={{
          color: secondaryTextColor,
          marginBottom: SPACING.SM,
          lineHeight: 20,
          flex: 1,
        }}
        numberOfLines={4}
      >
        {review.review}
      </Text>
      <Text type="sm" style={{ color: secondaryTextColor }}>
        {review.author}
      </Text>
    </EaseView>
  );
}

function generateLoadingTexts(answers: OnboardingAnswers, t: TFn): string[] {
  const userName =
    typeof answers["user-name"] === "string" ? answers["user-name"] : undefined;
  return [
    userName
      ? t("loading.understandingVision", { name: userName })
      : t("loading.understandingYourVision"),
    t("loading.personalizing"),
    t("loading.preparingStudio"),
    t("loading.applyingPreferences"),
  ];
}

type ReviewsStepBodyProps = {
  step: ReviewsStep;
  answers?: OnboardingAnswers;
  onReady?: () => void;
};

export function ReviewsStepBody({
  step,
  answers = {},
  onReady,
}: ReviewsStepBodyProps) {
  const { primary: brandPrimary } = useBrandColors();
  const { text, secondaryText, secondaryBackground, separator } =
    useSystemColors();
  const { t } = useTranslation("onboarding");
  const [index, setIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const hasCompletedRef = useRef(false);
  const onReadyRef = useRef(onReady);
  onReadyRef.current = onReady;

  const loadingTexts = useMemo(() => generateLoadingTexts(answers, t), [answers, t]);
  const timeout = step.timeout ?? DEFAULT_TIMEOUT;
  const reviews = step.reviews ?? [];
  const finalMessage = t(`steps.${step.id}.finalMessage`, {
    defaultValue: t("steps.reviews-loading.finalMessage"),
  });

  useEffect(() => {
    const timer = setTimeout(() => {
      if (!hasCompletedRef.current) {
        hasCompletedRef.current = true;
        setIsLoading(false);
        onReadyRef.current?.();
      }
    }, timeout);
    return () => clearTimeout(timer);
  }, [timeout]);

  useEffect(() => {
    if (!isLoading) return;
    const transitionDuration = 200;
    const timePerMessage = Math.floor(timeout / loadingTexts.length);
    const showDuration = timePerMessage - transitionDuration;

    const interval = setInterval(() => {
      setTimeout(() => {
        setIndex((prev) => (prev + 1) % loadingTexts.length);
      }, transitionDuration);
    }, showDuration + transitionDuration);

    return () => clearInterval(interval);
  }, [isLoading, loadingTexts.length, timeout]);

  useEffect(() => {
    if (isLoading) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
  }, [index, isLoading]);

  const displayText = isLoading ? loadingTexts[index] : finalMessage;

  return (
    <View style={{ flex: 1 }}>
      <View style={{ flex: 1 }}>
        <TextShimmer text={displayText} />
      </View>
      {reviews.length > 0 && (
        <View style={{ height: 250 }}>
          <FlatList
            data={reviews}
            renderItem={({ item, index: i }) => (
              <ReviewCard
                review={item}
                index={i}
                starColor={brandPrimary}
                cardBackground={secondaryBackground}
                textColor={text}
                secondaryTextColor={secondaryText}
                separatorColor={separator}
                t={t}
              />
            )}
            style={{ width: SCREEN_WIDTH, alignSelf: "center" }}
            keyExtractor={(_, i) => `review-${i}`}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: SPACING.MD }}
            snapToInterval={CARD_SNAP_INTERVAL}
            decelerationRate="fast"
          />
        </View>
      )}
    </View>
  );
}
