import React, { useRef } from "react";
import { View, Text, StyleSheet, Pressable, Animated } from "react-native";
import { FontAwesome6 } from "@expo/vector-icons";
import { COLORS } from "../constants/colors";
import DuoBadge from "./DuoBadge";

/**
 * Duolingo Unit-Header style 3D Banner Card (when isNeubrutalist=true)
 * or 3D Tactile Surface Card (default).
 */
const ActionCard = ({
  title,
  subtitle,
  eyebrow,
  onPress,
  icon = "graduation-cap",
  badgeColor = "blue",
  style,
  isNeubrutalist = false,
}) => {
  const pressAnim = useRef(new Animated.Value(0)).current;
  const lipHeight = isNeubrutalist ? 6 : 4;

  const handlePressIn = () => {
    Animated.spring(pressAnim, {
      toValue: 1,
      useNativeDriver: true,
      speed: 65,
      bounciness: 0,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(pressAnim, {
      toValue: 0,
      useNativeDriver: true,
      speed: 35,
      bounciness: 10,
    }).start();
  };

  const translateY = pressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, lipHeight],
  });

  return (
    <View style={[styles.outerWrapper, { paddingBottom: lipHeight }, style]}>
      <View
        style={[
          styles.lipLayer,
          {
            top: lipHeight,
            backgroundColor: isNeubrutalist ? COLORS.brandDark : COLORS.cardLip,
          },
        ]}
      />

      <Pressable onPressIn={handlePressIn} onPressOut={handlePressOut} onPress={onPress}>
        <Animated.View
          style={[
            styles.face,
            isNeubrutalist ? styles.heroFace : styles.standardFace,
            { transform: [{ translateY }] },
          ]}
        >
          {isNeubrutalist && <View pointerEvents="none" style={styles.heroGloss} />}

          <DuoBadge
            icon={icon}
            color={isNeubrutalist ? "neutral" : badgeColor}
            size={48}
            style={{ marginRight: 14 }}
          />

          <View style={styles.textContainer}>
            {!!eyebrow && (
              <Text style={[styles.eyebrow, isNeubrutalist && { color: "#78350F" }]}>
                {eyebrow}
              </Text>
            )}
            <Text style={[styles.title, isNeubrutalist && { color: COLORS.brandInk }]}>
              {title}
            </Text>
            <Text
              style={[
                styles.subtitle,
                isNeubrutalist && { color: "rgba(30, 36, 43, 0.8)" },
              ]}
            >
              {subtitle}
            </Text>
          </View>

          <View
            style={[
              styles.chevronCircle,
              isNeubrutalist && { backgroundColor: "rgba(255,255,255,0.45)" },
            ]}
          >
            <FontAwesome6
              name="arrow-right"
              size={15}
              color={isNeubrutalist ? COLORS.brandInk : COLORS.textPrimary}
            />
          </View>
        </Animated.View>
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  outerWrapper: {
    position: "relative",
    marginBottom: 14,
  },
  lipLayer: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: 22,
  },
  face: {
    borderRadius: 22,
    padding: 18,
    flexDirection: "row",
    alignItems: "center",
    overflow: "hidden",
  },
  heroFace: {
    backgroundColor: COLORS.brand,
  },
  standardFace: {
    backgroundColor: COLORS.surface,
    borderWidth: 2,
    borderColor: COLORS.border,
  },
  heroGloss: {
    position: "absolute",
    top: 4,
    left: 18,
    right: 18,
    height: 7,
    borderRadius: 6,
    backgroundColor: "rgba(255, 255, 255, 0.36)",
  },
  textContainer: { flex: 1, marginRight: 10 },
  eyebrow: {
    fontSize: 11,
    fontWeight: "900",
    textTransform: "uppercase",
    letterSpacing: 0.7,
    marginBottom: 2,
    color: COLORS.textSecondary,
  },
  title: {
    fontSize: 18,
    fontWeight: "900",
    color: COLORS.textPrimary,
    marginBottom: 3,
    letterSpacing: -0.3,
  },
  subtitle: {
    fontSize: 13,
    fontWeight: "600",
    color: COLORS.textSecondary,
    lineHeight: 18,
  },
  chevronCircle: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: COLORS.surfaceAlt,
    justifyContent: "center",
    alignItems: "center",
  },
});

export default ActionCard;
