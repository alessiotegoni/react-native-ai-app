import { AppSettingsContext } from "@/context/AppSettings";
import { GenerationContext } from "@/context/GenerationContext";
import { useBrandColors, useSystemColors } from "@/theme/colors";
import { SymbolView } from "expo-symbols";
import { PressableScale } from "pressto";
import React, { use, useImperativeHandle, useRef } from "react";
import { useTranslation } from "react-i18next";
import {
  StyleSheet,
  TextInput,
  type TextInput as TextInputType,
  View,
} from "react-native";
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
  const { SPACING, BORDER_RADIUS } = use(AppSettingsContext);
  const brandColors = useBrandColors();
  const systemColors = useSystemColors();
  const inputRef = useRef<TextInputType>(null);
  const hasText = prompt.length > 0;
  const { t } = useTranslation();

  useImperativeHandle(inputControlsRef, () => ({
    focus: () => inputRef.current?.focus(),
    blur: () => inputRef.current?.blur(),
    setText: (text: string) => {
      inputRef.current?.setNativeProps({ text });
    },
  }));

  function handleSubmit() {
    if (!hasText) return;
    onSubmit?.();
    inputRef.current?.blur();
  }

  return (
    <KeyboardStickyView
      style={{
        position: "absolute",
        bottom,
        left: 0,
        right: 0,
      }}
      offset={{ opened: bottom + SPACING.MD, closed: 0 }}
    >
      <View
        style={[styles.row, { paddingHorizontal: SPACING.MD, gap: SPACING.SM }]}
      >
        <PressableScale
          style={[
            styles.addButton,
            {
              borderRadius: BORDER_RADIUS.FULL,
              backgroundColor: systemColors.secondaryBackground,
            },
          ]}
          onPress={onPressAdd}
        >
          <SymbolView
            name={{ android: "add" }}
            size={24}
            tintColor={systemColors.text}
          />
        </PressableScale>

        <TextInput
          ref={inputRef}
          autoFocus
          style={[
            styles.input,
            {
              borderRadius: 20,
              backgroundColor: systemColors.secondaryBackground,
              color: systemColors.text,
              paddingHorizontal: 10,
              paddingVertical: 12,
            },
          ]}
          value={prompt}
          placeholder={t("enterText")}
          placeholderTextColor={systemColors.secondaryText}
          multiline
          onChangeText={onChangeText}
          onSubmitEditing={handleSubmit}
        />

        <PressableScale
          style={[
            styles.submitButton,
            {
              borderRadius: BORDER_RADIUS.FULL,
              backgroundColor: brandColors.primary,
            },
          ]}
          onPress={handleSubmit}
        >
          <SymbolView
            name={{ android: "arrow_upward" }}
            size={24}
            tintColor={brandColors.onPrimary}
          />
        </PressableScale>
      </View>
    </KeyboardStickyView>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "flex-end",
  },
  addButton: {
    width: 48,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
  },
  submitButton: {
    width: 48,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
  },
  input: {
    flex: 1,
    minHeight: 48,
    maxHeight: 120,
    fontSize: 16,
  },
});
