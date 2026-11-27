import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { FontAwesome6 } from "@expo/vector-icons";
import { COLORS } from "../../constants/colors";
import api from "../../services/api";
import { NotificationSkeleton } from "../../components/SkeletonLoader";
import DuoBadge from "../../components/DuoBadge";

const TYPE_CONFIG = {
  match: { icon: "graduation-cap", badge: "gold", label: "MATCH" },
  success: { icon: "trophy", badge: "green", label: "CONFIRMED" },
  warning: { icon: "triangle-exclamation", badge: "coral", label: "ALERT" },
  info: { icon: "bolt", badge: "blue", label: "UPDATE" },
};

const NotificationItem = ({ item, onPress }) => {
  const config = TYPE_CONFIG[item.type] || TYPE_CONFIG.info;

  return (
    <TouchableOpacity
      style={styles.itemOuter}
      onPress={() => onPress(item)}
      activeOpacity={0.88}
    >
      <View
        style={[
          styles.itemLip,
          !item.isRead && { backgroundColor: COLORS.brandDark },
        ]}
      />
      <View style={[styles.itemFace, !item.isRead && styles.unreadFace]}>
        <DuoBadge icon={config.icon} color={config.badge} size={42} style={{ marginRight: 12 }} />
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
    </TouchableOpacity>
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
      setNotifications(response.data);
      setUnreadCount(response.data.filter((n) => !n.isRead).length);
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
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <FontAwesome6 name="arrow-left" size={17} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Activity Feed</Text>
        {unreadCount > 0 ? (
          <TouchableOpacity onPress={markAllRead} style={styles.markAllBtn}>
            <Text style={styles.markReadText}>CLEAR ALL</Text>
          </TouchableOpacity>
        ) : (
          <View style={{ width: 70 }} />
        )}
      </View>

      {loading ? (
        <View style={{ padding: 16 }}>
          {[1, 2, 3, 4].map((i) => (
            <NotificationSkeleton key={i} />
          ))}
        </View>
      ) : (
        <FlatList
          data={notifications}
          renderItem={({ item }) => <NotificationItem item={item} onPress={handlePress} />}
          keyExtractor={(item) => item.id.toString()}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.brand} />
          }
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <DuoBadge icon="bell" color="gold" size={72} style={{ marginBottom: 16 }} />
              <Text style={styles.emptyTitle}>All Caught Up!</Text>
              <Text style={styles.emptyText}>
                Match alerts, lesson confirmations, and updates will pop up right here.
              </Text>
            </View>
          }
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 2,
    borderBottomColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: COLORS.surfaceAlt,
    borderWidth: 2,
    borderBottomWidth: 3,
    borderColor: COLORS.border,
    justifyContent: "center",
    alignItems: "center",
  },
  headerTitle: { fontSize: 19, fontWeight: "900", color: COLORS.textPrimary },
  markAllBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    backgroundColor: COLORS.primaryLight,
    borderWidth: 1.5,
    borderColor: COLORS.brand,
  },
  markReadText: { color: COLORS.brandInk, fontWeight: "900", fontSize: 11 },
  listContent: { padding: 16, flexGrow: 1 },
  itemOuter: { position: "relative", paddingBottom: 4, marginBottom: 12 },
  itemLip: {
    position: "absolute",
    left: 0,
    right: 0,
    top: 4,
    bottom: 0,
    borderRadius: 20,
    backgroundColor: COLORS.cardLip,
  },
  itemFace: {
    flexDirection: "row",
    backgroundColor: COLORS.surface,
    padding: 14,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: COLORS.border,
    alignItems: "flex-start",
  },
  unreadFace: {
    backgroundColor: "#FFFDF2",
    borderColor: COLORS.brand,
  },
  titleRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  title: { fontSize: 15, fontWeight: "900", color: COLORS.textPrimary, flex: 1, marginRight: 6 },
  unreadDot: { width: 9, height: 9, borderRadius: 5, backgroundColor: COLORS.brand },
  message: { fontSize: 13, fontWeight: "600", color: COLORS.textSecondary, lineHeight: 19, marginTop: 3 },
  time: { fontSize: 11, fontWeight: "700", color: COLORS.textPlaceholder, marginTop: 6 },
  emptyContainer: { flex: 1, justifyContent: "center", alignItems: "center", paddingHorizontal: 30 },
  emptyTitle: { fontSize: 21, fontWeight: "900", color: COLORS.textPrimary },
  emptyText: { fontSize: 14, color: COLORS.textSecondary, textAlign: "center", marginTop: 6, lineHeight: 20 },
});

export default NotificationsScreen;
