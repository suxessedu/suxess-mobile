import React, { useContext, useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  RefreshControl,
  Pressable,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import Animated, {
  useSharedValue,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  withSpring,
} from "react-native-reanimated";
import { AuthContext } from "../../context/AuthContext";
import { COLORS, TONES, FONTS, RADII, SPACE, TYPE, SPRINGS } from "../../theme/tokens";
import api from "../../services/api";
import RequestCard from "../../components/RequestCard";
import AnimatedCounter from "../../components/AnimatedCounter";
import { HomeScreenSkeleton } from "../../components/SkeletonLoader";
import {
  Avatar,
  Button,
  DecoCard,
  Chip,
  StepPath,
  StaggerItem,
} from "../../components/ui";
import SuxessIcon from "../../components/icons/SuxessIcon";
import { hapticTap } from "../../utils/haptics";

const QUICK_SUBJECTS = [
  { label: "Mathematics", icon: "maths" },
  { label: "English", icon: "english" },
  { label: "WAEC / JAMB", icon: "exam-prep" },
  { label: "Coding", icon: "coding" },
];

const StatPill = ({ value, label, icon, tone = "yellow", onPress }) => {
  const scale = useSharedValue(1);
  const palette = TONES[tone] || TONES.yellow;

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Pressable
      style={styles.statPillFlex}
      onPressIn={() => {
        scale.value = withSpring(0.96, SPRINGS.snappy);
      }}
      onPressOut={() => {
        scale.value = withSpring(1, SPRINGS.snappy);
      }}
      onPress={() => {
        hapticTap();
        onPress?.();
      }}
    >
      <Animated.View
        style={[
          styles.statPill,
          {
            backgroundColor: palette.bg,
            borderColor: palette.border,
          },
          animStyle,
        ]}
      >
        <SuxessIcon
          name={icon}
          size={16}
          color={palette.subInk}
          accentColor={palette.accent}
        />
        <AnimatedCounter value={value} style={styles.statNumber} />
        <Text style={styles.statLabel} numberOfLines={1}>
          {label}
        </Text>
      </Animated.View>
    </Pressable>
  );
};

const ParentHomeContent = ({ user, navigation, data, scrollY }) => {
  const isVerified = user?.verificationStatus === "Verified";
  const isPending = user?.verificationStatus === "Pending";

  return (
    <>
      {!isVerified && (
        <StaggerItem index={0}>
          <StepPath
            title="Account Safety Path"
            actionLabel={isPending ? "In Review" : "Verify Now"}
            onPress={
              isPending ? undefined : () => navigation.navigate("Verification")
            }
            style={{ marginBottom: SPACE.md }}
            steps={[
              { label: "Account", icon: "check", state: "done" },
              {
                label: "NIN Check",
                icon: "shield",
                state: isPending ? "done" : "active",
              },
              {
                label: "Verified",
                icon: "check",
                state: isPending ? "active" : "locked",
              },
            ]}
          />
        </StaggerItem>
      )}

      <StaggerItem index={1}>
        <DecoCard tone="yellow" scrollY={scrollY} style={styles.heroCard}>
          <Text style={styles.heroOverline}>PARENT MARKETPLACE</Text>
          <Text style={styles.heroTitle}>Find a Tutor Who Clicks</Text>
          <Text style={styles.heroSub}>
            Tell us your child's subject and goals—get matched with vetted home or online tutors in minutes.
          </Text>

          <View style={styles.quickChipsRow}>
            {QUICK_SUBJECTS.map((s) => (
              <Chip
                key={s.label}
                label={s.label}
                icon={s.icon}
                tone="cream"
                size="sm"
                onPress={() => navigation.navigate("RequestTutor")}
              />
            ))}
          </View>

          <Button
            title="Find a Tutor"
            icon={<SuxessIcon name="search" size={18} color={COLORS.ink} accentColor={COLORS.white} />}
            onPress={() => navigation.navigate("RequestTutor")}
            style={{ marginTop: SPACE.sm }}
          />
        </DecoCard>
      </StaggerItem>

      <StaggerItem index={2}>
        <View style={styles.statStrip}>
          <StatPill
            value={data.kpis[0]?.value || 0}
            label="Active"
            icon="clock"
            tone="yellow"
            onPress={() => navigation.navigate("My Requests")}
          />
          <StatPill
            value={data.kpis[1]?.value || 0}
            label="Matched"
            icon="tutor"
            tone="green"
            onPress={() => navigation.navigate("My Requests")}
          />
          <StatPill
            value={data.kpis[2]?.value || 0}
            label="Done"
            icon="star"
            tone="purple"
            onPress={() => navigation.navigate("My Requests")}
          />
        </View>
      </StaggerItem>

      {data.latestItem && (
        <StaggerItem index={3}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Current Lesson</Text>
            <Pressable
              onPress={() => navigation.navigate("My Requests")}
              hitSlop={8}
            >
              <Text style={styles.seeAllLink}>See All</Text>
            </Pressable>
          </View>
          <RequestCard
            subject={data.latestItem.subject}
            level={data.latestItem.level}
            status={
              data.latestItem.status === "Pending"
                ? "Matching"
                : data.latestItem.status
            }
            submittedTime={data.latestItem.submittedTime}
            onPress={() =>
              navigation.navigate("RequestDetails", {
                requestId: data.latestItem.id,
              })
            }
          />
        </StaggerItem>
      )}

      {!user?.isPremium && (
        <StaggerItem index={4}>
          <DecoCard
            tone="purple"
            scrollY={scrollY}
            onPress={() => navigation.navigate("ContactAdmin")}
            style={styles.premiumCard}
          >
            <View style={styles.premiumTopRow}>
              <View style={styles.crownBadge}>
                <SuxessIcon
                  name="crown"
                  size={20}
                  color={COLORS.white}
                  accentColor={COLORS.yellow}
                />
              </View>
              <Chip label="SUXESS ASSURED" tone="purple" size="sm" />
            </View>
            <Text style={styles.premiumTitle}>Priority Tutor Vetting</Text>
            <Text style={styles.premiumBody}>
              Get a dedicated academic advisor, hand-screened senior examiners, and instant free replacement guarantee.
            </Text>
            <View style={styles.perkRow}>
              <Chip label="1-on-1 Advisor" icon="shield" tone="cream" size="sm" />
              <Chip label="Free Tutor Swap" icon="check" tone="cream" size="sm" />
            </View>
          </DecoCard>
        </StaggerItem>
      )}

      <StaggerItem index={5}>
        <Pressable
          onPress={() => {
            hapticTap();
            navigation.navigate("NewsList");
          }}
          style={styles.newsStrip}
        >
          <SuxessIcon
            name="news"
            size={20}
            color={COLORS.blueEdge}
            accentColor={COLORS.yellow}
          />
          <Text style={styles.newsStripText} numberOfLines={1}>
            WAEC / JAMB study guides & platform news
          </Text>
          <SuxessIcon name="chevron-right" size={16} color={COLORS.blueEdge} />
        </Pressable>
      </StaggerItem>
    </>
  );
};

const TeacherHomeContent = ({ user, navigation, data, scrollY }) => {
  return (
    <>
      {!user?.profileComplete && (
        <StaggerItem index={0}>
          <StepPath
            title="Finish Tutor Setup"
            actionLabel="Complete"
            onPress={() => navigation.navigate("TeacherOnboarding")}
            style={{ marginBottom: SPACE.md }}
            steps={[
              { label: "Verified", icon: "check", state: "done" },
              { label: "Subjects & Bank", icon: "tutor", state: "active" },
              { label: "Accept Jobs", icon: "star", state: "locked" },
            ]}
          />
        </StaggerItem>
      )}

      <StaggerItem index={1}>
        <DecoCard tone="blue" scrollY={scrollY} style={styles.heroCard}>
          <Text style={styles.heroOverline}>EDUCATOR WORKSPACE</Text>
          <Text style={styles.heroTitle}>Explore Open Student Requests</Text>
          <Text style={styles.heroSub}>
            Browse verified families looking for online or in-person lessons in your specialist subjects.
          </Text>
          <Button
            title="Browse Open Requests"
            variant="blue"
            icon={<SuxessIcon name="search" size={18} color={COLORS.white} accentColor={COLORS.yellow} />}
            onPress={() => navigation.navigate("Browse")}
            style={{ marginTop: SPACE.sm }}
          />
        </DecoCard>
      </StaggerItem>

      <StaggerItem index={2}>
        <View style={styles.statStrip}>
          <StatPill
            value={data.kpis[0]?.value || 0}
            label="Open"
            icon="search"
            tone="yellow"
            onPress={() => navigation.navigate("Browse")}
          />
          <StatPill
            value={data.kpis[1]?.value || 0}
            label="Students"
            icon="tutor"
            tone="blue"
            onPress={() => navigation.navigate("My Requests")}
          />
          <StatPill
            value={data.kpis[2]?.value || 0}
            label="Completed"
            icon="star"
            tone="green"
            onPress={() => navigation.navigate("My Requests")}
          />
        </View>
      </StaggerItem>

      {data.latestItem && (
        <StaggerItem index={3}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Active Assignment</Text>
            <Pressable
              onPress={() => navigation.navigate("My Requests")}
              hitSlop={8}
            >
              <Text style={styles.seeAllLink}>All Lessons</Text>
            </Pressable>
          </View>
          <RequestCard
            subject={data.latestItem.subject}
            level={data.latestItem.level}
            status={data.latestItem.status}
            schedule={data.latestItem.schedule}
            onPress={() =>
              navigation.navigate("RequestDetails", {
                requestId: data.latestItem.id,
              })
            }
          />
        </StaggerItem>
      )}

      <StaggerItem index={4}>
        <DecoCard
          tone="green"
          scrollY={scrollY}
          onPress={() => navigation.navigate("TeacherOnboarding")}
          style={styles.premiumCard}
        >
          <View style={styles.premiumTopRow}>
            <Chip label="TUTOR PROFILE & PAYOUTS" icon="wallet" tone="green" size="sm" />
          </View>
          <Text style={styles.premiumTitle}>Keep Your Subjects & Rates Sharp</Text>
          <Text style={styles.premiumBody}>
            Update your teaching mode, travel radius, or bank payout details anytime to boost match accuracy.
          </Text>
        </DecoCard>
      </StaggerItem>

      <StaggerItem index={5}>
        <Pressable
          onPress={() => {
            hapticTap();
            navigation.navigate("NewsList");
          }}
          style={styles.newsStrip}
        >
          <SuxessIcon
            name="news"
            size={20}
            color={COLORS.blueEdge}
            accentColor={COLORS.yellow}
          />
          <Text style={styles.newsStripText} numberOfLines={1}>
            Educator announcements & exam updates
          </Text>
          <SuxessIcon name="chevron-right" size={16} color={COLORS.blueEdge} />
        </Pressable>
      </StaggerItem>
    </>
  );
};

const HomeTab = () => {
  const { user } = useContext(AuthContext);
  const navigation = useNavigation();
  const scrollY = useSharedValue(0);

  const [dashboardData, setDashboardData] = useState({
    kpis: [],
    latestItem: null,
    unreadCount: 0,
    unreadNewsCount: 0,
  });
  const [isLoading, setIsLoading] = useState(true);

  const fetchData = useCallback(() => {
    const loadData = async () => {
      setIsLoading(true);
      try {
        const response = await api.get("/users/dashboard-summary");
        setDashboardData(response.data);
      } catch (error) {
        console.error("Failed to fetch dashboard data:", error);
      } finally {
        setIsLoading(false);
      }
    };
    loadData();
  }, []);

  useFocusEffect(fetchData);

  const scrollHandler = useAnimatedScrollHandler({
    onScroll: (event) => {
      scrollY.value = event.contentOffset.y;
    },
  });

  const isParent = user?.role === "parent";
  const firstName = user?.fullName?.split(" ")[0] || "Learner";

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <View style={styles.hudBar}>
        <Pressable
          style={styles.profileCluster}
          onPress={() => {
            hapticTap();
            navigation.navigate("Account");
          }}
        >
          <Avatar
            name={user?.fullName}
            size={42}
            verified={user?.verificationStatus === "Verified"}
          />
          <View style={{ flexShrink: 1 }}>
            <Text style={styles.greetingSub}>
              {isParent ? "PARENT PORTAL" : "TUTOR PORTAL"}
            </Text>
            <Text style={styles.hudName} numberOfLines={1}>
              Hi, {firstName}
            </Text>
          </View>
        </Pressable>

        <View style={styles.hudRight}>
          <Chip
            label={String(dashboardData.unreadNewsCount || 0)}
            icon="news"
            tone="blue"
            size="sm"
            onPress={() => navigation.navigate("NewsList")}
          />
          <Chip
            label={String(dashboardData.unreadCount || 0)}
            icon="notifications"
            tone="yellow"
            size="sm"
            onPress={() => navigation.navigate("Notifications")}
          />
        </View>
      </View>

      <Animated.ScrollView
        onScroll={scrollHandler}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={isLoading && dashboardData.kpis.length > 0}
            onRefresh={fetchData}
            tintColor={COLORS.yellowEdge}
            colors={[COLORS.yellowEdge, COLORS.green]}
            progressBackgroundColor={COLORS.surface}
          />
        }
      >
        {isLoading && !dashboardData.kpis.length ? (
          <HomeScreenSkeleton />
        ) : isParent ? (
          <ParentHomeContent
            user={user}
            navigation={navigation}
            data={dashboardData}
            scrollY={scrollY}
          />
        ) : (
          <TeacherHomeContent
            user={user}
            navigation={navigation}
            data={dashboardData}
            scrollY={scrollY}
          />
        )}
      </Animated.ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.cream,
  },
  hudBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: SPACE.md,
    paddingVertical: 10,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 2,
    borderBottomColor: COLORS.border,
  },
  profileCluster: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    flex: 1,
    marginRight: SPACE.xs,
  },
  greetingSub: {
    ...TYPE.overline,
    fontSize: 10,
  },
  hudName: {
    fontFamily: FONTS.black,
    fontSize: 19,
    color: COLORS.ink,
    lineHeight: 22,
  },
  hudRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  scrollContent: {
    padding: SPACE.md,
    paddingBottom: SPACE.xxl,
  },
  heroCard: {
    marginBottom: SPACE.md,
  },
  heroOverline: {
    ...TYPE.overline,
    marginBottom: 4,
  },
  heroTitle: {
    ...TYPE.h1,
    marginBottom: 6,
  },
  heroSub: {
    ...TYPE.body,
    marginBottom: SPACE.sm,
  },
  quickChipsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginBottom: 4,
  },
  statStrip: {
    flexDirection: "row",
    gap: 8,
    marginBottom: SPACE.md,
  },
  statPillFlex: {
    flex: 1,
  },
  statPill: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderRadius: RADII.pill,
    borderWidth: 2,
    borderBottomWidth: 3,
  },
  statNumber: {
    fontFamily: FONTS.black,
    fontSize: 16,
    color: COLORS.ink,
  },
  statLabel: {
    fontFamily: FONTS.bold,
    fontSize: 12,
    color: COLORS.inkSoft,
    flexShrink: 1,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: SPACE.xs,
    marginTop: 4,
  },
  sectionTitle: {
    ...TYPE.h2,
  },
  seeAllLink: {
    fontFamily: FONTS.black,
    fontSize: 13,
    color: COLORS.blueEdge,
  },
  premiumCard: {
    marginTop: SPACE.xs,
    marginBottom: SPACE.md,
  },
  premiumTopRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: SPACE.xs,
  },
  crownBadge: {
    width: 34,
    height: 34,
    borderRadius: 11,
    backgroundColor: COLORS.purpleEdge,
    alignItems: "center",
    justifyContent: "center",
  },
  premiumTitle: {
    ...TYPE.h2,
    marginBottom: 4,
  },
  premiumBody: {
    ...TYPE.body,
    fontSize: 14,
  },
  perkRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginTop: SPACE.sm,
  },
  newsStrip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: COLORS.blueTint,
    borderRadius: RADII.lg,
    borderWidth: 2,
    borderColor: COLORS.blueBorder,
    paddingVertical: 12,
    paddingHorizontal: 14,
  },
  newsStripText: {
    fontFamily: FONTS.extraBold,
    fontSize: 14,
    color: COLORS.ink,
    flex: 1,
  },
});

export default HomeTab;
