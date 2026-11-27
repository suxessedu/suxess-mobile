import React, { useEffect } from "react";
import { View, StyleSheet } from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
  useReducedMotion,
} from "react-native-reanimated";
import { COLORS, RADII, SPACE, DURATIONS } from "../theme/tokens";

export const SkeletonBar = ({ width = "100%", height = 16, borderRadius = RADII.xs, style }) => {
  const reduceMotion = useReducedMotion();
  const opacity = useSharedValue(0.45);

  useEffect(() => {
    if (reduceMotion) return;
    opacity.value = withRepeat(
      withSequence(
        withTiming(0.9, { duration: DURATIONS.slow * 1.6 }),
        withTiming(0.4, { duration: DURATIONS.slow * 1.6 })
      ),
      -1,
      false
    );
  }, [reduceMotion]);

  const animStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  return (
    <Animated.View
      style={[
        {
          width,
          height,
          borderRadius,
          backgroundColor: COLORS.border,
        },
        animStyle,
        style,
      ]}
    />
  );
};

export const RequestCardSkeleton = () => (
  <View style={styles.flatCard}>
    <View style={styles.rowBetween}>
      <View style={{ flexDirection: "row", alignItems: "center", flex: 1 }}>
        <SkeletonBar width={42} height={42} borderRadius={14} style={{ marginRight: 12 }} />
        <View style={{ flex: 1 }}>
          <SkeletonBar width="65%" height={17} style={{ marginBottom: 6 }} />
          <SkeletonBar width="40%" height={12} />
        </View>
      </View>
      <SkeletonBar width={68} height={24} borderRadius={RADII.pill} />
    </View>
    <View style={{ flexDirection: "row", gap: 8, marginTop: 14 }}>
      <SkeletonBar width={82} height={26} borderRadius={RADII.pill} />
      <SkeletonBar width={96} height={26} borderRadius={RADII.pill} />
    </View>
  </View>
);

export const HomeScreenSkeleton = () => (
  <View style={{ paddingTop: 6 }}>
    {/* Hero DecoCard Skeleton */}
    <View style={[styles.flatCard, { backgroundColor: COLORS.yellowTint, borderColor: COLORS.yellowBorder, padding: SPACE.lg }]}>
      <SkeletonBar width={110} height={12} style={{ marginBottom: 10 }} />
      <SkeletonBar width="78%" height={26} style={{ marginBottom: 10 }} />
      <SkeletonBar width="90%" height={14} style={{ marginBottom: 18 }} />
      <SkeletonBar width="100%" height={52} borderRadius={RADII.md} />
    </View>

    {/* 2x2 Analytics Grid Skeleton */}
    <View style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: 12 }}>
      <SkeletonBar width="48%" height={116} borderRadius={RADII.lg} />
      <SkeletonBar width="48%" height={116} borderRadius={RADII.lg} />
    </View>
    <View style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: 14 }}>
      <SkeletonBar width="48%" height={116} borderRadius={RADII.lg} />
      <SkeletonBar width="48%" height={116} borderRadius={RADII.lg} />
    </View>

    <SkeletonBar width="100%" height={180} borderRadius={RADII.lg} />
  </View>
);

export const RequestDetailSkeleton = () => (
  <View style={{ padding: SPACE.md }}>
    <View style={styles.flatCard}>
      <SkeletonBar width={90} height={22} borderRadius={RADII.pill} style={{ marginBottom: 12 }} />
      <SkeletonBar width="75%" height={24} style={{ marginBottom: 8 }} />
      <SkeletonBar width="50%" height={14} />
    </View>
    <View style={styles.flatCard}>
      <SkeletonBar width="45%" height={16} style={{ marginBottom: 14 }} />
      {[1, 2, 3, 4].map((i) => (
        <View key={i} style={[styles.rowBetween, { marginVertical: 8 }]}>
          <SkeletonBar width="35%" height={14} />
          <SkeletonBar width="45%" height={14} />
        </View>
      ))}
    </View>
  </View>
);

export const ChatScreenSkeleton = () => (
  <View style={{ padding: SPACE.md, flex: 1 }}>
    <View style={[styles.flatCard, { width: "68%", alignSelf: "flex-start" }]}>
      <SkeletonBar width="100%" height={14} style={{ marginBottom: 6 }} />
      <SkeletonBar width="65%" height={14} />
    </View>
    <View style={[styles.flatCard, { width: "72%", alignSelf: "flex-end", backgroundColor: COLORS.yellowTint, borderColor: COLORS.yellowBorder }]}>
      <SkeletonBar width="100%" height={14} style={{ marginBottom: 6 }} />
      <SkeletonBar width="50%" height={14} />
    </View>
  </View>
);

export const MyRequestsSkeleton = () => (
  <View style={{ padding: SPACE.md }}>
    {[1, 2, 3].map((i) => (
      <RequestCardSkeleton key={i} />
    ))}
  </View>
);

export const NotificationSkeleton = () => (
  <View style={[styles.flatCard, { flexDirection: "row", alignItems: "center" }]}>
    <SkeletonBar width={42} height={42} borderRadius={14} style={{ marginRight: 12 }} />
    <View style={{ flex: 1 }}>
      <SkeletonBar width="60%" height={15} style={{ marginBottom: 8 }} />
      <SkeletonBar width="90%" height={13} />
    </View>
  </View>
);

export const FormScreenSkeleton = () => (
  <View style={{ padding: SPACE.md }}>
    <SkeletonBar width="55%" height={24} style={{ marginBottom: 16 }} />
    {[1, 2, 3, 4].map((i) => (
      <View key={i} style={{ marginBottom: 16 }}>
        <SkeletonBar width="35%" height={12} style={{ marginBottom: 8 }} />
        <SkeletonBar width="100%" height={54} borderRadius={RADII.md} />
      </View>
    ))}
  </View>
);

const styles = StyleSheet.create({
  flatCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADII.lg,
    padding: SPACE.md,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: COLORS.border,
  },
  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
});
