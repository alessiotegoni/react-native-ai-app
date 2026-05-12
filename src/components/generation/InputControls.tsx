import { AppSettingsContext } from "@/context/AppSettings";
import { GenerationContext } from "@/context/GenerationContext";
import { getSystemColor, useBrandColors } from "@/theme/colors";
import {
  GlassEffectContainer,
  Host,
  HStack,
  Image,
  Namespace,
  Button as SwiftUIButton,
  TextField,
  type TextFieldRef,
  VStack,
} from "@expo/ui/swift-ui";
import {
  Animation,
  animation,
  background,
  buttonStyle,
  clipShape,
  disabled,
  glassEffect,
  padding,
  shapes,
  tint,
} from "@expo/ui/swift-ui/modifiers";
import { isLiquidGlassAvailable } from "expo-glass-effect";
import React, { use, useId, useImperativeHandle, useRef } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { KeyboardStickyView } from "react-native-keyboard-controller";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { InputControlsProps } from "./InputControls.types";

export function InputControls({
  prompt = "",
  onChangeText,
  onSubmit,
  onPressAdd,
}: InputControlsProps) {
  const { bottom } = useSafeAreaInsets();
  const { inputControlsRef } = use(GenerationContext);
  const { SPACING } = use(AppSettingsContext);
  const namespaceId = useId();
  const textFieldRef = useRef<TextFieldRef>(null);
  const hasText = prompt.length > 0;
  const brandColors = useBrandColors();
  const { t } = useTranslation();

  useImperativeHandle(inputControlsRef, () => ({
    focus: () => textFieldRef.current?.focus(),
    blur: () => textFieldRef.current?.blur(),
    setText: (text: string) => textFieldRef.current?.setText(text),
  }));

  function handleSubmit() {
    onSubmit?.();
    textFieldRef.current?.blur();
  }

  return (
    <KeyboardStickyView
      style={{
        position: "absolute",
        bottom,
        left: 0,
        right: 0,
      }}
      offset={{ opened: bottom - SPACING.MD, closed: 0 }}
    >
      <View style={{ paddingHorizontal: SPACING.MD }}>
        <Host matchContents ignoreSafeArea="keyboard">
          <Namespace id={namespaceId}>
            <GlassEffectContainer>
              <HStack spacing={8} alignment="bottom">
                {/* Add button */}
                <SwiftUIButton
                  onPress={() => onPressAdd?.()}
                  modifiers={[
                    tint(
                      isLiquidGlassAvailable()
                        ? "primary"
                        : getSystemColor("secondaryBackground"),
                    ),
                    buttonStyle(isLiquidGlassAvailable() ? "glass" : "plain"),
                    background(
                      isLiquidGlassAvailable()
                        ? "transparent"
                        : getSystemColor("secondaryBackground"),
                    ),
                    clipShape("circle"),
                  ]}
                >
                  <Image
                    systemName="plus"
                    size={20}
                    modifiers={[
                      padding({ vertical: 6, horizontal: 0 }),
                      clipShape("circle"),
                      padding({
                        horizontal: isLiquidGlassAvailable() ? 0 : 12,
                        vertical: isLiquidGlassAvailable() ? 0 : 8,
                      }),
                    ]}
                  />
                </SwiftUIButton>

                {/* Text field container */}
                <VStack
                  modifiers={[
                    glassEffect({
                      glass: { variant: "regular", interactive: true },
                      shape: "roundedRectangle",
                      cornerRadius: 20,
                    }),
                    background(
                      isLiquidGlassAvailable()
                        ? "transparent"
                        : getSystemColor("secondaryBackground"), // iOS 18 and older
                      shapes.roundedRectangle({
                        cornerRadius: 20,
                        roundedCornerStyle: "continuous",
                      }),
                    ),
                    animation(
                      Animation.spring({
                        duration: 0.5,
                        dampingFraction: 0.5,
                        blendDuration: 0.5,
                        bounce: 0.5,
                      }),
                      hasText,
                    ),
                  ]}
                >
                  <HStack alignment="bottom" spacing={-6}>
                    <TextField
                      ref={textFieldRef}
                      autoFocus
                      defaultValue={prompt}
                      placeholder={t("enterText")}
                      multiline
                      allowNewlines
                      numberOfLines={5}
                      modifiers={[padding({ vertical: 12, horizontal: 10 })]}
                      onChangeText={onChangeText}
                      onSubmit={handleSubmit}
                    />
                  </HStack>
                </VStack>

                {/* Submit button */}
                <SwiftUIButton
                  onPress={handleSubmit}
                  modifiers={[
                    buttonStyle(
                      isLiquidGlassAvailable() ? "glassProminent" : "bordered",
                    ),
                    background(
                      hasText
                        ? brandColors.primary
                        : getSystemColor("background"),
                    ),
                    clipShape("circle"),
                    disabled(!hasText),
                  ]}
                >
                  <Image
                    systemName="arrow.up"
                    size={16}
                    color={hasText ? brandColors.onPrimary : undefined}
                    modifiers={[padding({ vertical: 6, horizontal: 2 })]}
                  />
                </SwiftUIButton>
              </HStack>
            </GlassEffectContainer>
          </Namespace>
        </Host>
      </View>
    </KeyboardStickyView>
  );
}
