import React, { useRef } from "react";
import { View, Text, StyleSheet, Animated, Pressable } from "react-native";
import { COLORS } from "../constants/colors";
import AnimatedCounter from "./AnimatedCounter";
import DuoBadge from "./DuoBadge";

const KpiCard = ({
  value,
  label,
  icon = "bolt",
  badgeColor = "gold",
  onPress,
}) => {
  const pressAnim = useRef(new Animated.Value(0)).current;

  const handlePressIn = () => {
    if (!onPress) return;
    Animated.spring(pressAnim, {
      toValue: 1,
      useNativeDriver: true,
      speed: 65,
      bounciness: 0,
    }).start();
  };

  const handlePressOut = () => {
    if (!onPress) return;
    Animated.spring(pressAnim, {
      toValue: 0,
      useNativeDriver: true,
      speed: 35,
      bounciness: 10,
    }).start();
  };

  const translateY = pressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 3],
  });

  return (
    <View style={styles.outer}>
      <View style={styles.lip} />
      <Pressable
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onPress={onPress}
        disabled={!onPress}
      >
        <Animated.View style={[styles.face, { transform: [{ translateY }] }]}>
          <DuoBadge icon={icon} color={badgeColor} size={36} style={{ marginBottom: 8 }} />
          <AnimatedCounter value={value} style={styles.value} />
          <Text style={styles.label} numberOfLines={1}>
            {label}
          </Text>
        </Animated.View>
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  outer: {
    flex: 1,
    marginHorizontal: 4,
    position: "relative",
    paddingBottom: 4,
  },
  lip: {
    position: "absolute",
    left: 0,
    right: 0,
    top: 4,
    bottom: 0,
    borderRadius: 18,
    backgroundColor: COLORS.cardLip,
  },
  face: {
    backgroundColor: COLORS.surface,
    borderRadius: 18,
    borderWidth: 2,
    borderColor: COLORS.border,
    paddingVertical: 12,
    paddingHorizontal: 12,
  },
  value: {
    fontSize: 24,
    fontWeight: "900",
    color: COLORS.textPrimary,
    letterSpacing: -0.5,
  },
  label: {
    fontSize: 11,
    color: COLORS.textSecondary,
    marginTop: 2,
    fontWeight: "800",
    textTransform: "uppercase",
    letterSpacing: 0.3,
  },
});

export default KpiCard;
