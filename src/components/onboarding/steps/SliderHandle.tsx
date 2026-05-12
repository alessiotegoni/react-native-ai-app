import { useBrandColors } from "@/theme/colors";
import { BORDER_RADIUS } from "@/theme/dimensions";
import { GlassView, isLiquidGlassAvailable } from "expo-glass-effect";
import { SymbolView } from "expo-symbols";
import { StyleSheet, View } from "react-native";

type SliderHandleProps = {
  size: number;
};

export function SliderHandle({ size }: SliderHandleProps) {
  const brand = useBrandColors();
  const icon = (
    <SymbolView
      name={{ ios: "chevron.left.chevron.right", android: "swipe" }}
      size={24}
      tintColor={brand.onPrimary}
    />
  );

  if (isLiquidGlassAvailable()) {
    return (
      <GlassView
        isInteractive
        glassEffectStyle={"clear"}
        tintColor={brand.primary}
        style={{
          ...styles.handle,
          borderWidth: 0,
          width: size,
          height: size,
          borderRadius: size / 2,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {icon}
      </GlassView>
    );
  }

  return (
    <View
      style={[
        styles.handle,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: brand.primary,
        },
      ]}
    >
      {icon}
    </View>
  );
}

const styles = StyleSheet.create({
  handle: {
    borderRadius: BORDER_RADIUS.FULL,
    alignItems: "center",
    justifyContent: "center",
  },
});
