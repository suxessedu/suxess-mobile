import React, { useState, useEffect } from "react";
import { View, Text, ScrollView, StyleSheet, useWindowDimensions } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation, useRoute } from "@react-navigation/native";
import RenderHtml from "react-native-render-html";
import { COLORS, FONTS, RADII, SPACE, TYPE } from "../../theme/tokens";
import api from "../../services/api";
import { Card, DecoCard, Chip, EmptyState, StaggerItem } from "../../components/ui";
import SuxessIcon from "../../components/icons/SuxessIcon";
import { SkeletonBar } from "../../components/SkeletonLoader";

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
    body: {
      color: COLORS.inkSoft,
      fontSize: 15,
      lineHeight: 24,
      fontFamily: FONTS.body,
    },
    img: { borderRadius: RADII.md, marginVertical: 10 },
    p: { marginBottom: 10 },
    h1: {
      fontSize: 22,
      fontFamily: FONTS.black,
      color: COLORS.ink,
      marginVertical: 10,
    },
    h2: {
      fontSize: 19,
      fontFamily: FONTS.extraBold,
      color: COLORS.ink,
      marginVertical: 8,
    },
  };

  return (
    <SafeAreaView style={styles.container} edges={["top", "bottom"]}>
      <View style={styles.header}>
        <Card
          onPress={() => navigation.goBack()}
          padding={8}
          radius={12}
          style={styles.backBtn}
        >
          <SuxessIcon name="arrow-left" size={18} color={COLORS.ink} />
        </Card>
        <Text style={styles.headerTitle} numberOfLines={1}>
          {news?.title || "Article"}
        </Text>
        <View style={{ width: 42 }} />
      </View>

      {loading ? (
        <View style={styles.content}>
          <Card>
            <SkeletonBar width="40%" height={20} style={{ marginBottom: 12 }} />
            <SkeletonBar width="85%" height={28} style={{ marginBottom: 18 }} />
            <SkeletonBar width="100%" height={14} style={{ marginBottom: 8 }} />
            <SkeletonBar width="92%" height={14} style={{ marginBottom: 8 }} />
            <SkeletonBar width="78%" height={14} />
          </Card>
        </View>
      ) : !news ? (
        <View style={styles.content}>
          <EmptyState
            illustration="empty-browse"
            tone="cream"
            title="Could Not Load Article"
            subtitle="This post may have been moved or removed."
            actionLabel="Go Back"
            onAction={() => navigation.goBack()}
          />
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          <StaggerItem index={0}>
            <DecoCard tone="blue" style={{ marginBottom: SPACE.md }}>
              <View style={styles.metaRow}>
                <Chip
                  label={news.createdAt || "Published"}
                  icon="calendar"
                  tone="cream"
                  size="sm"
                />
                {news.authorName ? (
                  <Chip
                    label={news.authorName}
                    icon="tutor"
                    tone="yellow"
                    size="sm"
                  />
                ) : null}
              </View>
              <Text style={styles.title}>{news.title}</Text>
            </DecoCard>
          </StaggerItem>

          <StaggerItem index={1}>
            <Card>
              <RenderHtml
                contentWidth={width - SPACE.md * 4}
                source={{ html: news.content || "" }}
                tagsStyles={tagsStyles}
                systemFonts={[
                  FONTS.body,
                  FONTS.bold,
                  FONTS.extraBold,
                  FONTS.black,
                ]}
              />
            </Card>
          </StaggerItem>
        </ScrollView>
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
    flex: 1,
    textAlign: "center",
    marginHorizontal: SPACE.xs,
  },
  content: {
    padding: SPACE.md,
    paddingBottom: SPACE.xxl,
  },
  metaRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: SPACE.sm,
  },
  title: {
    ...TYPE.h1,
  },
});
