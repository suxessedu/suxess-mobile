import React, { useState, useContext } from "react";
import { View, Text, StyleSheet, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { COLORS, FONTS, SPACE, TYPE } from "../../theme/tokens";
import { AuthContext } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { Button, Card, DecoCard, Input, StaggerItem } from "../../components/ui";
import SuxessIcon from "../../components/icons/SuxessIcon";
import KeyboardSafeScrollView from "../../components/KeyboardSafeScrollView";

const LoginScreen = ({ navigation }) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const { login } = useContext(AuthContext);
  const { showToast } = useToast();

  const handleLogin = async () => {
    if (!email.trim() || !password) {
      showToast({
        title: "Enter Your Details",
        message: "Both email and password are required to sign in.",
        type: "error",
      });
      return;
    }
    setIsLoading(true);
    try {
      await login(email.trim(), password);
    } catch (error) {
      const message =
        error.response?.data?.message || "Invalid email or password.";
      showToast({
        title: "Sign In Failed",
        message,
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
          <DecoCard tone="yellow" style={styles.heroBanner}>
            <Text style={styles.overline}>WELCOME BACK</Text>
            <Text style={styles.headerTitle}>Pick up right where you left off.</Text>
            <Text style={styles.headerSubtitle}>
              Sign in to manage active lessons, messages, and verified matches.
            </Text>
          </DecoCard>
        </StaggerItem>

        <StaggerItem index={2}>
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
            placeholder="Enter your password"
            icon="lock"
            secureTextEntry
            value={password}
            onChangeText={setPassword}
            onSubmitEditing={handleLogin}
          />

          <Pressable
            style={styles.forgotRow}
            onPress={() => navigation.navigate("ForgotPassword")}
            hitSlop={8}
          >
            <Text style={styles.forgotText}>Forgot password?</Text>
          </Pressable>

          <Button
            title="Sign In"
            onPress={handleLogin}
            loading={isLoading}
          />
        </StaggerItem>

        <StaggerItem index={3}>
          <View style={styles.footer}>
            <Text style={styles.footerText}>New to Suxess? </Text>
            <Pressable onPress={() => navigation.navigate("SignUp")} hitSlop={8}>
              <Text style={styles.signupText}>Create Account</Text>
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
  heroBanner: {
    marginBottom: SPACE.lg,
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
  forgotRow: {
    alignSelf: "flex-end",
    marginTop: -4,
    marginBottom: SPACE.md,
  },
  forgotText: {
    fontFamily: FONTS.extraBold,
    fontSize: 13,
    color: COLORS.blueEdge,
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
  signupText: {
    fontFamily: FONTS.black,
    fontSize: 15,
    color: COLORS.ink,
    textDecorationLine: "underline",
  },
});

export default LoginScreen;
