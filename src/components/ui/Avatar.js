import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { COLORS, TONES, FONTS } from "../../theme/tokens";
import SuxessIcon from "../icons/SuxessIcon";

const TONE_CYCLE = ["yellow", "blue", "green", "purple"];

const Avatar = ({
  name = "User",
  size = 52,
  tone,
  verified = false,
  style,
}) => {
  const code = (name || "U").charCodeAt(0) || 0;
  const resolvedTone = tone || TONE_CYCLE[code % TONE_CYCLE.length];
  const palette = TONES[resolvedTone] || TONES.yellow;

  const initials = (name || "U")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("");

  const radius = Math.round(size * 0.34);

  return (
    <View style={[{ width: size, height: size, position: "relative" }, style]}>
      <View
        style={[
          styles.face,
          {
            width: size,
            height: size,
            borderRadius: radius,
            backgroundColor: palette.accent,
            borderColor: palette.edge,
          },
        ]}
      >
        <Text
          style={[
            styles.initials,
            {
              fontSize: Math.round(size * 0.38),
              color: resolvedTone === "yellow" ? COLORS.ink : COLORS.white,
            },
          ]}
        >
          {initials || "S"}
        </Text>
      </View>

      {verified ? (
        <View style={styles.verifiedBadge}>
          <SuxessIcon name="shield" size={14} color={COLORS.green} accentColor={COLORS.white} />
        </View>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  face: {
    borderWidth: 2,
    borderBottomWidth: 3,
    alignItems: "center",
    justifyContent: "center",
  },
  initials: {
    fontFamily: FONTS.black,
  },
  verifiedBadge: {
    position: "absolute",
    right: -4,
    bottom: -4,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: COLORS.surface,
    borderWidth: 2,
    borderColor: COLORS.border,
    alignItems: "center",
    justifyContent: "center",
  },
});

export default Avatar;
