import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRoute } from "@react-navigation/native";
import { FontAwesome6 } from "@expo/vector-icons";
import { COLORS } from "../../constants/colors";
import NeubrutalistButton from "../../components/NeubrutalistButton";
import DuoBadge from "../../components/DuoBadge";

const TutorSuggestionCard = ({ tutor, onSelect, isSelected }) => (
  <TouchableOpacity style={styles.cardOuter} onPress={onSelect} activeOpacity={0.9}>
    <View
      style={[
        styles.cardLip,
        isSelected && { backgroundColor: COLORS.brandDark },
      ]}
    />
    <View style={[styles.cardFace, isSelected && styles.cardSelected]}>
      <DuoBadge
        icon="chalkboard-user"
        color={isSelected ? "gold" : "blue"}
        size={46}
        style={{ marginRight: 12 }}
      />

      <View style={styles.info}>
        <View style={styles.nameRow}>
          <Text style={styles.tutorName}>{tutor.name}</Text>
          {tutor.averageRating > 0 && (
            <View style={styles.ratingBadge}>
              <FontAwesome6 name="star" size={11} color="#B45309" solid />
              <Text style={styles.ratingText}>
                {tutor.averageRating} ({tutor.ratingCount})
              </Text>
            </View>
          )}
        </View>
        <Text style={styles.tutorSubjects} numberOfLines={2}>
          {tutor.subjects}
        </Text>
        {!!tutor.qualification && (
          <Text style={styles.tutorQualification}>{tutor.qualification}</Text>
        )}
        <View style={styles.metaRow}>
          <View style={styles.modeChip}>
            <Text style={styles.modeChipText}>
              {tutor.tutoringMode === "online"
                ? "ONLINE"
                : tutor.tutoringMode === "physical"
                ? "IN-PERSON"
                : "HYBRID"}
            </Text>
          </View>
          {tutor.distanceKm != null && (
            <View style={styles.distanceChip}>
              <FontAwesome6 name="location-dot" size={11} color={COLORS.greenDark} />
              <Text style={styles.distanceText}>{tutor.distanceKm} km</Text>
            </View>
          )}
        </View>
      </View>

      <View style={styles.rightCol}>
        <View style={styles.matchPill}>
          <Text style={styles.matchText}>{tutor.matchScore}%</Text>
        </View>
        <View
          style={[
            styles.checkCircle,
            isSelected && { backgroundColor: COLORS.green, borderColor: COLORS.greenDark },
          ]}
        >
          {isSelected && <FontAwesome6 name="check" size={13} color="#FFFFFF" />}
        </View>
      </View>
    </View>
  </TouchableOpacity>
);

const TutorSuggestionsScreen = ({ navigation }) => {
  const route = useRoute();
  const { suggestions = [], requestId, amountNgn, tutoringMode } = route.params || {};
  const [selectedTutors, setSelectedTutors] = useState([]);

  const toggleTutorSelection = (tutorId) => {
    setSelectedTutors((prev) =>
      prev.includes(tutorId) ? prev.filter((id) => id !== tutorId) : [...prev, tutorId]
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

  return (
    <SafeAreaView style={styles.container} edges={["top", "bottom"]}>
      <View style={styles.header}>
        <Text style={styles.title}>Top Matches Found!</Text>
        <Text style={styles.subtitle}>
          Tap your favorite verified tutors below, or let Suxess pick the #1 match for you.
        </Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContainer}>
        {suggestions.length > 0 ? (
          suggestions.map((tutor) => (
            <TutorSuggestionCard
              key={tutor.id}
              tutor={tutor}
              isSelected={selectedTutors.includes(tutor.id)}
              onSelect={() => toggleTutorSelection(tutor.id)}
            />
          ))
        ) : (
          <View style={styles.emptyContainer}>
            <DuoBadge icon="wand-magic-sparkles" color="purple" size={72} />
            <Text style={styles.emptyTitle}>Hand-Picking Your Tutor</Text>
            <Text style={styles.emptyText}>
              Tap below and our academic advisors will personally assign a verified tutor for your child.
            </Text>
          </View>
        )}
      </ScrollView>

      <View style={styles.footer}>
        {suggestions.length > 0 && (
          <NeubrutalistButton
            title={
              selectedTutors.length > 0
                ? `CONTINUE (${selectedTutors.length} SELECTED)`
                : "TAP TUTORS TO SHORTLIST"
            }
            onPress={() => proceedToPayment(false)}
            disabled={selectedTutors.length === 0}
          />
        )}
        <NeubrutalistButton
          title="LET SUXESS PICK FOR ME"
          variant="secondary"
          onPress={() => proceedToPayment(true)}
          style={{ marginTop: 6 }}
        />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  header: {
    padding: 20,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 2,
    borderBottomColor: COLORS.border,
  },
  title: { fontSize: 25, fontWeight: "900", color: COLORS.textPrimary, letterSpacing: -0.4 },
  subtitle: { fontSize: 14, color: COLORS.textSecondary, marginTop: 4, lineHeight: 20 },
  scrollContainer: { padding: 16 },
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
    flexDirection: "row",
    alignItems: "flex-start",
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    padding: 15,
    borderWidth: 2,
    borderColor: COLORS.border,
  },
  cardSelected: {
    borderColor: COLORS.brand,
    backgroundColor: "#FFFDF2",
  },
  info: { flex: 1, paddingRight: 8 },
  nameRow: { flexDirection: "row", alignItems: "center", flexWrap: "wrap", gap: 6 },
  tutorName: { fontSize: 16, fontWeight: "900", color: COLORS.textPrimary },
  ratingBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 8,
  },
  ratingText: { fontSize: 11, fontWeight: "800", color: "#92400E" },
  tutorSubjects: { fontSize: 13, fontWeight: "600", color: COLORS.textSecondary, marginTop: 3 },
  tutorQualification: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  metaRow: { flexDirection: "row", alignItems: "center", gap: 8, marginTop: 8 },
  modeChip: {
    backgroundColor: COLORS.surfaceAlt,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  modeChipText: { fontSize: 10, fontWeight: "900", color: COLORS.textPrimary, letterSpacing: 0.4 },
  distanceChip: { flexDirection: "row", alignItems: "center", gap: 4 },
  distanceText: { fontSize: 12, color: COLORS.greenDark, fontWeight: "800" },
  rightCol: { alignItems: "center", justifyContent: "space-between" },
  matchPill: {
    backgroundColor: COLORS.greenSoft,
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: COLORS.green,
  },
  matchText: { color: COLORS.greenDark, fontWeight: "900", fontSize: 12 },
  checkCircle: {
    width: 26,
    height: 26,
    borderRadius: 9,
    borderWidth: 2,
    borderColor: COLORS.border,
    marginTop: 14,
    justifyContent: "center",
    alignItems: "center",
  },
  footer: {
    padding: 18,
    borderTopWidth: 2,
    borderTopColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  emptyContainer: {
    marginTop: 44,
    alignItems: "center",
    paddingHorizontal: 20,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: "900",
    color: COLORS.textPrimary,
    marginTop: 16,
  },
  emptyText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: "center",
    marginTop: 6,
    lineHeight: 20,
  },
});

export default TutorSuggestionsScreen;
