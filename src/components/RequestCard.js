import React from "react";
import { View, Text, Image, Pressable, StyleSheet } from "react-native";
import Svg, { Defs, LinearGradient, Stop, Rect } from "react-native-svg";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from "react-native-reanimated";
import { COLORS, FONTS, RADII, SPACE, SPRINGS } from "../theme/tokens";
import SuxessIcon from "./icons/SuxessIcon";
import { getSubjectCover } from "../utils/subjectAssets";
import { hapticTap } from "../utils/haptics";

const getStatusBadge = (status) => {
  const s = (status || "").toLowerCase();
  if (s.includes("active") || s.includes("matched") || s.includes("completed")) {
    return { bg: COLORS.green, text: COLORS.white };
  }
  if (s.includes("online")) {
    return { bg: COLORS.blue, text: COLORS.white };
  }
  if (s.includes("wait") || s.includes("accept") || s.includes("confirm")) {
    return { bg: COLORS.purple, text: COLORS.white };
  }
  return { bg: COLORS.yellow, text: COLORS.ink };
};

/**
 * 1:1 / Portrait Square Subject Image Request Card (Zero borders, editorial cover art):
 * Designed for 2-column grids on Bookings, Explore Requests, and Active Student sections
 * so multiple subjects & bookings are visible at a glance.
 */
const RequestCard = ({
  subject,
  level,
  status,
  submittedTime,
  schedule,
  location,
  onPress,
  style,
}) => {
  const pressed = useSharedValue(0);
  const badge = getStatusBadge(status);
  const coverSource = getSubjectCover(subject);

  const metaLine = [
    level,
    location === "Online Session" ? "Online" : schedule || location || submittedTime,
  ]
    .filter(Boolean)
    .join(" • ");

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: 1 - pressed.value * 0.025 }],
  }));

  return (
    <Pressable
      onPressIn={() => {
        pressed.value = withSpring(1, SPRINGS.snappy);
      }}
      onPressOut={() => {
        pressed.value = withSpring(0, SPRINGS.snappy);
      }}
      onPress={() => {
        hapticTap();
        onPress?.();
      }}
      style={[styles.cardHost, style]}
    >
      <Animated.View style={[styles.squareCard, animStyle]}>
        <Image source={coverSource} style={styles.coverImage} resizeMode="cover" />

        {/* Soft bottom legibility fade so text stays ultra-crisp over the illustration */}
        <Svg
          width="100%"
          height="100%"
          viewBox="0 0 200 216"
          preserveAspectRatio="none"
          style={StyleSheet.absoluteFill}
        >
          <Defs>
            <LinearGradient id="card-scrim" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.0" />
              <Stop offset="48%" stopColor="#FFFFFF" stopOpacity="0.12" />
              <Stop offset="78%" stopColor="#FFFFFF" stopOpacity="0.88" />
              <Stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.97" />
            </LinearGradient>
          </Defs>
          <Rect x="0" y="0" width="200" height="216" fill="url(#card-scrim)" />
        </Svg>

        {/* Top Row: Status Pill + Arrow Circle */}
        <View style={styles.topRow}>
          <View style={[styles.statusPill, { backgroundColor: badge.bg }]}>
            <Text style={[styles.statusText, { color: badge.text }]} numberOfLines={1}>
              {status || "Active"}
            </Text>
          </View>

          <View style={styles.arrowCircle}>
            <SuxessIcon name="arrow-up-right" size={14} color={COLORS.ink} />
          </View>
        </View>

        {/* Bottom Subject + Student/Mode Info */}
        <View style={styles.bottomInfo}>
          <Text style={styles.subjectTitle} numberOfLines={2}>
            {subject || "Tutoring"}
          </Text>
          <Text style={styles.metaText} numberOfLines={1}>
            {metaLine || "View details"}
          </Text>
        </View>
      </Animated.View>
    </Pressable>
  );
};

/**
 * Compact 1:1 Square Subject Tile for Home & Discovery grids
 */
export const SubjectSquareTile = ({ title, tag, image, onPress, style }) => {
  const pressed = useSharedValue(0);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: 1 - pressed.value * 0.03 }],
  }));

  return (
    <Pressable
      onPressIn={() => {
        pressed.value = withSpring(1, SPRINGS.snappy);
      }}
      onPressOut={() => {
        pressed.value = withSpring(0, SPRINGS.snappy);
      }}
      onPress={() => {
        hapticTap();
        onPress?.();
      }}
      style={[styles.tileHost, style]}
    >
      <Animated.View style={[styles.tileSquare, animStyle]}>
        <Image source={image} style={styles.coverImage} resizeMode="cover" />
        <Svg
          width="100%"
          height="100%"
          viewBox="0 0 160 160"
          preserveAspectRatio="none"
          style={StyleSheet.absoluteFill}
        >
          <Defs>
            <LinearGradient id="tile-scrim" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.0" />
              <Stop offset="55%" stopColor="#FFFFFF" stopOpacity="0.18" />
              <Stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.95" />
            </LinearGradient>
          </Defs>
          <Rect x="0" y="0" width="160" height="160" fill="url(#tile-scrim)" />
        </Svg>

        <View style={styles.tileBottom}>
          <Text style={styles.tileTitle} numberOfLines={1}>
            {title}
          </Text>
          {tag ? (
            <Text style={styles.tileTag} numberOfLines={1}>
              {tag}
            </Text>
          ) : null}
        </View>
      </Animated.View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  cardHost: {
    marginBottom: SPACE.sm,
  },
  squareCard: {
    width: "100%",
    aspectRatio: 0.9,
    borderRadius: RADII.xl,
    backgroundColor: COLORS.surfaceCard,
    overflow: "hidden",
    padding: 12,
    justifyContent: "space-between",
  },
  coverImage: {
    ...StyleSheet.absoluteFillObject,
    width: "100%",
    height: "100%",
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    zIndex: 2,
  },
  statusPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADII.pill,
    maxWidth: "74%",
  },
  statusText: {
    fontFamily: FONTS.extraBold,
    fontSize: 10.5,
  },
  arrowCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "rgba(255, 255, 255, 0.9)",
    alignItems: "center",
    justifyContent: "center",
  },
  bottomInfo: {
    zIndex: 2,
  },
  subjectTitle: {
    fontFamily: FONTS.extraBold,
    fontSize: 15.5,
    lineHeight: 19.5,
    color: COLORS.ink,
  },
  metaText: {
    fontFamily: FONTS.body,
    fontSize: 11.5,
    color: COLORS.inkSoft,
    marginTop: 2,
  },
  tileHost: {
    width: 124,
  },
  tileSquare: {
    width: "100%",
    aspectRatio: 1,
    borderRadius: RADII.lg,
    backgroundColor: COLORS.surfaceCard,
    overflow: "hidden",
    padding: 11,
    justifyContent: "flex-end",
  },
  tileBottom: {
    zIndex: 2,
  },
  tileTitle: {
    fontFamily: FONTS.extraBold,
    fontSize: 13.5,
    color: COLORS.ink,
  },
  tileTag: {
    fontFamily: FONTS.body,
    fontSize: 11,
    color: COLORS.inkMuted,
  },
});

export default RequestCard;
