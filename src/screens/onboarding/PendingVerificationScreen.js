import React, { useContext, useEffect, useRef } from "react";
import { View, Text, StyleSheet, Animated } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { FontAwesome6 } from "@expo/vector-icons";
import { COLORS } from "../../constants/colors";
import { AuthContext } from "../../context/AuthContext";
import DuoBadge from "../../components/DuoBadge";
import NeubrutalistButton from "../../components/NeubrutalistButton";

const StepRow = ({ done, active, title, desc }) => (
  <View style={styles.stepRow}>
    <View
      style={[
        styles.stepCircle,
        done && { backgroundColor: COLORS.green, borderColor: COLORS.greenDark },
        active && { backgroundColor: COLORS.brand, borderColor: COLORS.brandDark },
      ]}
    >
      <FontAwesome6
        name={done ? "check" : active ? "hourglass-half" : "lock"}
        size={13}
        color={done ? "#FFFFFF" : active ? COLORS.brandInk : COLORS.textPlaceholder}
      />
    </View>
    <View style={{ flex: 1 }}>
      <Text style={[styles.stepTitle, !done && !active && { color: COLORS.textPlaceholder }]}>
        {title}
      </Text>
      <Text style={styles.stepDesc}>{desc}</Text>
    </View>
  </View>
);

const PendingVerificationScreen = () => {
  const { logout } = useContext(AuthContext);
  const pulseAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: -7,
          duration: 1400,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 0,
          duration: 1400,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  return (
    <SafeAreaView style={styles.container} edges={["top", "bottom"]}>
      <View style={styles.content}>
        <Animated.View style={{ transform: [{ translateY: pulseAnim }], marginBottom: 22 }}>
          <DuoBadge icon="hourglass-half" color="gold" size={88} />
        </Animated.View>

        <View style={styles.statusPill}>
          <Text style={styles.statusPillText}>SAFETY REVIEW IN PROGRESS</Text>
        </View>

        <Text style={styles.title}>Quest Nearly Unlocked!</Text>
        <Text style={styles.subtitle}>
          Our academic safety team is verifying your NIN details. You'll get a push alert as soon as your tutor badge is live!
        </Text>

        {/* Duolingo-style Quest Tracker Card */}
        <View style={styles.questCardOuter}>
          <View style={styles.questCardLip} />
          <View style={styles.questCardFace}>
            <StepRow
              done
              title="1. Tutor Account Created"
              desc="Email & profile credentials registered"
            />
            <View style={styles.stepConnector} />
            <StepRow
              active
              title="2. Identity & NIN Check"
              desc="Being reviewed by Suxess operations"
            />
            <View style={styles.stepConnector} />
            <StepRow
              title="3. Accept Student Matches"
              desc="Unlocks immediately after approval"
            />
          </View>
        </View>
      </View>

      <View style={styles.footer}>
        <NeubrutalistButton
          title="SIGN OUT FOR NOW"
          variant="secondary"
          onPress={logout}
        />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
    justifyContent: "space-between",
    paddingHorizontal: 22,
  },
  content: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  statusPill: {
    backgroundColor: COLORS.primaryLight,
    borderWidth: 1.5,
    borderColor: COLORS.brand,
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 5,
    marginBottom: 12,
  },
  statusPillText: {
    fontSize: 11,
    fontWeight: "900",
    color: "#92400E",
    letterSpacing: 0.7,
  },
  title: {
    fontSize: 28,
    fontWeight: "900",
    color: COLORS.textPrimary,
    textAlign: "center",
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 15,
    color: COLORS.textSecondary,
    textAlign: "center",
    marginTop: 8,
    marginBottom: 26,
    lineHeight: 22,
  },
  questCardOuter: {
    width: "100%",
    position: "relative",
    paddingBottom: 5,
  },
  questCardLip: {
    position: "absolute",
    left: 0,
    right: 0,
    top: 5,
    bottom: 0,
    borderRadius: 22,
    backgroundColor: COLORS.cardLip,
  },
  questCardFace: {
    backgroundColor: COLORS.surface,
    borderRadius: 22,
    borderWidth: 2,
    borderColor: COLORS.border,
    padding: 18,
  },
  stepRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  stepCircle: {
    width: 34,
    height: 34,
    borderRadius: 12,
    backgroundColor: COLORS.surfaceAlt,
    borderWidth: 2,
    borderBottomWidth: 3,
    borderColor: COLORS.border,
    justifyContent: "center",
    alignItems: "center",
  },
  stepConnector: {
    width: 3,
    height: 16,
    backgroundColor: COLORS.border,
    marginLeft: 15.5,
    marginVertical: 4,
    borderRadius: 2,
  },
  stepTitle: {
    fontSize: 15,
    fontWeight: "800",
    color: COLORS.textPrimary,
  },
  stepDesc: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 1,
  },
  footer: {
    paddingBottom: 20,
  },
});

export default PendingVerificationScreen;
