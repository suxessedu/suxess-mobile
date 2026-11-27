import React, { useState } from "react";
import { View, Text, StyleSheet, ScrollView, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRoute } from "@react-navigation/native";
import { COLORS, FONTS, RADII, SPACE, TYPE } from "../../theme/tokens";
import {
  Avatar,
  Button,
  Card,
  DecoCard,
  Chip,
  BottomSheet,
  EmptyState,
  StaggerItem,
} from "../../components/ui";
import SuxessIcon, { resolveSubjectIconName } from "../../components/icons/SuxessIcon";
import { hapticSelect } from "../../utils/haptics";

const getModeLabel = (mode) => {
  if (mode === "online") return "Online";
  if (mode === "physical") return "Home Visit";
  return "Hybrid";
};

const TutorSuggestionCard = ({
  tutor,
  amountNgn,
  isSelected,
  onToggleSelect,
  onInspectProfile,
}) => {
  const subjects = (tutor.subjects || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  return (
    <Card
      onPress={onToggleSelect}
      tone={isSelected ? "yellow" : undefined}
      style={styles.tutorCard}
    >
      <View style={styles.cardHeader}>
        <Pressable
          style={styles.avatarRow}
          onPress={(e) => {
            e.stopPropagation?.();
            hapticSelect();
            onInspectProfile(tutor);
          }}
        >
          <Avatar name={tutor.name} size={52} verified />
          <View style={styles.titleCol}>
            <Text style={styles.tutorName} numberOfLines={1}>
              {tutor.name}
            </Text>
            {tutor.qualification ? (
              <Text style={styles.qualification} numberOfLines={1}>
                {tutor.qualification}
              </Text>
            ) : null}
          </View>
        </Pressable>

        <View style={styles.scoreCol}>
          <Chip label={`${tutor.matchScore}% Match`} tone="green" size="sm" />
          <View
            style={[
              styles.selectBox,
              isSelected && styles.selectBoxActive,
            ]}
          >
            {isSelected && (
              <SuxessIcon
                name="check"
                size={14}
                color={COLORS.white}
                accentColor={COLORS.greenSoft}
              />
            )}
          </View>
        </View>
      </View>

      <View style={styles.subjectChipsRow}>
        {subjects.slice(0, 3).map((subj) => (
          <Chip
            key={subj}
            label={subj}
            icon={resolveSubjectIconName(subj)}
            tone="cream"
            size="sm"
          />
        ))}
        {subjects.length > 3 ? (
          <Chip label={`+${subjects.length - 3}`} tone="cream" size="sm" />
        ) : null}
      </View>

      <View style={styles.metaFooter}>
        <View style={styles.metaLeft}>
          {tutor.averageRating > 0 ? (
            <Chip
              label={`${tutor.averageRating} (${tutor.ratingCount})`}
              icon="star"
              tone="yellow"
              size="sm"
            />
          ) : (
            <Chip label="Verified Educator" icon="shield" tone="green" size="sm" />
          )}

          <Chip
            label={getModeLabel(tutor.tutoringMode)}
            icon={tutor.tutoringMode === "online" ? "online" : "location"}
            tone="blue"
            size="sm"
          />

          {tutor.distanceKm != null ? (
            <Text style={styles.distanceText}>{tutor.distanceKm} km</Text>
          ) : null}
        </View>

        <Pressable
          onPress={(e) => {
            e.stopPropagation?.();
            hapticSelect();
            onInspectProfile(tutor);
          }}
          hitSlop={8}
        >
          <Text style={styles.profileLink}>Profile</Text>
        </Pressable>
      </View>

      {amountNgn ? (
        <View style={styles.priceBar}>
          <Text style={styles.priceCaption}>Match Activation</Text>
          <Text style={styles.priceValue}>
            ₦{Number(amountNgn).toLocaleString()}
          </Text>
        </View>
      ) : null}
    </Card>
  );
};

const TutorSuggestionsScreen = ({ navigation }) => {
  const route = useRoute();
  const {
    suggestions = [],
    requestId,
    amountNgn,
    tutoringMode,
  } = route.params || {};
  const [selectedTutors, setSelectedTutors] = useState([]);
  const [activeTutor, setActiveTutor] = useState(null);

  const toggleTutorSelection = (tutorId) => {
    hapticSelect();
    setSelectedTutors((prev) =>
      prev.includes(tutorId)
        ? prev.filter((id) => id !== tutorId)
        : [...prev, tutorId]
    );
  };

  const proceedToPayment = (isSchoolChoice) => {
    const selectedTutorIds = isSchoolChoice ? [] : selectedTutors;
    navigation.navigate("PaymentInstructions", {
      requestId,
      selectedTutorIds,
      amountNgn,
      tutoringMode,
    });
  };

  const activeSubjects = activeTutor?.subjects
    ? activeTutor.subjects
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
    : [];
  const isActiveSelected =
    activeTutor && selectedTutors.includes(activeTutor.id);

  return (
    <SafeAreaView style={styles.container} edges={["top", "bottom"]}>
      <View style={styles.header}>
        <Text style={styles.overline}>RANKED FOR YOUR CHILD</Text>
        <Text style={styles.title}>Top Tutor Matches</Text>
        <Text style={styles.subtitle}>
          Shortlist your preferred tutors below, tap Profile to inspect credentials, or let Suxess assign your #1 match.
        </Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContainer}
        showsVerticalScrollIndicator={false}
      >
        {suggestions.length > 0 ? (
          suggestions.map((tutor, idx) => (
            <StaggerItem key={tutor.id} index={idx}>
              <TutorSuggestionCard
                tutor={tutor}
                amountNgn={amountNgn}
                isSelected={selectedTutors.includes(tutor.id)}
                onToggleSelect={() => toggleTutorSelection(tutor.id)}
                onInspectProfile={setActiveTutor}
              />
            </StaggerItem>
          ))
        ) : (
          <EmptyState
            illustration="verification"
            tone="purple"
            title="Advisor Hand-Matching Ready"
            subtitle="Tap below and our academic advisors will personally pair a vetted specialist with your child."
          />
        )}
      </ScrollView>

      <View style={styles.footer}>
        {suggestions.length > 0 && (
          <Button
            title={
              selectedTutors.length > 0
                ? `Continue (${selectedTutors.length} Selected)`
                : "Tap Tutors to Shortlist"
            }
            onPress={() => proceedToPayment(false)}
            disabled={selectedTutors.length === 0}
          />
        )}
        <Button
          title="Let Suxess Pick for Me"
          variant="secondary"
          onPress={() => proceedToPayment(true)}
          style={{ marginTop: SPACE.xs }}
        />
      </View>

      <BottomSheet
        visible={!!activeTutor}
        onClose={() => setActiveTutor(null)}
        primaryAction={
          activeTutor
            ? {
                label: isActiveSelected
                  ? "Remove from Shortlist"
                  : "Shortlist This Tutor",
                variant: isActiveSelected ? "secondary" : "green",
                onPress: () => {
                  toggleTutorSelection(activeTutor.id);
                  setActiveTutor(null);
                },
              }
            : null
        }
      >
        {activeTutor && (
          <View>
            <DecoCard tone="green" style={{ marginBottom: SPACE.sm }}>
              <View style={styles.sheetHeroRow}>
                <Avatar name={activeTutor.name} size={64} verified />
                <View style={{ flex: 1, marginLeft: SPACE.sm }}>
                  <Text style={styles.sheetTutorName}>{activeTutor.name}</Text>
                  <Text style={styles.sheetQualification}>
                    {activeTutor.qualification || "NIN-Verified Educator"}
                  </Text>
                </View>
              </View>

              <View style={styles.sheetStatsRow}>
                <Chip
                  label={`${activeTutor.matchScore}% Match`}
                  tone="green"
                  size="sm"
                />
                {activeTutor.averageRating > 0 && (
                  <Chip
                    label={`${activeTutor.averageRating} Rating`}
                    icon="star"
                    tone="yellow"
                    size="sm"
                  />
                )}
                <Chip
                  label={getModeLabel(activeTutor.tutoringMode)}
                  icon={
                    activeTutor.tutoringMode === "online"
                      ? "online"
                      : "location"
                  }
                  tone="blue"
                  size="sm"
                />
              </View>
            </DecoCard>

            <Text style={styles.sheetSectionLabel}>SUBJECT SPECIALTIES</Text>
            <View style={styles.subjectChipsRow}>
              {activeSubjects.map((subj) => (
                <Chip
                  key={subj}
                  label={subj}
                  icon={resolveSubjectIconName(subj)}
                  tone="yellow"
                  size="sm"
                />
              ))}
            </View>
          </View>
        )}
      </BottomSheet>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.cream,
  },
  header: {
    paddingHorizontal: SPACE.lg,
    paddingVertical: SPACE.md,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 2,
    borderBottomColor: COLORS.border,
  },
  overline: {
    ...TYPE.overline,
    marginBottom: 2,
  },
  title: {
    ...TYPE.h1,
  },
  subtitle: {
    ...TYPE.body,
    fontSize: 14,
    marginTop: 4,
  },
  scrollContainer: {
    padding: SPACE.md,
    paddingBottom: SPACE.xl,
  },
  tutorCard: {
    marginBottom: SPACE.sm,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: SPACE.sm,
  },
  avatarRow: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    marginRight: SPACE.xs,
  },
  titleCol: {
    flex: 1,
    marginLeft: SPACE.sm,
  },
  tutorName: {
    fontFamily: FONTS.black,
    fontSize: 17,
    color: COLORS.ink,
  },
  qualification: {
    ...TYPE.caption,
    marginTop: 2,
  },
  scoreCol: {
    alignItems: "flex-end",
    gap: 8,
  },
  selectBox: {
    width: 26,
    height: 26,
    borderRadius: 9,
    borderWidth: 2,
    borderColor: COLORS.borderStrong,
    backgroundColor: COLORS.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  selectBoxActive: {
    backgroundColor: COLORS.green,
    borderColor: COLORS.greenEdge,
  },
  subjectChipsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginBottom: SPACE.sm,
  },
  metaFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  metaLeft: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 6,
    flex: 1,
  },
  distanceText: {
    fontFamily: FONTS.extraBold,
    fontSize: 12,
    color: COLORS.greenEdge,
  },
  profileLink: {
    fontFamily: FONTS.black,
    fontSize: 13,
    color: COLORS.blueEdge,
    textDecorationLine: "underline",
    marginLeft: 8,
  },
  priceBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderTopWidth: 1.5,
    borderTopColor: COLORS.border,
    marginTop: SPACE.sm,
    paddingTop: SPACE.xs,
  },
  priceCaption: {
    ...TYPE.caption,
  },
  priceValue: {
    fontFamily: FONTS.black,
    fontSize: 15,
    color: COLORS.ink,
  },
  footer: {
    padding: SPACE.md,
    borderTopWidth: 2,
    borderTopColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  sheetHeroRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: SPACE.sm,
  },
  sheetTutorName: {
    ...TYPE.h2,
  },
  sheetQualification: {
    ...TYPE.body,
    fontSize: 14,
  },
  sheetStatsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  sheetSectionLabel: {
    ...TYPE.overline,
    marginBottom: 8,
    marginTop: 4,
  },
});

export default TutorSuggestionsScreen;
