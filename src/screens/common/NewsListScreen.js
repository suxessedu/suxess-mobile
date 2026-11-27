import React, { useState, useEffect } from "react";
import { View, Text, StyleSheet, RefreshControl } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import Animated, { LinearTransition } from "react-native-reanimated";
import { COLORS, FONTS, RADII, SPACE, TYPE, SPRINGS } from "../../theme/tokens";
import api from "../../services/api";
import { Card, Chip, EmptyState } from "../../components/ui";
import SuxessIcon from "../../components/icons/SuxessIcon";
import { NotificationSkeleton } from "../../components/SkeletonLoader";

export default function NewsListScreen() {
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const navigation = useNavigation();

  const fetchNews = async () => {
    try {
      const response = await api.get("/news/");
      setNews(response.data || []);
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
    <Card
      onPress={() =>
        navigation.navigate("NewsDetail", { newsId: item.id, title: item.title })
      }
      style={styles.articleCard}
    >
      <View style={styles.topRow}>
        <Chip label={item.createdAt || "Update"} icon="calendar" tone="blue" size="sm" />
        {item.authorName ? (
          <Text style={styles.authorText}>By {item.authorName}</Text>
        ) : null}
      </View>

      <Text style={styles.title}>{item.title}</Text>
      <Text style={styles.preview} numberOfLines={2}>
        {(item.content || "").replace(/<[^>]+>/g, "")}
      </Text>

      <View style={styles.footer}>
        <View style={styles.readPill}>
          <Text style={styles.readMore}>Read Article</Text>
          <SuxessIcon name="arrow-right" size={14} color={COLORS.ink} />
        </View>
      </View>
    </Card>
  );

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
        <Text style={styles.headerTitle}>News & Study Guides</Text>
        <View style={{ width: 42 }} />
      </View>

      {loading ? (
        <View style={{ padding: SPACE.md }}>
          {[1, 2, 3].map((i) => (
            <NotificationSkeleton key={i} />
          ))}
        </View>
      ) : (
        <Animated.FlatList
          data={news}
          renderItem={renderItem}
          keyExtractor={(item) => item.id.toString()}
          itemLayoutAnimation={LinearTransition.springify()
            .damping(SPRINGS.smooth.damping)
            .stiffness(SPRINGS.smooth.stiffness)}
          contentContainerStyle={styles.list}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => {
                setRefreshing(true);
                fetchNews();
              }}
              tintColor={COLORS.blueEdge}
              colors={[COLORS.blueEdge, COLORS.yellowEdge]}
            />
          }
          ListEmptyComponent={
            <EmptyState
              illustration="empty-browse"
              tone="blue"
              title="No Articles Yet"
              subtitle="WAEC/JAMB exam guides, study tips, and platform announcements will appear right here."
            />
          }
          showsVerticalScrollIndicator={false}
        />
      )}
    </SafeAreaView>
  );
}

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
    backgroundColor: COLORS.surface,
    borderBottomWidth: 2,
    borderBottomColor: COLORS.border,
  },
  backBtn: {
    width: 42,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    ...TYPE.h2,
  },
  list: {
    padding: SPACE.md,
    paddingBottom: SPACE.xxl,
    flexGrow: 1,
  },
  articleCard: {
    marginBottom: SPACE.sm,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: SPACE.xs,
  },
  authorText: {
    ...TYPE.caption,
  },
  title: {
    ...TYPE.h2,
    marginBottom: 4,
  },
  preview: {
    ...TYPE.body,
    fontSize: 14,
    marginBottom: SPACE.sm,
  },
  footer: {
    flexDirection: "row",
    justifyContent: "flex-end",
  },
  readPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: COLORS.yellowTint,
    borderWidth: 1.5,
    borderColor: COLORS.yellowBorder,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: RADII.pill,
  },
  readMore: {
    fontFamily: FONTS.black,
    fontSize: 12,
    color: COLORS.ink,
  },
});
