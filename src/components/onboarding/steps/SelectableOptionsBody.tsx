import { useBrandColors, useSystemColors } from "@/theme/colors";
import { BORDER_RADIUS, SPACING } from "@/theme/dimensions";
import { Text } from "@codewithbeto/ui";
import * as Haptics from "expo-haptics";
import { SymbolView } from "expo-symbols";
import { PressableScale } from "pressto";
import { Activity, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Platform, View } from "react-native";
import { EaseView } from "react-native-ease";
import Animated, {
  FadeIn,
  FadeOut,
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import type {
  ChoiceOption,
  MultiChoiceStep,
  SingleChoiceStep,
} from "../onboardingTypes";

const AnimatedPressableScale = Animated.createAnimatedComponent(PressableScale);

const ANIMATION_DURATION = 200;

const TIMING = {
  list: {
    initialDelay: 200,
    staggerDelay: 100,
    fadeDuration: 350,
  },
  chips: {
    initialDelay: 66,
    staggerDelay: 33,
    fadeDuration: 117,
  },
} as const;

type SelectableOptionsVariant = "list" | "chips";
type ChoiceStep = SingleChoiceStep | MultiChoiceStep;
type TimingConfig = (typeof TIMING)[SelectableOptionsVariant];

type SingleSelectionProps = {
  step: SingleChoiceStep;
  value?: string;
  onSelect: (value: string) => void;
};

type MultiSelectionProps = {
  step: MultiChoiceStep;
  values: string[];
  onToggle: (value: string) => void;
};

type SelectableOptionsBodyProps = SingleSelectionProps | MultiSelectionProps;

type SelectableOptionProps = {
  option: ChoiceOption;
  label: string;
  isSelected: boolean;
  onPress: () => void;
  index: number;
  variant: SelectableOptionsVariant;
  timing: TimingConfig;
  brandPrimary: string;
  textColor: string;
  secondaryTextColor: string;
  separatorColor: string;
  cardBackground: string;
};

function getVariant(step: ChoiceStep): SelectableOptionsVariant {
  return step.kind === "multiChoiceChips" ? "chips" : "list";
}

function isSingleSelection(
  props: SelectableOptionsBodyProps,
): props is SingleSelectionProps {
  return props.step.kind === "singleChoice";
}

function SelectableOption({
  option,
  label,
  isSelected,
  onPress,
  index,
  variant,
  timing,
  brandPrimary,
  textColor,
  secondaryTextColor,
  cardBackground,
  separatorColor,
}: SelectableOptionProps) {
  const progress = useSharedValue(isSelected ? 1 : 0);
  const isChip = variant === "chips";
  const enteringDelay = timing.initialDelay + index * timing.staggerDelay;

  useEffect(() => {
    if (Platform.OS !== "ios") return;
    const timer = setTimeout(() => {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }, enteringDelay);
    return () => clearTimeout(timer);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    progress.value = withTiming(isSelected ? 1 : 0, {
      duration: ANIMATION_DURATION,
    });
  }, [isSelected, progress]);

  const animatedCardStyle = useAnimatedStyle(() => ({
    borderColor: interpolateColor(
      progress.value,
      [0, 1],
      [separatorColor, brandPrimary],
    ),
  }));

  return (
    <Animated.View
      style={{ paddingHorizontal: isChip ? 0 : SPACING.MD }}
      entering={FadeIn.duration(timing.fadeDuration).delay(enteringDelay)}
      exiting={FadeOut.duration(16)}
    >
      <AnimatedPressableScale
        onPress={onPress}
        rippleColor={"transparent"}
        style={[
          {
            flexDirection: "row",
            alignItems: "center",
            gap: isChip ? 0 : SPACING.SM,
            paddingHorizontal: SPACING.MD,
            paddingVertical: isChip ? SPACING.XS : SPACING.MD,
            borderWidth: 1,
            borderRadius: BORDER_RADIUS.FULL,
            backgroundColor: cardBackground,
          },
          animatedCardStyle,
        ]}
      >
        <Activity mode={isChip ? "hidden" : "visible"}>
          <View style={{ width: 26, height: 26 }}>
            <EaseView
              animate={{ opacity: isSelected ? 0 : 1 }}
              transition={{ type: "timing", duration: 200 }}
            >
              <SymbolView
                name={{ ios: "circle.fill", android: "circle" }}
                size={24}
                tintColor={secondaryTextColor}
              />
            </EaseView>
            <EaseView
              animate={{ opacity: isSelected ? 1 : 0 }}
              transition={{ type: "timing", duration: 200 }}
              style={{ position: "absolute" }}
            >
              <SymbolView
                name={{
                  ios: "checkmark.circle.fill",
                  android: "check_circle",
                }}
                size={24}
                tintColor={brandPrimary}
              />
            </EaseView>
          </View>
        </Activity>
        <Text
          weight="500"
          style={isChip ? { color: textColor } : { flex: 1, color: textColor }}
        >
          {label}
        </Text>
      </AnimatedPressableScale>
    </Animated.View>
  );
}

export function SelectableOptionsBody(props: SelectableOptionsBodyProps) {
  const { step } = props;
  const variant = getVariant(step);
  const timing = TIMING[variant];
  const { primary: brandPrimary } = useBrandColors();
  const { text, secondaryText, secondaryBackground, separator } =
    useSystemColors();
  const { t } = useTranslation("onboarding");

  const selectedValues: string[] = isSingleSelection(props)
    ? props.value
      ? [props.value]
      : []
    : props.values;

  const handleOptionPress = (value: string) => {
    if (isSingleSelection(props)) {
      props.onSelect(value);
    } else {
      props.onToggle(value);
    }
  };

  return (
    <View
      style={
        variant === "chips"
          ? {
              flexDirection: "row",
              flexWrap: "wrap",
              justifyContent: "center",
              gap: SPACING.SM,
              marginTop: SPACING.LG,
            }
          : { gap: SPACING.SM, marginTop: SPACING.LG }
      }
    >
      {step.options.map((option, index) => (
        <SelectableOption
          key={option.id}
          option={option}
          label={t(`steps.${step.id}.options.${option.id}`, { defaultValue: option.label })}
          isSelected={selectedValues.includes(option.value)}
          onPress={() => handleOptionPress(option.value)}
          index={index}
          variant={variant}
          timing={timing}
          brandPrimary={brandPrimary}
          textColor={text}
          secondaryTextColor={secondaryText}
          separatorColor={separator}
          cardBackground={secondaryBackground}
        />
      ))}
    </View>
  );
}
