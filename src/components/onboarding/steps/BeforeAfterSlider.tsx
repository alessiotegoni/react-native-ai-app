import * as Haptics from "expo-haptics";
import { Image } from "expo-image";
import { useEffect, useMemo, useRef, useState } from "react";
import { Dimensions, StyleSheet, View } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

import { scheduleOnRN } from "react-native-worklets";
import type { BeforeAfterImagePair } from "../onboardingTypes";
import { SliderHandle } from "./SliderHandle";

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get("window");

const HANDLE_SIZE = 44;
const LINE_WIDTH = 2;
const AUTO_ROTATE_INTERVAL = 5000;
const CROSSFADE_DURATION = 1000;
type BeforeAfterSliderProps = {
  imagePairs: BeforeAfterImagePair[];
};

const playHaptic = () => {
  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
};

export function BeforeAfterSlider({ imagePairs }: BeforeAfterSliderProps) {
  const sliderX = useSharedValue(SCREEN_WIDTH / 2);
  const savedSliderX = useSharedValue(SCREEN_WIDTH / 2);

  const layerAOpacity = useSharedValue(1);

  const initialIndex = useMemo(
    () => Math.floor(Math.random() * imagePairs.length),
    [imagePairs.length],
  );

  const [layerAIndex, setLayerAIndex] = useState(initialIndex);
  const [layerBIndex, setLayerBIndex] = useState(
    (initialIndex + 1) % imagePairs.length,
  );
  const [isLayerAActive, setIsLayerAActive] = useState(true);

  const stateRef = useRef({ layerAIndex, layerBIndex, isLayerAActive });
  stateRef.current = { layerAIndex, layerBIndex, isLayerAActive };

  useEffect(() => {
    imagePairs.forEach((pair) => {
      Image.prefetch(pair.before);
      Image.prefetch(pair.after);
    });
  }, [imagePairs]);

  useEffect(() => {
    const interval = setInterval(() => {
      const { layerAIndex, layerBIndex, isLayerAActive } = stateRef.current;

      if (isLayerAActive) {
        layerAOpacity.value = withTiming(
          0,
          { duration: CROSSFADE_DURATION, easing: Easing.inOut(Easing.ease) },
          (finished) => {
            if (finished) {
              const nextIndex = (layerBIndex + 1) % imagePairs.length;
              scheduleOnRN(setLayerAIndex, nextIndex);
              scheduleOnRN(setIsLayerAActive, false);
            }
          },
        );
      } else {
        layerAOpacity.value = withTiming(
          1,
          { duration: CROSSFADE_DURATION, easing: Easing.inOut(Easing.ease) },
          (finished) => {
            if (finished) {
              const nextIndex = (layerAIndex + 1) % imagePairs.length;
              scheduleOnRN(setLayerBIndex, nextIndex);
              scheduleOnRN(setIsLayerAActive, true);
            }
          },
        );
      }
    }, AUTO_ROTATE_INTERVAL);

    return () => clearInterval(interval);
  }, [imagePairs.length, layerAOpacity]);

  const panGesture = Gesture.Pan()
    .onStart(() => {
      cancelAnimation(sliderX);
      savedSliderX.value = sliderX.value;
      scheduleOnRN(playHaptic);
    })
    .onUpdate((e) => {
      const newX = savedSliderX.value + e.translationX;
      sliderX.value = Math.min(Math.max(newX, 0), SCREEN_WIDTH);
    })
    .onEnd(() => {
      savedSliderX.value = sliderX.value;
      scheduleOnRN(playHaptic);
    });

  const afterClipStyle = useAnimatedStyle(() => ({
    width: sliderX.value,
  }));

  const lineStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: sliderX.value - LINE_WIDTH / 2 }],
  }));

  const handleStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: sliderX.value - HANDLE_SIZE / 2 }],
  }));

  const layerAStyle = useAnimatedStyle(() => ({
    opacity: layerAOpacity.value,
  }));

  const layerBStyle = useAnimatedStyle(() => ({
    opacity: 1 - layerAOpacity.value,
  }));

  const layerAPair = imagePairs[layerAIndex];
  const layerBPair = imagePairs[layerBIndex];

  return (
    <View style={styles.container}>
      <Animated.View style={[styles.fullScreen, layerBStyle]}>
        <Image
          source={{ uri: layerBPair?.before }}
          style={styles.image}
          contentFit="cover"
          transition={0}
        />
      </Animated.View>
      <Animated.View style={[styles.fullScreen, layerAStyle]}>
        <Image
          source={{ uri: layerAPair?.before }}
          style={styles.image}
          contentFit="cover"
          transition={0}
        />
      </Animated.View>
      <Animated.View style={[styles.afterContainer, afterClipStyle]}>
        <Animated.View style={[styles.afterInner, layerBStyle]}>
          <Image
            source={{ uri: layerBPair?.after }}
            style={[styles.image, { width: SCREEN_WIDTH }]}
            contentFit="cover"
            transition={0}
          />
        </Animated.View>
        <Animated.View style={[styles.afterInner, layerAStyle]}>
          <Image
            source={{ uri: layerAPair?.after }}
            style={[styles.image, { width: SCREEN_WIDTH }]}
            contentFit="cover"
            transition={0}
          />
        </Animated.View>
      </Animated.View>
      <Animated.View style={[styles.line, lineStyle]} pointerEvents="none" />
      <GestureDetector gesture={panGesture}>
        <Animated.View style={[styles.handleWrapper, handleStyle]}>
          <SliderHandle size={HANDLE_SIZE} />
        </Animated.View>
      </GestureDetector>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  fullScreen: {
    position: "absolute",
    top: 0,
    left: 0,
    width: SCREEN_WIDTH,
    height: SCREEN_HEIGHT,
  },
  image: {
    width: "100%",
    height: "100%",
  },
  afterContainer: {
    position: "absolute",
    top: 0,
    left: 0,
    height: SCREEN_HEIGHT,
    overflow: "hidden",
  },
  afterInner: {
    position: "absolute",
    top: 0,
    left: 0,
    height: SCREEN_HEIGHT,
  },
  line: {
    position: "absolute",
    top: 0,
    left: 0,
    width: LINE_WIDTH,
    height: SCREEN_HEIGHT,
    backgroundColor: "white",
  },
  handleWrapper: {
    position: "absolute",
    top: "70%",
    left: 0,
    marginTop: -HANDLE_SIZE / 2,
    zIndex: 2,
  },
});
