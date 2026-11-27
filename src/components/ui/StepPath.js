import React, { useEffect } from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from "react-native-reanimated";
import { COLORS, FONTS, RADII, SPACE, SPRINGS } from "../../theme/tokens";
import SuxessIcon from "../icons/SuxessIcon";
import { hapticTap } from "../../utils/haptics";

export const ProgressBar = ({ progress = 0.5, tone = "green", height = 12, style }) => {
  const clamped = Math.max(0.06, Math.min(1, progress));
  const widthPct = useSharedValue(0);

  useEffect(() => {
    widthPct.value = withSpring(clamped * 100, SPRINGS.smooth);
  }, [clamped]);

  const fillStyle = useAnimatedStyle(() => ({
    width: `${widthPct.value}%`,
  }));

  const fillColor =
    tone === "yellow" ? COLORS.yellow : tone === "purple" ? COLORS.purple : COLORS.green;

  return (
    <View style={[styles.barTrack, { height, borderRadius: height / 2 }, style]}>
      <Animated.View
        style={[
          styles.barFill,
          { height: height - 4, borderRadius: (height - 4) / 2, backgroundColor: fillColor },
          fillStyle,
        ]}
      />
    </View>
  );
};

/**
 * Connected visual StepPath for Verification Status, Onboarding & Request Matching
 * steps = [{ label: 'Account', state: 'done' | 'active' | 'locked' }]
 */
const StepPath = ({ steps = [], title, actionLabel, onPress, style }) => {
  const doneCount = steps.filter((s) => s.state === "done").length;
  const activeCount = steps.filter((s) => s.state === "active").length;
  const ratio = steps.length > 0 ? (doneCount + activeCount * 0.5) / steps.length : 0;

  const content = (
    <View style={[styles.container, typeof onPress === "function" && styles.tappableBorder, style]}>
      {title ? (
        <View style={styles.topHeader}>
          <Text style={styles.title}>{title}</Text>
          {actionLabel ? (
            <View style={styles.ctaTag}>
              <Text style={styles.ctaTagText}>{actionLabel}</Text>
              <SuxessIcon name="arrow-right" size={13} color={COLORS.ink} />
            </View>
          ) : null}
        </View>
      ) : null}

      <ProgressBar progress={ratio} tone="yellow" height={12} style={{ marginBottom: SPACE.sm }} />

      <View style={styles.nodesRow}>
        {steps.map((step, idx) => {
          const isDone = step.state === "done";
          const isActive = step.state === "active";

          return (
            <View key={idx} style={styles.nodeItem}>
              <View
                style={[
                  styles.nodeCircle,
                  isDone && styles.nodeDone,
                  isActive && styles.nodeActive,
                ]}
              >
                <SuxessIcon
                  name={isDone ? "check" : isActive ? step.icon || "shield" : "lock"}
                  size={15}
                  color={isDone ? COLORS.white : isActive ? COLORS.ink : COLORS.placeholder}
                  accentColor={isDone ? COLORS.greenSoft : COLORS.white}
                />
              </View>
              <Text
                style={[
                  styles.nodeLabel,
                  (isDone || isActive) && styles.nodeLabelActive,
                ]}
                numberOfLines={1}
              >
                {step.label}
              </Text>
            </View>
          );
        })}
      </View>
    </View>
  );

  if (typeof onPress !== "function") return content;

  return (
    <Pressable
      onPress={() => {
        hapticTap();
        onPress();
      }}
    >
      {content}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.surface,
    borderRadius: RADII.lg,
    borderWidth: 2,
    borderColor: COLORS.border,
    padding: SPACE.md,
  },
  tappableBorder: {
    borderBottomWidth: 4,
    borderBottomColor: COLORS.borderStrong,
  },
  topHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  title: {
    fontFamily: FONTS.extraBold,
    fontSize: 15,
    color: COLORS.ink,
  },
  ctaTag: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: COLORS.yellow,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADII.pill,
  },
  ctaTagText: {
    fontFamily: FONTS.black,
    fontSize: 11,
    color: COLORS.ink,
  },
  barTrack: {
    width: "100%",
    backgroundColor: COLORS.surfaceMuted,
    borderWidth: 2,
    borderColor: COLORS.border,
    justifyContent: "center",
    paddingHorizontal: 2,
  },
  barFill: {
    minWidth: 10,
  },
  nodesRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 4,
  },
  nodeItem: {
    flex: 1,
    alignItems: "center",
  },
  nodeCircle: {
    width: 30,
    height: 30,
    borderRadius: 11,
    backgroundColor: COLORS.surfaceMuted,
    borderWidth: 2,
    borderColor: COLORS.border,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  nodeDone: {
    backgroundColor: COLORS.green,
    borderColor: COLORS.greenEdge,
  },
  nodeActive: {
    backgroundColor: COLORS.yellow,
    borderColor: COLORS.yellowEdge,
  },
  nodeLabel: {
    fontFamily: FONTS.bold,
    fontSize: 11,
    color: COLORS.inkMuted,
    textAlign: "center",
  },
  nodeLabelActive: {
    fontFamily: FONTS.extraBold,
    color: COLORS.ink,
  },
});

export default StepPath;
