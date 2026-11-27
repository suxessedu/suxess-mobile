import React, { useState } from "react";
import { View, Text, StyleSheet, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { COLORS, FONTS, RADII, SPACE, TYPE } from "../../theme/tokens";
import api from "../../services/api";
import { useToast } from "../../context/ToastContext";
import { Button, Card, Input, StaggerItem } from "../../components/ui";
import SuxessIcon from "../../components/icons/SuxessIcon";
import KeyboardSafeScrollView from "../../components/KeyboardSafeScrollView";

const SignUpScreen = ({ navigation }) => {
  const { showToast, showAlert } = useToast();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("parent");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSignUp = async () => {
    if (!fullName.trim() || !email.trim() || !password) {
      showToast({
        title: "Missing Details",
        message: "Please fill in your full name, email, and password.",
        type: "error",
      });
      return;
    }
    if (password.length < 6) {
      showToast({
        title: "Short Password",
        message: "Use at least 6 characters for your password.",
        type: "error",
      });
      return;
    }

    setIsSubmitting(true);
    try {
      await api.post("/auth/register", {
        fullName: fullName.trim(),
        email: email.trim(),
        password,
        role,
      });

      showAlert({
        type: "celebrate",
        title: "Account Created!",
        message: "Welcome to Suxess! Sign in now to start your learning journey.",
        buttonText: "Sign In Now",
        onConfirm: () => navigation.navigate("Login"),
      });
    } catch (error) {
      const message =
        error.response?.data?.message || "Registration failed. Please try again.";
      showToast({
        title: "Could Not Sign Up",
        message,
        type: "error",
      });
    } finally {
      setIsSubmitting(false);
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

          <Text style={styles.headerTitle}>Create Your Account</Text>
          <Text style={styles.headerSubtitle}>
            Choose how you want to use Suxess to personalize your workspace.
          </Text>
        </StaggerItem>

        <StaggerItem index={1}>
          <View style={styles.roleGrid}>
            <Card
              onPress={() => setRole("parent")}
              tone={role === "parent" ? "yellow" : undefined}
              style={styles.roleCard}
              contentStyle={styles.roleInner}
            >
              <View
                style={[
                  styles.roleIconCircle,
                  {
                    backgroundColor:
                      role === "parent" ? COLORS.yellow : COLORS.surfaceMuted,
                  },
                ]}
              >
                <SuxessIcon
                  name="parent"
                  size={24}
                  color={COLORS.ink}
                  accentColor={COLORS.white}
                />
              </View>
              <Text style={styles.roleTitle}>Parent / Student</Text>
              <Text style={styles.roleCaption}>Find vetted tutors</Text>
            </Card>

            <Card
              onPress={() => setRole("teacher")}
              tone={role === "teacher" ? "blue" : undefined}
              style={styles.roleCard}
              contentStyle={styles.roleInner}
            >
              <View
                style={[
                  styles.roleIconCircle,
                  {
                    backgroundColor:
                      role === "teacher" ? COLORS.blue : COLORS.surfaceMuted,
                  },
                ]}
              >
                <SuxessIcon
                  name="tutor"
                  size={24}
                  color={role === "teacher" ? COLORS.white : COLORS.ink}
                  accentColor={COLORS.yellow}
                />
              </View>
              <Text style={styles.roleTitle}>I'm a Tutor</Text>
              <Text style={styles.roleCaption}>Teach & earn</Text>
            </Card>
          </View>
        </StaggerItem>

        <StaggerItem index={2}>
          <Input
            label="Full Name"
            placeholder="e.g. Samuel Adeyemi"
            icon="account"
            value={fullName}
            onChangeText={setFullName}
          />

          <Input
            label="Email Address"
            placeholder="you@example.com"
            icon="mail"
            keyboardType="email-address"
            autoCapitalize="none"
            value={email}
            onChangeText={setEmail}
          />

          <Input
            label="Password"
            placeholder="Minimum 6 characters"
            icon="lock"
            secureTextEntry
            value={password}
            onChangeText={setPassword}
          />

          <Button
            title="Create Account"
            variant={role === "teacher" ? "blue" : "primary"}
            onPress={handleSignUp}
            loading={isSubmitting}
            style={{ marginTop: SPACE.xs }}
          />
        </StaggerItem>

        <StaggerItem index={3}>
          <View style={styles.footer}>
            <Text style={styles.footerText}>Already have an account? </Text>
            <Pressable onPress={() => navigation.navigate("Login")} hitSlop={8}>
              <Text style={styles.loginText}>Sign In</Text>
            </Pressable>
          </View>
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
  headerTitle: {
    ...TYPE.h1,
  },
  headerSubtitle: {
    ...TYPE.body,
    marginTop: 4,
    marginBottom: SPACE.lg,
  },
  roleGrid: {
    flexDirection: "row",
    gap: SPACE.sm,
    marginBottom: SPACE.lg,
  },
  roleCard: {
    flex: 1,
  },
  roleInner: {
    alignItems: "center",
    paddingVertical: SPACE.md,
  },
  roleIconCircle: {
    width: 48,
    height: 48,
    borderRadius: RADII.md,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: SPACE.xs,
  },
  roleTitle: {
    fontFamily: FONTS.black,
    fontSize: 15,
    color: COLORS.ink,
    textAlign: "center",
  },
  roleCaption: {
    ...TYPE.caption,
    marginTop: 2,
    textAlign: "center",
  },
  footer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: SPACE.xl,
  },
  footerText: {
    ...TYPE.body,
  },
  loginText: {
    fontFamily: FONTS.black,
    fontSize: 15,
    color: COLORS.ink,
    textDecorationLine: "underline",
  },
});

export default SignUpScreen;
