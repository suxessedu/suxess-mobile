import React, { useEffect } from "react";
import { View, Pressable, StyleSheet } from "react-native";
import Svg, { Path, Circle } from "react-native-svg";
import { useIsFocused } from "@react-navigation/native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
  withSpring,
  cancelAnimation,
  Easing,
  useReducedMotion,
  interpolate,
  Extrapolation,
} from "react-native-reanimated";
import { TONES, RADII, SPACE, SPRINGS } from "../../theme/tokens";
import { hapticTap } from "../../utils/haptics";

/**
 * Airy Borderless DecoCard (Suxess Assured Style):
 * - Zero border, featherlight pastel tint, delicate continuous corner swirl line
 * - 60fps UI-thread subtle drift + scroll parallax
 */
const SwirlAccent = ({ accent }) => (
  <Svg width={145} height={135} viewBox="0 0 145 135" style={styles.topRightSwirl}>
    <Path
      d="M40 4C70 8 94 30 86 52C79 70 54 68 54 50C54 32 84 24 112 44C132 58 136 90 120 116"
      stroke={accent}
      strokeWidth={5.5}
      strokeLinecap="round"
      fill="none"
      opacity={0.2}
    />
    <Circle cx="122" cy="122" r="16" fill={accent} opacity={0.1} />
  </Svg>
);

const DecoCard = ({
  tone = "yellow",
  children,
  onPress,
  scrollY,
  padding = SPACE.lg,
  radius = RADII.xl,
  style,
}) => {
  const palette = TONES[tone] || TONES.yellow;
  const isTappable = typeof onPress === "function";
  const isFocused = useIsFocused();
  const reduceMotion = useReducedMotion();

  const ambient = useSharedValue(0);
  const pressed = useSharedValue(0);

  useEffect(() => {
    if (reduceMotion || !isFocused) {
      cancelAnimation(ambient);
      ambient.value = 0;
      return;
    }

    ambient.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 6000, easing: Easing.inOut(Easing.sin) }),
        withTiming(0, { duration: 6000, easing: Easing.inOut(Easing.sin) })
      ),
      -1,
      false
    );

    return () => cancelAnimation(ambient);
  }, [isFocused, reduceMotion]);

  const decoAnimatedStyle = useAnimatedStyle(() => {
    const scrollShift = scrollY
      ? interpolate(scrollY.value, [0, 360], [0, -10], Extrapolation.CLAMP)
      : 0;

    return {
      transform: [
        { translateX: ambient.value * 5 },
        { translateY: ambient.value * -4 + scrollShift },
      ],
    };
  });

  const facePressStyle = useAnimatedStyle(() => {
    if (!isTappable) return {};
    return {
      transform: [{ scale: 1 - pressed.value * 0.02 }],
    };
  });

  const cardInner = (
    <Animated.View
      style={[
        styles.cardSurface,
        {
          backgroundColor: palette.bg,
          borderRadius: radius,
          padding,
        },
        facePressStyle,
        !isTappable && style,
      ]}
    >
      <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, decoAnimatedStyle]}>
        <SwirlAccent accent={palette.accent} />
      </Animated.View>

      <View style={styles.foreground}>{children}</View>
    </Animated.View>
  );

  if (!isTappable) {
    return cardInner;
  }

  return (
    <Pressable
      onPressIn={() => {
        pressed.value = withSpring(1, SPRINGS.snappy);
      }}
      onPressOut={() => {
        pressed.value = withSpring(0, SPRINGS.snappy);
      }}
      onPress={() => {
        hapticTap();
        onPress?.();
      }}
      style={style}
    >
      {cardInner}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  cardSurface: {
    overflow: "hidden",
    position: "relative",
  },
  foreground: {
    zIndex: 2,
  },
  topRightSwirl: {
    position: "absolute",
    top: -10,
    right: -10,
  },
});

export default DecoCard;
