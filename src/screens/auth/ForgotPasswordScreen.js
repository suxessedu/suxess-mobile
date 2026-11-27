import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { COLORS } from "../../constants/colors";
import { Ionicons } from "@expo/vector-icons";
import api from "../../services/api";
import NeubrutalistButton from "../../components/NeubrutalistButton";

const ForgotPasswordScreen = ({ navigation }) => {
  const [step, setStep] = useState(1); // 1 = request OTP, 2 = reset password
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleRequestOtp = async () => {
    if (!email.trim()) {
      Alert.alert("Required", "Please enter your account email address.");
      return;
    }
    setIsLoading(true);
    try {
      await api.post("/auth/forgot-password", { email: email.trim() });
      setStep(2);
    } catch (error) {
      const msg = error.response?.data?.message || "Could not send reset code. Please try again.";
      Alert.alert("Error", msg);
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetPassword = async () => {
    if (!otp.trim() || !newPassword) {
      Alert.alert("Required", "Please enter the 6-digit code and your new password.");
      return;
    }
    if (newPassword.length < 6) {
      Alert.alert("Weak Password", "Password must be at least 6 characters long.");
      return;
    }
    setIsLoading(true);
    try {
      await api.post("/auth/reset-password", {
        email: email.trim(),
        otp: otp.trim(),
        newPassword,
      });
      Alert.alert(
        "Password Updated",
        "Your password has been reset. You can now sign in with your new password.",
        [{ text: "Sign In", onPress: () => navigation.navigate("Login") }]
      );
    } catch (error) {
      const msg = error.response?.data?.message || "Invalid or expired reset code.";
      Alert.alert("Reset Failed", msg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContainer} keyboardShouldPersistTaps="handled">
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={22} color={COLORS.textPrimary} />
        </TouchableOpacity>

        <View style={styles.iconCircle}>
          <Ionicons name="key-outline" size={34} color={COLORS.brandInk} />
        </View>

        <Text style={styles.headerTitle}>
          {step === 1 ? "Reset Password" : "Enter Reset Code"}
        </Text>
        <Text style={styles.headerSubtitle}>
          {step === 1
            ? "Enter the email linked to your Suxess account and we'll send a 6-digit reset code."
            : `We sent a 6-digit code to ${email}. Enter it below with your new password.`}
        </Text>

        {step === 1 ? (
          <View style={styles.form}>
            <Text style={styles.label}>Email Address</Text>
            <View style={styles.inputWrapper}>
              <Ionicons name="mail-outline" size={18} color={COLORS.textSecondary} style={styles.inputIcon} />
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
              title="Send Reset Code"
              onPress={handleRequestOtp}
              loading={isLoading}
              style={{ marginTop: 12 }}
            />
          </View>
        ) : (
          <View style={styles.form}>
            <Text style={styles.label}>6-Digit Reset Code</Text>
            <View style={styles.inputWrapper}>
              <Ionicons name="keypad-outline" size={18} color={COLORS.textSecondary} style={styles.inputIcon} />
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

            <Text style={styles.label}>New Password</Text>
            <View style={styles.inputWrapper}>
              <Ionicons name="lock-closed-outline" size={18} color={COLORS.textSecondary} style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="At least 6 characters"
                placeholderTextColor={COLORS.textPlaceholder}
                secureTextEntry={!showPassword}
                value={newPassword}
                onChangeText={setNewPassword}
                cursorColor={COLORS.brandInk}
              />
              <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={{ padding: 6 }}>
                <Ionicons
                  name={showPassword ? "eye-off-outline" : "eye-outline"}
                  size={20}
                  color={COLORS.textSecondary}
                />
              </TouchableOpacity>
            </View>

            <NeubrutalistButton
              title="Update Password"
              onPress={handleResetPassword}
              loading={isLoading}
              style={{ marginTop: 12 }}
            />

            <TouchableOpacity style={styles.resendBtn} onPress={handleRequestOtp}>
              <Text style={styles.resendText}>Didn't get the email? Send code again</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  scrollContainer: { flexGrow: 1, paddingHorizontal: 20, paddingTop: 16, paddingBottom: 40 },
  backButton: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: COLORS.surfaceAlt,
    borderWidth: 1,
    borderColor: COLORS.border,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 24,
  },
  iconCircle: {
    width: 68,
    height: 68,
    borderRadius: 20,
    backgroundColor: COLORS.brand,
    borderWidth: 2,
    borderColor: COLORS.borderStrong,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 18,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: "800",
    color: COLORS.textPrimary,
    marginBottom: 8,
    letterSpacing: -0.4,
  },
  headerSubtitle: {
    fontSize: 15,
    color: COLORS.textSecondary,
    lineHeight: 22,
    marginBottom: 28,
  },
  form: { width: "100%" },
  label: {
    fontSize: 13,
    color: COLORS.textPrimary,
    marginBottom: 6,
    fontWeight: "600",
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    paddingHorizontal: 14,
    height: 52,
    marginBottom: 16,
  },
  inputIcon: { marginRight: 10 },
  input: {
    flex: 1,
    height: 48,
    fontSize: 16,
    color: COLORS.textPrimary,
  },
  resendBtn: { alignItems: "center", marginTop: 18, paddingVertical: 8 },
  resendText: { fontSize: 14, color: COLORS.textSecondary, fontWeight: "600" },
});

export default ForgotPasswordScreen;
