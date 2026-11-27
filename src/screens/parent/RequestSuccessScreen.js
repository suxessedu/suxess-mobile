import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { COLORS, SPACE, TYPE } from "../../theme/tokens";
import {
  Button,
  DecoCard,
  CelebrationOverlay,
  StepPath,
  StaggerItem,
} from "../../components/ui";

const RequestSuccessScreen = ({ navigation }) => {
  return (
    <SafeAreaView style={styles.container} edges={["top", "bottom"]}>
      <View style={styles.content}>
        <StaggerItem index={0}>
          <DecoCard tone="yellow" style={styles.heroCard}>
            <View style={styles.celebrationSlot}>
              <CelebrationOverlay size={92} />
            </View>
            <Text style={styles.overline}>REQUEST SUBMITTED</Text>
            <Text style={styles.title}>Tutor Match in Motion!</Text>
            <Text style={styles.subtitle}>
              We are locking in your verified tutor match right now. You will receive an instant notification the moment your tutor confirms!
            </Text>
          </DecoCard>
        </StaggerItem>

        <StaggerItem index={1}>
          <StepPath
            steps={[
              { label: "Submitted", icon: "check", state: "done" },
              { label: "Matching", icon: "tutor", state: "active" },
              { label: "Lessons", icon: "calendar", state: "locked" },
            ]}
          />
        </StaggerItem>
      </View>

      <StaggerItem index={2} style={styles.footer}>
        <Button
          title="Back to Home"
          onPress={() => navigation.popToTop()}
        />
      </StaggerItem>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.cream,
    paddingHorizontal: SPACE.lg,
    paddingVertical: SPACE.lg,
    justifyContent: "space-between",
  },
  content: {
    flex: 1,
    justifyContent: "center",
  },
  heroCard: {
    marginBottom: SPACE.md,
  },
  celebrationSlot: {
    alignItems: "center",
    marginBottom: SPACE.sm,
  },
  overline: {
    ...TYPE.overline,
    marginBottom: 4,
  },
  title: {
    ...TYPE.h1,
    marginBottom: 6,
  },
  subtitle: {
    ...TYPE.body,
  },
  footer: {
    paddingTop: SPACE.sm,
  },
});

export default RequestSuccessScreen;
