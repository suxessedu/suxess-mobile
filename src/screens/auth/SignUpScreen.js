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

const SignUpScreen = ({ navigation }) => {
  const { showToast, showAlert } = useToast();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [role, setRole] = useState("parent");
  const [focusedField, setFocusedField] = useState(null);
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
        icon: "trophy",
        title: "Account Created!",
        message: "Welcome to Suxess! Sign in now to start your learning journey.",
        buttonText: "SIGN IN NOW",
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
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <FontAwesome6 name="arrow-left" size={18} color={COLORS.textPrimary} />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Create Profile</Text>
        <Text style={styles.headerSubtitle}>
          Pick your role below to unlock verified tutors or teaching quests.
        </Text>

        {/* Duolingo-style 3D Role Choice Tiles */}
        <View style={styles.roleGrid}>
          <TouchableOpacity
            style={styles.roleTileOuter}
            onPress={() => setRole("parent")}
            activeOpacity={0.9}
          >
            <View
              style={[
                styles.roleTileLip,
                role === "parent" && { backgroundColor: COLORS.brandDark },
              ]}
            />
            <View
              style={[
                styles.roleTileFace,
                role === "parent" && styles.roleTileActive,
              ]}
            >
              <DuoBadge
                icon="child-reaching"
                color={role === "parent" ? "gold" : "neutral"}
                size={44}
              />
              <Text
                style={[
                  styles.roleTitle,
                  role === "parent" && styles.roleTitleActive,
                ]}
              >
                Parent / Student
              </Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.roleTileOuter}
            onPress={() => setRole("teacher")}
            activeOpacity={0.9}
          >
            <View
              style={[
                styles.roleTileLip,
                role === "teacher" && { backgroundColor: COLORS.blueDark },
              ]}
            />
            <View
              style={[
                styles.roleTileFace,
                role === "teacher" && styles.roleTileTutorActive,
              ]}
            >
              <DuoBadge
                icon="chalkboard-user"
                color={role === "teacher" ? "blue" : "neutral"}
                size={44}
              />
              <Text
                style={[
                  styles.roleTitle,
                  role === "teacher" && { color: COLORS.blueDark, fontWeight: "900" },
                ]}
              >
                I'm a Tutor
              </Text>
            </View>
          </TouchableOpacity>
        </View>

        <View style={styles.formContainer}>
          <Text style={styles.label}>FULL NAME</Text>
          <View
            style={[
              styles.inputWrapper,
              focusedField === "name" && styles.inputWrapperFocused,
            ]}
          >
            <FontAwesome6
              name="user-large"
              size={16}
              color={focusedField === "name" ? COLORS.brandDark : COLORS.textPlaceholder}
              style={styles.inputIcon}
            />
            <TextInput
              style={styles.input}
              placeholder="e.g. Samuel Adeyemi"
              placeholderTextColor={COLORS.textPlaceholder}
              value={fullName}
              onChangeText={setFullName}
              onFocus={() => setFocusedField("name")}
              onBlur={() => setFocusedField(null)}
              cursorColor={COLORS.brandInk}
            />
          </View>

          <Text style={styles.label}>EMAIL ADDRESS</Text>
          <View
            style={[
              styles.inputWrapper,
              focusedField === "email" && styles.inputWrapperFocused,
            ]}
          >
            <FontAwesome6
              name="envelope"
              size={16}
              color={focusedField === "email" ? COLORS.brandDark : COLORS.textPlaceholder}
              style={styles.inputIcon}
              solid
            />
            <TextInput
              style={styles.input}
              placeholder="you@example.com"
              placeholderTextColor={COLORS.textPlaceholder}
              keyboardType="email-address"
              autoCapitalize="none"
              value={email}
              onChangeText={setEmail}
              onFocus={() => setFocusedField("email")}
              onBlur={() => setFocusedField(null)}
              cursorColor={COLORS.brandInk}
            />
          </View>

          <Text style={styles.label}>PASSWORD</Text>
          <View
            style={[
              styles.inputWrapper,
              focusedField === "password" && styles.inputWrapperFocused,
            ]}
          >
            <FontAwesome6
              name="lock"
              size={16}
              color={focusedField === "password" ? COLORS.brandDark : COLORS.textPlaceholder}
              style={styles.inputIcon}
            />
            <TextInput
              style={styles.input}
              placeholder="Minimum 6 characters"
              placeholderTextColor={COLORS.textPlaceholder}
              secureTextEntry={!isPasswordVisible}
              value={password}
              onChangeText={setPassword}
              onFocus={() => setFocusedField("password")}
              onBlur={() => setFocusedField(null)}
              cursorColor={COLORS.brandInk}
            />
            <TouchableOpacity
              onPress={() => setIsPasswordVisible(!isPasswordVisible)}
              style={styles.eyeIcon}
            >
              <FontAwesome6
                name={isPasswordVisible ? "eye-slash" : "eye"}
                size={16}
                color={COLORS.textSecondary}
              />
            </TouchableOpacity>
          </View>

          <NeubrutalistButton
            title="CREATE ACCOUNT"
            onPress={handleSignUp}
            loading={isSubmitting}
            style={{ marginTop: 12 }}
          />
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>Already have an account? </Text>
          <TouchableOpacity onPress={() => navigation.navigate("Login")}>
            <Text style={styles.loginText}>SIGN IN</Text>
          </TouchableOpacity>
        </View>
      </KeyboardSafeScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  scrollContainer: { paddingHorizontal: 20, paddingTop: 14, paddingBottom: 36 },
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
    marginBottom: 18,
  },
  headerTitle: {
    fontSize: 30,
    fontWeight: "900",
    color: COLORS.textPrimary,
    letterSpacing: -0.5,
  },
  headerSubtitle: {
    fontSize: 15,
    fontWeight: "500",
    color: COLORS.textSecondary,
    marginTop: 4,
    marginBottom: 22,
    lineHeight: 22,
  },
  roleGrid: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 24,
  },
  roleTileOuter: {
    flex: 1,
    position: "relative",
    paddingBottom: 4,
  },
  roleTileLip: {
    position: "absolute",
    left: 0,
    right: 0,
    top: 4,
    bottom: 0,
    borderRadius: 18,
    backgroundColor: COLORS.cardLip,
  },
  roleTileFace: {
    backgroundColor: COLORS.surface,
    borderRadius: 18,
    borderWidth: 2,
    borderColor: COLORS.border,
    paddingVertical: 16,
    paddingHorizontal: 10,
    alignItems: "center",
    gap: 10,
  },
  roleTileActive: {
    backgroundColor: "#FFFDF0",
    borderColor: COLORS.brand,
  },
  roleTileTutorActive: {
    backgroundColor: "#F0F9FF",
    borderColor: COLORS.blue,
  },
  roleTitle: {
    fontSize: 14,
    fontWeight: "800",
    color: COLORS.textSecondary,
    textAlign: "center",
  },
  roleTitleActive: {
    color: COLORS.brandInk,
    fontWeight: "900",
  },
  formContainer: { width: "100%" },
  label: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginBottom: 6,
    marginLeft: 2,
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
  inputWrapperFocused: {
    borderColor: COLORS.brand,
    backgroundColor: "#FFFFFF",
  },
  inputIcon: { marginRight: 12 },
  input: {
    flex: 1,
    height: 50,
    fontSize: 16,
    fontWeight: "600",
    color: COLORS.textPrimary,
  },
  eyeIcon: { padding: 8 },
  footer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 24,
  },
  footerText: { fontSize: 15, fontWeight: "600", color: COLORS.textSecondary },
  loginText: { fontSize: 15, color: COLORS.brandDark, fontWeight: "900" },
});

export default SignUpScreen;
