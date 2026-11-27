import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { COLORS } from "../../constants/colors";
import api from "../../services/api";
import { Ionicons } from "@expo/vector-icons";
import NeubrutalistButton from "../../components/NeubrutalistButton";

const ContactAdminScreen = ({ navigation }) => {
  const [message, setMessage] = useState(
    "I am interested in upgrading to the Suxess Assured premium plan. Please contact me with more details."
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSend = async () => {
    if (!message.trim()) {
      Alert.alert("Error", "Message cannot be empty.");
      return;
    }
    setIsSubmitting(true);
    try {
      await api.post("/users/contact-admin", { message: message.trim() });
      Alert.alert(
        "Message Sent! ✉️",
        "Your request has been sent. An admin will contact you shortly.",
        [{ text: "OK", onPress: () => navigation.goBack() }]
      );
    } catch (error) {
      Alert.alert("Error", "Could not send your message at this time.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={["top", "bottom"]}>
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
          activeOpacity={0.7}
        >
          <Ionicons
            name="arrow-back"
            size={22}
            color={COLORS.textPrimary}
          />
        </TouchableOpacity>
        <Text style={styles.title}>Contact Admin</Text>
        <View style={{ width: 38 }} />
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <View style={styles.iconCircle}>
            <Ionicons
              name="mail-unread"
              size={36}
              color={COLORS.brandInk}
            />
          </View>
          <Text style={styles.subtitle}>
            Send a message directly to the Suxess admin team regarding tutoring requests, questions, or upgrades.
          </Text>

          <Text style={styles.label}>Your Message</Text>
          <TextInput
            style={styles.textArea}
            value={message}
            onChangeText={setMessage}
            placeholder="Type your message to the admin team..."
            placeholderTextColor={COLORS.textPlaceholder}
            multiline
            cursorColor={COLORS.brandInk}
            selectionColor="rgba(255, 195, 0, 0.4)"
          />

          <NeubrutalistButton
            title="Send Message"
            onPress={handleSend}
            loading={isSubmitting}
            style={{ marginTop: 10 }}
          />
        </ScrollView>
      </KeyboardAvoidingView>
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
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  backButton: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: COLORS.surfaceAlt,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: "center",
    justifyContent: "center",
  },
  title: { fontSize: 18, fontWeight: "700", color: COLORS.textPrimary },
  content: { padding: 20 },
  iconCircle: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: COLORS.brand,
    borderWidth: 2,
    borderColor: COLORS.borderStrong,
    justifyContent: "center",
    alignItems: "center",
    alignSelf: "center",
    marginVertical: 14,
  },
  subtitle: {
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: "center",
    marginBottom: 24,
    lineHeight: 20,
  },
  label: {
    fontSize: 13,
    fontWeight: "600",
    color: COLORS.textPrimary,
    marginBottom: 8,
    marginLeft: 2,
  },
  textArea: {
    backgroundColor: COLORS.surface,
    padding: 16,
    height: 140,
    borderRadius: 14,
    fontSize: 16,
    color: COLORS.textPrimary, // Explicit text color
    marginBottom: 16,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    textAlignVertical: "top",
  },
});

export default ContactAdminScreen;
