import React, { useState, useContext } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Alert,
  ScrollView,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { COLORS } from "../../constants/colors";
import api from "../../services/api";
import { AuthContext } from "../../context/AuthContext";
import { Ionicons } from "@expo/vector-icons";
import NeubrutalistButton from "../../components/NeubrutalistButton";

const VerificationScreen = ({ navigation }) => {
  const { user, refreshUserVerification, markEmailVerified } = useContext(AuthContext);
  const [phoneNumber, setPhoneNumber] = useState("");
  const [nin, setNin] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Optional Email OTP verification banner
  const [emailOtp, setEmailOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [verifyingEmail, setVerifyingEmail] = useState(false);

  const handleSendEmailOtp = async () => {
    setVerifyingEmail(true);
    try {
      await api.post("/auth/send-verification-otp");
      setOtpSent(true);
      Alert.alert("Code Sent", `A 6-digit verification code was sent to ${user?.email}.`);
    } catch (error) {
      Alert.alert("Error", error.response?.data?.message || "Could not send email code.");
    } finally {
      setVerifyingEmail(false);
    }
  };

  const handleConfirmEmailOtp = async () => {
    if (!emailOtp.trim()) return;
    setVerifyingEmail(true);
    try {
      await api.post("/auth/verify-email", { otp: emailOtp.trim() });
      await markEmailVerified();
      Alert.alert("Email Verified", "Your email address has been confirmed.");
    } catch (error) {
      Alert.alert("Invalid Code", error.response?.data?.message || "Verification failed.");
    } finally {
      setVerifyingEmail(false);
    }
  };

  const handleSubmit = async () => {
    if (!phoneNumber.trim() || !nin.trim()) {
      Alert.alert("Error", "Please provide both your phone number and 11-digit NIN.");
      return;
    }
    if (nin.trim().length !== 11) {
      Alert.alert("Invalid NIN", "Your NIN must be exactly 11 digits.");
      return;
    }
    setIsSubmitting(true);
    try {
      const response = await api.post("/users/submit-verification", {
        phoneNumber: phoneNumber.trim(),
        nin: nin.trim(),
      });

      const returnedStatus = response.data?.verificationStatus || "Pending";
      const autoVerified = response.data?.autoVerified;

      if (user.role === "parent") {
        await refreshUserVerification(returnedStatus);
        navigation.replace("VerificationSuccess");
      } else {
        Alert.alert(
          autoVerified ? "Identity Verified!" : "Submission Received",
          response.data?.message ||
            "Your verification details have been submitted. You will be notified once approved.",
          [{ text: "Continue", onPress: () => refreshUserVerification(returnedStatus) }]
        );
      }
    } catch (error) {
      const msg = error.response?.data?.message || "Could not submit your details. Please try again.";
      Alert.alert("Verification Error", msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.iconCircle}>
          <Ionicons name="shield-checkmark" size={44} color={COLORS.brandInk} />
        </View>

        <Text style={styles.title}>Identity Verification</Text>
        <Text style={styles.subtitle}>
          For the safety and trust of our community, all parents and tutors complete a one-time identity check.
        </Text>

        {user && user.isEmailVerified === false && (
          <View style={styles.emailCard}>
            <View style={styles.emailHeaderRow}>
              <Ionicons name="mail-unread-outline" size={18} color={COLORS.brandInk} />
              <Text style={styles.emailCardTitle}>Confirm Your Email ({user.email})</Text>
            </View>
            {otpSent ? (
              <View style={styles.otpRow}>
                <TextInput
                  style={[styles.input, { flex: 1, marginBottom: 0, marginRight: 8 }]}
                  placeholder="6-digit code"
                  placeholderTextColor={COLORS.textPlaceholder}
                  keyboardType="number-pad"
                  maxLength={6}
                  value={emailOtp}
                  onChangeText={setEmailOtp}
                />
                <TouchableOpacity
                  style={styles.smallVerifyBtn}
                  onPress={handleConfirmEmailOtp}
                  disabled={verifyingEmail}
                >
                  <Text style={styles.smallVerifyText}>{verifyingEmail ? "..." : "Verify"}</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <TouchableOpacity onPress={handleSendEmailOtp} disabled={verifyingEmail}>
                <Text style={styles.sendCodeLink}>
                  {verifyingEmail ? "Sending code..." : "Send 6-digit email code →"}
                </Text>
              </TouchableOpacity>
            )}
          </View>
        )}

        <View style={styles.formContainer}>
          <Text style={styles.label}>Phone Number</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g., 08012345678"
            placeholderTextColor={COLORS.textPlaceholder}
            keyboardType="phone-pad"
            value={phoneNumber}
            onChangeText={setPhoneNumber}
            cursorColor={COLORS.brandInk}
            selectionColor="rgba(255, 195, 0, 0.4)"
          />

          <Text style={styles.label}>National Identification Number (NIN)</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter your 11-digit NIN"
            placeholderTextColor={COLORS.textPlaceholder}
            keyboardType="number-pad"
            value={nin}
            onChangeText={setNin}
            maxLength={11}
            cursorColor={COLORS.brandInk}
            selectionColor="rgba(255, 195, 0, 0.4)"
          />

          <NeubrutalistButton
            title="Submit for Verification"
            onPress={handleSubmit}
            loading={isSubmitting}
            style={{ marginTop: 14 }}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  content: {
    padding: 24,
    alignItems: "center",
    flexGrow: 1,
    justifyContent: "center",
  },
  iconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: COLORS.brand,
    borderWidth: 2,
    borderColor: COLORS.borderStrong,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  title: {
    fontSize: 24,
    fontWeight: "800",
    color: COLORS.textPrimary,
    letterSpacing: -0.4,
    textAlign: "center",
  },
  subtitle: {
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: "center",
    marginTop: 8,
    marginBottom: 24,
    lineHeight: 20,
    paddingHorizontal: 10,
  },
  emailCard: {
    width: "100%",
    backgroundColor: COLORS.primaryLight,
    borderWidth: 1.5,
    borderColor: COLORS.brand,
    borderRadius: 14,
    padding: 14,
    marginBottom: 20,
  },
  emailHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  emailCardTitle: {
    fontSize: 13,
    fontWeight: "700",
    color: COLORS.brandInk,
    marginLeft: 6,
    flex: 1,
  },
  sendCodeLink: {
    fontSize: 13,
    fontWeight: "700",
    color: COLORS.textPrimary,
    textDecorationLine: "underline",
  },
  otpRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  smallVerifyBtn: {
    backgroundColor: COLORS.brand,
    borderWidth: 1.5,
    borderColor: COLORS.borderStrong,
    borderRadius: 12,
    height: 50,
    paddingHorizontal: 18,
    justifyContent: "center",
    alignItems: "center",
  },
  smallVerifyText: {
    fontWeight: "700",
    color: COLORS.brandInk,
    fontSize: 14,
  },
  formContainer: {
    width: "100%",
  },
  label: {
    fontSize: 13,
    fontWeight: "600",
    color: COLORS.textPrimary,
    marginBottom: 6,
    marginLeft: 2,
  },
  input: {
    backgroundColor: COLORS.surface,
    paddingHorizontal: 16,
    height: 52,
    borderRadius: 12,
    fontSize: 16,
    color: COLORS.textPrimary,
    marginBottom: 16,
    borderWidth: 1.5,
    borderColor: COLORS.border,
  },
});

export default VerificationScreen;
