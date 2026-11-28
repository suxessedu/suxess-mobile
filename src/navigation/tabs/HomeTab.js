import React, { useContext, useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  Pressable,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import Svg, { Path } from "react-native-svg";
import Animated, {
  useSharedValue,
  useAnimatedScrollHandler,
} from "react-native-reanimated";
import { AuthContext } from "../../context/AuthContext";
import { COLORS, FONTS, RADII, SPACE, TYPE } from "../../theme/tokens";
import api from "../../services/api";
import RequestCard, { SubjectSquareTile } from "../../components/RequestCard";
import { FEATURED_SUBJECT_TILES } from "../../utils/subjectAssets";
import TutorProfileSheet from "../../components/TutorProfileSheet";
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
  NotificationBellPill,
  AmbientGlowBackdrop,
} from "../../components/ui";
import SuxessIcon from "../../components/icons/SuxessIcon";
import { hapticTap } from "../../utils/haptics";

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
      badge: matched > 0 ? "Live" : "Ready",
      tone: "yellow",
      points: [1, 2, 1.8, 2.5, 2.2, 3, Math.max(1.5, matched + 1.5)],
    },
    {
      key: "requests",
      label: "Open Requests",
      value: active,
      badge: active > 0 ? "Matching" : "Clear",
      tone: "purple",
      points: [1, 1.4, 2, 1.5, 2.2, 1.9, Math.max(1.2, active + 1)],
    },
    {
      key: "completed",
      label: "Milestones",
      value: completed,
      badge: "Sessions",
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

/**
 * Borderless Swirl Promo Card ("Suxess Assured" signature box)
 */
const SwirlPromoCard = ({ eyebrow, title, subtitle, bg, textColor = COLORS.white, onPress }) => (
  <Pressable
    onPress={() => {
      hapticTap();
      onPress?.();
    }}
    style={[styles.swirlCard, { backgroundColor: bg }]}
  >
    <Svg width={130} height={120} viewBox="0 0 130 120" style={styles.swirlSvg}>
      <Path
        d="M36 4C68 8 90 32 82 54C75 72 50 70 50 52C50 34 80 26 108 46C126 60 128 92 112 116"
        stroke={COLORS.white}
        strokeWidth="6.5"
        strokeLinecap="round"
        fill="none"
        opacity={0.22}
      />
    </Svg>

    <Text style={[styles.swirlEyebrow, { color: textColor, opacity: 0.78 }]}>
      {eyebrow}
    </Text>
    <Text style={[styles.swirlTitle, { color: textColor }]}>{title}</Text>
    <Text style={[styles.swirlSubtitle, { color: textColor, opacity: 0.88 }]}>
      {subtitle}
    </Text>

    <View style={styles.swirlBottom}>
      <View style={styles.swirlArrowCircle}>
        <SuxessIcon name="arrow-up-right" size={18} color={bg} />
      </View>
    </View>
  </Pressable>
);

/**
 * Companion 1:1 Square Action Card paired beside Active Student / Current Booking
 */
const CompanionSquareCard = ({ badge, title, subtitle, tone = "green", onPress }) => (
  <DecoCard
    tone={tone}
    onPress={onPress}
    padding={12}
    style={styles.companionSquare}
  >
    <View style={styles.companionTopRow}>
      <Chip label={badge} tone="white" size="sm" />
      <View style={styles.companionArrow}>
        <SuxessIcon name="arrow-up-right" size={14} color={COLORS.ink} />
      </View>
    </View>
    <View>
      <Text style={styles.companionTitle} numberOfLines={2}>
        {title}
      </Text>
      <Text style={styles.companionSub} numberOfLines={2}>
        {subtitle}
      </Text>
    </View>
  </DecoCard>
);

const ParentHomeContent = ({
  user,
  navigation,
  data,
  scrollY,
  onSelectFeaturedTutor,
}) => {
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

  const featuredTutors = Array.isArray(data.featuredTutors)
    ? data.featuredTutors
    : [];

  return (
    <>
      {/* Soft Borderless Pill Search Bar */}
      <StaggerItem index={0}>
        <Pressable
          onPress={() => {
            hapticTap();
            navigation.navigate("Tutors");
          }}
          style={styles.searchTriggerPill}
        >
          <SuxessIcon
            name="search"
            size={18}
            color={COLORS.inkMuted}
            accentColor={COLORS.yellow}
          />
          <Text style={styles.searchPlaceholder}>
            Find a verified tutor or subject...
          </Text>
        </Pressable>
      </StaggerItem>

      {/* Featured Tutors Circular Photo Strip */}
      {featuredTutors.length > 0 && (
        <StaggerItem index={1}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Featured Tutors</Text>
            <Pressable
              onPress={() => navigation.navigate("Tutors")}
              hitSlop={8}
            >
              <Text style={styles.seeAllLink}>See All</Text>
            </Pressable>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.featuredStrip}
          >
            {featuredTutors.map((tutor) => (
              <Pressable
                key={tutor.id}
                onPress={() => {
                  hapticTap();
                  onSelectFeaturedTutor(tutor);
                }}
                style={styles.featuredItem}
              >
                <Avatar
                  name={tutor.name}
                  uri={tutor.avatarUrl}
                  size={62}
                  verified
                />
                <Text style={styles.featuredName} numberOfLines={1}>
                  {(tutor.name || "").split(" ")[0]}
                </Text>
              </Pressable>
            ))}
          </ScrollView>
        </StaggerItem>
      )}

      {!isVerified && (
        <StaggerItem index={2}>
          <StepPath
            title="Complete Safety Verification"
            actionLabel={isPending ? "In Review" : "Verify"}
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

      {/* Main CTA Card */}
      <StaggerItem index={3}>
        <DecoCard tone="yellow" scrollY={scrollY} style={styles.heroCard}>
          <View style={styles.heroTopRow}>
            <Chip label="Personalized Match" tone="white" size="sm" />
          </View>
          <Text style={styles.heroTitle}>Request a Specialist Tutor</Text>
          <Text style={styles.heroSub}>
            Share your child's grade, subjects, and schedule—get matched with vetted educators in minutes.
          </Text>
          <Button
            title="Start Tutor Request"
            variant="green"
            onPress={() => navigation.navigate("RequestTutor")}
            style={{ marginTop: SPACE.sm }}
          />
        </DecoCard>
      </StaggerItem>

      {/* 1:1 Square Subject Cover Grid (6 subjects visible at once) */}
      <StaggerItem index={4}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Explore Subjects</Text>
          <Pressable
            onPress={() => navigation.navigate("RequestTutor")}
            hitSlop={8}
          >
            <Text style={styles.seeAllLink}>Request</Text>
          </Pressable>
        </View>

        <View style={styles.subjectGrid}>
          {FEATURED_SUBJECT_TILES.map((tile) => (
            <SubjectSquareTile
              key={tile.key}
              title={tile.title}
              tag={tile.tag}
              image={tile.image}
              style={styles.subjectGridCell}
              onPress={() =>
                navigation.navigate("RequestTutor", {
                  initialSubject: tile.key === "general" ? "" : tile.title,
                })
              }
            />
          ))}
        </View>
      </StaggerItem>

      {/* Borderless Sparkline KPIs */}
      <StaggerItem index={5}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Learning Analytics</Text>
          <Pressable
            onPress={() => navigation.navigate("My Requests")}
            hitSlop={8}
          >
            <Text style={styles.seeAllLink}>Bookings</Text>
          </Pressable>
        </View>

        <SparklineKpiGrid
          cards={cards}
          onCardPress={() => navigation.navigate("My Requests")}
        />

        <WeeklyActivityChart
          title={weekly.title || "Weekly Study Hours"}
          total={weekly.total || 0}
          unit={weekly.unit || "hrs"}
          bars={weekly.bars}
        />
      </StaggerItem>

      {data.latestItem && (
        <StaggerItem index={6}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Current Booking</Text>
            <Pressable
              onPress={() => navigation.navigate("My Requests")}
              hitSlop={8}
            >
              <Text style={styles.seeAllLink}>All</Text>
            </Pressable>
          </View>
          <View style={styles.squarePairRow}>
            <RequestCard
              subject={data.latestItem.subject}
              level={data.latestItem.level}
              status={
                data.latestItem.status === "Pending"
                  ? "In Progress"
                  : data.latestItem.status
              }
              submittedTime={data.latestItem.submittedTime}
              style={styles.squarePairCell}
              onPress={() =>
                navigation.navigate("RequestDetails", {
                  requestId: data.latestItem.id,
                })
              }
            />
            <CompanionSquareCard
              badge="Bookings"
              title="Add Another Subject"
              subtitle="Book a second specialist or view all lessons"
              tone="green"
              onPress={() => navigation.navigate("RequestTutor")}
            />
          </View>
        </StaggerItem>
      )}

      {!user?.isPremium && (
        <StaggerItem index={7}>
          <SwirlPromoCard
            eyebrow="SUXESS ASSURED"
            title={"Priority Tutor Vetting\n& Advisor Support"}
            subtitle="1-on-1 academic advisor + instant free tutor replacement guarantee."
            bg={COLORS.purple}
            onPress={() => navigation.navigate("ContactAdmin")}
          />
        </StaggerItem>
      )}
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
            title="Complete Tutor Profile"
            actionLabel="Setup"
            onPress={() => navigation.navigate("TeacherOnboarding")}
            style={{ marginBottom: SPACE.md }}
            steps={[
              { label: "Verified", icon: "check", state: "done" },
              { label: "Photo & Bio", icon: "tutor", state: "active" },
              { label: "Live Directory", icon: "star", state: "locked" },
            ]}
          />
        </StaggerItem>
      )}

      {!user?.avatarUrl && user?.profileComplete && (
        <StaggerItem index={1}>
          <DecoCard
            tone="green"
            onPress={() => navigation.navigate("TeacherOnboarding")}
            style={{ marginBottom: SPACE.md }}
          >
            <Chip
              label="STAND OUT TO PARENTS"
              tone="white"
              size="sm"
              style={{ alignSelf: "flex-start", marginBottom: 8 }}
            />
            <Text style={styles.heroTitle}>Add Your Portrait Photo</Text>
            <Text style={styles.heroSub}>
              Tutors with a friendly portrait photo get shortlisted faster in the Parents directory.
            </Text>
          </DecoCard>
        </StaggerItem>
      )}

      <StaggerItem index={2}>
        <DecoCard tone="blue" scrollY={scrollY} style={styles.heroCard}>
          <View style={styles.heroTopRow}>
            <Chip label="Educator Hub" tone="white" size="sm" />
          </View>
          <Text style={styles.heroTitle}>Explore Open Student Requests</Text>
          <Text style={styles.heroSub}>
            Scan verified family requests looking for online or home lessons in your specialist subjects.
          </Text>
          <Button
            title="Explore Student Requests"
            variant="blue"
            onPress={() => navigation.navigate("Browse")}
            style={{ marginTop: SPACE.sm }}
          />
        </DecoCard>
      </StaggerItem>

      {/* 1:1 Square Subject Demand Grid */}
      <StaggerItem index={3}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>In-Demand Subjects</Text>
          <Pressable onPress={() => navigation.navigate("Browse")} hitSlop={8}>
            <Text style={styles.seeAllLink}>Explore</Text>
          </Pressable>
        </View>

        <View style={styles.subjectGrid}>
          {FEATURED_SUBJECT_TILES.map((tile) => (
            <SubjectSquareTile
              key={tile.key}
              title={tile.title}
              tag={tile.tag}
              image={tile.image}
              style={styles.subjectGridCell}
              onPress={() => navigation.navigate("Browse")}
            />
          ))}
        </View>
      </StaggerItem>

      <StaggerItem index={4}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Educator Analytics</Text>
          <Pressable
            onPress={() => navigation.navigate("My Requests")}
            hitSlop={8}
          >
            <Text style={styles.seeAllLink}>Bookings</Text>
          </Pressable>
        </View>

        <SparklineKpiGrid
          cards={cards}
          onCardPress={(item) =>
            navigation.navigate(item.key === "open" ? "Browse" : "My Requests")
          }
        />

        <WeeklyActivityChart
          title={weekly.title || "Teaching Activity"}
          total={weekly.total || 0}
          unit={weekly.unit || "hrs"}
          bars={weekly.bars}
        />
      </StaggerItem>

      {data.latestItem && (
        <StaggerItem index={5}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Active Student</Text>
            <Pressable
              onPress={() => navigation.navigate("My Requests")}
              hitSlop={8}
            >
              <Text style={styles.seeAllLink}>All</Text>
            </Pressable>
          </View>
          <View style={styles.squarePairRow}>
            <RequestCard
              subject={data.latestItem.subject}
              level={data.latestItem.level}
              status={data.latestItem.status}
              schedule={data.latestItem.schedule}
              style={styles.squarePairCell}
              onPress={() =>
                navigation.navigate("RequestDetails", {
                  requestId: data.latestItem.id,
                })
              }
            />
            <CompanionSquareCard
              badge="Live Pool"
              title="Find More Students"
              subtitle="Browse open parent requests in your subjects"
              tone="blue"
              onPress={() => navigation.navigate("Browse")}
            />
          </View>
        </StaggerItem>
      )}

      <StaggerItem index={6}>
        <SwirlPromoCard
          eyebrow="PUBLIC TUTOR CARD"
          title={"Update Subjects,\nPhoto & Payouts"}
          subtitle="Keep your profile card sharp so parents book you directly."
          bg={COLORS.green}
          onPress={() => navigation.navigate("TeacherOnboarding")}
        />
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
    featuredTutors: [],
    analyticsCards: [],
    weeklyChart: null,
    latestItem: null,
    unreadCount: 0,
    unreadNewsCount: 0,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [previewTutor, setPreviewTutor] = useState(null);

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
      <AmbientGlowBackdrop tone={isParent ? "yellow" : "blue"} height={245} />

      <Animated.ScrollView
        onScroll={scrollHandler}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={isLoading && dashboardData.kpis.length > 0}
            onRefresh={fetchData}
            tintColor={COLORS.green}
            colors={[COLORS.green, COLORS.yellowEdge]}
            progressBackgroundColor={COLORS.white}
          />
        }
      >
        {/* Top Header Row: Avatar + Brand on left, Notification + Article/Post Pill on right */}
        <View style={styles.topUtilityRow}>
          <Pressable
            onPress={() => {
              hapticTap();
              navigation.navigate("Account");
            }}
            style={styles.brandLeft}
          >
            <Avatar
              name={user?.fullName}
              uri={user?.avatarUrl}
              size={40}
              verified={user?.verificationStatus === "Verified"}
            />
            <Text style={styles.brandWordmark}>Suxess</Text>
          </Pressable>

          <NotificationBellPill
            unreadCount={dashboardData.unreadCount || 0}
            unreadNewsCount={dashboardData.unreadNewsCount || 0}
            onPressNotifications={() => navigation.navigate("Notifications")}
            onPressMenu={() => navigation.navigate("NewsList")}
          />
        </View>

        {/* Editorial Greeting */}
        <View style={styles.greetingBlock}>
          <Text style={styles.greetingLine}>
            Hi, <Text style={styles.greetingBold}>{firstName}</Text>
          </Text>
          <Text style={styles.greetingSubtitle}>
            {isParent
              ? "Your verified tutor marketplace, always here."
              : "Your verified teaching workspace, always ready."}
          </Text>
        </View>

        {isLoading && !dashboardData.kpis.length ? (
          <HomeScreenSkeleton />
        ) : isParent ? (
          <ParentHomeContent
            user={user}
            navigation={navigation}
            data={dashboardData}
            scrollY={scrollY}
            onSelectFeaturedTutor={setPreviewTutor}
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

      <TutorProfileSheet
        visible={!!previewTutor}
        tutor={previewTutor}
        onClose={() => setPreviewTutor(null)}
        ctaLabel="Book This Tutor"
        onPressCta={(tutor) => {
          setPreviewTutor(null);
          navigation.navigate("RequestTutor", { preselectedTutor: tutor });
        }}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  scrollContent: {
    paddingHorizontal: SPACE.md,
    paddingTop: SPACE.xs,
    paddingBottom: SPACE.xxl,
  },
  topUtilityRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: SPACE.md,
  },
  brandLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  brandWordmark: {
    fontFamily: FONTS.extraBold,
    fontSize: 18,
    color: COLORS.ink,
  },
  greetingBlock: {
    marginBottom: SPACE.md,
    paddingHorizontal: 2,
  },
  greetingLine: {
    fontFamily: FONTS.body,
    fontSize: 30,
    lineHeight: 36,
    color: COLORS.inkMuted,
  },
  greetingBold: {
    fontFamily: FONTS.extraBold,
    color: COLORS.ink,
  },
  greetingSubtitle: {
    fontFamily: FONTS.body,
    fontSize: 15.5,
    color: COLORS.inkSoft,
    marginTop: 2,
  },
  searchTriggerPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: COLORS.surfaceCard,
    borderRadius: RADII.pill,
    height: 50,
    paddingHorizontal: 18,
    marginBottom: SPACE.md,
  },
  searchPlaceholder: {
    fontFamily: FONTS.body,
    fontSize: 14.5,
    color: COLORS.placeholder,
  },
  featuredStrip: {
    gap: 14,
    paddingBottom: SPACE.md,
    paddingHorizontal: 2,
  },
  featuredItem: {
    alignItems: "center",
    width: 68,
  },
  featuredName: {
    fontFamily: FONTS.bold,
    fontSize: 12.5,
    color: COLORS.ink,
    marginTop: 6,
    textAlign: "center",
  },
  heroCard: {
    marginBottom: SPACE.md,
  },
  heroTopRow: {
    flexDirection: "row",
    marginBottom: SPACE.xs,
  },
  heroTitle: {
    ...TYPE.h1,
    marginBottom: 4,
  },
  heroSub: {
    ...TYPE.body,
    fontSize: 14.5,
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
    fontFamily: FONTS.bold,
    fontSize: 13.5,
    color: COLORS.green,
  },
  subjectGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: 10,
    marginBottom: SPACE.md,
  },
  subjectGridCell: {
    width: "31.5%",
  },
  squarePairRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "stretch",
    marginBottom: SPACE.xs,
  },
  squarePairCell: {
    width: "48.2%",
  },
  companionSquare: {
    width: "48.2%",
    aspectRatio: 0.9,
    borderRadius: RADII.xl,
    justifyContent: "space-between",
    marginBottom: SPACE.sm,
  },
  companionTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  companionArrow: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "rgba(255, 255, 255, 0.9)",
    alignItems: "center",
    justifyContent: "center",
  },
  companionTitle: {
    fontFamily: FONTS.extraBold,
    fontSize: 15.5,
    lineHeight: 19.5,
    color: COLORS.ink,
  },
  companionSub: {
    fontFamily: FONTS.body,
    fontSize: 11.5,
    lineHeight: 16,
    color: COLORS.inkSoft,
    marginTop: 3,
  },
  swirlCard: {
    borderRadius: RADII.xl,
    padding: SPACE.lg,
    marginTop: 4,
    marginBottom: SPACE.sm,
    overflow: "hidden",
    position: "relative",
  },
  swirlSvg: {
    position: "absolute",
    top: -6,
    right: -8,
  },
  swirlEyebrow: {
    ...TYPE.overline,
    marginBottom: 6,
  },
  swirlTitle: {
    fontFamily: FONTS.extraBold,
    fontSize: 22,
    lineHeight: 27,
    marginBottom: 6,
  },
  swirlSubtitle: {
    fontFamily: FONTS.body,
    fontSize: 13.5,
    lineHeight: 20,
    maxWidth: "84%",
  },
  swirlBottom: {
    alignItems: "flex-end",
    marginTop: SPACE.xs,
  },
  swirlArrowCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.white,
    alignItems: "center",
    justifyContent: "center",
  },
});

export default HomeTab;
