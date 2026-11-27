import React, { useEffect, useRef, useState } from "react";
import { View, Text, StyleSheet, Modal } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { COLORS, FONTS, SPACE, TYPE } from "../theme/tokens";
import BookSearchAnimation from "./ui/BookSearchAnimation";
import CelebrationOverlay from "./ui/CelebrationOverlay";
import { ProgressBar } from "./ui/StepPath";
import Chip from "./ui/Chip";
import Button from "./ui/Button";

/**
 * Full-Screen Book-Flipping Search Preloader Modal
 * Used on Parent RequestTutorScreen (mode="parent") and Tutor BrowseRequestsScreen (mode="tutor").
 * Deliberately plays a rich multi-step book-flipping search animation even when matches
 * are already available in memory!
 */
const RadarSearchModal = ({
  visible,
  mode = "parent", // 'parent' | 'tutor'
  studentName = "Student",
  subject = "Specialist",
  minDurationMs = 3600,
  isApiReady = false,
  onCancel,
  onReadyToNavigate,
}) => {
  const [statusIndex, setStatusIndex] = useState(0);
  const [minTimeElapsed, setMinTimeElapsed] = useState(false);
  const [isMatchLocked, setIsMatchLocked] = useState(false);
  const hasTriggeredRef = useRef(false);

  const statusMessages =
    mode === "tutor"
      ? [
          "Opening the Suxess student request book...",
          "Flipping through verified family requests...",
          "Filtering by your subjects & teaching mode...",
          "Ranking top student matches for you...",
          "Student requests ready!",
        ]
      : [
          `Opening Suxess directory for ${studentName || "your child"}...`,
          `Flipping through verified ${subject} specialists...`,
          "Checking NIN credentials, ratings & distance...",
          "Shortlisting highest-fit educators...",
          "Top tutor matches locked in!",
        ];

  useEffect(() => {
    if (!visible) {
      setStatusIndex(0);
      setMinTimeElapsed(false);
      setIsMatchLocked(false);
      hasTriggeredRef.current = false;
      return;
    }

    const stepInterval = Math.max(550, Math.floor(minDurationMs / 4));
    const interval = setInterval(() => {
      setStatusIndex((prev) =>
        prev < statusMessages.length - 2 ? prev + 1 : prev
      );
    }, stepInterval);

    const minTimer = setTimeout(() => {
      setMinTimeElapsed(true);
    }, minDurationMs);

    return () => {
      clearInterval(interval);
      clearTimeout(minTimer);
    };
  }, [visible, subject, minDurationMs, mode]);

  useEffect(() => {
    if (visible && minTimeElapsed && isApiReady && !hasTriggeredRef.current) {
      hasTriggeredRef.current = true;
      setStatusIndex(statusMessages.length - 1);
      setIsMatchLocked(true);

      const navTimer = setTimeout(() => {
        onReadyToNavigate?.();
      }, 900);

      return () => clearTimeout(navTimer);
    }
  }, [visible, minTimeElapsed, isApiReady]);

  if (!visible) return null;

  const progressRatio = isMatchLocked
    ? 1
    : Math.min(0.9, (statusIndex + 1) / statusMessages.length);

  return (
    <Modal
      visible={visible}
      animationType="fade"
      transparent={false}
      onRequestClose={onCancel}
    >
      <SafeAreaView style={styles.container}>
        <View style={styles.topBar}>
          <Chip
            label={mode === "tutor" ? "KOKO STUDENT SCANNER" : "KOKO MATCH ENGINE"}
            icon="book"
            tone="green"
            size="sm"
          />
          {!isMatchLocked && onCancel ? (
            <Button
              title="Cancel"
              variant="secondary"
              size="sm"
              onPress={onCancel}
            />
          ) : (
            <View style={{ width: 72 }} />
          )}
        </View>

        <View style={styles.centerStage}>
          {!isMatchLocked ? (
            <BookSearchAnimation mode={mode} />
          ) : (
            <CelebrationOverlay size={104} />
          )}
        </View>

        <View style={styles.statusArea}>
          <Text style={styles.searchingTitle}>
            {isMatchLocked
              ? mode === "tutor"
                ? "Opportunities Ready!"
                : "Tutors Matched!"
              : mode === "tutor"
              ? "Scanning Student Requests"
              : "Searching Verified Tutors"}
          </Text>
          <Text style={styles.statusText}>{statusMessages[statusIndex]}</Text>

          <ProgressBar
            progress={progressRatio}
            tone={isMatchLocked ? "green" : "yellow"}
            height={12}
            style={styles.progressBar}
          />
        </View>
      </SafeAreaView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.cream,
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: SPACE.lg,
  },
  topBar: {
    width: "100%",
    paddingHorizontal: SPACE.lg,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    minHeight: 48,
  },
  centerStage: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  statusArea: {
    width: "100%",
    paddingHorizontal: SPACE.xl,
    alignItems: "center",
    marginBottom: SPACE.xl,
  },
  searchingTitle: {
    ...TYPE.h1,
    textAlign: "center",
    marginBottom: 6,
  },
  statusText: {
    fontFamily: FONTS.bold,
    fontSize: 15,
    color: COLORS.inkSoft,
    textAlign: "center",
    lineHeight: 22,
    minHeight: 44,
  },
  progressBar: {
    width: "100%",
    marginTop: SPACE.md,
  },
});

export default RadarSearchModal;
