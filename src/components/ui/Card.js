import React from "react";
import { View, Pressable, StyleSheet } from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from "react-native-reanimated";
import { COLORS, TONES, RADII, SPACE, SPRINGS } from "../../theme/tokens";
import { hapticTap } from "../../utils/haptics";

/**
 * Featherlight Borderless Card (matching Suxess Assured surface style):
 * - Zero border, soft off-white (#F6F8FB) or airy pastel fill on pure #FFFFFF canvas.
 * - Tappable cards compress gently with a 0.982 spring scale + haptic tap.
 */
const Card = ({
  children,
  onPress,
  tone, // optional 'yellow' | 'green' | 'purple' | 'blue' | 'cream'
  padding = SPACE.md,
  radius = RADII.lg,
  style,
  contentStyle,
}) => {
  const isTappable = typeof onPress === "function";
  const pressed = useSharedValue(0);

  const bg = tone && TONES[tone] ? TONES[tone].bg : COLORS.surfaceCard;

  const faceStyle = useAnimatedStyle(() => {
    if (!isTappable) return {};
    return {
      transform: [{ scale: 1 - pressed.value * 0.02 }],
    };
  });

  if (!isTappable) {
    return (
      <View
        style={[
          styles.cardBase,
          {
            backgroundColor: bg,
            borderRadius: radius,
            padding,
          },
          style,
          contentStyle,
        ]}
      >
        {children}
      </View>
    );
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
      <Animated.View
        style={[
          styles.cardBase,
          {
            backgroundColor: bg,
            borderRadius: radius,
            padding,
          },
          faceStyle,
          contentStyle,
        ]}
      >
        {children}
      </Animated.View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  cardBase: {
    overflow: "hidden",
  },
});

export default Card;
