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
  StaggerItem,
} from "../../components/ui";
import SuxessIcon from "../../components/icons/SuxessIcon";
import KeyboardSafeScrollView from "../../components/KeyboardSafeScrollView";

const ContactAdminScreen = ({ navigation }) => {
  const { showToast, showAlert } = useToast();
  const [message, setMessage] = useState(
    "Hi Suxess team! I have a question regarding tutoring / Suxess Assured."
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSend = async () => {
    if (!message.trim()) {
      showToast({
        title: "Empty Message",
        message: "Write a short message first.",
        type: "error",
      });
      return;
    }
    setIsSubmitting(true);
    try {
      await api.post("/users/contact-admin", { message: message.trim() });
      showAlert({
        type: "success",
        title: "Message Sent!",
        message:
          "Our support team received your message and will reply shortly.",
        buttonText: "Done",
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
        <Card
          onPress={() => navigation.goBack()}
          padding={8}
          radius={12}
          style={styles.backBtn}
        >
          <SuxessIcon name="arrow-left" size={18} color={COLORS.ink} />
        </Card>
        <Text style={styles.title}>Contact Support</Text>
        <View style={{ width: 42 }} />
      </View>

      <KeyboardSafeScrollView contentContainerStyle={styles.content}>
        <StaggerItem index={0}>
          <DecoCard tone="purple" style={{ marginBottom: SPACE.lg }}>
            <Text style={styles.overline}>ACADEMIC SUPPORT DESK</Text>
            <Text style={styles.heroTitle}>How Can We Help?</Text>
            <Text style={styles.heroSub}>
              Send a direct note to our operations team regarding tutor matching, Suxess Assured priority vetting, or billing.
            </Text>
          </DecoCard>
        </StaggerItem>

        <StaggerItem index={1}>
          <Input
            label="Your Message"
            placeholder="Tell us how we can help..."
            multiline
            value={message}
            onChangeText={setMessage}
          />

          <Button
            title="Send Message"
            variant="blue"
            icon={<SuxessIcon name="send" size={18} color={COLORS.white} accentColor={COLORS.yellow} />}
            onPress={handleSend}
            loading={isSubmitting}
          />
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
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: SPACE.md,
    paddingVertical: SPACE.sm,
    borderBottomWidth: 2,
    borderBottomColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  backBtn: {
    width: 42,
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    ...TYPE.h2,
  },
  content: {
    padding: SPACE.lg,
    paddingBottom: SPACE.xxl,
  },
  overline: {
    ...TYPE.overline,
    marginBottom: 4,
  },
  heroTitle: {
    ...TYPE.h1,
    marginBottom: 6,
  },
  heroSub: {
    ...TYPE.body,
  },
});

export default ContactAdminScreen;
