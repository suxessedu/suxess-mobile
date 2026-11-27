import React, { useEffect } from "react";
import { View, StyleSheet } from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  withDelay,
  useReducedMotion,
} from "react-native-reanimated";
import { COLORS, SPRINGS, DURATIONS } from "../../theme/tokens";
import SuxessIcon from "../icons/SuxessIcon";
import { hapticSuccess } from "../../utils/haptics";

const BURST_COLORS = [COLORS.yellow, COLORS.green, COLORS.purple, COLORS.blue];

const DotParticle = ({ angle, dist, color, delay }) => {
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = withDelay(delay, withTiming(1, { duration: DURATIONS.slow * 2 }));
  }, []);

  const rad = (angle * Math.PI) / 180;
  const tx = Math.cos(rad) * dist;
  const ty = Math.sin(rad) * dist;

  const animStyle = useAnimatedStyle(() => ({
    opacity: 1 - progress.value,
    transform: [
      { translateX: progress.value * tx },
      { translateY: progress.value * ty },
      { scale: 1.2 - progress.value * 0.6 },
    ],
  }));

  return (
    <Animated.View
      style={[
        styles.particle,
        { backgroundColor: color },
        animStyle,
      ]}
    />
  );
};

/**
 * Delightful < 1.1s Celebration Pop (Checkmark spring + brand confetti burst + haptic success)
 */
const CelebrationOverlay = ({ size = 84 }) => {
  const reduceMotion = useReducedMotion();
  const pop = useSharedValue(reduceMotion ? 1 : 0.2);

  useEffect(() => {
    hapticSuccess();
    if (!reduceMotion) {
      pop.value = withSpring(1, SPRINGS.bouncy);
    }
  }, [reduceMotion]);

  const crestStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pop.value }],
  }));

  return (
    <View style={[styles.container, { width: size * 1.6, height: size * 1.4 }]}>
      {!reduceMotion &&
        Array.from({ length: 12 }).map((_, idx) => (
          <DotParticle
            key={idx}
            angle={idx * 30}
            dist={size * 0.72}
            color={BURST_COLORS[idx % BURST_COLORS.length]}
            delay={(idx % 3) * 35}
          />
        ))}

      <Animated.View
        style={[
          styles.badge,
          { width: size, height: size, borderRadius: Math.round(size * 0.34) },
          crestStyle,
        ]}
      >
        <SuxessIcon name="check" size={Math.round(size * 0.5)} color={COLORS.white} accentColor={COLORS.yellow} />
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  particle: {
    position: "absolute",
    width: 9,
    height: 9,
    borderRadius: 4.5,
  },
  badge: {
    backgroundColor: COLORS.green,
    borderWidth: 3,
    borderBottomWidth: 5,
    borderColor: COLORS.greenEdge,
    alignItems: "center",
    justifyContent: "center",
  },
});

export default CelebrationOverlay;
