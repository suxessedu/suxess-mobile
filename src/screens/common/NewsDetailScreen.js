import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  ActivityIndicator,
  StyleSheet,
  TouchableOpacity,
  useWindowDimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation, useRoute } from "@react-navigation/native";
import RenderHtml from "react-native-render-html";
import { FontAwesome6 } from "@expo/vector-icons";
import { COLORS } from "../../constants/colors";
import api from "../../services/api";

export default function NewsDetailScreen() {
  const [news, setNews] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigation = useNavigation();
  const route = useRoute();
  const { newsId } = route.params || {};
  const { width } = useWindowDimensions();

  useEffect(() => {
    api
      .get(`/news/${newsId}`)
      .then((res) => setNews(res.data))
      .catch((err) => console.log("Error fetching news detail:", err))
      .finally(() => setLoading(false));
  }, [newsId]);

  const tagsStyles = {
    body: { color: COLORS.textPrimary, fontSize: 15, lineHeight: 24 },
    img: { borderRadius: 12, marginVertical: 10 },
    p: { marginBottom: 10 },
    h1: { fontSize: 22, fontWeight: "900", marginVertical: 10 },
    h2: { fontSize: 19, fontWeight: "800", marginVertical: 8 },
  };

  return (
    <SafeAreaView style={styles.container} edges={["top", "bottom"]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <FontAwesome6 name="arrow-left" size={17} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle} numberOfLines={1}>
          {news?.title || "Announcement"}
        </Text>
        <View style={{ width: 40 }} />
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={COLORS.brand} />
        </View>
      ) : !news ? (
        <View style={styles.center}>
          <Text style={{ fontWeight: "700", color: COLORS.textSecondary }}>
            Could not load article.
          </Text>
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.cardOuter}>
            <View style={styles.cardLip} />
            <View style={styles.cardFace}>
              <Text style={styles.title}>{news.title}</Text>
              <View style={styles.meta}>
                <View style={styles.metaChip}>
                  <FontAwesome6 name="calendar-days" size={12} color={COLORS.blueDark} />
                  <Text style={styles.metaText}>{news.createdAt}</Text>
                </View>
                <View style={styles.metaChip}>
                  <FontAwesome6 name="pen-nib" size={12} color={COLORS.purpleDark} />
                  <Text style={styles.metaText}>{news.authorName}</Text>
                </View>
              </View>
              <View style={styles.divider} />
              <RenderHtml
                contentWidth={width - 76}
                source={{ html: news.content }}
                tagsStyles={tagsStyles}
              />
            </View>
          </View>
        </ScrollView>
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
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "900",
    color: COLORS.textPrimary,
    flex: 1,
    textAlign: "center",
    marginHorizontal: 10,
  },
  content: { padding: 18, paddingBottom: 40 },
  cardOuter: { position: "relative", paddingBottom: 5 },
  cardLip: {
    position: "absolute",
    left: 0,
    right: 0,
    top: 5,
    bottom: 0,
    borderRadius: 22,
    backgroundColor: COLORS.cardLip,
  },
  cardFace: {
    backgroundColor: COLORS.surface,
    borderRadius: 22,
    borderWidth: 2,
    borderColor: COLORS.border,
    padding: 20,
  },
  title: {
    fontSize: 23,
    fontWeight: "900",
    color: COLORS.textPrimary,
    marginBottom: 12,
    letterSpacing: -0.3,
  },
  meta: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 14 },
  metaChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: COLORS.surfaceAlt,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
  },
  metaText: { color: COLORS.textSecondary, fontSize: 12, fontWeight: "700" },
  divider: { height: 1.5, backgroundColor: COLORS.surfaceAlt, marginBottom: 16 },
});
