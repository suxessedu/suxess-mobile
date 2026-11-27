import React, { useContext } from "react";
import { View, Text, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { COLORS, SPACE, TYPE } from "../../theme/tokens";
import { AuthContext } from "../../context/AuthContext";
import {
  Button,
  Card,
  DecoCard,
  Chip,
  StepPath,
  StaggerItem,
} from "../../components/ui";
import SuxessIllustration from "../../components/icons/SuxessIllustration";

const PendingVerificationScreen = () => {
  const { logout } = useContext(AuthContext);

  return (
    <SafeAreaView style={styles.container} edges={["top", "bottom"]}>
      <View style={styles.content}>
        <StaggerItem index={0}>
          <DecoCard tone="yellow" style={styles.heroCard}>
            <View style={styles.illustrationSlot}>
              <SuxessIllustration variant="verification" size={136} />
            </View>
            <Chip
              label="Safety Review in Progress"
              icon="clock"
              tone="yellow"
              size="sm"
              style={{ alignSelf: "flex-start", marginBottom: SPACE.xs }}
            />
            <Text style={styles.title}>Account Under Review</Text>
            <Text style={styles.subtitle}>
              Our safety team is verifying your NIN credentials. We will send a push notification the moment your tutor badge unlocks!
            </Text>
          </DecoCard>
        </StaggerItem>

        <StaggerItem index={1}>
          <StepPath
            title="Verification Progress"
            style={{ marginBottom: SPACE.md }}
            steps={[
              { label: "Registered", icon: "check", state: "done" },
              { label: "NIN Review", icon: "shield", state: "active" },
              { label: "Live Match", icon: "tutor", state: "locked" },
            ]}
          />

          <Card>
            <Text style={styles.tipTitle}>What happens next?</Text>
            <Text style={styles.tipBody}>
              Once approved, you will complete your subject & bank payout setup and start receiving nearby or online student requests.
            </Text>
          </Card>
        </StaggerItem>
      </View>

      <StaggerItem index={2} style={styles.footer}>
        <Button
          title="Sign Out for Now"
          variant="secondary"
          onPress={logout}
        />
      </StaggerItem>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.cream,
    justifyContent: "space-between",
    paddingHorizontal: SPACE.lg,
    paddingTop: SPACE.md,
    paddingBottom: SPACE.lg,
  },
  content: {
    flex: 1,
    justifyContent: "center",
  },
  heroCard: {
    marginBottom: SPACE.md,
  },
  illustrationSlot: {
    alignItems: "center",
    marginBottom: SPACE.xs,
  },
  title: {
    ...TYPE.h1,
    marginBottom: 6,
  },
  subtitle: {
    ...TYPE.body,
  },
  tipTitle: {
    ...TYPE.h3,
    marginBottom: 4,
  },
  tipBody: {
    ...TYPE.body,
    fontSize: 14,
  },
  footer: {
    paddingTop: SPACE.sm,
  },
});

export default PendingVerificationScreen;
