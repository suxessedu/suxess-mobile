import React, { useEffect, useRef } from "react";
import { View, Text, StyleSheet, Animated, Easing } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { COLORS } from "../constants/colors";

/**
 * Fun, Duolingo-style animated character with subtle idle breathing and bounce.
 */
const AnimatedMascot = ({
  type = "search", // 'search' | 'celebrate' | 'chat' | 'news' | 'empty'
  title,
  subtitle,
  style,
}) => {
  const floatAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.9)).current;

  useEffect(() => {
    // Gentle idle floating loop
    const floatLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(floatAnim, {
          toValue: -8,
          duration: 1400,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(floatAnim, {
          toValue: 0,
          duration: 1400,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
      ])
    );

    // Initial spring entrance
    Animated.spring(scaleAnim, {
      toValue: 1,
      friction: 6,
      tension: 80,
      useNativeDriver: true,
    }).start();

    floatLoop.start();
    return () => floatLoop.stop();
  }, []);

  let iconName = "search";
  let badgeIcon = "book";
  let bg = COLORS.brand;

  if (type === "celebrate") {
    iconName = "school";
    badgeIcon = "sparkles";
    bg = COLORS.brand;
  } else if (type === "chat") {
    iconName = "chatbubbles";
    badgeIcon = "happy";
    bg = "#E0F2FE";
  } else if (type === "news") {
    iconName = "newspaper";
    badgeIcon = "megaphone";
    bg = "#EDE7F6";
  } else if (type === "empty") {
    iconName = "document-text";
    badgeIcon = "search";
    bg = COLORS.primaryLight;
  }

  return (
    <View style={[styles.container, style]}>
      {/* Animated Floating Mascot Avatar */}
      <Animated.View
        style={[
          styles.mascotWrapper,
          {
            transform: [{ translateY: floatAnim }, { scale: scaleAnim }],
          },
        ]}
      >
        <View style={[styles.mascotBody, { backgroundColor: bg }]}>
          <Ionicons name={iconName} size={42} color={COLORS.brandInk} />
        </View>

        {/* Small floating badge */}
        <View style={styles.badgeOrb}>
          <Ionicons name={badgeIcon} size={16} color={COLORS.brandInk} />
        </View>
      </Animated.View>

      {/* Title & Subtitle */}
      {title && <Text style={styles.title}>{title}</Text>}
      {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 30,
    paddingHorizontal: 20,
  },
  mascotWrapper: {
    position: "relative",
    marginBottom: 18,
  },
  mascotBody: {
    width: 90,
    height: 90,
    borderRadius: 45,
    borderWidth: 3,
    borderColor: COLORS.borderStrong,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 3, height: 3 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 4,
  },
  badgeOrb: {
    position: "absolute",
    right: -4,
    bottom: -2,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.surface,
    borderWidth: 2,
    borderColor: COLORS.borderStrong,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 2, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 3,
  },
  title: {
    fontSize: 18,
    fontWeight: "800",
    color: COLORS.textPrimary,
    letterSpacing: -0.3,
    textAlign: "center",
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: "center",
    lineHeight: 20,
    maxWidth: 280,
  },
});

export default AnimatedMascot;
