import React, { useEffect, useRef } from "react";
import { View, StyleSheet, Animated, Easing, Dimensions } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { COLORS } from "../constants/colors";

const CONFETTI_COLORS = ["#FFC300", "#1A7A4A", "#2563EB", "#EC4899", "#8B5CF6", "#F97316"];
const PARTICLE_COUNT = 16;

const Particle = ({ angle, distance, color, size, delay = 0 }) => {
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.delay(delay),
      Animated.timing(anim, {
        toValue: 1,
        duration: 900,
        easing: Easing.out(Easing.back(1.5)),
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const rad = (angle * Math.PI) / 180;
  const targetX = Math.cos(rad) * distance;
  const targetY = Math.sin(rad) * distance;

  const translateX = anim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, targetX],
  });

  const translateY = anim.interpolate({
    inputRange: [0, 0.6, 1],
    outputRange: [0, targetY - 15, targetY + 20],
  });

  const opacity = anim.interpolate({
    inputRange: [0, 0.7, 1],
    outputRange: [1, 1, 0],
  });

  const rotate = anim.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", `${(angle % 2 === 0 ? 1 : -1) * 360}deg`],
  });

  const scale = anim.interpolate({
    inputRange: [0, 0.3, 1],
    outputRange: [0, 1.2, 0.6],
  });

  return (
    <Animated.View
      style={[
        styles.particle,
        {
          backgroundColor: color,
          width: size,
          height: size,
          borderRadius: size > 8 ? 2 : size / 2,
          opacity,
          transform: [{ translateX }, { translateY }, { rotate }, { scale }],
        },
      ]}
    />
  );
};

const CelebrationBurst = ({ onComplete }) => {
  const checkScale = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.spring(checkScale, {
      toValue: 1,
      friction: 4,
      tension: 100,
      useNativeDriver: true,
    }).start();

    const timer = setTimeout(() => {
      onComplete?.();
    }, 1200);

    return () => clearTimeout(timer);
  }, []);

  const particles = Array.from({ length: PARTICLE_COUNT }, (_, i) => {
    const angle = (i * (360 / PARTICLE_COUNT)) + (Math.random() * 15 - 7.5);
    const distance = 55 + Math.random() * 45;
    const color = CONFETTI_COLORS[i % CONFETTI_COLORS.length];
    const size = 6 + Math.random() * 6;
    return (
      <Particle
        key={i}
        angle={angle}
        distance={distance}
        color={color}
        size={size}
        delay={i * 15}
      />
    );
  });

  return (
    <View style={styles.container}>
      {/* Confetti Particles */}
      {particles}

      {/* Center Bouncing Check Icon */}
      <Animated.View
        style={[
          styles.centerBubble,
          {
            transform: [{ scale: checkScale }],
          },
        ]}
      >
        <Ionicons name="checkmark" size={32} color={COLORS.brandInk} />
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: 140,
    height: 140,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  particle: {
    position: "absolute",
  },
  centerBubble: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: COLORS.brand,
    borderWidth: 2.5,
    borderColor: COLORS.borderStrong,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 2, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 4,
    zIndex: 10,
  },
});

export default CelebrationBurst;
