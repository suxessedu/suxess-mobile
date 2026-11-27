import React, { useContext, useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  TouchableOpacity,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import { FontAwesome6 } from "@expo/vector-icons";
import { AuthContext } from "../../context/AuthContext";
import { COLORS } from "../../constants/colors";
import api from "../../services/api";
import KpiCard from "../../components/KpiCard";
import ActionCard from "../../components/ActionCard";
import RequestCard from "../../components/RequestCard";
import ProfileAlertBanner from "../../components/ProfileAlertBanner";
import UpgradeBanner from "../../components/UpgradeBanner";
import VerificationBanner from "../../components/VerificationBanner";
import { HomeScreenSkeleton } from "../../components/SkeletonLoader";

const ParentView = ({ user, navigation, data }) => (
  <>
    {user.verificationStatus !== "Verified" && (
      <VerificationBanner
        status={user.verificationStatus}
        onPress={() => navigation.navigate("Verification")}
      />
    )}

    {/* Duolingo Unit-Header Hero CTA */}
    <ActionCard
      isNeubrutalist
      eyebrow="NEW LEARNING QUEST"
      title="Find a Verified Tutor"
      subtitle="Match with top home or online tutors in under 2 minutes."
      onPress={() => navigation.navigate("RequestTutor")}
      icon="graduation-cap"
    />

    <Text style={styles.sectionTitle}>Overview</Text>
    <View style={styles.kpiContainer}>
      <KpiCard
        value={data.kpis[0]?.value || 0}
        label="Active"
        icon="bolt"
        badgeColor="orange"
        onPress={() => navigation.navigate("My Requests")}
      />
      <KpiCard
        value={data.kpis[1]?.value || 0}
        label="Matched"
        icon="user-check"
        badgeColor="green"
        onPress={() => navigation.navigate("My Requests")}
      />
      <KpiCard
        value={data.kpis[2]?.value || 0}
        label="Completed"
        icon="trophy"
        badgeColor="purple"
        onPress={() => navigation.navigate("My Requests")}
      />
    </View>

    {!user.isPremium && <UpgradeBanner />}

    <ActionCard
      eyebrow="COMMUNITY FEED"
      title="News & Exam Tips"
      subtitle="WAEC/JAMB updates, study guides & announcements."
      onPress={() => navigation.navigate("NewsList")}
      icon="bullhorn"
      badgeColor="blue"
    />

    {data.latestItem && (
      <>
        <Text style={styles.sectionTitle}>Active Request</Text>
        <RequestCard
          subject={data.latestItem.subject}
          level={data.latestItem.level}
          status={
            data.latestItem.status === "Pending"
              ? "Matching"
              : data.latestItem.status
          }
          statusColor={
            data.latestItem.status === "Pending"
              ? COLORS.orange
              : COLORS.green
          }
          submittedTime={data.latestItem.submittedTime}
          onPress={() =>
            navigation.navigate("RequestDetails", {
              requestId: data.latestItem.id,
            })
          }
        />
      </>
    )}
  </>
);

const TeacherView = ({ user, navigation, data }) => (
  <>
    {!user.profileComplete && (
      <ProfileAlertBanner
        onPress={() => navigation.navigate("TeacherOnboarding")}
      />
    )}

    <ActionCard
      isNeubrutalist
      eyebrow="TEACHING QUESTS"
      title="Browse Open Students"
      subtitle="View verified parent requests online & near your area."
      onPress={() => navigation.navigate("Browse")}
      icon="compass"
    />

    <Text style={styles.sectionTitle}>Your Stats</Text>
    <View style={styles.kpiContainer}>
      <KpiCard
        value={data.kpis[0]?.value || 0}
        label="Open Jobs"
        icon="fire"
        badgeColor="orange"
        onPress={() => navigation.navigate("Browse")}
      />
      <KpiCard
        value={data.kpis[1]?.value || 0}
        label="Students"
        icon="chalkboard-user"
        badgeColor="blue"
        onPress={() => navigation.navigate("My Requests")}
      />
      <KpiCard
        value={data.kpis[2]?.value || 0}
        label="Completed"
        icon="trophy"
        badgeColor="green"
        onPress={() => navigation.navigate("My Requests")}
      />
    </View>

    <ActionCard
      eyebrow="EDUCATOR HUB"
      title="Platform Updates"
      subtitle="Read announcements, tips & tutor guidelines."
      onPress={() => navigation.navigate("NewsList")}
      icon="bullhorn"
      badgeColor="purple"
    />

    {data.latestItem && (
      <>
        <Text style={styles.sectionTitle}>Current Student</Text>
        <RequestCard
          subject={data.latestItem.subject}
          level={data.latestItem.level}
          status={data.latestItem.status}
          statusColor={COLORS.green}
          schedule={data.latestItem.schedule}
          onPress={() =>
            navigation.navigate("RequestDetails", {
              requestId: data.latestItem.id,
            })
          }
        />
      </>
    )}
  </>
);

const HomeTab = () => {
  const { user } = useContext(AuthContext);
  const navigation = useNavigation();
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

  const isParent = user?.role === "parent";
  const firstName = user?.fullName?.split(" ")[0] || "Learner";

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      {/* Duolingo-style Top HUD Bar */}
      <View style={styles.hudBar}>
        <TouchableOpacity
          style={styles.profilePill}
          onPress={() => navigation.navigate("Account")}
          activeOpacity={0.8}
        >
          <View style={styles.miniAvatar}>
            <Text style={styles.miniAvatarText}>{firstName.charAt(0).toUpperCase()}</Text>
          </View>
          <Text style={styles.hudName} numberOfLines={1}>
            Hi, {firstName}!
          </Text>
        </TouchableOpacity>

        <View style={styles.hudRight}>
          <TouchableOpacity
            style={styles.hudStatPill}
            onPress={() => navigation.navigate("NewsList")}
            activeOpacity={0.8}
          >
            <FontAwesome6 name="bolt" size={14} color={COLORS.orange} />
            <Text style={styles.hudStatText}>{dashboardData.unreadNewsCount || 0}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.bellPill}
            onPress={() => navigation.navigate("Notifications")}
            activeOpacity={0.8}
          >
            <FontAwesome6 name="bell" size={16} color={COLORS.brandDark} solid />
            <Text style={styles.bellCount}>{dashboardData.unreadCount || 0}</Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollViewContent}
        refreshControl={
          <RefreshControl
            refreshing={isLoading}
            onRefresh={fetchData}
            tintColor={COLORS.brand}
          />
        }
      >
        {isLoading && !dashboardData.kpis.length ? (
          <HomeScreenSkeleton />
        ) : isParent ? (
          <ParentView user={user} navigation={navigation} data={dashboardData} />
        ) : (
          <TeacherView user={user} navigation={navigation} data={dashboardData} />
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  hudBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 2,
    borderBottomColor: COLORS.border,
  },
  profilePill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    flex: 1,
    marginRight: 10,
  },
  miniAvatar: {
    width: 38,
    height: 38,
    borderRadius: 13,
    backgroundColor: COLORS.brand,
    borderBottomWidth: 3,
    borderBottomColor: COLORS.brandDark,
    justifyContent: "center",
    alignItems: "center",
  },
  miniAvatarText: {
    fontSize: 17,
    fontWeight: "900",
    color: COLORS.brandInk,
  },
  hudName: {
    fontSize: 18,
    fontWeight: "900",
    color: COLORS.textPrimary,
    letterSpacing: -0.3,
    flexShrink: 1,
  },
  hudRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  hudStatPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: COLORS.orangeSoft,
    borderWidth: 2,
    borderColor: COLORS.orange,
    borderRadius: 14,
    paddingHorizontal: 11,
    paddingVertical: 6,
  },
  hudStatText: {
    fontSize: 14,
    fontWeight: "900",
    color: COLORS.orangeDark,
  },
  bellPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: COLORS.primaryLight,
    borderWidth: 2,
    borderColor: COLORS.brand,
    borderRadius: 14,
    paddingHorizontal: 11,
    paddingVertical: 6,
  },
  bellCount: {
    fontSize: 14,
    fontWeight: "900",
    color: COLORS.brandInk,
  },
  scrollViewContent: {
    padding: 16,
    paddingBottom: 90,
    flexGrow: 1,
  },
  kpiContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 16,
    marginHorizontal: -4,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "900",
    color: COLORS.textPrimary,
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginTop: 6,
    marginBottom: 10,
  },
});

export default HomeTab;
