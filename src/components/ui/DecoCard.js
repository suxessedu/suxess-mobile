import React, { useEffect } from "react";
import { View, Pressable, StyleSheet } from "react-native";
import Svg, { Path, Rect, Circle } from "react-native-svg";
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
import { TONES, RADII, SPACE, SPRINGS, EDGE_DEPTH } from "../../theme/tokens";
import { hapticTap } from "../../utils/haptics";

/**
 * ProofDeck-inspired Animated Pastel Card (<DecoCard tone="yellow|green|purple|blue|cream">)
 * - Distinct corner-clipped decorative SVG shapes per tone
 * - 60fps UI-thread Reanimated ambient drift/float/rotate (7s-10s loops)
 * - Optional scrollY shared-value parallax
 * - Automatically pauses off-screen & respects system Reduce Motion
 * - Tappable cards get the 4px physical bottom edge; static cards stay flat with 2px border
 */
const ToneShapes = ({ tone, accent, secondary }) => {
  switch (tone) {
    case "yellow":
      // Swirl ribbon + offset rounded blocks
      return (
        <>
          <Svg width={150} height={150} viewBox="0 0 150 150" style={styles.topRightShape}>
            <Path
              d="M30 18C68 14 96 42 88 76C82 102 52 106 46 84C41 66 66 52 94 64C122 76 136 108 128 138"
              stroke={accent}
              strokeWidth={16}
              strokeLinecap="round"
              fill="none"
              opacity={0.42}
            />
            <Rect x="96" y="12" width="32" height="32" rx="10" fill={secondary} opacity={0.55} />
          </Svg>
          <Svg width={90} height={90} viewBox="0 0 90 90" style={styles.bottomRightShape}>
            <Rect x="22" y="28" width="28" height="28" rx="8" fill={accent} opacity={0.32} />
            <Rect x="54" y="48" width="26" height="26" rx="8" fill={accent} opacity={0.48} />
          </Svg>
        </>
      );

    case "green":
      // Stepping grid squares + organic corner blob
      return (
        <>
          <Svg width={140} height={140} viewBox="0 0 140 140" style={styles.topRightShape}>
            <Rect x="58" y="10" width="28" height="28" rx="7" fill={accent} opacity={0.28} />
            <Rect x="92" y="10" width="28" height="28" rx="7" fill={accent} opacity={0.42} />
            <Rect x="92" y="44" width="28" height="28" rx="7" fill={secondary} opacity={0.5} />
            <Rect x="58" y="44" width="28" height="28" rx="7" fill={accent} opacity={0.18} />
          </Svg>
          <Svg width={110} height={110} viewBox="0 0 110 110" style={styles.bottomLeftShape}>
            <Path
              d="M-10 65C8 42 42 40 60 58C78 76 72 108 44 118C16 128 -28 88 -10 65Z"
              fill={accent}
              opacity={0.22}
            />
          </Svg>
        </>
      );

    case "purple":
      // Soft star-diamond crest + overlapping orbital pills
      return (
        <>
          <Svg width={146} height={146} viewBox="0 0 146 146" style={styles.topRightShape}>
            <Path
              d="M96 8L108 40L140 52L108 64L96 96L84 64L52 52L84 40L96 8Z"
              fill={accent}
              opacity={0.3}
            />
            <Circle cx="122" cy="96" r="22" fill={secondary} opacity={0.45} />
          </Svg>
          <Svg width={100} height={80} viewBox="0 0 100 80" style={styles.bottomRightShape}>
            <Rect x="18" y="34" width="76" height="30" rx="15" transform="rotate(-18 56 49)" fill={accent} opacity={0.24} />
          </Svg>
        </>
      );

    case "blue":
      // Concentric wave rings + floating tile
      return (
        <>
          <Svg width={150} height={150} viewBox="0 0 150 150" style={styles.topRightShape}>
            <Circle cx="116" cy="34" r="56" stroke={accent} strokeWidth={14} fill="none" opacity={0.25} />
            <Circle cx="116" cy="34" r="28" fill={secondary} opacity={0.42} />
          </Svg>
          <Svg width={96} height={96} viewBox="0 0 96 96" style={styles.bottomRightShape}>
            <Rect x="38" y="38" width="44" height="44" rx="14" transform="rotate(14 60 60)" fill={accent} opacity={0.24} />
          </Svg>
        </>
      );

    default:
      // Cream / warm geometric tangram
      return (
        <Svg width={136} height={136} viewBox="0 0 136 136" style={styles.topRightShape}>
          <Circle cx="104" cy="32" r="38" fill={accent} opacity={0.26} />
          <Rect x="54" y="54" width="34" height="34" rx="10" transform="rotate(12 71 71)" fill={secondary} opacity={0.35} />
        </Svg>
      );
  }
};

const DecoCard = ({
  tone = "yellow",
  onPress,
  scrollY, // optional Reanimated shared value for light parallax
  padding = SPACE.lg,
  radius = RADII.xl,
  style,
  children,
}) => {
  const palette = TONES[tone] || TONES.yellow;
  const isTappable = typeof onPress === "function";
  const isFocused = useIsFocused();
  const reduceMotion = useReducedMotion();

  const drift = useSharedValue(0);
  const pressed = useSharedValue(0);

  useEffect(() => {
    if (reduceMotion || !isFocused) {
      cancelAnimation(drift);
      drift.value = 0;
      return;
    }

    const cycleMs = tone === "yellow" ? 8200 : tone === "purple" ? 9600 : 7600;
    drift.value = withRepeat(
      withSequence(
        withTiming(1, { duration: cycleMs, easing: Easing.inOut(Easing.sin) }),
        withTiming(0, { duration: cycleMs, easing: Easing.inOut(Easing.sin) })
      ),
      -1,
      false
    );

    return () => cancelAnimation(drift);
  }, [isFocused, reduceMotion, tone]);

  const decoAnimatedStyle = useAnimatedStyle(() => {
    const parallaxY = scrollY
      ? interpolate(scrollY.value, [0, 300], [0, -10], Extrapolation.CLAMP)
      : 0;
    return {
      transform: [
        { translateX: drift.value * 9 - 4.5 },
        { translateY: drift.value * -8 + parallaxY },
        { rotate: `${drift.value * 5 - 2.5}deg` },
      ],
    };
  });

  const faceAnimatedStyle = useAnimatedStyle(() => {
    if (!isTappable) return {};
    return {
      transform: [
        { translateY: pressed.value * EDGE_DEPTH },
        { scale: 1 - pressed.value * 0.02 },
      ],
    };
  });

  const cardBody = (
    <Animated.View
      style={[
        styles.cardSurface,
        {
          backgroundColor: palette.bg,
          borderColor: palette.border,
          borderRadius: radius,
          padding,
        },
        faceAnimatedStyle,
      ]}
    >
      <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, decoAnimatedStyle]}>
        <ToneShapes
          tone={tone}
          accent={palette.accent}
          secondary={palette.accentSecondary}
        />
      </Animated.View>
      <View style={styles.contentLayer}>{children}</View>
    </Animated.View>
  );

  if (!isTappable) {
    return <View style={style}>{cardBody}</View>;
  }

  return (
    <View style={[styles.tappableOuter, { paddingBottom: EDGE_DEPTH }, style]}>
      <View
        style={[
          styles.edgeLayer,
          {
            top: EDGE_DEPTH,
            borderRadius: radius,
            backgroundColor: palette.edge,
          },
        ]}
      />
      <Pressable
        onPressIn={() => {
          pressed.value = withSpring(1, SPRINGS.snappy);
        }}
        onPressOut={() => {
          pressed.value = withSpring(0, SPRINGS.snappy);
        }}
        onPress={() => {
          hapticTap();
          onPress();
        }}
      >
        {cardBody}
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  tappableOuter: {
    position: "relative",
  },
  edgeLayer: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
  },
  cardSurface: {
    borderWidth: 2,
    overflow: "hidden",
    position: "relative",
  },
  contentLayer: {
    position: "relative",
    zIndex: 2,
  },
  topRightShape: {
    position: "absolute",
    top: -22,
    right: -24,
  },
  bottomRightShape: {
    position: "absolute",
    bottom: -20,
    right: -12,
  },
  bottomLeftShape: {
    position: "absolute",
    bottom: -24,
    left: -18,
  },
});

export default DecoCard;
