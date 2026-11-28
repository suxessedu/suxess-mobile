import React, { useContext, useState } from "react";
import { View, Text, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { COLORS, SPACE, TYPE } from "../../theme/tokens";
import { AuthContext } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import {
  AmbientGlowBackdrop,
  Avatar,
  Button,
  Card,
  DecoCard,
  Chip,
  StepPath,
  StaggerItem,
} from "../../components/ui";
import SuxessIllustration from "../../components/icons/SuxessIllustration";

const PendingVerificationScreen = () => {
  const { user, syncCurrentUser, logout } = useContext(AuthContext);
  const { showToast } = useToast();
  const [checking, setChecking] = useState(false);

  const handleCheckStatus = async () => {
    setChecking(true);
    try {
      const fresh = await syncCurrentUser();
      if (fresh?.verificationStatus === "Verified") {
        showToast({
          title: "Approved!",
          message: "Your identity is verified. Complete your tutor profile next!",
          type: "success",
        });
      } else {
        showToast({
          title: "Still In Review",
          message: "Our admin team is reviewing your NIN—check back shortly.",
          type: "info",
        });
      }
    } finally {
      setChecking(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={["top", "bottom"]}>
      <AmbientGlowBackdrop tone="yellow" height={210} />

      <View style={styles.content}>
        <StaggerItem index={0}>
          <DecoCard tone="yellow" style={styles.heroCard}>
            <View style={styles.illustrationSlot}>
              {user?.avatarUrl ? (
                <Avatar name={user?.fullName} uri={user.avatarUrl} size={84} />
              ) : (
                <SuxessIllustration variant="verification" size={120} />
              )}
            </View>
            <Chip
              label="Safety Review in Progress"
              icon="clock"
              tone="white"
              size="sm"
              style={{ alignSelf: "flex-start", marginBottom: SPACE.xs }}
            />
            <Text style={styles.title}>Account Under Review</Text>
            <Text style={styles.subtitle}>
              Our safety team is verifying your NIN credentials. Tap Refresh Status anytime or wait for our push notification!
            </Text>
          </DecoCard>
        </StaggerItem>

        <StaggerItem index={1}>
          <StepPath
            title="Verification Progress"
            style={{ marginBottom: SPACE.md }}
            steps={[
              { label: "Photo & Info", icon: "check", state: "done" },
              { label: "NIN Review", icon: "shield", state: "active" },
              { label: "Tutor Setup", icon: "tutor", state: "locked" },
            ]}
          />

          <Card>
            <Text style={styles.tipTitle}>What happens next?</Text>
            <Text style={styles.tipBody}>
              Once approved, you will finish your subject & bank payout setup and start receiving nearby or online student requests.
            </Text>
          </Card>
        </StaggerItem>
      </View>

      <StaggerItem index={2} style={styles.footer}>
        <Button
          title="Check Approval Status"
          variant="green"
          loading={checking}
          onPress={handleCheckStatus}
        />
        <Button
          title="Sign Out for Now"
          variant="ghost"
          size="sm"
          onPress={logout}
          style={{ marginTop: 8 }}
        />
      </StaggerItem>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.white,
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
