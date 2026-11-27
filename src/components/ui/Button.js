import React, { useEffect } from "react";
import { Text, StyleSheet, Pressable, View } from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import { COLORS, FONTS, RADII, SPRINGS, DURATIONS } from "../../theme/tokens";
import { hapticTap } from "../../utils/haptics";

const LoadingDots = ({ color }) => {
  const pulse = useSharedValue(0.35);

  useEffect(() => {
    pulse.value = withRepeat(
      withSequence(
        withTiming(1, { duration: DURATIONS.normal }),
        withTiming(0.35, { duration: DURATIONS.normal })
      ),
      -1,
      false
    );
  }, []);

  const dotStyle = useAnimatedStyle(() => ({
    opacity: pulse.value,
  }));

  return (
    <View style={styles.dotsRow}>
      {[0, 1, 2].map((idx) => (
        <Animated.View
          key={idx}
          style={[styles.dot, { backgroundColor: color }, dotStyle]}
        />
      ))}
    </View>
  );
};

/**
 * Fluentify / Deen Connect Sleek Full-Pill Button:
 * - Smooth capsule silhouette (borderRadius: 999), zero chunky 3D lip, zero glossy strip
 * - Tactile UI-thread spring scale (~0.97) + light haptics on press
 */
const Button = ({
  title,
  onPress,
  variant = "primary", // 'primary' | 'secondary' | 'ghost' | 'danger' | 'green' | 'blue' | 'purple'
  size = "lg", // 'lg' (54px) | 'sm' (40px)
  disabled = false,
  loading = false,
  icon,
  style,
  textStyle,
}) => {
  const pressed = useSharedValue(0);

  const handlePressIn = () => {
    if (disabled || loading) return;
    pressed.value = withSpring(1, SPRINGS.snappy);
  };

  const handlePressOut = () => {
    if (disabled || loading) return;
    pressed.value = withSpring(0, SPRINGS.snappy);
  };

  const handlePress = () => {
    if (disabled || loading) return;
    hapticTap();
    onPress?.();
  };

  const faceAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: 1 - pressed.value * 0.03 }],
  }));

  let faceBg = COLORS.yellow;
  let textColor = COLORS.ink;
  let borderWidth = 0;
  let borderColor = "transparent";

  if (disabled) {
    faceBg = COLORS.surfaceMuted;
    textColor = COLORS.placeholder;
  } else if (variant === "secondary") {
    faceBg = COLORS.surfaceSoft;
    textColor = COLORS.ink;
    borderWidth = 1;
    borderColor = COLORS.border;
  } else if (variant === "green" || variant === "success") {
    faceBg = COLORS.green;
    textColor = COLORS.white;
  } else if (variant === "purple") {
    faceBg = COLORS.purple;
    textColor = COLORS.white;
  } else if (variant === "blue") {
    faceBg = COLORS.blue;
    textColor = COLORS.white;
  } else if (variant === "danger") {
    faceBg = COLORS.danger;
    textColor = COLORS.white;
  } else if (variant === "ghost") {
    faceBg = "transparent";
    textColor = COLORS.inkMuted;
  }

  const minHeight = size === "sm" ? 40 : 54;

  return (
    <View style={[styles.wrapper, style]}>
      <Pressable
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onPress={handlePress}
        disabled={disabled || loading}
      >
        <Animated.View
          style={[
            styles.face,
            {
              minHeight,
              borderRadius: RADII.pill,
              backgroundColor: faceBg,
              borderWidth,
              borderColor,
              paddingHorizontal: size === "sm" ? 18 : 24,
            },
            faceAnimatedStyle,
          ]}
        >
          {loading ? (
            <LoadingDots color={textColor} />
          ) : (
            <View style={styles.row}>
              {icon ? <View style={styles.iconSlot}>{icon}</View> : null}
              <Text
                style={[
                  styles.label,
                  size === "sm" && styles.labelSm,
                  { color: textColor },
                  textStyle,
                ]}
              >
                {title}
              </Text>
            </View>
          )}
        </Animated.View>
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    position: "relative",
  },
  face: {
    alignItems: "center",
    justifyContent: "center",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  iconSlot: {
    marginRight: 8,
  },
  label: {
    fontFamily: FONTS.extraBold,
    fontSize: 16,
    letterSpacing: 0.1,
  },
  labelSm: {
    fontSize: 13.5,
  },
  dotsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
});

export default Button;
