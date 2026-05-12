import MaskedView from "@react-native-masked-view/masked-view";
import { memo } from "react";
import {
  Dimensions,
  StyleProp,
  StyleSheet,
  View,
  ViewStyle,
} from "react-native";
import Animated, {
  cubicBezier,
  FadeIn,
  FadeOut,
} from "react-native-reanimated";

const starFactory = (x: number, y: number, rotate: number, scale: number) => ({
  "60%": {
    transform: [{ scale }],
  },
  from: {
    transform: [
      { translateX: 0 },
      { translateY: 0 },
      { rotateZ: `-${rotate}deg` },
      { scale: 0.3 },
    ],
  },
  to: {
    opacity: 1,
    transform: [
      { translateX: x },
      { translateY: y },
      { rotateZ: `${rotate}deg` },
      { scale: 0 },
    ],
  },
});

const STAR_ANIMATIONS = {
  star1: starFactory(-10, 12, 15, 1.1),
  star2: starFactory(15, 10, 20, 0.9),
  star3: starFactory(-8, -10, 25, 1.0),
  star4: starFactory(12, -8, 18, 0.95),
} as const;

const Stars = memo(function Stars({ color }: { color: string }) {
  return (
    <View style={styles.starWrapper}>
      <Animated.Text
        style={[
          styles.star,
          styles.star1,
          {
            color,
            animationDelay: "0.5s",
            animationDuration: "3s",
            animationFillMode: "forwards",
            animationName: STAR_ANIMATIONS.star1,
            animationTimingFunction: cubicBezier(0.42, 0, 0.58, 1),
            animationIterationCount: "infinite",
          } as any,
        ]}
      >
        ✦
      </Animated.Text>
      <Animated.Text
        style={[
          styles.star,
          styles.star2,
          {
            color,
            animationDelay: "1.2s",
            animationDuration: "3.5s",
            animationFillMode: "forwards",
            animationName: STAR_ANIMATIONS.star2,
            animationTimingFunction: "ease-in-out",
            animationIterationCount: "infinite",
          } as any,
        ]}
      >
        ✦
      </Animated.Text>
      <Animated.Text
        style={[
          styles.star,
          styles.star3,
          {
            color,
            animationDelay: "0.8s",
            animationDuration: "3.2s",
            animationFillMode: "forwards",
            animationName: STAR_ANIMATIONS.star3,
            animationTimingFunction: "ease-in-out",
            animationIterationCount: "infinite",
          } as any,
        ]}
      >
        ✦
      </Animated.Text>
      <Animated.Text
        style={[
          styles.star,
          styles.star4,
          {
            color,
            animationDelay: "1.5s",
            animationDuration: "3.8s",
            animationFillMode: "forwards",
            animationName: STAR_ANIMATIONS.star4,
            animationTimingFunction: cubicBezier(0.42, 0, 0.58, 1),
            animationIterationCount: "infinite",
          } as any,
        ]}
      >
        ✦
      </Animated.Text>
    </View>
  );
});

interface TextShimmerProps {
  text: string;
  color?: string;
  colorDark?: string;
  showStars?: boolean;
  style?: StyleProp<ViewStyle>;
}

export function TextShimmer({
  text,
  color = "#AEAEB2",
  colorDark = "#8E8E93",
  showStars = true,
  style,
}: TextShimmerProps) {
  return (
    <Animated.View
      style={[styles.container, style]}
      entering={FadeIn.duration(1000)}
    >
      <Animated.View
        key={text}
        entering={FadeIn.duration(800)}
        exiting={FadeOut.duration(800)}
      >
        <MaskedView
          style={styles.mask}
          maskElement={
            <Animated.Text style={styles.label}>{text}</Animated.Text>
          }
        >
          <Animated.View
            style={[
              styles.gradient,
              {
                experimental_backgroundImage: `linear-gradient(100deg, ${colorDark} 30%, ${color} 40%, ${colorDark} 50%)`,
                animationName: {
                  from: {
                    transform: [{ translateX: "-30%" }],
                  },
                  to: {
                    transform: [{ translateX: "30%" }],
                  },
                },
                animationDuration: "1.5s",
                animationIterationCount: "infinite",
                animationTimingFunction: "ease-in-out",
              } as any,
            ]}
          />
        </MaskedView>
      </Animated.View>

      {showStars && <Stars color={color} />}
    </Animated.View>
  );
}

const width = Dimensions.get("window").width;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  mask: {
    height: 70,
    width: width * 0.85,
    maxWidth: 450,
  },
  gradient: {
    flex: 1,
    width: "300%",
    marginHorizontal: "-100%",
  },
  label: {
    fontSize: 18,
    fontWeight: "600",
    textAlign: "center",
    lineHeight: 26,
    paddingHorizontal: 8,
  },
  star: {
    opacity: 0,
    position: "absolute",
  },
  star1: {
    bottom: 40,
    fontSize: 26,
    left: 80,
  },
  star2: {
    fontSize: 22,
    right: 80,
    top: 0,
  },
  star3: {
    fontSize: 20,
    left: 80,
    top: 15,
  },
  star4: {
    fontSize: 26,
    right: 100,
    bottom: 40,
  },
  starWrapper: {
    flexDirection: "row",
    position: "absolute",
  },
});
