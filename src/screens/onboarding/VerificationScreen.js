import React, { useState, useContext } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { FontAwesome6 } from "@expo/vector-icons";
import { COLORS } from "../../constants/colors";
import api from "../../services/api";
import { AuthContext } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import NeubrutalistButton from "../../components/NeubrutalistButton";
import DuoBadge from "../../components/DuoBadge";
import KeyboardSafeScrollView from "../../components/KeyboardSafeScrollView";

const VerificationScreen = ({ navigation }) => {
  const { user, refreshUserVerification, markEmailVerified } = useContext(AuthContext);
  const { showToast, showAlert } = useToast();

  const [phoneNumber, setPhoneNumber] = useState("");
  const [nin, setNin] = useState("");
  const [focusedField, setFocusedField] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [emailOtp, setEmailOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [verifyingEmail, setVerifyingEmail] = useState(false);

  const handleSendEmailOtp = async () => {
    setVerifyingEmail(true);
    try {
      await api.post("/auth/send-verification-otp");
      setOtpSent(true);
      showToast({
        title: "Code Sent!",
        message: `Check ${user?.email} for your 6-digit code.`,
        type: "info",
      });
    } catch (error) {
      showToast({
        title: "Could Not Send",
        message: error.response?.data?.message || "Please try again shortly.",
        type: "error",
      });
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
      showToast({ title: "Email Verified!", message: "Your email is confirmed.", type: "success" });
    } catch (error) {
      showToast({
        title: "Invalid Code",
        message: error.response?.data?.message || "Please check the 6-digit code.",
        type: "error",
      });
    } finally {
      setVerifyingEmail(false);
    }
  };

  const handleSubmit = async () => {
    if (!phoneNumber.trim() || !nin.trim()) {
      showToast({
        title: "Missing Info",
        message: "Enter both your phone number and 11-digit NIN.",
        type: "error",
      });
      return;
    }
    if (nin.trim().length !== 11) {
      showToast({
        title: "Check Your NIN",
        message: "Your NIN must be exactly 11 digits.",
        type: "error",
      });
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
        showAlert({
          type: autoVerified ? "success" : "celebrate",
          icon: "shield-halved",
          title: autoVerified ? "Identity Verified!" : "Verification Submitted!",
          message:
            response.data?.message ||
            "Our safety team is reviewing your details. We'll unlock your tutor dashboard once approved!",
          buttonText: "CONTINUE",
          onConfirm: () => refreshUserVerification(returnedStatus),
        });
      }
    } catch (error) {
      showToast({
        title: "Submission Error",
        message: error.response?.data?.message || "Could not submit your details.",
        type: "error",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={["top", "bottom"]}>
      <KeyboardSafeScrollView contentContainerStyle={styles.content}>
        <DuoBadge icon="shield-halved" color="green" size={74} style={{ marginBottom: 18 }} />

        <Text style={styles.title}>Safety Check</Text>
        <Text style={styles.subtitle}>
          Every parent and tutor completes a quick 1-minute identity check to keep Suxess 100% trusted.
        </Text>

        {user && user.isEmailVerified === false && (
          <View style={styles.emailCard}>
            <View style={styles.emailHeaderRow}>
              <DuoBadge icon="envelope-open-text" color="gold" size={34} />
              <Text style={styles.emailCardTitle}>Confirm Email ({user.email})</Text>
            </View>
            {otpSent ? (
              <View style={styles.otpRow}>
                <TextInput
                  style={[styles.otpInput, { flex: 1, marginRight: 8 }]}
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
                  <Text style={styles.smallVerifyText}>{verifyingEmail ? "..." : "VERIFY"}</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <TouchableOpacity onPress={handleSendEmailOtp} disabled={verifyingEmail}>
                <Text style={styles.sendCodeLink}>
                  {verifyingEmail ? "Sending code..." : "SEND 6-DIGIT CODE →"}
                </Text>
              </TouchableOpacity>
            )}
          </View>
        )}

        <View style={styles.formContainer}>
          <Text style={styles.label}>PHONE NUMBER</Text>
          <View
            style={[
              styles.inputWrapper,
              focusedField === "phone" && styles.inputWrapperFocused,
            ]}
          >
            <FontAwesome6 name="phone" size={15} color={COLORS.textPlaceholder} style={{ marginRight: 12 }} />
            <TextInput
              style={styles.input}
              placeholder="e.g. 08012345678"
              placeholderTextColor={COLORS.textPlaceholder}
              keyboardType="phone-pad"
              value={phoneNumber}
              onChangeText={setPhoneNumber}
              onFocus={() => setFocusedField("phone")}
              onBlur={() => setFocusedField(null)}
              cursorColor={COLORS.brandInk}
            />
          </View>

          <Text style={styles.label}>11-DIGIT NIN (ENCRYPTED)</Text>
          <View
            style={[
              styles.inputWrapper,
              focusedField === "nin" && styles.inputWrapperFocused,
            ]}
          >
            <FontAwesome6 name="id-card" size={16} color={COLORS.textPlaceholder} style={{ marginRight: 12 }} />
            <TextInput
              style={styles.input}
              placeholder="Enter your 11-digit NIN"
              placeholderTextColor={COLORS.textPlaceholder}
              keyboardType="number-pad"
              value={nin}
              onChangeText={setNin}
              maxLength={11}
              onFocus={() => setFocusedField("nin")}
              onBlur={() => setFocusedField(null)}
              cursorColor={COLORS.brandInk}
            />
          </View>

          <NeubrutalistButton
            title="VERIFY IDENTITY"
            variant="success"
            onPress={handleSubmit}
            loading={isSubmitting}
            style={{ marginTop: 10 }}
          />
        </View>
      </KeyboardSafeScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  content: {
    padding: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    fontSize: 28,
    fontWeight: "900",
    color: COLORS.textPrimary,
    letterSpacing: -0.5,
    textAlign: "center",
  },
  subtitle: {
    fontSize: 15,
    color: COLORS.textSecondary,
    textAlign: "center",
    marginTop: 8,
    marginBottom: 24,
    lineHeight: 22,
  },
  emailCard: {
    width: "100%",
    backgroundColor: COLORS.surface,
    borderWidth: 2,
    borderBottomWidth: 4,
    borderColor: COLORS.brand,
    borderRadius: 18,
    padding: 14,
    marginBottom: 20,
  },
  emailHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 10,
  },
  emailCardTitle: {
    fontSize: 13,
    fontWeight: "800",
    color: COLORS.textPrimary,
    flex: 1,
  },
  sendCodeLink: {
    fontSize: 13,
    fontWeight: "900",
    color: COLORS.brandDark,
    letterSpacing: 0.4,
  },
  otpRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  otpInput: {
    backgroundColor: COLORS.bg,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: COLORS.border,
    height: 48,
    paddingHorizontal: 14,
    fontSize: 16,
    fontWeight: "700",
    color: COLORS.textPrimary,
  },
  smallVerifyBtn: {
    backgroundColor: COLORS.brand,
    borderBottomWidth: 3,
    borderBottomColor: COLORS.brandDark,
    borderRadius: 12,
    height: 48,
    paddingHorizontal: 16,
    justifyContent: "center",
    alignItems: "center",
  },
  smallVerifyText: {
    fontWeight: "900",
    color: COLORS.brandInk,
    fontSize: 13,
  },
  formContainer: { width: "100%" },
  label: {
    fontSize: 12,
    fontWeight: "800",
    color: COLORS.textSecondary,
    marginBottom: 6,
    marginLeft: 2,
    letterSpacing: 0.6,
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.surface,
    paddingHorizontal: 16,
    height: 56,
    borderRadius: 16,
    marginBottom: 16,
    borderWidth: 2,
    borderBottomWidth: 4,
    borderColor: COLORS.border,
  },
  inputWrapperFocused: {
    borderColor: COLORS.green,
  },
  input: {
    flex: 1,
    fontSize: 16,
    fontWeight: "600",
    color: COLORS.textPrimary,
  },
});

export default VerificationScreen;
