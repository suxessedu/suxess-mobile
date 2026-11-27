import React, { useContext } from "react";
import { View, Text, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { COLORS } from "../../constants/colors";
import { AuthContext } from "../../context/AuthContext";
import DuoBadge from "../../components/DuoBadge";
import NeubrutalistButton from "../../components/NeubrutalistButton";

const VerificationSuccessScreen = () => {
  const { user, refreshUserVerification } = useContext(AuthContext);

  return (
    <SafeAreaView style={styles.container} edges={["top", "bottom"]}>
      <View style={styles.content}>
        <DuoBadge icon="trophy" color="green" size={88} style={{ marginBottom: 24 }} />
        <Text style={styles.title}>You're All Set!</Text>
        <Text style={styles.subtitle}>
          Your safety details are saved. Jump into your Suxess dashboard and find the ideal tutor match!
        </Text>
      </View>

      <View style={styles.footer}>
        <NeubrutalistButton
          title="ENTER DASHBOARD"
          variant="success"
          onPress={() => refreshUserVerification(user?.verificationStatus || "Pending")}
        />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
    paddingHorizontal: 22,
    justifyContent: "space-between",
  },
  content: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  title: {
    fontSize: 30,
    fontWeight: "900",
    color: COLORS.textPrimary,
    textAlign: "center",
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 16,
    color: COLORS.textSecondary,
    textAlign: "center",
    marginTop: 12,
    lineHeight: 24,
  },
  footer: {
    paddingBottom: 22,
  },
});

export default VerificationSuccessScreen;
