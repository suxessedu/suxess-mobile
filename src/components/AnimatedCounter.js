import React, { useEffect } from "react";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSequence,
  withSpring,
  useReducedMotion,
} from "react-native-reanimated";
import { SPRINGS } from "../theme/tokens";

/**
 * 60fps UI-thread stat counter — pops with a bouncy spring on value change
 * without running JS-thread requestAnimationFrame setState loops.
 */
const AnimatedCounter = ({ value, style }) => {
  const numericValue =
    typeof value === "number" ? value : parseInt(value, 10) || 0;
  const reduceMotion = useReducedMotion();
  const scale = useSharedValue(1);

  useEffect(() => {
    if (reduceMotion) return;
    scale.value = withSequence(
      withSpring(1.18, SPRINGS.bouncy),
      withSpring(1, SPRINGS.snappy)
    );
  }, [numericValue, reduceMotion]);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return <Animated.Text style={[style, animStyle]}>{numericValue}</Animated.Text>;
};

export default AnimatedCounter;
