import React from "react";
import { View, Pressable, StyleSheet } from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from "react-native-reanimated";
import { COLORS, TONES, RADII, SPACE, SPRINGS, EDGE_DEPTH } from "../../theme/tokens";
import { hapticTap } from "../../utils/haptics";

/**
 * Suxess Card:
 * - Static (no onPress): FLAT 2px solid border in a darker tint, zero shadow, zero 3D lip.
 * - Tappable (with onPress): 4px solid darker bottom edge that compresses on press + 0.98 scale.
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

  const palette = tone && TONES[tone]
    ? TONES[tone]
    : {
        bg: COLORS.surface,
        border: COLORS.border,
        edge: COLORS.borderStrong,
      };

  const faceStyle = useAnimatedStyle(() => {
    if (!isTappable) return {};
    return {
      transform: [
        { translateY: pressed.value * EDGE_DEPTH },
        { scale: 1 - pressed.value * 0.02 },
      ],
    };
  });

  if (!isTappable) {
    return (
      <View
        style={[
          styles.flatCard,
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
    <View style={[styles.tappableWrapper, { paddingBottom: EDGE_DEPTH }, style]}>
      <View
        style={[
          styles.edgeBase,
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
        <Animated.View
          style={[
            styles.flatCard,
            {
              backgroundColor: palette.bg,
              borderColor: palette.border,
              borderRadius: radius,
              padding,
            },
            contentStyle,
            faceStyle,
          ]}
        >
          {children}
        </Animated.View>
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  flatCard: {
    borderWidth: 2,
  },
  tappableWrapper: {
    position: "relative",
  },
  edgeBase: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
  },
});

export default Card;
