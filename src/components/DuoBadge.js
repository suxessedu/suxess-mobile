import React from "react";
import { View, StyleSheet } from "react-native";
import { FontAwesome6 } from "@expo/vector-icons";
import { COLORS } from "../constants/colors";

const PALETTES = {
  gold: { bg: COLORS.brand, lip: COLORS.brandDark, icon: COLORS.brandInk },
  green: { bg: COLORS.green, lip: COLORS.greenDark, icon: "#FFFFFF" },
  blue: { bg: COLORS.blue, lip: COLORS.blueDark, icon: "#FFFFFF" },
  purple: { bg: COLORS.purple, lip: COLORS.purpleDark, icon: "#FFFFFF" },
  orange: { bg: COLORS.orange, lip: COLORS.orangeDark, icon: "#FFFFFF" },
  coral: { bg: COLORS.coral, lip: COLORS.coralDark, icon: "#FFFFFF" },
  neutral: { bg: COLORS.surfaceAlt, lip: COLORS.cardLip, icon: COLORS.textPrimary },
};

/**
 * Duolingo-style 3D Squircle Icon Badge with darker bottom lip & top glossy specular shine.
 * Uses FontAwesome6 Solid icons compiled inside @expo/vector-icons.
 */
const DuoBadge = ({
  icon = "graduation-cap",
  color = "gold",
  size = 48,
  iconSize,
  style,
}) => {
  const theme = PALETTES[color] || PALETTES.gold;
  const radius = Math.round(size * 0.32);
  const lipHeight = size >= 64 ? 6 : size >= 44 ? 4 : 3;
  const resolvedIconSize = iconSize || Math.round(size * 0.44);

  return (
    <View
      style={[
        {
          width: size,
          height: size + lipHeight,
          position: "relative",
        },
        style,
      ]}
    >
      {/* 3D Bottom Lip */}
      <View
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          height: size,
          borderRadius: radius,
          backgroundColor: theme.lip,
        }}
      />

      {/* Glossy Top Face */}
      <View
        style={{
          width: size,
          height: size,
          borderRadius: radius,
          backgroundColor: theme.bg,
          justifyContent: "center",
          alignItems: "center",
          overflow: "hidden",
        }}
      >
        {/* Top Specular Gloss Pill */}
        <View
          pointerEvents="none"
          style={[
            styles.glossBar,
            {
              top: Math.max(3, Math.round(size * 0.08)),
              height: Math.max(4, Math.round(size * 0.14)),
              borderRadius: radius,
            },
          ]}
        />
        <FontAwesome6 name={icon} size={resolvedIconSize} color={theme.icon} solid />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  glossBar: {
    position: "absolute",
    left: "16%",
    right: "16%",
    backgroundColor: "rgba(255, 255, 255, 0.34)",
  },
});

export default DuoBadge;
