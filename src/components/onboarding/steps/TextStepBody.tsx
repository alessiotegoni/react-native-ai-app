import { useBrandColors, useSystemColors } from "@/theme/colors";
import { BORDER_RADIUS, BORDER_WIDTH, SPACING } from "@/theme/dimensions";
import * as Haptics from "expo-haptics";
import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { TextInput, View } from "react-native";
import Animated, { type CSSAnimationKeyframes } from "react-native-reanimated";
import type { TextStep } from "../onboardingTypes";

type TextStepBodyProps = {
  step: TextStep;
  value: string;
  onChange: (value: string) => void;
  onSubmit?: () => void;
};

export function TextStepBody({
  step,
  value,
  onChange,
  onSubmit,
}: TextStepBodyProps) {
  const { primary: brandPrimary } = useBrandColors();
  const { text, secondaryText, secondaryBackground, separator } =
    useSystemColors();
  const { t } = useTranslation("onboarding");

  const glowIn: CSSAnimationKeyframes = {
    from: { boxShadow: `0 0 0 0 ${brandPrimary}00` },
    to: { boxShadow: `0 0 32px 4px ${brandPrimary}80` },
  };

  const glowOut: CSSAnimationKeyframes = {
    from: { boxShadow: `0 0 32px 4px ${brandPrimary}59` },
    to: { boxShadow: `0 0 0 0 ${brandPrimary}00` },
  };

  useEffect(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  }, []);

  return (
    <View
      style={{
        paddingTop: SPACING.XL,
        width: "100%",
        paddingHorizontal: SPACING.LG,
      }}
    >
      <Animated.View
        style={{
          borderRadius: BORDER_RADIUS.FULL,
          animationName: value.length > 0 ? glowIn : glowOut,
          animationDuration: value.length > 0 ? "400ms" : "500ms",
          animationFillMode: "forwards",
          animationTimingFunction: "ease-out",
        }}
      >
        <TextInput
          autoFocus
          value={value}
          cursorColor={brandPrimary}
          onChangeText={onChange}
          maxLength={25}
          textContentType="name"
          placeholder={t(`steps.${step.id}.placeholder`, {
            defaultValue: step.placeholder ?? "",
          })}
          placeholderTextColor={secondaryText}
          returnKeyType="go"
          enablesReturnKeyAutomatically={true}
          onSubmitEditing={() => {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            onSubmit?.();
          }}
          style={{
            color: text,
            fontSize: 18,
            fontWeight: "500",
            paddingHorizontal: SPACING.MD,
            paddingVertical: SPACING.MD,
            backgroundColor: secondaryBackground,
            borderRadius: BORDER_RADIUS.FULL,
            borderWidth: BORDER_WIDTH.THIN,
            borderColor: separator,
          }}
        />
      </Animated.View>
    </View>
  );
}
