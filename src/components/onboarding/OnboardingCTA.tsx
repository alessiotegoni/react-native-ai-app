import { SPACING } from "@/theme/dimensions";
import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { OnboardingButton } from "./OnboardingButton";

interface OnboardingCTAProps {
  label: string;
  canAdvance: boolean;
  loading?: boolean;
  onPress: () => void;
  testID?: string;
}

export function OnboardingCTA({
  label,
  canAdvance,
  loading = false,
  onPress,
  testID,
}: OnboardingCTAProps) {
  const { bottom } = useSafeAreaInsets();

  return (
    <View
      style={{
        marginTop: SPACING.LG,
        width: "100%",
        paddingBottom: Math.max(bottom, SPACING.MD),
      }}
      pointerEvents="auto"
    >
      <OnboardingButton
        title={label}
        onPress={onPress}
        loading={loading}
        disabled={!canAdvance || loading}
        testID={testID}
      />
    </View>
  );
}
