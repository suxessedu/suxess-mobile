import React, { useState } from "react";
import { View, Text, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { COLORS, SPACE, TYPE } from "../../theme/tokens";
import api from "../../services/api";
import { useToast } from "../../context/ToastContext";
import {
  Button,
  Card,
  DecoCard,
  Input,
  StepPath,
  StaggerItem,
} from "../../components/ui";
import SuxessIcon from "../../components/icons/SuxessIcon";
import KeyboardSafeScrollView from "../../components/KeyboardSafeScrollView";

const ForgotPasswordScreen = ({ navigation }) => {
  const { showToast, showAlert } = useToast();
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleRequestOtp = async () => {
    if (!email.trim()) {
      showToast({
        title: "Email Required",
        message: "Enter your account email first.",
        type: "error",
      });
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
      showToast({
        title: "Incomplete",
        message: "Enter the 6-digit code and new password.",
        type: "error",
      });
      return;
    }
    if (newPassword.length < 6) {
      showToast({
        title: "Weak Password",
        message: "Password must be at least 6 characters.",
        type: "error",
      });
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
        title: "Password Updated!",
        message: "Your new password is ready. Sign in to access your account.",
        buttonText: "Back to Sign In",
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
        <StaggerItem index={0}>
          <View style={styles.topRow}>
            <Card
              onPress={() => navigation.goBack()}
              padding={10}
              radius={14}
              style={styles.backBtn}
            >
              <SuxessIcon name="arrow-left" size={20} color={COLORS.ink} />
            </Card>
          </View>
        </StaggerItem>

        <StaggerItem index={1}>
          <DecoCard tone="blue" style={{ marginBottom: SPACE.md }}>
            <Text style={styles.overline}>ACCOUNT RECOVERY</Text>
            <Text style={styles.headerTitle}>
              {step === 1 ? "Reset Your Password" : "Enter Recovery Code"}
            </Text>
            <Text style={styles.headerSubtitle}>
              {step === 1
                ? "Enter the email linked to your Suxess account and we will send a 6-digit code."
                : `We sent a 6-digit code to ${email}. Enter it below with a fresh password.`}
            </Text>
          </DecoCard>

          <StepPath
            style={{ marginBottom: SPACE.lg }}
            steps={[
              { label: "Email", icon: "mail", state: step > 1 ? "done" : "active" },
              { label: "6-Digit Code", icon: "key", state: step === 2 ? "active" : "locked" },
              { label: "Updated", icon: "check", state: "locked" },
            ]}
          />
        </StaggerItem>

        <StaggerItem index={2}>
          {step === 1 ? (
            <View>
              <Input
                label="Email Address"
                placeholder="you@example.com"
                icon="mail"
                keyboardType="email-address"
                autoCapitalize="none"
                value={email}
                onChangeText={setEmail}
              />

              <Button
                title="Send Reset Code"
                variant="blue"
                onPress={handleRequestOtp}
                loading={isLoading}
              />
            </View>
          ) : (
            <View>
              <Input
                label="6-Digit Recovery Code"
                placeholder="123456"
                icon="key"
                keyboardType="number-pad"
                maxLength={6}
                value={otp}
                onChangeText={setOtp}
              />

              <Input
                label="New Password"
                placeholder="At least 6 characters"
                icon="lock"
                secureTextEntry
                value={newPassword}
                onChangeText={setNewPassword}
              />

              <Button
                title="Save New Password"
                onPress={handleResetPassword}
                loading={isLoading}
              />

              <Button
                title="Resend Code"
                variant="ghost"
                onPress={handleRequestOtp}
                style={{ marginTop: SPACE.xs }}
              />
            </View>
          )}
        </StaggerItem>
      </KeyboardSafeScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.cream,
  },
  scrollContainer: {
    paddingHorizontal: SPACE.lg,
    paddingTop: SPACE.sm,
    paddingBottom: SPACE.xxl,
  },
  topRow: {
    alignItems: "flex-start",
    marginBottom: SPACE.md,
  },
  backBtn: {
    width: 46,
    alignItems: "center",
    justifyContent: "center",
  },
  overline: {
    ...TYPE.overline,
    marginBottom: 4,
  },
  headerTitle: {
    ...TYPE.h1,
    marginBottom: 6,
  },
  headerSubtitle: {
    ...TYPE.body,
  },
});

export default ForgotPasswordScreen;
