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
 * Fluentify Clean Editorial Card:
 * - Soft rounded corners (24px), crisp 1px warm border, zero chunky 3D lip, zero drop shadow.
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

  const palette =
    tone && TONES[tone]
      ? TONES[tone]
      : {
          bg: COLORS.surface,
          border: COLORS.border,
        };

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
            backgroundColor: palette.bg,
            borderColor: palette.border,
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
            backgroundColor: palette.bg,
            borderColor: palette.border,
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
    borderWidth: 1,
    overflow: "hidden",
  },
});

export default Card;
