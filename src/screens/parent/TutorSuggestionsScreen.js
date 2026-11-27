import React, { useState } from "react";
import { View, Text, StyleSheet, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRoute } from "@react-navigation/native";
import { COLORS, SPACE, TYPE } from "../../theme/tokens";
import TutorProfileSheet from "../../components/TutorProfileSheet";
import { DeenTutorCard } from "./BrowseTutorsScreen";
import {
  AmbientGlowBackdrop,
  CleanScreenHeader,
  Button,
  EmptyState,
  StaggerItem,
} from "../../components/ui";
import { hapticSelect } from "../../utils/haptics";

const TutorSuggestionsScreen = ({ navigation }) => {
  const route = useRoute();
  const {
    suggestions = [],
    requestId,
    amountNgn,
    tutoringMode,
    preselectedTutorId,
  } = route.params || {};

  const [selectedTutors, setSelectedTutors] = useState(
    preselectedTutorId ? [preselectedTutorId] : []
  );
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

  const isActiveSelected =
    activeTutor && selectedTutors.includes(activeTutor.id);

  return (
    <SafeAreaView style={styles.container} edges={["top", "bottom"]}>
      <AmbientGlowBackdrop tone="green" height={200} />

      <CleanScreenHeader
        title="Matched Tutors"
        onBack={() => navigation.goBack()}
      />

      <View style={styles.introWrap}>
        <Text style={styles.title}>Top Matches Found</Text>
        <Text style={styles.subtitle}>
          Tap any tutor card to view their full profile, shortlist your favorites, or let Suxess pick the #1 match.
        </Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContainer}
        showsVerticalScrollIndicator={false}
      >
        {suggestions.length > 0 ? (
          suggestions.map((tutor, idx) => {
            const selected = selectedTutors.includes(tutor.id);
            return (
              <StaggerItem key={tutor.id} index={idx}>
                <DeenTutorCard
                  tutor={tutor}
                  isSelected={selected}
                  actionLabel={selected ? "Shortlisted" : "Shortlist"}
                  onPressCard={setActiveTutor}
                  onPressAction={(t) => toggleTutorSelection(t.id)}
                />
              </StaggerItem>
            );
          })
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
                : "Shortlist a Tutor Above"
            }
            variant="green"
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

      <TutorProfileSheet
        visible={!!activeTutor}
        tutor={activeTutor}
        onClose={() => setActiveTutor(null)}
        ctaLabel={
          isActiveSelected ? "Remove from Shortlist" : "Shortlist This Tutor"
        }
        ctaVariant={isActiveSelected ? "secondary" : "green"}
        onPressCta={(t) => {
          toggleTutorSelection(t.id);
          setActiveTutor(null);
        }}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.cream,
  },
  introWrap: {
    paddingHorizontal: SPACE.lg,
    paddingBottom: SPACE.sm,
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
    paddingHorizontal: SPACE.md,
    paddingBottom: SPACE.xl,
  },
  footer: {
    padding: SPACE.md,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
});

export default TutorSuggestionsScreen;
