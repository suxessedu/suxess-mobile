import React, { useContext } from "react";
import { View, Text, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { COLORS, SPACE, TYPE } from "../../theme/tokens";
import { AuthContext } from "../../context/AuthContext";
import {
  Button,
  DecoCard,
  CelebrationOverlay,
  StepPath,
  StaggerItem,
} from "../../components/ui";

const VerificationSuccessScreen = () => {
  const { user, refreshUserVerification } = useContext(AuthContext);

  return (
    <SafeAreaView style={styles.container} edges={["top", "bottom"]}>
      <View style={styles.content}>
        <StaggerItem index={0}>
          <DecoCard tone="green" style={styles.heroCard}>
            <View style={styles.celebrationWrap}>
              <CelebrationOverlay size={88} />
            </View>
            <Text style={styles.overline}>SAFETY DETAILS SAVED</Text>
            <Text style={styles.title}>You're Ready to Go!</Text>
            <Text style={styles.subtitle}>
              Your identity details are locked in. Head into your Suxess dashboard and match with top-rated tutors!
            </Text>
          </DecoCard>
        </StaggerItem>

        <StaggerItem index={1}>
          <StepPath
            steps={[
              { label: "Account", icon: "check", state: "done" },
              { label: "NIN Submitted", icon: "check", state: "done" },
              { label: "Dashboard", icon: "home", state: "active" },
            ]}
          />
        </StaggerItem>
      </View>

      <StaggerItem index={2} style={styles.footer}>
        <Button
          title="Enter Dashboard"
          variant="green"
          onPress={() =>
            refreshUserVerification(user?.verificationStatus || "Pending")
          }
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
  celebrationWrap: {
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

export default VerificationSuccessScreen;
