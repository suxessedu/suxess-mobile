import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  TextInput,
  Image,
  Pressable,
  ScrollView,
  RefreshControl,
  StyleSheet,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import Animated, { LinearTransition } from "react-native-reanimated";
import { COLORS, FONTS, RADII, SPACE, TYPE, SPRINGS } from "../../theme/tokens";
import api from "../../services/api";
import TutorProfileSheet from "../../components/TutorProfileSheet";
import { MyRequestsSkeleton } from "../../components/SkeletonLoader";
import {
  AmbientGlowBackdrop,
  Card,
  Chip,
  EmptyState,
} from "../../components/ui";
import SuxessIcon from "../../components/icons/SuxessIcon";
import { hapticTap, hapticSelect } from "../../utils/haptics";

const PORTRAIT_BACKDROPS = [
  "#F4D4C7",
  "#CFE6DC",
  "#FFF0BE",
  "#D9EAFB",
  "#E7DCFC",
];

const MODE_FILTERS = [
  { key: "all", label: "All Modes" },
  { key: "physical", label: "Home Visit" },
  { key: "online", label: "Online Live" },
];

const SUBJECT_FILTERS = [
  "Mathematics",
  "English",
  "Physics",
  "Chemistry",
  "Coding",
  "WAEC",
];

/**
 * Reusable Deen Connect Split Tutor Card (Image 1, Screen 2):
 * Left: Tutor Name, concise 2-3 line specialty/experience summary, 'Book Now' green pill + ★ rating
 * Right: Large 92x106 rounded portrait photo
 */
export const DeenTutorCard = ({
  tutor,
  onPressCard,
  onPressAction,
  actionLabel = "Book Now",
  isSelected = false,
}) => {
  const [imgErr, setImgErr] = useState(false);
  const cleanName = (tutor.name || "Tutor").trim();
  const backdropColor =
    PORTRAIT_BACKDROPS[cleanName.charCodeAt(0) % PORTRAIT_BACKDROPS.length];

  const ratingVal =
    tutor.averageRating && Number(tutor.averageRating) > 0
      ? Number(tutor.averageRating).toFixed(1)
      : "5.0";

  const summary =
    tutor.experience?.trim() ||
    `${tutor.qualification || "Verified educator"} specializing in ${
      tutor.subjects || "core subjects"
    }.`;

  return (
    <Card
      onPress={() => onPressCard?.(tutor)}
      tone={isSelected ? "yellow" : undefined}
      padding={14}
      radius={22}
      style={styles.tutorCard}
    >
      <View style={styles.splitRow}>
        <View style={styles.leftCol}>
          <Text style={styles.tutorName} numberOfLines={1}>
            {tutor.name}
          </Text>

          <Text style={styles.tutorSummary} numberOfLines={3}>
            {summary}
          </Text>

          <View style={styles.bottomRow}>
            <Pressable
              onPress={(e) => {
                e.stopPropagation?.();
                hapticTap();
                onPressAction?.(tutor);
              }}
              style={[
                styles.bookPill,
                isSelected && { backgroundColor: COLORS.ink },
              ]}
            >
              <Text
                style={[
                  styles.bookPillText,
                  isSelected && { color: COLORS.yellow },
                ]}
              >
                {actionLabel}
              </Text>
            </Pressable>

            <View style={styles.ratingInline}>
              <SuxessIcon
                name="star"
                size={14}
                color={COLORS.warning}
                accentColor={COLORS.yellow}
              />
              <Text style={styles.ratingText}>{ratingVal}</Text>
            </View>

            {tutor.matchScore != null ? (
              <Text style={styles.matchScoreText}>{tutor.matchScore}%</Text>
            ) : null}
          </View>
        </View>

        {/* Right Portrait Photo */}
        <View
          style={[
            styles.portraitBox,
            { backgroundColor: backdropColor },
          ]}
        >
          {tutor.avatarUrl && !imgErr ? (
            <Image
              source={{ uri: tutor.avatarUrl }}
              style={styles.portraitImg}
              resizeMode="cover"
              onError={() => setImgErr(true)}
            />
          ) : (
            <View style={styles.portraitFallback}>
              <Text style={styles.portraitInitial}>
                {cleanName.charAt(0).toUpperCase()}
              </Text>
              <View style={styles.verifiedMini}>
                <SuxessIcon name="shield" size={12} color={COLORS.green} accentColor={COLORS.white} />
              </View>
            </View>
          )}
        </View>
      </View>
    </Card>
  );
};

const BrowseTutorsScreen = () => {
  const navigation = useNavigation();
  const [tutors, setTutors] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [modeFilter, setModeFilter] = useState("all");
  const [subjectFilter, setSubjectFilter] = useState("");
  const [activeTutor, setActiveTutor] = useState(null);

  const fetchTutors = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await api.get("/parents/tutors");
      setTutors(res.data || []);
    } catch (error) {
      console.error("Failed to load tutors:", error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchTutors();
    }, [fetchTutors])
  );

  const filteredTutors = tutors.filter((t) => {
    const tMode = (t.tutoringMode || "both").toLowerCase();
    if (modeFilter === "online" && tMode !== "online" && tMode !== "both") {
      return false;
    }
    if (modeFilter === "physical" && tMode !== "physical" && tMode !== "both") {
      return false;
    }
    if (
      subjectFilter &&
      !(t.subjects || "").toLowerCase().includes(subjectFilter.toLowerCase())
    ) {
      return false;
    }
    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      const hay = `${t.name} ${t.subjects} ${t.qualification} ${t.experience}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const handleBookTutor = (tutor) => {
    setActiveTutor(null);
    navigation.navigate("RequestTutor", { preselectedTutor: tutor });
  };

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <AmbientGlowBackdrop tone="green" height={210} />

      <View style={styles.topSection}>
        {/* Search Pill Row */}
        <View style={styles.searchRow}>
          <View style={styles.searchPill}>
            <SuxessIcon name="search" size={18} color={COLORS.inkMuted} accentColor={COLORS.yellow} />
            <TextInput
              style={styles.searchInput}
              placeholder="Find a tutor or subject..."
              placeholderTextColor={COLORS.placeholder}
              value={searchQuery}
              onChangeText={setSearchQuery}
              cursorColor={COLORS.ink}
            />
            {searchQuery.length > 0 && (
              <Pressable onPress={() => setSearchQuery("")} hitSlop={8}>
                <SuxessIcon name="close" size={15} color={COLORS.inkMuted} />
              </Pressable>
            )}
          </View>

          <Pressable
            onPress={() => {
              hapticSelect();
              setModeFilter((prev) =>
                prev === "all" ? "physical" : prev === "physical" ? "online" : "all"
              );
            }}
            style={styles.filterCircle}
          >
            <SuxessIcon name="filter" size={18} color={COLORS.ink} />
          </Pressable>
        </View>

        {/* Horizontal Filter Pills (Deen Connect style) */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filtersStrip}
        >
          {MODE_FILTERS.map((mf) => (
            <Chip
              key={mf.key}
              label={mf.label}
              tone="green"
              size="sm"
              selected={modeFilter === mf.key}
              onPress={() => setModeFilter(mf.key)}
            />
          ))}
          {SUBJECT_FILTERS.map((subj) => {
            const selected = subjectFilter === subj;
            return (
              <Chip
                key={subj}
                label={subj}
                tone="yellow"
                size="sm"
                selected={selected}
                onPress={() => setSubjectFilter(selected ? "" : subj)}
              />
            );
          })}
        </ScrollView>

        <Text style={styles.listHeading}>Tutors List</Text>
      </View>

      {isLoading && tutors.length === 0 ? (
        <MyRequestsSkeleton />
      ) : (
        <Animated.FlatList
          data={filteredTutors}
          keyExtractor={(item) => String(item.id)}
          itemLayoutAnimation={LinearTransition.springify()
            .damping(SPRINGS.smooth.damping)
            .stiffness(SPRINGS.smooth.stiffness)}
          renderItem={({ item }) => (
            <DeenTutorCard
              tutor={item}
              onPressCard={setActiveTutor}
              onPressAction={handleBookTutor}
            />
          )}
          ListEmptyComponent={
            <EmptyState
              illustration="empty-browse"
              tone="cream"
              title={
                tutors.length === 0
                  ? "Verified Tutors Arriving"
                  : "No Matching Tutors"
              }
              subtitle={
                tutors.length === 0
                  ? "Submit a custom tutor request and our team will match a specialist right away."
                  : "Try clearing a subject filter or switching between Home Visit and Online."
              }
              actionLabel="Request Custom Match"
              onAction={() => navigation.navigate("RequestTutor")}
            />
          }
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={isLoading && tutors.length > 0}
              onRefresh={fetchTutors}
              tintColor={COLORS.green}
              colors={[COLORS.green, COLORS.yellowEdge]}
            />
          }
          showsVerticalScrollIndicator={false}
        />
      )}

      <TutorProfileSheet
        visible={!!activeTutor}
        tutor={activeTutor}
        onClose={() => setActiveTutor(null)}
        ctaLabel="Book This Tutor"
        onPressCta={handleBookTutor}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.cream,
  },
  topSection: {
    paddingTop: SPACE.xs,
    paddingHorizontal: SPACE.md,
  },
  searchRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: SPACE.sm,
  },
  searchPill: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.white,
    borderRadius: RADII.pill,
    height: 48,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontFamily: FONTS.body,
    fontSize: 14.5,
    color: COLORS.ink,
    paddingVertical: 8,
  },
  filterCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: "center",
    justifyContent: "center",
  },
  filtersStrip: {
    gap: 8,
    paddingBottom: SPACE.sm,
  },
  listHeading: {
    ...TYPE.h2,
    marginTop: 2,
    marginBottom: SPACE.xs,
  },
  listContent: {
    paddingHorizontal: SPACE.md,
    paddingTop: 4,
    paddingBottom: SPACE.xxl,
    flexGrow: 1,
  },
  tutorCard: {
    marginBottom: SPACE.sm,
  },
  splitRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  leftCol: {
    flex: 1,
    paddingRight: 14,
    justifyContent: "space-between",
  },
  tutorName: {
    fontFamily: FONTS.extraBold,
    fontSize: 17,
    color: COLORS.ink,
  },
  tutorSummary: {
    fontFamily: FONTS.body,
    fontSize: 13,
    color: COLORS.inkMuted,
    lineHeight: 18.5,
    marginTop: 4,
    marginBottom: 12,
  },
  bottomRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  bookPill: {
    backgroundColor: COLORS.green,
    paddingHorizontal: 16,
    paddingVertical: 7,
    borderRadius: RADII.pill,
  },
  bookPillText: {
    fontFamily: FONTS.extraBold,
    fontSize: 12.5,
    color: COLORS.white,
  },
  ratingInline: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  ratingText: {
    fontFamily: FONTS.extraBold,
    fontSize: 13,
    color: COLORS.ink,
  },
  matchScoreText: {
    fontFamily: FONTS.extraBold,
    fontSize: 12,
    color: COLORS.green,
  },
  portraitBox: {
    width: 92,
    height: 106,
    borderRadius: 18,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
  },
  portraitImg: {
    width: "100%",
    height: "100%",
  },
  portraitFallback: {
    width: "100%",
    height: "100%",
    alignItems: "center",
    justifyContent: "center",
  },
  portraitInitial: {
    fontFamily: FONTS.black,
    fontSize: 34,
    color: COLORS.ink,
    opacity: 0.78,
  },
  verifiedMini: {
    position: "absolute",
    bottom: 6,
    right: 6,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: COLORS.white,
    alignItems: "center",
    justifyContent: "center",
  },
});

export default BrowseTutorsScreen;
