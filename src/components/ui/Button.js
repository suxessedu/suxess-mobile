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
import { COLORS, FONTS, RADII, SPRINGS, DURATIONS, EDGE_DEPTH } from "../../theme/tokens";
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
 * Physical Suxess Button:
 * - Zero glossy highlights, zero drop shadows
 * - 4px solid darker bottom edge that physically compresses on press + 0.97 scale
 * - Ghost variant is flat with subtle press scale
 */
const Button = ({
  title,
  onPress,
  variant = "primary", // 'primary' | 'secondary' | 'ghost' | 'danger' | 'green' | 'blue'
  size = "lg", // 'lg' (54px) | 'sm' (44px)
  disabled = false,
  loading = false,
  icon,
  style,
  textStyle,
}) => {
  const pressed = useSharedValue(0);
  const isGhost = variant === "ghost";
  const edge = isGhost ? 0 : EDGE_DEPTH;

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
    transform: [
      { translateY: pressed.value * edge },
      { scale: 1 - pressed.value * 0.025 },
    ],
  }));

  let faceBg = COLORS.yellow;
  let edgeBg = COLORS.yellowEdge;
  let textColor = COLORS.ink;
  let borderWidth = 0;
  let borderColor = "transparent";

  if (disabled) {
    faceBg = COLORS.surfaceMuted;
    edgeBg = COLORS.borderStrong;
    textColor = COLORS.placeholder;
  } else if (variant === "secondary") {
    faceBg = COLORS.surface;
    edgeBg = COLORS.borderStrong;
    textColor = COLORS.ink;
    borderWidth = 2;
    borderColor = COLORS.border;
  } else if (variant === "green" || variant === "success") {
    faceBg = COLORS.green;
    edgeBg = COLORS.greenEdge;
    textColor = COLORS.white;
  } else if (variant === "blue") {
    faceBg = COLORS.blue;
    edgeBg = COLORS.blueEdge;
    textColor = COLORS.white;
  } else if (variant === "danger") {
    faceBg = COLORS.danger;
    edgeBg = COLORS.dangerEdge;
    textColor = COLORS.white;
  } else if (variant === "ghost") {
    faceBg = "transparent";
    edgeBg = "transparent";
    textColor = COLORS.inkMuted;
  }

  const minHeight = size === "sm" ? 44 : 54;
  const radius = size === "sm" ? RADII.sm : RADII.md;

  return (
    <View style={[styles.wrapper, { paddingBottom: edge }, style]}>
      {!isGhost && (
        <View
          style={[
            styles.edgeLayer,
            {
              top: edge,
              borderRadius: radius,
              backgroundColor: edgeBg,
            },
          ]}
        />
      )}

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
              borderRadius: radius,
              backgroundColor: faceBg,
              borderWidth,
              borderColor,
              paddingHorizontal: size === "sm" ? 16 : 22,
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
  edgeLayer: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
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
    fontFamily: FONTS.black,
    fontSize: 16,
    letterSpacing: 0.3,
  },
  labelSm: {
    fontSize: 14,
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
