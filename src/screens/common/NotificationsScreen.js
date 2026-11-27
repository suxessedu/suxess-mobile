import React, { useState, useEffect, useCallback } from "react";
import { View, Text, StyleSheet, RefreshControl } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Animated, { LinearTransition } from "react-native-reanimated";
import { COLORS, FONTS, RADII, SPACE, TYPE, SPRINGS } from "../../theme/tokens";
import api from "../../services/api";
import { NotificationSkeleton } from "../../components/SkeletonLoader";
import { Card, Chip, EmptyState } from "../../components/ui";
import SuxessIcon from "../../components/icons/SuxessIcon";

const TYPE_META = {
  match: { icon: "tutor", tone: "yellow", accent: COLORS.yellow, color: COLORS.ink },
  success: { icon: "check", tone: "green", accent: COLORS.greenSoft, color: COLORS.greenEdge },
  warning: { icon: "alert", tone: "cream", accent: COLORS.dangerBorder, color: COLORS.danger },
  info: { icon: "notifications", tone: "blue", accent: COLORS.blueSoft, color: COLORS.blueEdge },
};

const NotificationItem = ({ item, onPress }) => {
  const meta = TYPE_META[item.type] || TYPE_META.info;

  return (
    <Card
      onPress={() => onPress(item)}
      tone={!item.isRead ? "yellow" : undefined}
      style={styles.itemCard}
    >
      <View style={styles.row}>
        <View
          style={[
            styles.iconBox,
            { backgroundColor: !item.isRead ? COLORS.yellow : COLORS.surfaceMuted },
          ]}
        >
          <SuxessIcon
            name={meta.icon}
            size={20}
            color={meta.color}
            accentColor={meta.accent}
          />
        </View>

        <View style={{ flex: 1 }}>
          <View style={styles.titleRow}>
            <Text style={styles.title} numberOfLines={1}>
              {item.title}
            </Text>
            {!item.isRead && <View style={styles.unreadDot} />}
          </View>
          <Text style={styles.message} numberOfLines={2}>
            {item.message}
          </Text>
          <Text style={styles.time}>{item.createdAt}</Text>
        </View>
      </View>
    </Card>
  );
};

const NotificationsScreen = ({ navigation }) => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  const fetchNotifications = async () => {
    try {
      const response = await api.get("/notifications/");
      const list = response.data || [];
      setNotifications(list);
      setUnreadCount(list.filter((n) => !n.isRead).length);
    } catch (error) {
      console.error("Failed to fetch notifications", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchNotifications();
  }, []);

  const handlePress = async (item) => {
    if (!item.isRead) {
      try {
        await api.post(`/notifications/${item.id}/read`);
        setNotifications((prev) =>
          prev.map((n) => (n.id === item.id ? { ...n, isRead: true } : n))
        );
        setUnreadCount((c) => Math.max(0, c - 1));
      } catch {}
    }
  };

  const markAllRead = async () => {
    try {
      await api.post("/notifications/read-all");
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
    } catch {}
  };

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <View style={styles.header}>
        <Card
          onPress={() => navigation.goBack()}
          padding={8}
          radius={12}
          style={styles.backBtn}
        >
          <SuxessIcon name="arrow-left" size={18} color={COLORS.ink} />
        </Card>

        <Text style={styles.headerTitle}>Notifications</Text>

        {unreadCount > 0 ? (
          <Chip
            label="Mark Read"
            icon="check"
            tone="yellow"
            size="sm"
            onPress={markAllRead}
          />
        ) : (
          <View style={{ width: 64 }} />
        )}
      </View>

      {loading ? (
        <View style={{ padding: SPACE.md }}>
          {[1, 2, 3, 4].map((i) => (
            <NotificationSkeleton key={i} />
          ))}
        </View>
      ) : (
        <Animated.FlatList
          data={notifications}
          renderItem={({ item }) => (
            <NotificationItem item={item} onPress={handlePress} />
          )}
          keyExtractor={(item) => item.id.toString()}
          itemLayoutAnimation={LinearTransition.springify()
            .damping(SPRINGS.smooth.damping)
            .stiffness(SPRINGS.smooth.stiffness)}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={COLORS.yellowEdge}
              colors={[COLORS.yellowEdge, COLORS.green]}
            />
          }
          ListEmptyComponent={
            <EmptyState
              illustration="empty-requests"
              tone="cream"
              title="All Caught Up!"
              subtitle="Match alerts, lesson confirmations, and platform updates will appear here."
            />
          }
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.cream,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: SPACE.md,
    paddingVertical: SPACE.sm,
    borderBottomWidth: 2,
    borderBottomColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  backBtn: {
    width: 42,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    ...TYPE.h2,
  },
  listContent: {
    padding: SPACE.md,
    paddingBottom: SPACE.xxl,
    flexGrow: 1,
  },
  itemCard: {
    marginBottom: SPACE.sm,
  },
  row: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: SPACE.sm,
  },
  iconBox: {
    width: 42,
    height: 42,
    borderRadius: RADII.sm,
    alignItems: "center",
    justifyContent: "center",
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 6,
  },
  title: {
    fontFamily: FONTS.black,
    fontSize: 15,
    color: COLORS.ink,
    flex: 1,
  },
  unreadDot: {
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: COLORS.yellowEdge,
  },
  message: {
    ...TYPE.body,
    fontSize: 13,
    marginTop: 2,
  },
  time: {
    ...TYPE.caption,
    marginTop: 5,
  },
});

export default NotificationsScreen;
