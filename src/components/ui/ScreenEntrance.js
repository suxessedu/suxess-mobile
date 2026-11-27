import React, { useEffect } from "react";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withDelay,
  withSpring,
  withTiming,
  useReducedMotion,
} from "react-native-reanimated";
import { SPRINGS, DURATIONS } from "../../theme/tokens";

/**
 * Non-blocking staggered screen entrance item:
 * - 14px rise + fade
 * - 48ms stagger per index, capped so total choreography stays < 380ms
 * - Respects system Reduce Motion
 * - Never blocks pointer events during animation
 */
export const StaggerItem = ({ index = 0, style, children }) => {
  const reduceMotion = useReducedMotion();
  const opacity = useSharedValue(reduceMotion ? 1 : 0);
  const translateY = useSharedValue(reduceMotion ? 0 : 14);

  useEffect(() => {
    if (reduceMotion) {
      opacity.value = 1;
      translateY.value = 0;
      return;
    }
    const delayMs = Math.min(index * 48, 220);
    opacity.value = withDelay(delayMs, withTiming(1, { duration: DURATIONS.normal }));
    translateY.value = withDelay(delayMs, withSpring(0, SPRINGS.smooth));
  }, [index, reduceMotion]);

  const animStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: translateY.value }],
  }));

  return <Animated.View style={[style, animStyle]}>{children}</Animated.View>;
};

export default StaggerItem;
