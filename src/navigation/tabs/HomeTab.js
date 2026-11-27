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
} from "react-native-reanimated";
import { AuthContext } from "../../context/AuthContext";
import { COLORS, FONTS, RADII, SPACE, TYPE } from "../../theme/tokens";
import api from "../../services/api";
import RequestCard from "../../components/RequestCard";
import { HomeScreenSkeleton } from "../../components/SkeletonLoader";
import {
  Avatar,
  Button,
  DecoCard,
  Chip,
  StepPath,
  StaggerItem,
  SparklineKpiGrid,
  WeeklyActivityChart,
} from "../../components/ui";
import SuxessIcon from "../../components/icons/SuxessIcon";
import { hapticTap } from "../../utils/haptics";

const QUICK_SUBJECTS = [
  { label: "Mathematics", icon: "maths" },
  { label: "English", icon: "english" },
  { label: "WAEC / JAMB", icon: "exam-prep" },
  { label: "Coding", icon: "coding" },
];

function buildFallbackParentCards(kpis = []) {
  const active = kpis[0]?.value || 0;
  const matched = kpis[1]?.value || 0;
  const completed = kpis[2]?.value || 0;
  const hours = kpis[3]?.value || 0;

  return [
    {
      key: "hours",
      label: "Study Hours",
      value: hours,
      suffix: "h",
      badge: "Verified",
      tone: "green",
      points: [1.0, 1.5, 1.2, 2.0, 1.8, 2.5, Math.max(1.5, Number(hours) || 2)],
    },
    {
      key: "matched",
      label: "Active Tutors",
      value: matched,
      badge: matched > 0 ? "Live Match" : "Ready",
      tone: "yellow",
      points: [1, 2, 1.8, 2.5, 2.2, 3, Math.max(1.5, matched + 1.5)],
    },
    {
      key: "requests",
      label: "Open Requests",
      value: active,
      badge: active > 0 ? "In Queue" : "Clear",
      tone: "purple",
      points: [1, 1.4, 2, 1.5, 2.2, 1.9, Math.max(1.2, active + 1)],
    },
    {
      key: "completed",
      label: "Milestones Done",
      value: completed,
      badge: "Completed",
      tone: "blue",
      points: [1, 1.6, 2.1, 2.4, 2.8, 3.2, Math.max(1.8, completed + 1.5)],
    },
  ];
}

function buildFallbackTeacherCards(kpis = []) {
  const open = kpis[0]?.value || 0;
  const students = kpis[1]?.value || 0;
  const completed = kpis[2]?.value || 0;
  const hours = kpis[3]?.value || 0;

  return [
    {
      key: "hours",
      label: "Hours Taught",
      value: hours,
      suffix: "h",
      badge: "Confirmed",
      tone: "green",
      points: [1.2, 2.0, 1.8, 2.6, 2.2, 3.1, Math.max(1.8, Number(hours) || 2.4)],
    },
    {
      key: "open",
      label: "Open Requests",
      value: open,
      badge: "Live Pool",
      tone: "yellow",
      points: [2, 2.6, 2.1, 3.2, 2.8, 3.5, Math.max(2, open + 1.5)],
    },
    {
      key: "students",
      label: "Active Students",
      value: students,
      badge: "Assigned",
      tone: "blue",
      points: [1, 1.5, 2, 2.2, 2.6, 2.9, Math.max(1.5, students + 1.5)],
    },
    {
      key: "completed",
      label: "Completed Jobs",
      value: completed,
      badge: "Top Tier",
      tone: "purple",
      points: [1, 1.8, 2.0, 2.5, 2.9, 3.4, Math.max(2, completed + 1.5)],
    },
  ];
}

const ParentHomeContent = ({ user, navigation, data, scrollY }) => {
  const isVerified = user?.verificationStatus === "Verified";
  const isPending = user?.verificationStatus === "Pending";

  const cards =
    Array.isArray(data.analyticsCards) && data.analyticsCards.length === 4
      ? data.analyticsCards
      : buildFallbackParentCards(data.kpis);

  const weekly = data.weeklyChart || {
    title: "Weekly Study Hours",
    unit: "hrs",
    total: 0,
    bars: [],
  };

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
            Tell Koko your child's subject and goals—get matched with vetted home or online tutors in minutes.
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
            icon={
              <SuxessIcon
                name="search"
                size={18}
                color={COLORS.ink}
                accentColor={COLORS.white}
              />
            }
            onPress={() => navigation.navigate("RequestTutor")}
            style={{ marginTop: SPACE.sm }}
          />
        </DecoCard>
      </StaggerItem>

      <StaggerItem index={2}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Learning Pulse</Text>
          <Pressable
            onPress={() => navigation.navigate("My Requests")}
            hitSlop={8}
          >
            <Text style={styles.seeAllLink}>Details</Text>
          </Pressable>
        </View>

        <SparklineKpiGrid
          cards={cards}
          onCardPress={() => navigation.navigate("My Requests")}
        />
      </StaggerItem>

      <StaggerItem index={3}>
        <WeeklyActivityChart
          title={weekly.title || "Weekly Study Hours"}
          total={weekly.total || 0}
          unit={weekly.unit || "hrs"}
          bars={weekly.bars}
        />
      </StaggerItem>

      {data.latestItem && (
        <StaggerItem index={4}>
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
        <StaggerItem index={5}>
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

      <StaggerItem index={6}>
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
  const cards =
    Array.isArray(data.analyticsCards) && data.analyticsCards.length === 4
      ? data.analyticsCards
      : buildFallbackTeacherCards(data.kpis);

  const weekly = data.weeklyChart || {
    title: "Teaching Activity",
    unit: "hrs",
    total: 0,
    bars: [],
  };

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
            Flip through verified family requests looking for online or home lessons in your specialist subjects.
          </Text>
          <Button
            title="Scan Student Requests"
            variant="blue"
            icon={
              <SuxessIcon
                name="search"
                size={18}
                color={COLORS.white}
                accentColor={COLORS.yellow}
              />
            }
            onPress={() => navigation.navigate("Browse")}
            style={{ marginTop: SPACE.sm }}
          />
        </DecoCard>
      </StaggerItem>

      <StaggerItem index={2}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Educator Metrics</Text>
          <Pressable
            onPress={() => navigation.navigate("My Requests")}
            hitSlop={8}
          >
            <Text style={styles.seeAllLink}>My Lessons</Text>
          </Pressable>
        </View>

        <SparklineKpiGrid
          cards={cards}
          onCardPress={(item) =>
            navigation.navigate(item.key === "open" ? "Browse" : "My Requests")
          }
        />
      </StaggerItem>

      <StaggerItem index={3}>
        <WeeklyActivityChart
          title={weekly.title || "Teaching Activity"}
          total={weekly.total || 0}
          unit={weekly.unit || "hrs"}
          bars={weekly.bars}
        />
      </StaggerItem>

      {data.latestItem && (
        <StaggerItem index={4}>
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

      <StaggerItem index={5}>
        <DecoCard
          tone="green"
          scrollY={scrollY}
          onPress={() => navigation.navigate("TeacherOnboarding")}
          style={styles.premiumCard}
        >
          <View style={styles.premiumTopRow}>
            <Chip
              label="TUTOR PROFILE & PAYOUTS"
              icon="wallet"
              tone="green"
              size="sm"
            />
          </View>
          <Text style={styles.premiumTitle}>Keep Your Subjects & Rates Sharp</Text>
          <Text style={styles.premiumBody}>
            Update your teaching mode, travel radius, or bank payout details anytime to boost match accuracy.
          </Text>
        </DecoCard>
      </StaggerItem>

      <StaggerItem index={6}>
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
    analyticsCards: [],
    weeklyChart: null,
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
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: SPACE.xs,
    marginTop: 2,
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
