import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { COLORS } from "../../constants/colors";
import DuoBadge from "../../components/DuoBadge";
import NeubrutalistButton from "../../components/NeubrutalistButton";

const RequestSuccessScreen = ({ navigation }) => {
  return (
    <SafeAreaView style={styles.container} edges={["top", "bottom"]}>
      <View style={styles.content}>
        <DuoBadge icon="rocket" color="gold" size={88} style={{ marginBottom: 24 }} />
        <Text style={styles.title}>Quest Launched!</Text>
        <Text style={styles.subtitle}>
          We're matching your child with top verified tutors right now. You'll receive an instant alert as soon as your tutor is ready!
        </Text>
      </View>

      <View style={styles.footer}>
        <NeubrutalistButton
          title="BACK TO HOME"
          onPress={() => navigation.popToTop()}
        />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
    paddingHorizontal: 22,
    justifyContent: "space-between",
  },
  content: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  title: {
    fontSize: 30,
    fontWeight: "900",
    color: COLORS.textPrimary,
    textAlign: "center",
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 16,
    color: COLORS.textSecondary,
    textAlign: "center",
    marginTop: 12,
    lineHeight: 24,
  },
  footer: {
    paddingBottom: 22,
  },
});

export default RequestSuccessScreen;
