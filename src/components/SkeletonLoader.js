import React, { useEffect, useRef } from "react";
import { Animated, View, StyleSheet } from "react-native";
import { COLORS } from "../constants/colors";

/**
 * A single shimmer bar with smooth looping opacity animation.
 */
export const SkeletonBar = ({ width = "100%", height = 16, borderRadius = 8, style }) => {
  const opacity = useRef(new Animated.Value(0.35)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 0.85,
          duration: 750,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0.35,
          duration: 750,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  return (
    <Animated.View
      style={[
        {
          width,
          height,
          borderRadius,
          backgroundColor: "#E2DFC8",
          opacity,
        },
        style,
      ]}
    />
  );
};

/**
 * Skeleton for a KPI card (3 in a row on Home screen)
 */
export const KpiSkeleton = () => (
  <View style={skeletonStyles.kpiContainer}>
    {[1, 2, 3].map((i) => (
      <View key={i} style={skeletonStyles.kpiCard}>
        <SkeletonBar width={32} height={32} borderRadius={10} style={{ marginBottom: 12 }} />
        <SkeletonBar width="60%" height={24} borderRadius={6} style={{ marginBottom: 8 }} />
        <SkeletonBar width="80%" height={12} borderRadius={4} />
      </View>
    ))}
  </View>
);

/**
 * Skeleton for an ActionCard
 */
export const ActionCardSkeleton = () => (
  <View style={skeletonStyles.actionCard}>
    <SkeletonBar width={48} height={48} borderRadius={14} style={{ marginRight: 14 }} />
    <View style={{ flex: 1 }}>
      <SkeletonBar width="55%" height={15} borderRadius={5} style={{ marginBottom: 8 }} />
      <SkeletonBar width="85%" height={12} borderRadius={4} />
    </View>
    <SkeletonBar width={28} height={28} borderRadius={8} />
  </View>
);

/**
 * Skeleton for a RequestCard
 */
export const RequestCardSkeleton = () => (
  <View style={skeletonStyles.requestCard}>
    <View style={skeletonStyles.requestHeader}>
      <View style={{ flexDirection: "row", alignItems: "center", flex: 1 }}>
        <SkeletonBar width={32} height={32} borderRadius={10} style={{ marginRight: 10 }} />
        <SkeletonBar width="50%" height={16} borderRadius={5} />
      </View>
      <SkeletonBar width={70} height={22} borderRadius={8} />
    </View>
    <View style={{ padding: 16 }}>
      <SkeletonBar width="55%" height={13} borderRadius={4} style={{ marginBottom: 8 }} />
      <SkeletonBar width="70%" height={13} borderRadius={4} />
    </View>
    <View style={skeletonStyles.requestFooter}>
      <SkeletonBar width={110} height={11} borderRadius={4} />
      <SkeletonBar width={26} height={26} borderRadius={8} />
    </View>
  </View>
);

/**
 * Full Home screen skeleton
 */
export const HomeScreenSkeleton = () => (
  <View style={{ paddingHorizontal: 16, paddingTop: 10 }}>
    <SkeletonBar width="55%" height={28} borderRadius={8} style={{ marginBottom: 8 }} />
    <SkeletonBar width="75%" height={14} borderRadius={4} style={{ marginBottom: 20 }} />
    <KpiSkeleton />
    <ActionCardSkeleton />
    <ActionCardSkeleton />
    <SkeletonBar width="40%" height={18} borderRadius={6} style={{ marginVertical: 16 }} />
    <RequestCardSkeleton />
  </View>
);

/**
 * Skeleton for Request Details screen
 */
export const RequestDetailSkeleton = () => (
  <View style={{ padding: 16 }}>
    {/* Status card */}
    <View style={skeletonStyles.card}>
      <View style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: 12 }}>
        <SkeletonBar width="30%" height={12} borderRadius={4} />
        <SkeletonBar width={70} height={22} borderRadius={8} />
      </View>
      <SkeletonBar width="70%" height={22} borderRadius={6} style={{ marginBottom: 8 }} />
      <SkeletonBar width="45%" height={13} borderRadius={4} />
    </View>

    {/* Details card */}
    <View style={skeletonStyles.card}>
      <SkeletonBar width="40%" height={16} borderRadius={5} style={{ marginBottom: 16 }} />
      {[1, 2, 3, 4].map((i) => (
        <View key={i} style={{ flexDirection: "row", justifyContent: "space-between", marginVertical: 8 }}>
          <SkeletonBar width="35%" height={13} borderRadius={4} />
          <SkeletonBar width="45%" height={13} borderRadius={4} />
        </View>
      ))}
    </View>
  </View>
);

/**
 * Skeleton for Chat Screen message bubbles
 */
export const ChatScreenSkeleton = () => (
  <View style={{ padding: 16, flex: 1 }}>
    <View style={[skeletonStyles.chatBubble, { alignSelf: "flex-start", width: "65%" }]}>
      <SkeletonBar width="100%" height={14} borderRadius={4} style={{ marginBottom: 6 }} />
      <SkeletonBar width="70%" height={14} borderRadius={4} />
    </View>
    <View style={[skeletonStyles.chatBubble, { alignSelf: "flex-end", width: "75%", backgroundColor: "#FFF8DC" }]}>
      <SkeletonBar width="100%" height={14} borderRadius={4} style={{ marginBottom: 6 }} />
      <SkeletonBar width="50%" height={14} borderRadius={4} />
    </View>
    <View style={[skeletonStyles.chatBubble, { alignSelf: "flex-start", width: "50%" }]}>
      <SkeletonBar width="100%" height={14} borderRadius={4} />
    </View>
    <View style={[skeletonStyles.chatBubble, { alignSelf: "flex-end", width: "60%", backgroundColor: "#FFF8DC" }]}>
      <SkeletonBar width="100%" height={14} borderRadius={4} />
    </View>
  </View>
);

/**
 * Skeleton for My Requests Tab
 */
export const MyRequestsSkeleton = () => (
  <View style={{ padding: 16 }}>
    {[1, 2, 3].map((i) => (
      <RequestCardSkeleton key={i} />
    ))}
  </View>
);

const skeletonStyles = StyleSheet.create({
  kpiContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginVertical: 16,
    marginHorizontal: -4,
  },
  kpiCard: {
    flex: 1,
    backgroundColor: COLORS.surface,
    padding: 14,
    borderRadius: 16,
    marginHorizontal: 4,
    borderWidth: 1,
    borderColor: COLORS.border,
    shadowColor: "#000",
    shadowOpacity: 0.03,
    shadowRadius: 4,
    elevation: 1,
  },
  actionCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  requestCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: "hidden",
  },
  requestHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#F5F3EC",
  },
  requestFooter: {
    paddingHorizontal: 16,
    paddingBottom: 14,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  chatBubble: {
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
});
