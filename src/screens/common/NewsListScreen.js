import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
  RefreshControl,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import { FontAwesome6 } from "@expo/vector-icons";
import { COLORS } from "../../constants/colors";
import api from "../../services/api";
import DuoBadge from "../../components/DuoBadge";

export default function NewsListScreen() {
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const navigation = useNavigation();

  const fetchNews = async () => {
    try {
      const response = await api.get("/news/");
      setNews(response.data);
      api.post("/users/news-read").catch(() => {});
    } catch (error) {
      console.log("Error fetching news:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchNews();
  }, []);

  const renderItem = ({ item }) => (
    <TouchableOpacity
      style={styles.cardOuter}
      onPress={() => navigation.navigate("NewsDetail", { newsId: item.id, title: item.title })}
      activeOpacity={0.9}
    >
      <View style={styles.cardLip} />
      <View style={styles.cardFace}>
        <View style={styles.topRow}>
          <DuoBadge icon="bullhorn" color="blue" size={40} style={{ marginRight: 12 }} />
          <View style={{ flex: 1 }}>
            <Text style={styles.title}>{item.title}</Text>
            <Text style={styles.date}>{item.createdAt}</Text>
          </View>
        </View>
        <Text style={styles.preview} numberOfLines={2}>
          {item.content.replace(/<[^>]+>/g, "")}
        </Text>
        <View style={styles.footer}>
          <Text style={styles.author}>BY {item.authorName?.toUpperCase()}</Text>
          <View style={styles.readPill}>
            <Text style={styles.readMore}>READ</Text>
            <FontAwesome6 name="arrow-right" size={11} color={COLORS.brandInk} />
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <FontAwesome6 name="arrow-left" size={17} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>News & Feed</Text>
        <View style={{ width: 40 }} />
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={COLORS.brand} />
        </View>
      ) : (
        <FlatList
          data={news}
          renderItem={renderItem}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={styles.list}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => {
                setRefreshing(true);
                fetchNews();
              }}
              tintColor={COLORS.brand}
            />
          }
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <DuoBadge icon="newspaper" color="purple" size={72} style={{ marginBottom: 16 }} />
              <Text style={styles.emptyTitle}>No Posts Yet</Text>
              <Text style={styles.emptyText}>
                Exam guides, study tips, and Suxess announcements will appear here!
              </Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 2,
    borderBottomColor: COLORS.border,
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
  list: { padding: 16, flexGrow: 1 },
  cardOuter: { position: "relative", paddingBottom: 4, marginBottom: 14 },
  cardLip: {
    position: "absolute",
    left: 0,
    right: 0,
    top: 4,
    bottom: 0,
    borderRadius: 20,
    backgroundColor: COLORS.cardLip,
  },
  cardFace: {
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    padding: 16,
    borderWidth: 2,
    borderColor: COLORS.border,
  },
  topRow: { flexDirection: "row", alignItems: "center", marginBottom: 10 },
  title: { fontSize: 17, fontWeight: "900", color: COLORS.textPrimary },
  date: { fontSize: 12, fontWeight: "600", color: COLORS.textPlaceholder, marginTop: 2 },
  preview: { fontSize: 14, fontWeight: "500", color: COLORS.textSecondary, lineHeight: 20, marginBottom: 12 },
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderTopWidth: 1.5,
    borderTopColor: COLORS.surfaceAlt,
    paddingTop: 10,
  },
  author: { fontSize: 11, color: COLORS.textSecondary, fontWeight: "900", letterSpacing: 0.4 },
  readPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: COLORS.brand,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
  },
  readMore: { fontSize: 11, color: COLORS.brandInk, fontWeight: "900" },
  emptyContainer: { flex: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: 30 },
  emptyTitle: { fontSize: 21, fontWeight: "900", color: COLORS.textPrimary },
  emptyText: { marginTop: 6, color: COLORS.textSecondary, fontSize: 14, textAlign: "center", lineHeight: 20 },
});
