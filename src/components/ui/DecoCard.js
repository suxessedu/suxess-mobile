import React, { useEffect } from "react";
import { View, Pressable, StyleSheet } from "react-native";
import Svg, { Path, Line, Circle } from "react-native-svg";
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
import { COLORS, TONES, RADII, SPACE, SPRINGS } from "../../theme/tokens";
import { hapticTap } from "../../utils/haptics";

/**
 * Fluentify Editorial Feature Card (<DecoCard tone="yellow|green|purple|blue|cream">)
 * Matches Image 3's two signature surfaces:
 * 1. Diagonal-striped soft pastel cards ("English Listening Made Easy" style)
 * 2. Minimalist continuous loop-swirl line cards ("Talk Your Way to Fluency" style)
 * Zero chunky comic borders, zero 3D bottom lips, 60fps UI-thread subtle drift.
 */
const FluentifyPattern = ({ tone, borderTint, accent }) => {
  if (tone === "purple" || tone === "yellow") {
    // Continuous minimalist single-line loop swirl in top-right + subtle diagonal whisper
    return (
      <>
        <Svg width={150} height={150} viewBox="0 0 150 150" style={styles.topRightSwirl}>
          <Path
            d="M44 4C72 6 98 28 92 52C87 72 62 72 60 54C58 36 86 26 112 42C134 56 142 88 128 118"
            stroke={accent}
            strokeWidth={7}
            strokeLinecap="round"
            fill="none"
            opacity={0.28}
          />
          <Circle cx="122" cy="126" r="18" fill={accent} opacity={0.14} />
        </Svg>
      </>
    );
  }

  // Crisp diagonal stripes across the card (matching Fluentify's hatched course card)
  const stripePositions = [-40, -16, 8, 32, 56, 80, 104, 128, 152, 176, 200, 224, 248, 272, 296, 320, 344, 368];
  return (
    <Svg width="100%" height="100%" viewBox="0 0 360 180" preserveAspectRatio="none" style={StyleSheet.absoluteFill}>
      {stripePositions.map((xPos) => (
        <Line
          key={xPos}
          x1={xPos}
          y1="190"
          x2={xPos + 130}
          y2="-10"
          stroke={borderTint}
          strokeWidth="4.5"
          opacity={0.34}
        />
      ))}
    </Svg>
  );
};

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
          borderColor: palette.border,
          borderRadius: radius,
          padding,
        },
        facePressStyle,
        !isTappable && style,
      ]}
    >
      <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, decoAnimatedStyle]}>
        <FluentifyPattern
          tone={tone}
          borderTint={palette.border}
          accent={palette.accent}
        />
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
    borderWidth: 1,
    overflow: "hidden",
    position: "relative",
  },
  foreground: {
    zIndex: 2,
  },
  topRightSwirl: {
    position: "absolute",
    top: -12,
    right: -12,
  },
});

export default DecoCard;
