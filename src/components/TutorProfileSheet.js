import React, { useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  Modal,
  Pressable,
  ScrollView,
  Dimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  runOnJS,
} from "react-native-reanimated";
import { COLORS, FONTS, RADII, SPACE, SPRINGS, DURATIONS } from "../theme/tokens";
import { Avatar, Button, Chip } from "./ui";
import SuxessIcon from "./icons/SuxessIcon";
import { hapticTap } from "../utils/haptics";

const SCREEN_HEIGHT = Dimensions.get("window").height;
const WEEK_DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

/**
 * Deen Connect Style Tutor Profile Sheet (Image 1, Screen 3):
 * - Clean header with 'Tutor Profile' & circular X button
 * - Large centered circular tutor portrait photo, name, specialty, ★ rating & review count
 * - Bio / teaching approach summary
 * - Soft container with white subject & delivery mode pills
 * - Weekly availability strip + full-width green 'Book Tutor' pill CTA
 */
const TutorProfileSheet = ({
  visible,
  tutor,
  onClose,
  ctaLabel = "Book This Tutor",
  ctaVariant = "green",
  onPressCta,
}) => {
  const translateY = useSharedValue(SCREEN_HEIGHT);
  const backdrop = useSharedValue(0);

  useEffect(() => {
    if (visible) {
      backdrop.value = withTiming(1, { duration: DURATIONS.normal });
      translateY.value = withSpring(0, SPRINGS.smooth);
    } else {
      backdrop.value = withTiming(0, { duration: DURATIONS.fast });
      translateY.value = withTiming(SCREEN_HEIGHT, { duration: DURATIONS.fast });
    }
  }, [visible]);

  const dismiss = () => {
    backdrop.value = withTiming(0, { duration: DURATIONS.fast });
    translateY.value = withTiming(SCREEN_HEIGHT, { duration: DURATIONS.fast }, (done) => {
      if (done && onClose) runOnJS(onClose)();
    });
  };

  const backdropStyle = useAnimatedStyle(() => ({
    opacity: backdrop.value,
  }));

  const sheetStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  if (!visible || !tutor) return null;

  const subjects = (tutor.subjects || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  const modeText =
    tutor.tutoringMode === "online"
      ? "Online Live"
      : tutor.tutoringMode === "physical"
      ? "Home Visit"
      : "Home & Online";

  const ratingDisplay =
    tutor.averageRating && Number(tutor.averageRating) > 0
      ? Number(tutor.averageRating).toFixed(1)
      : "5.0";

  const bioText =
    tutor.philosophy?.trim() ||
    tutor.experience?.trim() ||
    `${tutor.name} is an identity-verified Suxess educator specializing in ${
      subjects.slice(0, 3).join(", ") || "personalized lessons"
    } with structured lesson plans tailored to each learner's pace.`;

  return (
    <Modal transparent visible={visible} animationType="none" onRequestClose={dismiss}>
      <View style={styles.overlay}>
        <Pressable style={StyleSheet.absoluteFill} onPress={dismiss}>
          <Animated.View style={[styles.backdrop, backdropStyle]} />
        </Pressable>

        <Animated.View style={[styles.sheet, sheetStyle]}>
          <SafeAreaView edges={["bottom"]}>
            {/* Top Sheet Header */}
            <View style={styles.topBar}>
              <View style={{ width: 34 }} />
              <Text style={styles.topTitle}>Tutor Profile</Text>
              <Pressable
                onPress={() => {
                  hapticTap();
                  dismiss();
                }}
                style={styles.closeBtn}
                hitSlop={8}
              >
                <SuxessIcon name="close" size={16} color={COLORS.ink} />
              </Pressable>
            </View>

            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.scrollBody}
            >
              {/* Centered Portrait Photo + Name + Rating */}
              <View style={styles.profileCenter}>
                <Avatar
                  name={tutor.name}
                  uri={tutor.avatarUrl}
                  size={98}
                  verified
                />

                <Text style={styles.tutorName}>{tutor.name}</Text>
                <Text style={styles.qualification}>
                  {tutor.qualification || "NIN-Verified Specialist"}
                </Text>

                <View style={styles.ratingRow}>
                  <SuxessIcon
                    name="star"
                    size={16}
                    color={COLORS.warning}
                    accentColor={COLORS.yellow}
                  />
                  <Text style={styles.ratingScore}>{ratingDisplay}</Text>
                  <View style={styles.ratingDivider} />
                  <Text style={styles.reviewCount}>
                    {tutor.ratingCount > 0
                      ? `${tutor.ratingCount} reviews`
                      : "Verified Educator"}
                  </Text>
                  {tutor.matchScore != null ? (
                    <>
                      <View style={styles.ratingDivider} />
                      <Text style={styles.matchText}>{tutor.matchScore}% Match</Text>
                    </>
                  ) : null}
                </View>

                <Text style={styles.bioText}>{bioText}</Text>
              </View>

              {/* Soft Grey-Cream Subjects & Mode Box */}
              <View style={styles.tagsBox}>
                <Text style={styles.boxTitle}>Subjects & Delivery Mode</Text>
                <View style={styles.pillsWrap}>
                  <Chip label={modeText} tone="white" size="sm" />
                  {tutor.area ? (
                    <Chip label={tutor.area} icon="location" tone="white" size="sm" />
                  ) : null}
                  {subjects.map((subj) => (
                    <Chip key={subj} label={subj} tone="white" size="sm" />
                  ))}
                </View>
              </View>

              {/* Availability Strip (Deen Connect style) */}
              <View style={styles.availabilitySection}>
                <View style={styles.availHeader}>
                  <Text style={styles.boxTitle}>Weekly Availability</Text>
                  <Text style={styles.availBadge}>Flexible Schedule</Text>
                </View>

                <View style={styles.daysRow}>
                  {WEEK_DAYS.map((day, idx) => {
                    const activeDay = idx >= 1 && idx <= 6; // Mon - Sat active
                    return (
                      <View key={day} style={styles.dayCol}>
                        <Text style={styles.dayName}>{day}</Text>
                        <View
                          style={[
                            styles.dayDot,
                            activeDay && styles.dayDotActive,
                          ]}
                        >
                          <Text
                            style={[
                              styles.dayNum,
                              activeDay && styles.dayNumActive,
                            ]}
                          >
                            {idx + 1}
                          </Text>
                        </View>
                      </View>
                    );
                  })}
                </View>
              </View>
            </ScrollView>

            {/* Full-Width Bottom Pill CTA */}
            <View style={styles.footer}>
              <Button
                title={ctaLabel}
                variant={ctaVariant}
                onPress={() => {
                  onPressCta?.(tutor);
                }}
              />
            </View>
          </SafeAreaView>
        </Animated.View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: "flex-end",
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(21, 23, 26, 0.45)",
  },
  sheet: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    maxHeight: SCREEN_HEIGHT * 0.88,
    paddingHorizontal: SPACE.lg,
    paddingTop: SPACE.md,
    paddingBottom: SPACE.sm,
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: SPACE.sm,
  },
  topTitle: {
    fontFamily: FONTS.bold,
    fontSize: 16,
    color: COLORS.ink,
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: COLORS.surfaceSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  scrollBody: {
    paddingBottom: SPACE.md,
  },
  profileCenter: {
    alignItems: "center",
    marginTop: 4,
    marginBottom: SPACE.md,
  },
  tutorName: {
    fontFamily: FONTS.extraBold,
    fontSize: 23,
    color: COLORS.ink,
    marginTop: SPACE.sm,
    textAlign: "center",
  },
  qualification: {
    fontFamily: FONTS.body,
    fontSize: 14,
    color: COLORS.inkMuted,
    marginTop: 2,
    textAlign: "center",
  },
  ratingRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 8,
    gap: 6,
  },
  ratingScore: {
    fontFamily: FONTS.extraBold,
    fontSize: 14.5,
    color: COLORS.ink,
  },
  ratingDivider: {
    width: 1,
    height: 12,
    backgroundColor: COLORS.borderStrong,
    marginHorizontal: 4,
  },
  reviewCount: {
    fontFamily: FONTS.body,
    fontSize: 13.5,
    color: COLORS.inkMuted,
  },
  matchText: {
    fontFamily: FONTS.extraBold,
    fontSize: 13,
    color: COLORS.green,
  },
  bioText: {
    fontFamily: FONTS.body,
    fontSize: 14.5,
    color: COLORS.inkSoft,
    textAlign: "center",
    lineHeight: 22,
    marginTop: SPACE.sm,
    paddingHorizontal: 6,
  },
  tagsBox: {
    backgroundColor: COLORS.surfaceSoft,
    borderRadius: RADII.lg,
    padding: SPACE.md,
    marginBottom: SPACE.md,
  },
  boxTitle: {
    fontFamily: FONTS.extraBold,
    fontSize: 14.5,
    color: COLORS.ink,
    marginBottom: 10,
  },
  pillsWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  availabilitySection: {
    paddingHorizontal: 2,
  },
  availHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  availBadge: {
    fontFamily: FONTS.bold,
    fontSize: 12,
    color: COLORS.green,
  },
  daysRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    backgroundColor: COLORS.surfaceSoft,
    borderRadius: RADII.md,
    paddingVertical: 12,
    paddingHorizontal: 10,
  },
  dayCol: {
    alignItems: "center",
    gap: 6,
  },
  dayName: {
    fontFamily: FONTS.body,
    fontSize: 12,
    color: COLORS.inkMuted,
  },
  dayDot: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
  },
  dayDotActive: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  dayNum: {
    fontFamily: FONTS.body,
    fontSize: 13,
    color: COLORS.placeholder,
  },
  dayNumActive: {
    fontFamily: FONTS.bold,
    color: COLORS.ink,
  },
  footer: {
    paddingTop: SPACE.xs,
    paddingBottom: 4,
  },
});

export default TutorProfileSheet;
