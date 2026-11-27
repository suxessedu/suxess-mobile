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
import { COLORS } from "../../constants/colors";
import { Ionicons } from "@expo/vector-icons";
import NeubrutalistButton from "../../components/NeubrutalistButton";

const TutorAvatar = ({ tutor }) => (
  <View style={styles.avatar}>
    <Text style={styles.avatarText}>{(tutor?.name || "T").charAt(0).toUpperCase()}</Text>
  </View>
);

const TutorSuggestionCard = ({ tutor, onSelect, isSelected }) => (
  <TouchableOpacity
    style={[styles.card, isSelected && styles.cardSelected]}
    onPress={onSelect}
    activeOpacity={0.85}
  >
    <TutorAvatar tutor={tutor} />
    <View style={styles.info}>
      <View style={styles.nameRow}>
        <Text style={styles.tutorName}>{tutor.name}</Text>
        {tutor.averageRating > 0 && (
          <View style={styles.ratingBadge}>
            <Ionicons name="star" size={12} color="#B45309" />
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
              ? "Online"
              : tutor.tutoringMode === "physical"
              ? "In-Person"
              : "Online & Home"}
          </Text>
        </View>
        {tutor.distanceKm != null && (
          <View style={styles.distanceChip}>
            <Ionicons name="location-outline" size={12} color={COLORS.textSecondary} />
            <Text style={styles.distanceText}>{tutor.distanceKm} km away</Text>
          </View>
        )}
      </View>
    </View>
    <View style={styles.rightCol}>
      <View style={styles.matchPill}>
        <Text style={styles.matchText}>{tutor.matchScore}%</Text>
      </View>
      <Ionicons
        name={isSelected ? "checkmark-circle" : "ellipse-outline"}
        size={22}
        color={isSelected ? COLORS.brandInk : COLORS.border}
        style={{ marginTop: 10 }}
      />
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
        <Text style={styles.title}>Top Tutor Matches</Text>
        <Text style={styles.subtitle}>
          Shortlist your preferred verified tutors below, or let Suxess assign the best match for you.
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
            <Ionicons name="people-outline" size={48} color={COLORS.textSecondary} />
            <Text style={styles.emptyTitle}>Custom Matching in Progress</Text>
            <Text style={styles.emptyText}>
              No instant match appeared yet—tap below and our academic team will hand-pick a verified tutor for your child.
            </Text>
          </View>
        )}
      </ScrollView>

      <View style={styles.footer}>
        {suggestions.length > 0 && (
          <NeubrutalistButton
            title={
              selectedTutors.length > 0
                ? `Continue with ${selectedTutors.length} Tutor${selectedTutors.length > 1 ? "s" : ""}`
                : "Select Tutors Above"
            }
            onPress={() => proceedToPayment(false)}
            disabled={selectedTutors.length === 0}
          />
        )}
        <TouchableOpacity
          style={styles.secondaryButton}
          onPress={() => proceedToPayment(true)}
        >
          <Text style={styles.secondaryButtonText}>Let Suxess Decide for Me →</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  header: {
    padding: 20,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  title: { fontSize: 24, fontWeight: "800", color: COLORS.textPrimary, letterSpacing: -0.4 },
  subtitle: { fontSize: 14, color: COLORS.textSecondary, marginTop: 6, lineHeight: 20 },
  scrollContainer: { padding: 16 },
  card: {
    flexDirection: "row",
    alignItems: "flex-start",
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 15,
    marginBottom: 12,
    borderWidth: 1.5,
    borderColor: COLORS.border,
  },
  cardSelected: {
    borderColor: COLORS.borderStrong,
    backgroundColor: "#FFFEFA",
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 14,
    marginRight: 12,
    backgroundColor: COLORS.brand,
    borderWidth: 1.5,
    borderColor: COLORS.borderStrong,
    justifyContent: "center",
    alignItems: "center",
  },
  avatarText: { fontSize: 20, fontWeight: "800", color: COLORS.brandInk },
  info: { flex: 1, paddingRight: 8 },
  nameRow: { flexDirection: "row", alignItems: "center", flexWrap: "wrap", gap: 6 },
  tutorName: { fontSize: 16, fontWeight: "700", color: COLORS.textPrimary },
  ratingBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  ratingText: { fontSize: 11, fontWeight: "700", color: "#92400E" },
  tutorSubjects: { fontSize: 13, color: COLORS.textSecondary, marginTop: 3 },
  tutorQualification: {
    fontSize: 12,
    color: COLORS.textSecondary,
    fontStyle: "italic",
    marginTop: 2,
  },
  metaRow: { flexDirection: "row", alignItems: "center", gap: 8, marginTop: 8 },
  modeChip: {
    backgroundColor: COLORS.surfaceAlt,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  modeChipText: { fontSize: 11, fontWeight: "600", color: COLORS.textPrimary },
  distanceChip: { flexDirection: "row", alignItems: "center", gap: 3 },
  distanceText: { fontSize: 12, color: COLORS.textSecondary, fontWeight: "600" },
  rightCol: { alignItems: "center" },
  matchPill: {
    backgroundColor: COLORS.primaryLight,
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.brand,
  },
  matchText: { color: COLORS.brandInk, fontWeight: "800", fontSize: 12 },
  footer: {
    padding: 18,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  secondaryButton: { paddingTop: 14, paddingBottom: 4, alignItems: "center" },
  secondaryButtonText: {
    color: COLORS.textPrimary,
    fontSize: 15,
    fontWeight: "700",
  },
  emptyContainer: {
    marginTop: 48,
    alignItems: "center",
    paddingHorizontal: 20,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: COLORS.textPrimary,
    marginTop: 12,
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
