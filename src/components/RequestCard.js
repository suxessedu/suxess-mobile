import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { COLORS, FONTS, RADII, SPACE, TYPE } from "../theme/tokens";
import { Card, Chip, ProgressBar } from "./ui";
import SuxessIcon, { resolveSubjectIconName } from "./icons/SuxessIcon";

const getStatusMeta = (status) => {
  const s = (status || "").toLowerCase();
  if (s.includes("active") || s.includes("matched") || s.includes("completed")) {
    return { tone: "green", progress: s.includes("completed") ? 1 : 0.85 };
  }
  if (s.includes("cancel")) {
    return { tone: "danger", progress: 0.15 };
  }
  if (s.includes("online")) {
    return { tone: "blue", progress: 0.5 };
  }
  if (s.includes("home")) {
    return { tone: "green", progress: 0.5 };
  }
  if (s.includes("wait") || s.includes("accept") || s.includes("confirm")) {
    return { tone: "blue", progress: 0.62 };
  }
  return { tone: "yellow", progress: 0.35 };
};

const RequestCard = ({
  subject,
  level,
  status,
  submittedTime,
  schedule,
  location,
  onPress,
}) => {
  const subjects = (subject || "Tutoring")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
  const primarySubject = subjects[0] || "Tutoring";
  const extraCount = Math.max(0, subjects.length - 2);
  const meta = getStatusMeta(status);
  const isOnline =
    (location || "").toLowerCase().includes("online") ||
    (status || "").toLowerCase() === "online";

  return (
    <Card onPress={onPress} style={styles.card}>
      <View style={styles.topRow}>
        <View style={styles.titleWrap}>
          <Text style={styles.levelOverline}>{level || "STUDENT LESSON"}</Text>
          <Text style={styles.subjectTitle} numberOfLines={1}>
            {subject || primarySubject}
          </Text>
        </View>
        {status ? (
          <Chip label={status} tone={meta.tone} size="sm" />
        ) : null}
      </View>

      <View style={styles.chipsRow}>
        {subjects.slice(0, 2).map((subj) => (
          <Chip
            key={subj}
            label={subj}
            icon={resolveSubjectIconName(subj)}
            tone="yellow"
            size="sm"
          />
        ))}
        {extraCount > 0 ? (
          <Chip label={`+${extraCount} more`} tone="cream" size="sm" />
        ) : null}
        {location ? (
          <Chip
            label={isOnline ? "Online" : location}
            icon={isOnline ? "online" : "location"}
            tone={isOnline ? "blue" : "green"}
            size="sm"
          />
        ) : null}
      </View>

      <ProgressBar
        progress={meta.progress}
        tone={meta.tone === "danger" ? "yellow" : meta.tone === "blue" ? "green" : meta.tone}
        height={8}
        style={styles.progress}
      />

      <View style={styles.footerRow}>
        <View style={styles.metaItem}>
          <SuxessIcon
            name={schedule ? "calendar" : "clock"}
            size={14}
            color={COLORS.inkMuted}
            accentColor={COLORS.yellow}
          />
          <Text style={styles.metaText} numberOfLines={1}>
            {schedule || submittedTime || "Tap to view lesson progress"}
          </Text>
        </View>

        <View style={styles.openPill}>
          <Text style={styles.openPillText}>Open</Text>
          <SuxessIcon name="arrow-right" size={13} color={COLORS.ink} />
        </View>
      </View>
    </Card>
  );
};

const styles = StyleSheet.create({
  card: {
    marginBottom: SPACE.sm,
  },
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: SPACE.xs,
    marginBottom: SPACE.xs,
  },
  titleWrap: {
    flex: 1,
  },
  levelOverline: {
    ...TYPE.overline,
    marginBottom: 2,
  },
  subjectTitle: {
    fontFamily: FONTS.black,
    fontSize: 18,
    color: COLORS.ink,
  },
  chipsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginBottom: SPACE.sm,
  },
  progress: {
    marginBottom: SPACE.sm,
  },
  footerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: SPACE.xs,
  },
  metaItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    flex: 1,
  },
  metaText: {
    ...TYPE.caption,
    flex: 1,
  },
  openPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: COLORS.yellowTint,
    borderRadius: RADII.pill,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderWidth: 1.5,
    borderColor: COLORS.yellowBorder,
  },
  openPillText: {
    fontFamily: FONTS.black,
    fontSize: 12,
    color: COLORS.ink,
  },
});

export default RequestCard;
