import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { COLORS, FONTS, RADII, SPACE } from "../theme/tokens";
import { DecoCard, Chip } from "./ui";
import SuxessIcon from "./icons/SuxessIcon";

const getStatusMeta = (status) => {
  const s = (status || "").toLowerCase();
  if (s.includes("active") || s.includes("matched") || s.includes("completed")) {
    return { tone: "green", actionBg: COLORS.green, actionIcon: COLORS.white };
  }
  if (s.includes("online")) {
    return { tone: "blue", actionBg: COLORS.blue, actionIcon: COLORS.white };
  }
  if (s.includes("wait") || s.includes("accept") || s.includes("confirm")) {
    return { tone: "purple", actionBg: COLORS.purple, actionIcon: COLORS.white };
  }
  return { tone: "cream", actionBg: COLORS.yellow, actionIcon: COLORS.ink };
};

/**
 * Fluentify Diagonal-Hatched Lesson / Request Card (Image 3 'English Listening Made Easy' pattern):
 * - Diagonal-striped soft tinted DecoCard surface
 * - Clean title + concise metadata subtitle (zero uniform icon-tile rows)
 * - Soft status pill bottom-left + circular '↗' action button bottom-right
 */
const RequestCard = ({
  subject,
  level,
  status,
  submittedTime,
  schedule,
  location,
  onPress,
}) => {
  const meta = getStatusMeta(status);
  const subParts = [level, schedule || location || submittedTime].filter(Boolean);

  return (
    <DecoCard
      tone={meta.tone}
      onPress={onPress}
      padding={18}
      radius={RADII.xl}
      style={styles.card}
    >
      <Text style={styles.subjectTitle} numberOfLines={2}>
        {subject || "Tutoring Session"}
      </Text>

      <Text style={styles.subtitle} numberOfLines={1}>
        {subParts.join(" • ") || "Tap to inspect lesson details"}
      </Text>

      <View style={styles.bottomRow}>
        <Chip
          label={status || "In Progress"}
          tone={meta.tone === "cream" ? "yellow" : meta.tone}
          size="sm"
        />

        <View
          style={[
            styles.arrowCircle,
            { backgroundColor: meta.actionBg },
          ]}
        >
          <SuxessIcon
            name="arrow-up-right"
            size={17}
            color={meta.actionIcon}
          />
        </View>
      </View>
    </DecoCard>
  );
};

const styles = StyleSheet.create({
  card: {
    marginBottom: SPACE.sm,
  },
  subjectTitle: {
    fontFamily: FONTS.extraBold,
    fontSize: 19,
    lineHeight: 24,
    color: COLORS.ink,
    paddingRight: 20,
  },
  subtitle: {
    fontFamily: FONTS.body,
    fontSize: 13.5,
    color: COLORS.inkMuted,
    marginTop: 4,
    marginBottom: SPACE.md,
  },
  bottomRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  arrowCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
  },
});

export default RequestCard;
