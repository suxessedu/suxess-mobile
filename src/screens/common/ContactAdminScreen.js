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

const ContactAdminScreen = ({ navigation }) => {
  const { showToast, showAlert } = useToast();
  const [message, setMessage] = useState(
    "Hi Suxess team! I have a question regarding tutoring / Suxess Assured."
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSend = async () => {
    if (!message.trim()) {
      showToast({ title: "Empty Message", message: "Write a short message first.", type: "error" });
      return;
    }
    setIsSubmitting(true);
    try {
      await api.post("/users/contact-admin", { message: message.trim() });
      showAlert({
        type: "success",
        icon: "paper-plane",
        title: "Message Sent!",
        message: "Our support team received your message and will reply shortly.",
        buttonText: "DONE",
        onConfirm: () => navigation.goBack(),
      });
    } catch {
      showToast({
        title: "Could Not Send",
        message: "Please check your connection and try again.",
        type: "error",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={["top", "bottom"]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <FontAwesome6 name="arrow-left" size={17} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.title}>Contact Support</Text>
        <View style={{ width: 40 }} />
      </View>

      <KeyboardSafeScrollView contentContainerStyle={styles.content}>
        <View style={{ alignItems: "center", marginVertical: 14 }}>
          <DuoBadge icon="headset" color="blue" size={68} />
        </View>
        <Text style={styles.subtitle}>
          Send a direct note to the Suxess academic team about tutor matching, billing, or Suxess Assured.
        </Text>

        <Text style={styles.label}>YOUR MESSAGE</Text>
        <TextInput
          style={styles.textArea}
          value={message}
          onChangeText={setMessage}
          placeholder="How can we help?"
          placeholderTextColor={COLORS.textPlaceholder}
          multiline
          cursorColor={COLORS.brandInk}
        />

        <NeubrutalistButton
          title="SEND MESSAGE"
          variant="blue"
          onPress={handleSend}
          loading={isSubmitting}
          style={{ marginTop: 8 }}
        />
      </KeyboardSafeScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 2,
    borderBottomColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: COLORS.surfaceAlt,
    borderWidth: 2,
    borderBottomWidth: 3,
    borderColor: COLORS.border,
    alignItems: "center",
    justifyContent: "center",
  },
  title: { fontSize: 19, fontWeight: "900", color: COLORS.textPrimary },
  content: { padding: 20 },
  subtitle: {
    fontSize: 15,
    color: COLORS.textSecondary,
    textAlign: "center",
    marginBottom: 22,
    lineHeight: 22,
  },
  label: {
    fontSize: 12,
    fontWeight: "800",
    color: COLORS.textSecondary,
    marginBottom: 6,
    letterSpacing: 0.6,
  },
  textArea: {
    backgroundColor: COLORS.surface,
    padding: 16,
    height: 150,
    borderRadius: 18,
    fontSize: 16,
    fontWeight: "600",
    color: COLORS.textPrimary,
    marginBottom: 14,
    borderWidth: 2,
    borderBottomWidth: 4,
    borderColor: COLORS.border,
    textAlignVertical: "top",
  },
});

export default ContactAdminScreen;
