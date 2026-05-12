import * as Haptics from "expo-haptics";
import { Gesture } from "react-native-gesture-handler";
import { scheduleOnRN } from "react-native-worklets";

interface SwipeFocusGestureOptions {
  onSwipeUp: () => void;
  onSwipeDown: () => void;
}

/**
 * Returns a vertical pan gesture that fires callbacks on swipe-up / swipe-down.
 * Designed for focus/blur but accepts generic callbacks so it stays reusable.
 *
 * The gesture handler runs on the UI thread, so `scheduleOnRN` bridges
 * each callback back to the JS thread where focus/blur/haptics execute.
 */
export function useSwipeFocusGesture({
  onSwipeUp,
  onSwipeDown,
}: SwipeFocusGestureOptions) {
  const haptic = () =>
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Soft);

  return Gesture.Pan()
    .activeOffsetY([-10, 10])
    .failOffsetX([-10, 10])
    .onEnd((e) => {
    if (e.translationY > 0) {
      scheduleOnRN(onSwipeDown);
      scheduleOnRN(haptic);
    } else {
      scheduleOnRN(onSwipeUp);
      scheduleOnRN(haptic);
    }
  });
}
