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
import { AuthContext } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import NeubrutalistButton from "../../components/NeubrutalistButton";
import DuoBadge from "../../components/DuoBadge";
import KeyboardSafeScrollView from "../../components/KeyboardSafeScrollView";

const LoginScreen = ({ navigation }) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [focusedField, setFocusedField] = useState(null);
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
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <FontAwesome6 name="arrow-left" size={18} color={COLORS.textPrimary} />
        </TouchableOpacity>

        <View style={styles.headerBlock}>
          <DuoBadge icon="bolt" color="gold" size={58} style={{ marginBottom: 16 }} />
          <Text style={styles.headerTitle}>Welcome Back!</Text>
          <Text style={styles.headerSubtitle}>
            Sign in to continue your lessons and tutor matches.
          </Text>
        </View>

        <View style={styles.formContainer}>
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
              placeholder="••••••••"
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

          <TouchableOpacity
            style={styles.forgotContainer}
            onPress={() => navigation.navigate("ForgotPassword")}
          >
            <Text style={styles.forgotPassword}>FORGOT PASSWORD?</Text>
          </TouchableOpacity>

          <NeubrutalistButton
            title="SIGN IN"
            onPress={handleLogin}
            loading={isLoading}
          />
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>New to Suxess? </Text>
          <TouchableOpacity onPress={() => navigation.navigate("SignUp")}>
            <Text style={styles.signupText}>CREATE ACCOUNT</Text>
          </TouchableOpacity>
        </View>
      </KeyboardSafeScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  scrollContainer: {
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: 36,
  },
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
  headerBlock: { marginBottom: 26 },
  headerTitle: {
    fontSize: 32,
    fontWeight: "900",
    color: COLORS.textPrimary,
    letterSpacing: -0.5,
  },
  headerSubtitle: {
    fontSize: 15,
    fontWeight: "500",
    color: COLORS.textSecondary,
    lineHeight: 22,
    marginTop: 4,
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
  forgotContainer: { alignItems: "flex-end", marginBottom: 18, marginTop: -2 },
  forgotPassword: {
    color: COLORS.blueDark,
    fontWeight: "800",
    fontSize: 12,
    letterSpacing: 0.5,
  },
  footer: { flexDirection: "row", justifyContent: "center", marginTop: 28 },
  footerText: { fontSize: 15, fontWeight: "600", color: COLORS.textSecondary },
  signupText: { fontSize: 15, color: COLORS.brandDark, fontWeight: "900" },
});

export default LoginScreen;
