import { GlassButton } from "@/components/ui/button";
import { SPACING } from "@/theme/dimensions";

interface OnboardingButtonProps {
  title: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  testID?: string;
}

export function OnboardingButton({
  title,
  onPress,
  loading = false,
  disabled = false,
  testID,
}: OnboardingButtonProps) {
  return (
    <GlassButton
      title={title}
      onPress={onPress}
      loading={loading}
      disabled={disabled}
      color="primary"
      style={{ paddingHorizontal: SPACING.MD }}
      testID={testID}
    />
  );
}
