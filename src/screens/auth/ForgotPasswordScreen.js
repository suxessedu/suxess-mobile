import React, { useState } from "react";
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
import { useToast } from "../../context/ToastContext";
import NeubrutalistButton from "../../components/NeubrutalistButton";
import DuoBadge from "../../components/DuoBadge";
import KeyboardSafeScrollView from "../../components/KeyboardSafeScrollView";

const ForgotPasswordScreen = ({ navigation }) => {
  const { showToast, showAlert } = useToast();
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleRequestOtp = async () => {
    if (!email.trim()) {
      showToast({ title: "Email Required", message: "Enter your account email first.", type: "error" });
      return;
    }
    setIsLoading(true);
    try {
      await api.post("/auth/forgot-password", { email: email.trim() });
      setStep(2);
      showToast({
        title: "Reset Code Sent!",
        message: `Check ${email.trim()} for your 6-digit code.`,
        type: "info",
      });
    } catch (error) {
      showToast({
        title: "Error",
        message: error.response?.data?.message || "Could not send reset code.",
        type: "error",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetPassword = async () => {
    if (!otp.trim() || !newPassword) {
      showToast({ title: "Incomplete", message: "Enter the 6-digit code and new password.", type: "error" });
      return;
    }
    if (newPassword.length < 6) {
      showToast({ title: "Weak Password", message: "Password must be at least 6 characters.", type: "error" });
      return;
    }
    setIsLoading(true);
    try {
      await api.post("/auth/reset-password", {
        email: email.trim(),
        otp: otp.trim(),
        newPassword,
      });
      showAlert({
        type: "success",
        icon: "key",
        title: "Password Updated!",
        message: "Your new password is ready. Sign in to access your account.",
        buttonText: "BACK TO SIGN IN",
        onConfirm: () => navigation.navigate("Login"),
      });
    } catch (error) {
      showToast({
        title: "Reset Failed",
        message: error.response?.data?.message || "Invalid or expired reset code.",
        type: "error",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={["top", "bottom"]}>
      <KeyboardSafeScrollView contentContainerStyle={styles.scrollContainer}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <FontAwesome6 name="arrow-left" size={18} color={COLORS.textPrimary} />
        </TouchableOpacity>

        <DuoBadge icon="key" color="blue" size={62} style={{ marginBottom: 18 }} />

        <Text style={styles.headerTitle}>
          {step === 1 ? "Reset Password" : "Enter 6-Digit Code"}
        </Text>
        <Text style={styles.headerSubtitle}>
          {step === 1
            ? "Enter the email linked to your Suxess account and we'll email you a recovery code."
            : `We sent a code to ${email}. Enter it below with your new password.`}
        </Text>

        {step === 1 ? (
          <View style={styles.form}>
            <Text style={styles.label}>EMAIL ADDRESS</Text>
            <View style={styles.inputWrapper}>
              <FontAwesome6 name="envelope" size={16} color={COLORS.textPlaceholder} style={styles.inputIcon} solid />
              <TextInput
                style={styles.input}
                placeholder="you@example.com"
                placeholderTextColor={COLORS.textPlaceholder}
                keyboardType="email-address"
                autoCapitalize="none"
                value={email}
                onChangeText={setEmail}
                cursorColor={COLORS.brandInk}
              />
            </View>

            <NeubrutalistButton
              title="SEND RESET CODE"
              variant="blue"
              onPress={handleRequestOtp}
              loading={isLoading}
            />
          </View>
        ) : (
          <View style={styles.form}>
            <Text style={styles.label}>6-DIGIT RECOVERY CODE</Text>
            <View style={styles.inputWrapper}>
              <FontAwesome6 name="hashtag" size={16} color={COLORS.textPlaceholder} style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="123456"
                placeholderTextColor={COLORS.textPlaceholder}
                keyboardType="number-pad"
                maxLength={6}
                value={otp}
                onChangeText={setOtp}
                cursorColor={COLORS.brandInk}
              />
            </View>

            <Text style={styles.label}>NEW PASSWORD</Text>
            <View style={styles.inputWrapper}>
              <FontAwesome6 name="lock" size={16} color={COLORS.textPlaceholder} style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="At least 6 characters"
                placeholderTextColor={COLORS.textPlaceholder}
                secureTextEntry={!showPassword}
                value={newPassword}
                onChangeText={setNewPassword}
                cursorColor={COLORS.brandInk}
              />
              <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={{ padding: 8 }}>
                <FontAwesome6
                  name={showPassword ? "eye-slash" : "eye"}
                  size={16}
                  color={COLORS.textSecondary}
                />
              </TouchableOpacity>
            </View>

            <NeubrutalistButton
              title="SAVE NEW PASSWORD"
              onPress={handleResetPassword}
              loading={isLoading}
            />

            <TouchableOpacity style={styles.resendBtn} onPress={handleRequestOtp}>
              <Text style={styles.resendText}>RESEND CODE</Text>
            </TouchableOpacity>
          </View>
        )}
      </KeyboardSafeScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  scrollContainer: { paddingHorizontal: 20, paddingTop: 14, paddingBottom: 40 },
  backButton: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: COLORS.surface,
    borderWidth: 2,
    borderBottomWidth: 4,
    borderColor: COLORS.border,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 22,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: "900",
    color: COLORS.textPrimary,
    marginBottom: 8,
    letterSpacing: -0.4,
  },
  headerSubtitle: {
    fontSize: 15,
    color: COLORS.textSecondary,
    lineHeight: 22,
    marginBottom: 26,
  },
  form: { width: "100%" },
  label: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginBottom: 6,
    fontWeight: "800",
    letterSpacing: 0.6,
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    borderWidth: 2,
    borderBottomWidth: 4,
    borderColor: COLORS.border,
    paddingHorizontal: 14,
    height: 56,
    marginBottom: 16,
  },
  inputIcon: { marginRight: 12 },
  input: {
    flex: 1,
    height: 50,
    fontSize: 16,
    fontWeight: "600",
    color: COLORS.textPrimary,
  },
  resendBtn: { alignItems: "center", marginTop: 18, paddingVertical: 8 },
  resendText: { fontSize: 13, color: COLORS.blueDark, fontWeight: "900", letterSpacing: 0.5 },
});

export default ForgotPasswordScreen;
