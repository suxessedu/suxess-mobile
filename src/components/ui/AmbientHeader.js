import React from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import Svg, { Defs, LinearGradient, RadialGradient, Stop, Rect } from "react-native-svg";
import { COLORS, FONTS, RADII, SPACE } from "../../theme/tokens";
import SuxessIcon from "../icons/SuxessIcon";
import { hapticTap } from "../../utils/haptics";

/**
 * Top-Right Conjoined Notification + Posts/Articles Pill Cluster:
 * Borderless soft capsule holding [ Bell (Notifications) | Article Card (Posts & Guides) ]
 */
export const NotificationBellPill = ({
  unreadCount = 0,
  unreadNewsCount = 0,
  onPressNotifications,
  onPressMenu,
}) => {
  return (
    <View style={styles.conjoinedCapsule}>
      <Pressable
        onPress={() => {
          hapticTap();
          onPressNotifications?.();
        }}
        style={styles.bellCircle}
        hitSlop={6}
      >
        <SuxessIcon name="bell-outline" size={20} color={COLORS.ink} />
        {unreadCount > 0 && <View style={styles.unreadDot} />}
      </Pressable>

      <Pressable
        onPress={() => {
          hapticTap();
          onPressMenu?.();
        }}
        style={styles.articleCircle}
        hitSlop={6}
      >
        <SuxessIcon
          name="article"
          size={19}
          color={COLORS.ink}
          accentColor={COLORS.yellow}
        />
        {unreadNewsCount > 0 && <View style={styles.newsDot} />}
      </Pressable>
    </View>
  );
};

/**
 * Whisper-Light Top Brand Wash Backdrop fading seamlessly into pure #FFFFFF white
 */
export const AmbientGlowBackdrop = ({ tone = "yellow", height = 210 }) => {
  const topColor =
    tone === "green"
      ? "#E6FAEE"
      : tone === "blue"
      ? "#E8F5FF"
      : tone === "purple"
      ? "#F1EBFF"
      : "#FFF7D6";

  const sideColor =
    tone === "green"
      ? "#FFF9E2"
      : tone === "blue"
      ? "#F3EEFF"
      : "#EAF8F0";

  return (
    <View pointerEvents="none" style={[styles.backdropHost, { height }]}>
      <Svg width="100%" height="100%" viewBox="0 0 400 210" preserveAspectRatio="none">
        <Defs>
          <LinearGradient id={`wash-v-${tone}`} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0%" stopColor={topColor} stopOpacity="0.72" />
            <Stop offset="55%" stopColor={topColor} stopOpacity="0.22" />
            <Stop offset="100%" stopColor={COLORS.white} stopOpacity="0" />
          </LinearGradient>
          <RadialGradient id={`wash-r-${tone}`} cx="18%" cy="12%" rx="55%" ry="55%">
            <Stop offset="0%" stopColor={sideColor} stopOpacity="0.5" />
            <Stop offset="100%" stopColor={COLORS.white} stopOpacity="0" />
          </RadialGradient>
        </Defs>
        <Rect x="0" y="0" width="400" height="210" fill={`url(#wash-v-${tone})`} />
        <Rect x="0" y="0" width="400" height="210" fill={`url(#wash-r-${tone})`} />
      </Svg>
    </View>
  );
};

/**
 * Clean Circular Back Header on Pure White Canvas
 */
export const CleanScreenHeader = ({ title, onBack, rightElement }) => {
  return (
    <View style={styles.cleanHeader}>
      {onBack ? (
        <Pressable
          onPress={() => {
            hapticTap();
            onBack();
          }}
          style={styles.circleBtn}
          hitSlop={8}
        >
          <SuxessIcon name="arrow-left" size={18} color={COLORS.ink} />
        </Pressable>
      ) : (
        <View style={{ width: 40 }} />
      )}

      <Text style={styles.cleanHeaderTitle} numberOfLines={1}>
        {title}
      </Text>

      {rightElement ? rightElement : <View style={{ width: 40 }} />}
    </View>
  );
};

const styles = StyleSheet.create({
  conjoinedCapsule: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.surfaceCard,
    borderRadius: RADII.pill,
    padding: 4,
    gap: 4,
  },
  bellCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: COLORS.white,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  articleCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  unreadDot: {
    position: "absolute",
    top: 8,
    right: 9,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.danger,
    borderWidth: 1.5,
    borderColor: COLORS.white,
  },
  newsDot: {
    position: "absolute",
    top: 8,
    right: 8,
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: COLORS.blue,
  },
  backdropHost: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    zIndex: 0,
  },
  cleanHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: SPACE.md,
    paddingVertical: 10,
  },
  circleBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.surfaceCard,
    alignItems: "center",
    justifyContent: "center",
  },
  cleanHeaderTitle: {
    fontFamily: FONTS.extraBold,
    fontSize: 17,
    color: COLORS.ink,
    flex: 1,
    textAlign: "center",
    marginHorizontal: 8,
  },
});
